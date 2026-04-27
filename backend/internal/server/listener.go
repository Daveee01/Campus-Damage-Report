package server

import (
	"fmt"
	"net"
	"strconv"
)

func ListenWithFallback(preferredPort string, maxAttempts int) (net.Listener, string, error) {
	if preferredPort == "" {
		preferredPort = "8080"
	}

	startPort, err := strconv.Atoi(preferredPort)
	if err != nil {
		listener, listenErr := net.Listen("tcp", ":"+preferredPort)
		if listenErr != nil {
			return nil, "", listenErr
		}
		return listener, preferredPort, nil
	}

	if maxAttempts < 1 {
		maxAttempts = 1
	}

	for i := 0; i < maxAttempts; i++ {
		port := strconv.Itoa(startPort + i)
		listener, listenErr := net.Listen("tcp", ":"+port)
		if listenErr == nil {
			return listener, port, nil
		}
	}

	return nil, "", fmt.Errorf("no available port found starting at %s", preferredPort)
}
