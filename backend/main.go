package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"math/rand"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/joho/godotenv"
	"golang.org/x/crypto/bcrypt"
)

type User struct {
	ID        string    `json:"id"`
	NIM       string    `json:"nim"`
	Password  string    `json:"password"`
	Name      string    `json:"name"`
	Role      string    `json:"role"`
	CreatedAt time.Time `json:"created_at"`
}

type RegisterInput struct {
	NIM      string `json:"nim" binding:"required"`
	Password string `json:"password" binding:"required"`
	Name     string `json:"name" binding:"required"`
	Role     string `json:"role"`
}

type LoginInput struct {
	NIM      string `json:"nim" binding:"required"`
	Password string `json:"password" binding:"required"`
}

type Report struct {
	ID           string    `json:"id"`
	Title        string    `json:"title"`
	Description  string    `json:"description"`
	Location     string    `json:"location"`
	Category     string    `json:"category"`
	ImageURL     string    `json:"image_url"`
	Status       string    `json:"status"`
	ReporterNIM  string    `json:"reporter_nim"`
	ReporterName string    `json:"reporter_name"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type CreateReportInput struct {
	Title       string `json:"title" binding:"required"`
	Description string `json:"description" binding:"required"`
	Location    string `json:"location" binding:"required"`
	Category    string `json:"category" binding:"required"`
	ImageURL    string `json:"image_url"`
}

type UpdateStatusInput struct {
	Status string `json:"status" binding:"required"`
}

var supabaseURL string
var supabaseKey string
var supabaseServiceKey string
var supabaseSecretKey string
var jwtSecret = []byte("campus-damage-report-secret-key-2024")

func requireSupabaseConfig() error {
	if strings.TrimSpace(supabaseURL) == "" {
		return fmt.Errorf("missing SUPABASE_URL")
	}
	if strings.TrimSpace(supabaseKey) == "" {
		return fmt.Errorf("missing SUPABASE_ANON_KEY")
	}
	return nil
}

func verifyPassword(storedPassword, inputPassword string) bool {
	if err := bcrypt.CompareHashAndPassword([]byte(storedPassword), []byte(inputPassword)); err == nil {
		return true
	}

	// Backward-compatibility for legacy plain-text records seeded in older SQL scripts.
	if !strings.HasPrefix(storedPassword, "$2") {
		return storedPassword == inputPassword
	}

	return false
}

func listenWithFallback(preferredPort string, maxAttempts int) (net.Listener, string, error) {
	if preferredPort == "" {
		preferredPort = "8080"
	}

	startPort, err := strconv.Atoi(preferredPort)
	if err != nil {
		listener, listenErr := net.Listen("tcp", ":"+preferredPort)
		if listenErr != nil {
			return nil, "", listenErr
		}
		return listener, preferredPort, nil
	}

	if maxAttempts < 1 {
		maxAttempts = 1
	}

	for i := 0; i < maxAttempts; i++ {
		port := strconv.Itoa(startPort + i)
		listener, listenErr := net.Listen("tcp", ":"+port)
		if listenErr == nil {
			return listener, port, nil
		}
	}

	return nil, "", fmt.Errorf("no available port found starting at %s", preferredPort)
}

func init() {
	_ = godotenv.Overload()
	supabaseURL = os.Getenv("SUPABASE_URL")
	supabaseKey = os.Getenv("SUPABASE_ANON_KEY")
	supabaseServiceKey = os.Getenv("SUPABASE_SERVICE_KEY")
	supabaseSecretKey = os.Getenv("SUPABASE_SECRET_KEY")
	rand.Seed(time.Now().UnixNano())
}

func supabaseRequest(method, endpoint string, body []byte) ([]byte, error) {
	url := supabaseURL + "/rest/v1/" + endpoint
	req, err := http.NewRequest(method, url, bytes.NewReader(body))
	if err != nil {
		return nil, err
	}
	req.Header.Set("apikey", supabaseKey)
	req.Header.Set("Authorization", "Bearer "+supabaseKey)
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Prefer", "return=representation")

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}

	if resp.StatusCode >= 400 {
		return nil, fmt.Errorf(string(respBody))
	}

	return respBody, nil
}

func uploadToSupabaseStorage(fileData []byte, filename string) (string, error) {
	bucketName := "reports"
	objectName := fmt.Sprintf("%d-%s", time.Now().Unix(), filename)
	contentType := http.DetectContentType(fileData)

	url := supabaseURL + "/storage/v1/object/" + bucketName + "/" + objectName
	req, err := http.NewRequest("POST", url, bytes.NewReader(fileData))
	if err != nil {
		return "", err
	}

	serviceKey := strings.TrimSpace(supabaseServiceKey)
	if serviceKey == "" || strings.EqualFold(serviceKey, "your_supabase_service_key") {
		serviceKey = strings.TrimSpace(supabaseSecretKey)
	}

	if serviceKey == "" || strings.EqualFold(serviceKey, "your_supabase_secret_key") {
		return "", fmt.Errorf("configure SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_KEY) in backend/.env")
	}

	req.Header.Set("apikey", serviceKey)
	req.Header.Set("Authorization", "Bearer "+serviceKey)
	req.Header.Set("Content-Type", contentType)

	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		body, _ := io.ReadAll(resp.Body)
		errMsg := strings.TrimSpace(string(body))
		log.Printf("Upload error (%d): %s", resp.StatusCode, errMsg)
		if errMsg == "" {
			errMsg = "unknown storage error"
		}
		return "", fmt.Errorf("upload failed: %s", errMsg)
	}

	return supabaseURL + "/storage/v1/object/public/" + bucketName + "/" + objectName, nil
}

func generateToken(user User) (string, error) {
	claims := jwt.MapClaims{
		"user_id": user.ID,
		"nim":     user.NIM,
		"name":    user.Name,
		"role":    user.Role,
		"exp":     time.Now().Add(time.Hour * 24).Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(jwtSecret)
}

func authMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Authorization header required"})
			c.Abort()
			return
		}

		tokenString := authHeader
		if len(authHeader) > 7 && authHeader[:7] == "Bearer " {
			tokenString = authHeader[7:]
		}

		token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
			return jwtSecret, nil
		})

		if err != nil || !token.Valid {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
			c.Abort()
			return
		}

		claims, ok := token.Claims.(jwt.MapClaims)
		if !ok {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token claims"})
			c.Abort()
			return
		}

		c.Set("user_id", claims["user_id"])
		c.Set("nim", claims["nim"])
		c.Set("name", claims["name"])
		c.Set("role", claims["role"])

		c.Next()
	}
}

func adminOnly() gin.HandlerFunc {
	return func(c *gin.Context) {
		role, exists := c.Get("role")
		if !exists || role != "admin" {
			c.JSON(http.StatusForbidden, gin.H{"error": "Admin access required"})
			c.Abort()
			return
		}
		c.Next()
	}
}

func main() {
	if err := requireSupabaseConfig(); err != nil {
		log.Fatalf("Supabase configuration error: %v", err)
	}

	r := gin.New()
	r.Use(gin.Logger(), gin.Recovery())

	if err := r.SetTrustedProxies([]string{"127.0.0.1", "::1"}); err != nil {
		log.Fatalf("failed to configure trusted proxies: %v", err)
	}

	r.Use(func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}

		c.Next()
	})

	r.GET("/api/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	r.POST("/api/auth/register", register)
	r.POST("/api/auth/login", login)

	reports := r.Group("/api/reports")
	reports.Use(authMiddleware())
	{
		reports.POST("", createReport)
		reports.GET("", getReports)
		reports.GET("/track/:nim", trackReportsByNIM)

		adminReports := reports.Group("/admin")
		adminReports.Use(adminOnly())
		{
			adminReports.GET("", getReports)
			adminReports.GET("/:id", getReport)
			adminReports.PUT("/:id/status", updateReportStatus)
		}
	}

	r.POST("/api/upload", authMiddleware(), uploadImage)

	listener, port, err := listenWithFallback(os.Getenv("PORT"), 20)
	if err != nil {
		log.Fatalf("server failed to find an available port: %v", err)
	}

	log.Printf("Server running on http://localhost:%s", port)
	if err := r.RunListener(listener); err != nil {
		log.Fatalf("server failed to start on :%s: %v", port, err)
	}
}

func register(c *gin.Context) {
	var input RegisterInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
		return
	}

	role := "student"
	if input.Role != "" {
		role = input.Role
	}

	user := map[string]interface{}{
		"nim":        input.NIM,
		"password":   string(hashedPassword),
		"name":       input.Name,
		"role":       role,
		"created_at": time.Now().UTC(),
	}

	body, err := json.Marshal(user)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	resp, err := supabaseRequest("POST", "users", body)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Registration failed: " + err.Error()})
		return
	}

	var result []User
	json.Unmarshal(resp, &result)

	if len(result) > 0 {
		token, _ := generateToken(result[0])
		c.JSON(http.StatusCreated, gin.H{
			"message": "Registration successful",
			"token":   token,
			"user": map[string]interface{}{
				"id":   result[0].ID,
				"nim":  result[0].NIM,
				"name": result[0].Name,
				"role": result[0].Role,
			},
		})
	} else {
		c.JSON(http.StatusCreated, gin.H{"message": "Registration successful"})
	}
}

func login(c *gin.Context) {
	var input LoginInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	resp, err := supabaseRequest("GET", "users?nim=eq."+input.NIM, nil)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Login failed: " + err.Error()})
		return
	}

	var users []User
	json.Unmarshal(resp, &users)

	if len(users) == 0 {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	user := users[0]

	if !verifyPassword(user.Password, input.Password) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	token, err := generateToken(user)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Login successful",
		"token":   token,
		"user": map[string]interface{}{
			"id":   user.ID,
			"nim":  user.NIM,
			"name": user.Name,
			"role": user.Role,
		},
	})
}

func uploadImage(c *gin.Context) {
	file, header, err := c.Request.FormFile("image")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Image file required"})
		return
	}
	defer file.Close()

	fileData, err := io.ReadAll(file)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read file"})
		return
	}

	filename := filepath.Base(header.Filename)
	ext := filepath.Ext(filename)
	if ext == "" {
		ext = ".jpg"
	}
	filename = fmt.Sprintf("%d%d%s", time.Now().Unix(), rand.Intn(10000), ext)

	imageURL, err := uploadToSupabaseStorage(fileData, filename)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"image_url": imageURL})
}

func createReport(c *gin.Context) {
	nim, _ := c.Get("nim")
	name, _ := c.Get("name")

	var input CreateReportInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	report := map[string]interface{}{
		"title":         input.Title,
		"description":   input.Description,
		"location":      input.Location,
		"category":      input.Category,
		"image_url":     input.ImageURL,
		"status":        "pending",
		"reporter_nim":  nim,
		"reporter_name": name,
		"created_at":    time.Now().UTC(),
		"updated_at":    time.Now().UTC(),
	}

	body, err := json.Marshal(report)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	resp, err := supabaseRequest("POST", "reports", body)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var result []Report
	json.Unmarshal(resp, &result)

	c.JSON(http.StatusCreated, gin.H{"message": "Report created successfully", "data": result})
}

func getReports(c *gin.Context) {
	resp, err := supabaseRequest("GET", "reports?order=created_at.desc", nil)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var result []Report
	json.Unmarshal(resp, &result)

	c.JSON(http.StatusOK, gin.H{"data": result})
}

func getReport(c *gin.Context) {
	id := c.Param("id")

	resp, err := supabaseRequest("GET", "reports?id=eq."+id, nil)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Report not found"})
		return
	}

	var result []Report
	json.Unmarshal(resp, &result)

	if len(result) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Report not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": result})
}

func updateReportStatus(c *gin.Context) {
	id := c.Param("id")
	var input UpdateStatusInput

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	updates := map[string]interface{}{
		"status":     input.Status,
		"updated_at": time.Now().UTC(),
	}

	body, err := json.Marshal(updates)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	_, err = supabaseRequest("PATCH", "reports?id=eq."+id, body)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Status updated successfully"})
}

func trackReportsByNIM(c *gin.Context) {
	nim := c.Param("nim")

	resp, err := supabaseRequest("GET", "reports?reporter_nim=eq."+nim+"&order=created_at.desc", nil)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var result []Report
	json.Unmarshal(resp, &result)

	c.JSON(http.StatusOK, gin.H{"data": result})
}
