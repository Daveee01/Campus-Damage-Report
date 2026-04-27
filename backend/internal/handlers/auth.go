package handlers

import (
	"encoding/json"
	"net/http"
	"time"

	"campus-damage-report/internal/models"
	"campus-damage-report/internal/services"
	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

type AuthHandler struct {
	Supabase  *services.SupabaseClient
	JWTSecret []byte
}

func NewAuthHandler(supabase *services.SupabaseClient, jwtSecret []byte) *AuthHandler {
	return &AuthHandler{Supabase: supabase, JWTSecret: jwtSecret}
}

func (h *AuthHandler) Register(c *gin.Context) {
	var input models.RegisterInput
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

	resp, err := h.Supabase.Request("POST", "users", body)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Registration failed: " + err.Error()})
		return
	}

	var result []models.User
	_ = json.Unmarshal(resp, &result)

	if len(result) > 0 {
		token, _ := services.GenerateToken(result[0], h.JWTSecret)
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
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Registration successful"})
}

func (h *AuthHandler) Login(c *gin.Context) {
	var input models.LoginInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	resp, err := h.Supabase.Request("GET", "users?nim=eq."+input.NIM, nil)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Login failed: " + err.Error()})
		return
	}

	var users []models.User
	_ = json.Unmarshal(resp, &users)

	if len(users) == 0 {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	user := users[0]
	if !services.VerifyPassword(user.Password, input.Password) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	token, err := services.GenerateToken(user, h.JWTSecret)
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
