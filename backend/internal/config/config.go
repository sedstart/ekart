package config

import (
	"os"
	"strings"
	"time"
)

type Config struct {
	DBPath       string
	Port         string
	AppOrigin    string
	JWTSecret    string
	CookieDomain string
	CookieSecure bool
	SessionTTL   time.Duration
}

func Load() Config {
	return Config{
		DBPath:       envOrDefault("DB_PATH", "./webinar_demo.db"),
		Port:         envOrDefault("PORT", "8080"),
		AppOrigin:    envOrDefault("APP_ORIGIN", "http://localhost:5173"),
		JWTSecret:    envOrDefault("JWT_SECRET", "change-me-in-production"),
		CookieDomain: os.Getenv("COOKIE_DOMAIN"),
		CookieSecure: strings.EqualFold(envOrDefault("COOKIE_SECURE", "false"), "true"),
		SessionTTL:   durationOrDefault("SESSION_TTL", 7*24*time.Hour),
	}
}

func envOrDefault(key, fallback string) string {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}
	return value
}

func durationOrDefault(key string, fallback time.Duration) time.Duration {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}

	parsed, err := time.ParseDuration(value)
	if err != nil {
		return fallback
	}
	return parsed
}
