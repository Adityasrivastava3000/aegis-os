package hashing

import (
	"crypto/sha256"
	"encoding/hex"
	"io"
)

func GenerateSHA256(reader io.Reader) (string, error) {
	hasher := sha256.New()
	if _, err := io.Copy(hasher, reader); err != nil {
		return "", err
	}
	return hex.EncodeToString(hasher.Sum(nil)), nil
}

func VerifySHA256(reader io.Reader, expectedHash string) (bool, error) {
	hash, err := GenerateSHA256(reader)
	if err != nil {
		return false, err
	}
	return hash == expectedHash, nil
}
