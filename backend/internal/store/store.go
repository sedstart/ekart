package store

import (
	"database/sql"
	"errors"
	"fmt"
	"math/rand"
	"strings"
	"time"

	_ "modernc.org/sqlite"
)

type Store struct {
	db *sql.DB
}

type User struct {
	ID       int64  `json:"id"`
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"-"`
}

type Product struct {
	ID          int     `json:"id"`
	Name        string  `json:"name"`
	Category    string  `json:"category"`
	Description string  `json:"description"`
	Price       float64 `json:"price"`
	Inventory   int     `json:"inventory"`
	Rating      float64 `json:"rating"`
}

type CartItem struct {
	ProductID int     `json:"productId"`
	Name      string  `json:"name"`
	Quantity  int     `json:"quantity"`
	Price     float64 `json:"price"`
}

type Cart struct {
	Items    []CartItem `json:"items"`
	Subtotal float64    `json:"subtotal"`
}

type Order struct {
	ID        string    `json:"id"`
	UserID    int64     `json:"userId"`
	ItemCount int       `json:"itemCount"`
	Total     float64   `json:"total"`
	Status    string    `json:"status"`
	CreatedAt time.Time `json:"createdAt"`
}

type SupportRequest struct {
	ID        string    `json:"id"`
	UserID    *int64    `json:"userId,omitempty"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	Topic     string    `json:"topic"`
	Message   string    `json:"message"`
	Status    string    `json:"status"`
	CreatedAt time.Time `json:"createdAt"`
}

type ProductPage struct {
	Products []Product `json:"products"`
	Page     int       `json:"page"`
	Limit    int       `json:"limit"`
	Total    int       `json:"total"`
	HasMore  bool      `json:"hasMore"`
}

type ProductFilters struct {
	Search   string
	Category string
	Brand    string
	MinPrice float64
	MaxPrice float64
	Sort     string
}

func Open(path string) (*Store, error) {
	db, err := sql.Open("sqlite", path)
	if err != nil {
		return nil, err
	}

	db.SetMaxOpenConns(1)
	return &Store{db: db}, nil
}

func (s *Store) Close() error {
	return s.db.Close()
}

func (s *Store) InitSchema() error {
	schema := `
	PRAGMA journal_mode = WAL;

	CREATE TABLE IF NOT EXISTS users (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL,
		email TEXT NOT NULL UNIQUE,
		password TEXT NOT NULL,
		created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS products (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL,
		category TEXT NOT NULL,
		description TEXT NOT NULL,
		price REAL NOT NULL,
		inventory INTEGER NOT NULL,
		rating REAL NOT NULL,
		created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS cart_items (
		user_id INTEGER NOT NULL,
		product_id INTEGER NOT NULL,
		quantity INTEGER NOT NULL,
		PRIMARY KEY (user_id, product_id),
		FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
		FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
	);

	CREATE TABLE IF NOT EXISTS orders (
		id TEXT PRIMARY KEY,
		user_id INTEGER NOT NULL,
		item_count INTEGER NOT NULL,
		total REAL NOT NULL,
		status TEXT NOT NULL,
		shipping_address TEXT NOT NULL,
		payment_method TEXT NOT NULL,
		created_at DATETIME NOT NULL,
		FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
	);

	CREATE TABLE IF NOT EXISTS support_requests (
		id TEXT PRIMARY KEY,
		user_id INTEGER,
		name TEXT NOT NULL,
		email TEXT NOT NULL,
		topic TEXT NOT NULL,
		message TEXT NOT NULL,
		status TEXT NOT NULL,
		created_at DATETIME NOT NULL,
		FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
	);
	`

	_, err := s.db.Exec(schema)
	return err
}

func (s *Store) CreateUser(name, email, password string) (User, error) {
	result, err := s.db.Exec(
		`INSERT INTO users (name, email, password) VALUES (?, ?, ?)`,
		name, strings.ToLower(email), password,
	)
	if err != nil {
		return User{}, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return User{}, err
	}

	return User{ID: id, Name: name, Email: strings.ToLower(email), Password: password}, nil
}

func (s *Store) GetUserByEmail(email string) (User, error) {
	var user User
	err := s.db.QueryRow(
		`SELECT id, name, email, password FROM users WHERE email = ?`,
		strings.ToLower(email),
	).Scan(&user.ID, &user.Name, &user.Email, &user.Password)
	return user, err
}

func (s *Store) GetUserByID(id int64) (User, error) {
	var user User
	err := s.db.QueryRow(
		`SELECT id, name, email, password FROM users WHERE id = ?`,
		id,
	).Scan(&user.ID, &user.Name, &user.Email, &user.Password)
	return user, err
}

func (s *Store) CountProducts() (int, error) {
	var total int
	if err := s.db.QueryRow(`SELECT count(*) FROM products`).Scan(&total); err != nil {
		return 0, err
	}
	return total, nil
}

func (s *Store) ListProducts(filters ProductFilters, page, limit int) (ProductPage, error) {
	if page < 1 {
		page = 1
	}
	if limit < 1 {
		limit = 12
	}
	offset := (page - 1) * limit

	countQuery := `
		SELECT count(*)
		FROM products
		WHERE (? = '' OR lower(name || ' ' || description) LIKE '%' || lower(?) || '%')
		  AND (? = '' OR lower(category) = lower(?))
		  AND (? = '' OR lower(name) LIKE lower(?) || '%')
		  AND (? <= 0 OR price >= ?)
		  AND (? <= 0 OR price <= ?)
	`

	var total int
	if err := s.db.QueryRow(
		countQuery,
		filters.Search,
		filters.Search,
		filters.Category,
		filters.Category,
		filters.Brand,
		filters.Brand,
		filters.MinPrice,
		filters.MinPrice,
		filters.MaxPrice,
		filters.MaxPrice,
	).Scan(&total); err != nil {
		return ProductPage{}, err
	}

	sortClause := productSortClause(filters.Sort)

	query := `
		SELECT id, name, category, description, price, inventory, rating
		FROM products
		WHERE (? = '' OR lower(name || ' ' || description) LIKE '%' || lower(?) || '%')
		  AND (? = '' OR lower(category) = lower(?))
		  AND (? = '' OR lower(name) LIKE lower(?) || '%')
		  AND (? <= 0 OR price >= ?)
		  AND (? <= 0 OR price <= ?)
		ORDER BY ` + sortClause + `
		LIMIT ? OFFSET ?
	`

	rows, err := s.db.Query(
		query,
		filters.Search,
		filters.Search,
		filters.Category,
		filters.Category,
		filters.Brand,
		filters.Brand,
		filters.MinPrice,
		filters.MinPrice,
		filters.MaxPrice,
		filters.MaxPrice,
		limit,
		offset,
	)
	if err != nil {
		return ProductPage{}, err
	}
	defer rows.Close()

	products := make([]Product, 0)
	for rows.Next() {
		var product Product
		if err := rows.Scan(
			&product.ID,
			&product.Name,
			&product.Category,
			&product.Description,
			&product.Price,
			&product.Inventory,
			&product.Rating,
		); err != nil {
			return ProductPage{}, err
		}
		products = append(products, product)
	}

	if err := rows.Err(); err != nil {
		return ProductPage{}, err
	}

	return ProductPage{
		Products: products,
		Page:     page,
		Limit:    limit,
		Total:    total,
		HasMore:  offset+len(products) < total,
	}, nil
}

func productSortClause(sort string) string {
	switch strings.ToLower(sort) {
	case "price_asc":
		return "price ASC, id ASC"
	case "price_desc":
		return "price DESC, id DESC"
	case "rating_desc":
		return "rating DESC, id DESC"
	case "newest":
		return "id DESC"
	default:
		return "rating DESC, id DESC"
	}
}

func (s *Store) GetProduct(id int) (Product, error) {
	var product Product
	err := s.db.QueryRow(
		`SELECT id, name, category, description, price, inventory, rating FROM products WHERE id = ?`,
		id,
	).Scan(
		&product.ID,
		&product.Name,
		&product.Category,
		&product.Description,
		&product.Price,
		&product.Inventory,
		&product.Rating,
	)
	return product, err
}

func (s *Store) GetCart(userID int64) (Cart, error) {
	rows, err := s.db.Query(`
		SELECT p.id, p.name, ci.quantity, p.price
		FROM cart_items ci
		JOIN products p ON p.id = ci.product_id
		WHERE ci.user_id = ?
		ORDER BY p.id
	`, userID)
	if err != nil {
		return Cart{}, err
	}
	defer rows.Close()

	items := make([]CartItem, 0)
	subtotal := 0.0
	for rows.Next() {
		var item CartItem
		if err := rows.Scan(&item.ProductID, &item.Name, &item.Quantity, &item.Price); err != nil {
			return Cart{}, err
		}
		subtotal += item.Price * float64(item.Quantity)
		items = append(items, item)
	}

	return Cart{Items: items, Subtotal: subtotal}, rows.Err()
}

func (s *Store) AddToCart(userID int64, productID, quantity int) (Cart, error) {
	if _, err := s.GetProduct(productID); err != nil {
		return Cart{}, errors.New("product not found")
	}

	_, err := s.db.Exec(`
		INSERT INTO cart_items (user_id, product_id, quantity)
		VALUES (?, ?, ?)
		ON CONFLICT(user_id, product_id) DO UPDATE SET quantity = quantity + excluded.quantity
	`, userID, productID, quantity)
	if err != nil {
		return Cart{}, err
	}

	return s.GetCart(userID)
}

func (s *Store) RemoveFromCart(userID int64, productID, quantity int) (Cart, error) {
	tx, err := s.db.Begin()
	if err != nil {
		return Cart{}, err
	}
	defer tx.Rollback()

	var current int
	err = tx.QueryRow(`SELECT quantity FROM cart_items WHERE user_id = ? AND product_id = ?`, userID, productID).Scan(&current)
	if err == sql.ErrNoRows {
		if err := tx.Commit(); err != nil {
			return Cart{}, err
		}
		return s.GetCart(userID)
	}
	if err != nil {
		return Cart{}, err
	}

	if current <= quantity {
		if _, err := tx.Exec(`DELETE FROM cart_items WHERE user_id = ? AND product_id = ?`, userID, productID); err != nil {
			return Cart{}, err
		}
	} else {
		if _, err := tx.Exec(`UPDATE cart_items SET quantity = quantity - ? WHERE user_id = ? AND product_id = ?`, quantity, userID, productID); err != nil {
			return Cart{}, err
		}
	}

	if err := tx.Commit(); err != nil {
		return Cart{}, err
	}

	return s.GetCart(userID)
}

func (s *Store) Checkout(userID int64, shippingAddress, paymentMethod string) (Order, Cart, error) {
	cart, err := s.GetCart(userID)
	if err != nil {
		return Order{}, Cart{}, err
	}
	if len(cart.Items) == 0 {
		return Order{}, Cart{}, errors.New("cart is empty")
	}

	tx, err := s.db.Begin()
	if err != nil {
		return Order{}, Cart{}, err
	}
	defer tx.Rollback()

	order := Order{
		ID:        fmt.Sprintf("ord-%d-%d", userID, time.Now().UnixMilli()),
		UserID:    userID,
		ItemCount: len(cart.Items),
		Total:     cart.Subtotal,
		Status:    "confirmed",
		CreatedAt: time.Now().UTC(),
	}

	_, err = tx.Exec(`
		INSERT INTO orders (id, user_id, item_count, total, status, shipping_address, payment_method, created_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?)
	`, order.ID, userID, order.ItemCount, order.Total, order.Status, shippingAddress, paymentMethod, order.CreatedAt)
	if err != nil {
		return Order{}, Cart{}, err
	}

	if _, err := tx.Exec(`DELETE FROM cart_items WHERE user_id = ?`, userID); err != nil {
		return Order{}, Cart{}, err
	}

	if err := tx.Commit(); err != nil {
		return Order{}, Cart{}, err
	}

	return order, Cart{}, nil
}

func (s *Store) ListOrders(userID int64) ([]Order, error) {
	rows, err := s.db.Query(`
		SELECT id, user_id, item_count, total, status, created_at
		FROM orders
		WHERE user_id = ?
		ORDER BY datetime(created_at) DESC
	`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	orders := make([]Order, 0)
	for rows.Next() {
		var order Order
		if err := rows.Scan(&order.ID, &order.UserID, &order.ItemCount, &order.Total, &order.Status, &order.CreatedAt); err != nil {
			return nil, err
		}
		orders = append(orders, order)
	}

	return orders, rows.Err()
}

func (s *Store) CreateSupportRequest(userID *int64, name, email, topic, message string) (SupportRequest, error) {
	request := SupportRequest{
		ID:        fmt.Sprintf("sup-%d", time.Now().UnixMilli()),
		UserID:    userID,
		Name:      strings.TrimSpace(name),
		Email:     strings.ToLower(strings.TrimSpace(email)),
		Topic:     strings.TrimSpace(topic),
		Message:   strings.TrimSpace(message),
		Status:    "open",
		CreatedAt: time.Now().UTC(),
	}

	var nullableUserID any
	if userID != nil {
		nullableUserID = *userID
	}

	_, err := s.db.Exec(`
		INSERT INTO support_requests (id, user_id, name, email, topic, message, status, created_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?)
	`, request.ID, nullableUserID, request.Name, request.Email, request.Topic, request.Message, request.Status, request.CreatedAt)
	if err != nil {
		return SupportRequest{}, err
	}

	return request, nil
}

type productSeedTemplate struct {
	Category    string
	Brand       string
	Models      []string
	Descriptors []string
	PriceMin    float64
	PriceMax    float64
}

func (s *Store) SeedProducts(count int) error {
	if count < 1 {
		return errors.New("count must be at least 1")
	}

	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if _, err := tx.Exec(`DELETE FROM products`); err != nil {
		return err
	}

	rng := rand.New(rand.NewSource(time.Now().UnixNano()))
	statement, err := tx.Prepare(`
		INSERT INTO products (name, category, description, price, inventory, rating)
		VALUES (?, ?, ?, ?, ?, ?)
	`)
	if err != nil {
		return err
	}
	defer statement.Close()

	templates := realisticProductTemplates()

	for i := 0; i < count; i++ {
		template := templates[i%len(templates)]
		name := buildRealisticProductName(rng, template, i)
		description := buildRealisticProductDescription(rng, template, name)
		price := template.PriceMin + rng.Float64()*(template.PriceMax-template.PriceMin)
		inventory := 5 + rng.Intn(120)
		rating := 3.6 + rng.Float64()*1.4

		if _, err := statement.Exec(name, template.Category, description, round2(price), inventory, round1(rating)); err != nil {
			return err
		}
	}

	return tx.Commit()
}

func realisticProductTemplates() []productSeedTemplate {
	return []productSeedTemplate{
		{
			Category:    "keyboards",
			Brand:       "Keychron",
			Models:      []string{"K2 Pro Wireless Mechanical Keyboard", "K8 Pro Wireless Mechanical Keyboard", "Q1 Max Wireless Custom Keyboard", "V1 Max Wireless Mechanical Keyboard", "Lemokey P1 Wireless Mechanical Keyboard"},
			Descriptors: []string{"aluminum frame", "RGB backlight", "gasket mount", "macOS and Windows support"},
			PriceMin:    79,
			PriceMax:    229,
		},
		{
			Category:    "keyboards",
			Brand:       "Logitech",
			Models:      []string{"MX Keys S Wireless Keyboard", "POP Keys Wireless Mechanical Keyboard", "G915 X Lightspeed Wireless Gaming Keyboard", "Pebble Keys 2 K380s Bluetooth Keyboard"},
			Descriptors: []string{"multi-device pairing", "low-profile switches", "smart illumination", "USB-C charging"},
			PriceMin:    49,
			PriceMax:    249,
		},
		{
			Category:    "mice",
			Brand:       "Logitech",
			Models:      []string{"MX Master 3S Wireless Mouse", "MX Anywhere 3S Compact Performance Mouse", "G Pro X Superlight 2 Wireless Gaming Mouse", "Lift Vertical Ergonomic Mouse"},
			Descriptors: []string{"quiet clicks", "high-precision sensor", "USB-C charging", "multi-device pairing"},
			PriceMin:    39,
			PriceMax:    179,
		},
		{
			Category:    "mice",
			Brand:       "Razer",
			Models:      []string{"DeathAdder V3 Wireless Gaming Mouse", "Basilisk V3 Pro Wireless Gaming Mouse", "Pro Click Mini Portable Wireless Mouse", "Viper V3 HyperSpeed Esports Mouse"},
			Descriptors: []string{"optical switches", "low-latency wireless", "ergonomic shell", "customizable buttons"},
			PriceMin:    49,
			PriceMax:    199,
		},
		{
			Category:    "monitors",
			Brand:       "Dell",
			Models:      []string{"UltraSharp U2723QE 27-inch 4K USB-C Monitor", "P3424WE 34-inch Curved USB-C Monitor", "S2722QC 27-inch 4K USB-C Monitor", "Alienware AW3423DWF OLED Gaming Monitor"},
			Descriptors: []string{"USB-C hub", "wide color coverage", "height-adjustable stand", "thin bezels"},
			PriceMin:    249,
			PriceMax:    1099,
		},
		{
			Category:    "monitors",
			Brand:       "LG",
			Models:      []string{"UltraFine 32UN650 4K IPS Monitor", "UltraGear 27GR95QE OLED Gaming Monitor", "MyView Smart Monitor 32SR85U", "34WN80C-B UltraWide Monitor"},
			Descriptors: []string{"HDR support", "USB-C connectivity", "high refresh rate", "color calibrated panel"},
			PriceMin:    229,
			PriceMax:    1199,
		},
		{
			Category:    "audio",
			Brand:       "Sony",
			Models:      []string{"WH-1000XM5 Wireless Noise Cancelling Headphones", "INZONE H9 Wireless Gaming Headset", "LinkBuds S Noise Cancelling Earbuds", "SRS-XG300 Portable Bluetooth Speaker"},
			Descriptors: []string{"active noise cancellation", "all-day comfort", "Bluetooth multipoint", "clear voice pickup"},
			PriceMin:    79,
			PriceMax:    399,
		},
		{
			Category:    "audio",
			Brand:       "Audio-Technica",
			Models:      []string{"ATH-M50xBT2 Bluetooth Studio Headphones", "AT2040USB Hypercardioid USB Microphone", "AT2020USB-XP Streaming Microphone", "ATH-G1WL Wireless Gaming Headset"},
			Descriptors: []string{"broadcast-style tuning", "low-latency monitoring", "studio-inspired sound", "USB plug-and-play"},
			PriceMin:    89,
			PriceMax:    299,
		},
		{
			Category:    "accessories",
			Brand:       "Anker",
			Models:      []string{"Prime 240W USB-C to USB-C Cable", "PowerExpand 8-in-1 USB-C Hub", "MagGo 3-in-1 Wireless Charging Stand", "575 USB-C Docking Station"},
			Descriptors: []string{"fast charging", "desktop-ready ports", "travel-friendly build", "clean cable management"},
			PriceMin:    19,
			PriceMax:    299,
		},
		{
			Category:    "video",
			Brand:       "Logitech",
			Models:      []string{"Brio 4K Webcam", "MX Brio Ultra HD 4K Webcam", "StreamCam Full HD Webcam", "C920s Pro HD Webcam"},
			Descriptors: []string{"auto-exposure", "sharp low-light image", "dual noise-reduction mics", "privacy shutter"},
			PriceMin:    59,
			PriceMax:    249,
		},
		{
			Category:    "networking",
			Brand:       "TP-Link",
			Models:      []string{"Archer AX55 Wi-Fi 6 Router", "Deco X55 Mesh Wi-Fi System", "Archer BE550 Wi-Fi 7 Router", "Deco XE75 Pro Tri-Band Mesh Router"},
			Descriptors: []string{"whole-home coverage", "multi-gig networking", "easy app setup", "stable streaming performance"},
			PriceMin:    89,
			PriceMax:    499,
		},
		{
			Category:    "storage",
			Brand:       "Samsung",
			Models:      []string{"T7 Shield Portable SSD", "990 Pro NVMe SSD", "980 NVMe SSD", "870 EVO SATA SSD"},
			Descriptors: []string{"fast sequential speeds", "shock-resistant shell", "creator-ready performance", "compact portable design"},
			PriceMin:    49,
			PriceMax:    349,
		},
		{
			Category:    "office",
			Brand:       "Branch",
			Models:      []string{"Ergonomic Chair Pro", "Daily Chair", "Verve Chair", "Softside Chair"},
			Descriptors: []string{"lumbar support", "breathable backrest", "adjustable armrests", "all-day seat comfort"},
			PriceMin:    229,
			PriceMax:    799,
		},
	}
}

func buildRealisticProductName(rng *rand.Rand, template productSeedTemplate, index int) string {
	model := template.Models[rng.Intn(len(template.Models))]

	if index%3 == 0 {
		return fmt.Sprintf("%s %s", template.Brand, model)
	}

	colorOrEdition := []string{"Graphite", "Matte Black", "Silver", "Midnight", "Arctic White", "Space Gray"}[rng.Intn(6)]
	return fmt.Sprintf("%s %s - %s", template.Brand, model, colorOrEdition)
}

func buildRealisticProductDescription(rng *rand.Rand, template productSeedTemplate, name string) string {
	descriptorA := template.Descriptors[rng.Intn(len(template.Descriptors))]
	descriptorB := template.Descriptors[rng.Intn(len(template.Descriptors))]
	for descriptorA == descriptorB && len(template.Descriptors) > 1 {
		descriptorB = template.Descriptors[rng.Intn(len(template.Descriptors))]
	}

	descriptionStarts := []string{
		"Designed for modern desks,",
		"Built for daily productivity,",
		"Made for creators and professionals,",
		"Optimized for work and play,",
	}

	return fmt.Sprintf(
		"%s %s combines %s with %s for a polished, reliable setup.",
		descriptionStarts[rng.Intn(len(descriptionStarts))],
		name,
		descriptorA,
		descriptorB,
	)
}

func round1(value float64) float64 {
	return float64(int(value*10+0.5)) / 10
}

func round2(value float64) float64 {
	return float64(int(value*100+0.5)) / 100
}
