package handlers

import (
	"fmt"
	"io"
	"math/rand"
	"net/http"
	"path/filepath"
	"time"

	"campus-damage-report/internal/services"
	"github.com/gin-gonic/gin"
)

type UploadHandler struct {
	Supabase *services.SupabaseClient
}

func NewUploadHandler(supabase *services.SupabaseClient) *UploadHandler {
	return &UploadHandler{Supabase: supabase}
}

func (h *UploadHandler) UploadImage(c *gin.Context) {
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

	imageURL, err := h.Supabase.UploadToStorage(fileData, filename)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"image_url": imageURL})
}
