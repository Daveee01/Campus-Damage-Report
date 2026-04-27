package config

import (
	"fmt"
	"os"
	"strings"

	"github.com/joho/godotenv"
)

type Config struct {
	SupabaseURL        string
	SupabaseAnonKey    string
	SupabaseServiceKey string
	SupabaseSecretKey  string
	JWTSecret          []byte
}

func Load() (Config, error) {
	_ = godotenv.Overload()

	cfg := Config{
		SupabaseURL:        os.Getenv("SUPABASE_URL"),
		SupabaseAnonKey:    os.Getenv("SUPABASE_ANON_KEY"),
		SupabaseServiceKey: os.Getenv("SUPABASE_SERVICE_KEY"),
		SupabaseSecretKey:  os.Getenv("SUPABASE_SECRET_KEY"),
		JWTSecret:          []byte("campus-damage-report-secret-key-2024"),
	}

	if strings.TrimSpace(cfg.SupabaseURL) == "" {
		return Config{}, fmt.Errorf("missing SUPABASE_URL")
	}
	if strings.TrimSpace(cfg.SupabaseAnonKey) == "" {
		return Config{}, fmt.Errorf("missing SUPABASE_ANON_KEY")
	}

	return cfg, nil
}
