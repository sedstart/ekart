package main

import (
	"log"

	"webinar-demo-backend/internal/config"
	"webinar-demo-backend/internal/httpapi"
	"webinar-demo-backend/internal/session"
	"webinar-demo-backend/internal/store"
)

func main() {
	cfg := config.Load()

	appStore, err := store.Open(cfg.DBPath)
	if err != nil {
		log.Fatal(err)
	}
	defer appStore.Close()

	if err := appStore.InitSchema(); err != nil {
		log.Fatal(err)
	}

	sessions := session.NewStore(cfg.JWTSecret, cfg.SessionTTL)
	handler := httpapi.NewHandler(cfg, appStore, sessions)
	router := httpapi.NewRouter(cfg, handler)

	if err := router.Run(":" + cfg.Port); err != nil {
		log.Fatal(err)
	}
}
