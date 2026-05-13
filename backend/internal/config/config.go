package config

import "os"

type Config struct {
	DBPath string
	Port   string
}

func Load() Config {
	return Config{
		DBPath: envOrDefault("DB_PATH", "./webinar_demo.db"),
		Port:   envOrDefault("PORT", "8080"),
	}
}

func envOrDefault(key, fallback string) string {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}
	return value
}
