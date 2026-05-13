package httpapi

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"

	"webinar-demo-backend/internal/session"
	storepkg "webinar-demo-backend/internal/store"
)

type Handler struct {
	store    *storepkg.Store
	sessions *session.Store
}

type authPayload struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

type cartPayload struct {
	ProductID int `json:"productId"`
	Quantity  int `json:"quantity"`
}

type checkoutPayload struct {
	ShippingAddress string `json:"shippingAddress"`
	PaymentMethod   string `json:"paymentMethod"`
}

type supportPayload struct {
	Name    string `json:"name"`
	Email   string `json:"email"`
	Topic   string `json:"topic"`
	Message string `json:"message"`
}

func NewHandler(store *storepkg.Store, sessions *session.Store) *Handler {
	return &Handler{
		store:    store,
		sessions: sessions,
	}
}

func (h *Handler) Register(c *gin.Context) {
	var payload authPayload
	if c.ShouldBindJSON(&payload) != nil || payload.Name == "" || payload.Email == "" || payload.Password == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "name, email, and password are required"})
		return
	}

	user, err := h.store.CreateUser(payload.Name, payload.Email, payload.Password)
	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE") {
			c.JSON(http.StatusConflict, gin.H{"error": "user already exists"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create user"})
		return
	}

	h.issueTokens(c, user)
}

func (h *Handler) Login(c *gin.Context) {
	var payload authPayload
	if c.ShouldBindJSON(&payload) != nil || payload.Email == "" || payload.Password == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid login payload"})
		return
	}

	user, err := h.store.GetUserByEmail(payload.Email)
	if err != nil || user.Password != payload.Password {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
		return
	}

	h.issueTokens(c, user)
}

func (h *Handler) Refresh(c *gin.Context) {
	var body struct {
		RefreshToken string `json:"refreshToken"`
	}
	if c.ShouldBindJSON(&body) != nil || body.RefreshToken == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "refreshToken is required"})
		return
	}

	email := strings.TrimPrefix(body.RefreshToken, "refresh-")
	user, err := h.store.GetUserByEmail(email)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid refresh token"})
		return
	}

	h.issueTokens(c, user)
}

func (h *Handler) ListProducts(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "12"))
	minPrice, _ := strconv.ParseFloat(c.DefaultQuery("minPrice", "0"), 64)
	maxPrice, _ := strconv.ParseFloat(c.DefaultQuery("maxPrice", "0"), 64)

	products, err := h.store.ListProducts(storepkg.ProductFilters{
		Search:   c.Query("search"),
		Category: c.Query("category"),
		Brand:    c.Query("brand"),
		MinPrice: minPrice,
		MaxPrice: maxPrice,
		Sort:     c.DefaultQuery("sort", "relevance"),
	}, page, limit)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load products"})
		return
	}

	c.JSON(http.StatusOK, products)
}

func (h *Handler) GetProduct(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid product id"})
		return
	}

	product, err := h.store.GetProduct(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "product not found"})
		return
	}

	c.JSON(http.StatusOK, product)
}

func (h *Handler) GetCart(c *gin.Context) {
	cart, err := h.store.GetCart(c.MustGet("userID").(int64))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load cart"})
		return
	}

	c.JSON(http.StatusOK, cart)
}

func (h *Handler) AddToCart(c *gin.Context) {
	var payload cartPayload
	if c.ShouldBindJSON(&payload) != nil || payload.ProductID == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "productId is required"})
		return
	}
	if payload.Quantity <= 0 {
		payload.Quantity = 1
	}

	cart, err := h.store.AddToCart(c.MustGet("userID").(int64), payload.ProductID, payload.Quantity)
	if err != nil {
		if strings.Contains(err.Error(), "product not found") {
			c.JSON(http.StatusNotFound, gin.H{"error": "product not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to add item to cart"})
		return
	}

	c.JSON(http.StatusOK, cart)
}

func (h *Handler) RemoveFromCart(c *gin.Context) {
	var payload cartPayload
	if c.ShouldBindJSON(&payload) != nil || payload.ProductID == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "productId is required"})
		return
	}
	if payload.Quantity <= 0 {
		payload.Quantity = 1
	}

	cart, err := h.store.RemoveFromCart(c.MustGet("userID").(int64), payload.ProductID, payload.Quantity)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update cart"})
		return
	}

	c.JSON(http.StatusOK, cart)
}

func (h *Handler) Checkout(c *gin.Context) {
	var payload checkoutPayload
	if c.ShouldBindJSON(&payload) != nil || payload.ShippingAddress == "" || payload.PaymentMethod == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "shippingAddress and paymentMethod are required"})
		return
	}

	order, cart, err := h.store.Checkout(c.MustGet("userID").(int64), payload.ShippingAddress, payload.PaymentMethod)
	if err != nil {
		if strings.Contains(err.Error(), "cart is empty") {
			c.JSON(http.StatusBadRequest, gin.H{"error": "cart is empty"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to checkout"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"order": order,
		"cart":  cart,
	})
}

func (h *Handler) GetOrders(c *gin.Context) {
	orders, err := h.store.ListOrders(c.MustGet("userID").(int64))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load orders"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"orders": orders})
}

func (h *Handler) CreateSupportRequest(c *gin.Context) {
	var payload supportPayload
	if c.ShouldBindJSON(&payload) != nil || payload.Name == "" || payload.Email == "" || payload.Topic == "" || payload.Message == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "name, email, topic, and message are required"})
		return
	}

	var userID *int64
	if authorization := c.GetHeader("Authorization"); authorization != "" {
		if sessionUserID, ok := h.sessions.Get(authorization); ok {
			userID = &sessionUserID
		}
	}

	request, err := h.store.CreateSupportRequest(userID, payload.Name, payload.Email, payload.Topic, payload.Message)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create support request"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"ticket":  request,
		"message": "Support request received",
	})
}

func (h *Handler) UploadProductImage(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"message": "Upload endpoint stubbed for webinar scenarios."})
}

func (h *Handler) issueTokens(c *gin.Context, user storepkg.User) {
	token := "token-" + user.Email
	refreshToken := "refresh-" + user.Email
	h.sessions.Set(token, user.ID)

	c.JSON(http.StatusOK, gin.H{
		"token":        token,
		"refreshToken": refreshToken,
		"user":         user,
	})
}
