package httpapi

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"webinar-demo-backend/internal/config"
)

func NewRouter(cfg config.Config, handler *Handler) *gin.Engine {
	router := gin.Default()
	router.Use(Cors(cfg.AppOrigin))

	api := router.Group("/api")
	{
		auth := api.Group("/auth")
		auth.POST("/register", handler.Register)
		auth.POST("/login", handler.Login)
		auth.POST("/logout", handler.Logout)
		auth.POST("/refresh", handler.Refresh)
		auth.GET("/me", handler.Me)

		api.GET("/products", handler.ListProducts)
		api.GET("/products/:id", handler.GetProduct)
		api.GET("/cart", handler.RequireAuth(), handler.GetCart)
		api.POST("/cart/add", handler.RequireAuth(), handler.AddToCart)
		api.POST("/cart/remove", handler.RequireAuth(), handler.RemoveFromCart)
		api.POST("/checkout", handler.RequireAuth(), handler.Checkout)
		api.GET("/orders", handler.RequireAuth(), handler.GetOrders)
		api.POST("/support", handler.CreateSupportRequest)
		api.POST("/upload/product-image", handler.UploadProductImage)
	}

	router.GET("/healthz", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok", "dbPath": cfg.DBPath})
	})

	return router
}
