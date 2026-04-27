package main

import (
	"log"
	"math/rand"
	"os"
	"time"

	"campus-damage-report/internal/config"
	"campus-damage-report/internal/handlers"
	"campus-damage-report/internal/server"
	"campus-damage-report/internal/services"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Supabase configuration error: %v", err)
	}

	rand.Seed(time.Now().UnixNano())

	supabaseClient := services.NewSupabaseClient(cfg)
	authHandler := handlers.NewAuthHandler(supabaseClient, cfg.JWTSecret)
	reportHandler := handlers.NewReportHandler(supabaseClient)
	uploadHandler := handlers.NewUploadHandler(supabaseClient)

	router := server.NewRouter(authHandler, reportHandler, uploadHandler)

	listener, port, err := server.ListenWithFallback(os.Getenv("PORT"), 20)
	if err != nil {
		log.Fatalf("server failed to find an available port: %v", err)
	}

	log.Printf("Server running on http://localhost:%s", port)
	if err := router.RunListener(listener); err != nil {
		log.Fatalf("server failed to start on :%s: %v", port, err)
	}
}
