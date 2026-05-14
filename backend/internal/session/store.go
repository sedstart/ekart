package session

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"strconv"
	"strings"
	"time"
)

type Store struct {
	secret []byte
	ttl    time.Duration
}

type Claims struct {
	Subject string `json:"sub"`
	Email   string `json:"email"`
	Expiry  int64  `json:"exp"`
	Issued  int64  `json:"iat"`
}

func NewStore(secret string, ttl time.Duration) *Store {
	return &Store{
		secret: []byte(secret),
		ttl:    ttl,
	}
}

func (s *Store) Issue(userID int64, email string) (string, error) {
	header, err := json.Marshal(map[string]string{
		"alg": "HS256",
		"typ": "JWT",
	})
	if err != nil {
		return "", err
	}

	now := time.Now().UTC()
	claims, err := json.Marshal(Claims{
		Subject: strconv.FormatInt(userID, 10),
		Email:   email,
		Expiry:  now.Add(s.ttl).Unix(),
		Issued:  now.Unix(),
	})
	if err != nil {
		return "", err
	}

	unsigned := encodeSegment(header) + "." + encodeSegment(claims)
	signature := s.sign(unsigned)
	return unsigned + "." + encodeSegment(signature), nil
}

func (s *Store) Parse(token string) (Claims, error) {
	parts := strings.Split(token, ".")
	if len(parts) != 3 {
		return Claims{}, errors.New("invalid token format")
	}

	unsigned := parts[0] + "." + parts[1]
	expectedSignature := s.sign(unsigned)
	signature, err := decodeSegment(parts[2])
	if err != nil {
		return Claims{}, errors.New("invalid token signature")
	}
	if !hmac.Equal(signature, expectedSignature) {
		return Claims{}, errors.New("invalid token signature")
	}

	payload, err := decodeSegment(parts[1])
	if err != nil {
		return Claims{}, errors.New("invalid token payload")
	}

	var claims Claims
	if err := json.Unmarshal(payload, &claims); err != nil {
		return Claims{}, errors.New("invalid token payload")
	}
	if claims.Subject == "" || claims.Expiry == 0 {
		return Claims{}, errors.New("invalid token claims")
	}
	if time.Now().UTC().Unix() >= claims.Expiry {
		return Claims{}, errors.New("token expired")
	}

	return claims, nil
}

func encodeSegment(data []byte) string {
	return base64.RawURLEncoding.EncodeToString(data)
}

func decodeSegment(data string) ([]byte, error) {
	return base64.RawURLEncoding.DecodeString(data)
}

func (s *Store) sign(value string) []byte {
	mac := hmac.New(sha256.New, s.secret)
	mac.Write([]byte(value))
	return mac.Sum(nil)
}
