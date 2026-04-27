package services

import (
	"strings"
	"time"

	"campus-damage-report/internal/models"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

func VerifyPassword(storedPassword, inputPassword string) bool {
	if err := bcrypt.CompareHashAndPassword([]byte(storedPassword), []byte(inputPassword)); err == nil {
		return true
	}

	if !strings.HasPrefix(storedPassword, "$2") {
		return storedPassword == inputPassword
	}

	return false
}

func GenerateToken(user models.User, jwtSecret []byte) (string, error) {
	claims := jwt.MapClaims{
		"user_id": user.ID,
		"nim":     user.NIM,
		"name":    user.Name,
		"role":    user.Role,
		"exp":     time.Now().Add(24 * time.Hour).Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(jwtSecret)
}
