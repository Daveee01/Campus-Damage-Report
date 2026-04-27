package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"

	"campus-damage-report/internal/models"
	"campus-damage-report/internal/services"

	"github.com/gin-gonic/gin"
)

type ReportHandler struct {
	Supabase *services.SupabaseClient
}

const trackSessionCookieName = "track_nim"

func NewReportHandler(supabase *services.SupabaseClient) *ReportHandler {
	return &ReportHandler{Supabase: supabase}
}

func (h *ReportHandler) CreateReport(c *gin.Context) {
	nimValue, _ := c.Get("nim")
	nameValue, _ := c.Get("name")
	nim := strings.TrimSpace(fmt.Sprint(nimValue))
	name := strings.TrimSpace(fmt.Sprint(nameValue))

	var input models.CreateReportInput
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

	resp, err := h.Supabase.Request("POST", "reports", body)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var result []models.Report
	_ = json.Unmarshal(resp, &result)

	c.JSON(http.StatusCreated, gin.H{"message": "Report created successfully", "data": result})
}

func (h *ReportHandler) GetReports(c *gin.Context) {
	resp, err := h.Supabase.Request("GET", "reports?order=created_at.desc", nil)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var result []models.Report
	_ = json.Unmarshal(resp, &result)

	c.JSON(http.StatusOK, gin.H{"data": result})
}

func (h *ReportHandler) GetReport(c *gin.Context) {
	id := c.Param("id")

	resp, err := h.Supabase.Request("GET", "reports?id=eq."+id, nil)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Report not found"})
		return
	}

	var result []models.Report
	_ = json.Unmarshal(resp, &result)

	if len(result) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Report not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": result})
}

func (h *ReportHandler) UpdateReportStatus(c *gin.Context) {
	id := c.Param("id")
	var input models.UpdateStatusInput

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

	_, err = h.Supabase.Request("PATCH", "reports?id=eq."+id, body)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Status updated successfully"})
}

func (h *ReportHandler) TrackReportsByNIM(c *gin.Context) {
	nim := strings.TrimSpace(c.Param("nim"))
	if nim == "" {
		nim = strings.TrimSpace(c.Query("nim"))
	}

	if nim == "" {
		cookieNIM, err := c.Cookie(trackSessionCookieName)
		if err == nil {
			nim = strings.TrimSpace(cookieNIM)
		}
	}

	if nim == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "NIM is required"})
		return
	}

	c.SetSameSite(http.SameSiteLaxMode)
	c.SetCookie(trackSessionCookieName, nim, 7*24*60*60, "/", "", false, true)

	resp, err := h.Supabase.Request("GET", "reports?reporter_nim=eq."+nim+"&order=created_at.desc", nil)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var result []models.Report
	_ = json.Unmarshal(resp, &result)

	c.JSON(http.StatusOK, gin.H{"nim": nim, "data": result})
}

func (h *ReportHandler) SetTrackSession(c *gin.Context) {
	var input struct {
		NIM string `json:"nim"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	nim := strings.TrimSpace(input.NIM)
	if nim == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "NIM is required"})
		return
	}

	c.SetSameSite(http.SameSiteLaxMode)
	c.SetCookie(trackSessionCookieName, nim, 7*24*60*60, "/", "", false, true)

	c.JSON(http.StatusOK, gin.H{"message": "Track session saved", "nim": nim})
}

func (h *ReportHandler) TrackReportsForCurrentUser(c *gin.Context) {
	nimValue, exists := c.Get("nim")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	nim := strings.TrimSpace(fmt.Sprint(nimValue))
	if nim == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	resp, err := h.Supabase.Request("GET", "reports?reporter_nim=eq."+nim+"&order=created_at.desc", nil)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	var result []models.Report
	_ = json.Unmarshal(resp, &result)

	c.JSON(http.StatusOK, gin.H{"nim": nim, "data": result})
}

// FUNGSI BARU UNTUK DELETE
func (h *ReportHandler) DeleteReport(c *gin.Context) {
	id := c.Param("id")

	// Menjalankan query DELETE pada Supabase berdasarkan ID
	_, err := h.Supabase.Request("DELETE", "reports?id=eq."+id, nil)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete report: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Report deleted successfully"})
}
