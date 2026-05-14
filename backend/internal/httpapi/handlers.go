package httpapi

import (
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"

	"webinar-demo-backend/internal/config"
	"webinar-demo-backend/internal/session"
	storepkg "webinar-demo-backend/internal/store"
)

const sessionCookieName = "ekart_session"

type Handler struct {
	config   config.Config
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

func NewHandler(cfg config.Config, store *storepkg.Store, sessions *session.Store) *Handler {
	return &Handler{
		config:   cfg,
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

	passwordHash, err := bcrypt.GenerateFromPassword([]byte(payload.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create user"})
		return
	}

	user, err := h.store.CreateUser(payload.Name, payload.Email, string(passwordHash))
	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE") {
			c.JSON(http.StatusConflict, gin.H{"error": "user already exists"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create user"})
		return
	}

	if err := h.issueSession(c, user); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create session"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"user": sanitizeUser(user)})
}

func (h *Handler) Login(c *gin.Context) {
	var payload authPayload
	if c.ShouldBindJSON(&payload) != nil || payload.Email == "" || payload.Password == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid login payload"})
		return
	}

	user, err := h.store.GetUserByEmail(payload.Email)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
		return
	}

	if !passwordMatches(user.Password, payload.Password) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
		return
	}

	if err := h.issueSession(c, user); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create session"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"user": sanitizeUser(user)})
}

func (h *Handler) Logout(c *gin.Context) {
	h.clearSessionCookie(c)
	c.JSON(http.StatusOK, gin.H{"message": "signed out"})
}

func (h *Handler) Refresh(c *gin.Context) {
	user, err := h.currentUser(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid session"})
		return
	}

	if err := h.issueSession(c, user); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create session"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"user": sanitizeUser(user)})
}

func (h *Handler) Me(c *gin.Context) {
	user, err := h.currentUser(c)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "not authenticated"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"user": sanitizeUser(user)})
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
	if currentUser, err := h.currentUser(c); err == nil {
		userID = &currentUser.ID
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

func (h *Handler) issueSession(c *gin.Context, user storepkg.User) error {
	token, err := h.sessions.Issue(user.ID, user.Email)
	if err != nil {
		return err
	}

	h.setSessionCookie(c, token)
	return nil
}

func (h *Handler) currentUser(c *gin.Context) (storepkg.User, error) {
	token, err := c.Cookie(sessionCookieName)
	if err != nil {
		return storepkg.User{}, err
	}

	claims, err := h.sessions.Parse(token)
	if err != nil {
		return storepkg.User{}, err
	}

	userID, err := strconv.ParseInt(claims.Subject, 10, 64)
	if err != nil {
		return storepkg.User{}, err
	}

	user, err := h.store.GetUserByID(userID)
	if err != nil {
		return storepkg.User{}, err
	}

	return user, nil
}

func (h *Handler) setSessionCookie(c *gin.Context, token string) {
	maxAge := int(h.config.SessionTTL / time.Second)
	c.SetSameSite(http.SameSiteLaxMode)
	c.SetCookie(sessionCookieName, token, maxAge, "/", h.config.CookieDomain, h.config.CookieSecure, true)
}

func (h *Handler) clearSessionCookie(c *gin.Context) {
	c.SetSameSite(http.SameSiteLaxMode)
	c.SetCookie(sessionCookieName, "", -1, "/", h.config.CookieDomain, h.config.CookieSecure, true)
}

func sanitizeUser(user storepkg.User) gin.H {
	return gin.H{
		"id":    user.ID,
		"name":  user.Name,
		"email": user.Email,
	}
}

func passwordMatches(storedPassword, providedPassword string) bool {
	return bcrypt.CompareHashAndPassword([]byte(storedPassword), []byte(providedPassword)) == nil
}
