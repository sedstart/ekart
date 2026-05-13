package main

import (
	"flag"
	"fmt"
	"log"
	"os"

	"webinar-demo-backend/internal/store"
)

func main() {
	count := flag.Int("count", 150, "number of products to seed")
	dbPath := flag.String("db", envOrDefault("DB_PATH", "./webinar_demo.db"), "sqlite database path")
	flag.Parse()

	if *count < 100 || *count > 200 {
		log.Fatal("count must be between 100 and 200")
	}

	appStore, err := store.Open(*dbPath)
	if err != nil {
		log.Fatal(err)
	}
	defer appStore.Close()

	if err := appStore.InitSchema(); err != nil {
		log.Fatal(err)
	}

	if err := appStore.SeedProducts(*count); err != nil {
		log.Fatal(err)
	}

	fmt.Printf("Seeded %d products into %s\n", *count, *dbPath)
}

func envOrDefault(key, fallback string) string {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}
	return value
}
