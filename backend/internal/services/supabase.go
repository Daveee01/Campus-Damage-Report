package services

import (
	"bytes"
	"fmt"
	"io"
	"log"
	"net/http"
	"strings"
	"time"

	"campus-damage-report/internal/config"
)

type SupabaseClient struct {
	url        string
	anonKey    string
	serviceKey string
	secretKey  string
}

func NewSupabaseClient(cfg config.Config) *SupabaseClient {
	return &SupabaseClient{
		url:        cfg.SupabaseURL,
		anonKey:    cfg.SupabaseAnonKey,
		serviceKey: cfg.SupabaseServiceKey,
		secretKey:  cfg.SupabaseSecretKey,
	}
}

func (s *SupabaseClient) Request(method, endpoint string, body []byte) ([]byte, error) {
	url := s.url + "/rest/v1/" + endpoint
	req, err := http.NewRequest(method, url, bytes.NewReader(body))
	if err != nil {
		return nil, err
	}
	req.Header.Set("apikey", s.anonKey)
	req.Header.Set("Authorization", "Bearer "+s.anonKey)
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

func (s *SupabaseClient) UploadToStorage(fileData []byte, filename string) (string, error) {
	bucketName := "reports"
	objectName := fmt.Sprintf("%d-%s", time.Now().Unix(), filename)
	contentType := http.DetectContentType(fileData)

	url := s.url + "/storage/v1/object/" + bucketName + "/" + objectName
	req, err := http.NewRequest("POST", url, bytes.NewReader(fileData))
	if err != nil {
		return "", err
	}

	serviceKey := strings.TrimSpace(s.serviceKey)
	if serviceKey == "" || strings.EqualFold(serviceKey, "your_supabase_service_key") {
		serviceKey = strings.TrimSpace(s.secretKey)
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

	return s.url + "/storage/v1/object/public/" + bucketName + "/" + objectName, nil
}
