package session

import "sync"

type Store struct {
	mu          sync.RWMutex
	tokenToUser map[string]int64
}

func NewStore() *Store {
	return &Store{
		tokenToUser: map[string]int64{},
	}
}

func (s *Store) Set(token string, userID int64) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.tokenToUser[token] = userID
}

func (s *Store) Get(token string) (int64, bool) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	userID, ok := s.tokenToUser[token]
	return userID, ok
}
