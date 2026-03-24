package main

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"time"

	"github.com/coder/websocket"
	"github.com/go-chi/chi/v5"
)

// --------------------
// JSON Response Helper
// --------------------
func writeJSON(w http.ResponseWriter, status int, payload interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(payload)
}

// --------------------
// Routes
// --------------------
func pingHandler(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{
		"message": "ping",
	})
}

func healthHandler(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{
		"status": "ok",
		"time":   time.Now().Format(time.RFC3339),
	})
}

// --------------------
// WebSocket Handler
// --------------------
func wsHandler(w http.ResponseWriter, r *http.Request) {
	conn, err := websocket.Accept(w, r, &websocket.AcceptOptions{
		// Allow all origins (DEV ONLY — restrict in prod)
		InsecureSkipVerify: true,
	})
	if err != nil {
		log.Println("WS accept error:", err)
		return
	}
	defer conn.Close(websocket.StatusInternalError, "internal error")

	ctx := context.Background()

	log.Println("Client connected")

	for {
		// Read message
		_, msg, err := conn.Read(ctx)
		if err != nil {
			log.Println("Read error:", err)
			break
		}

		log.Printf("Received: %s\n", string(msg))

		// Echo back
		err = conn.Write(ctx, websocket.MessageText, msg)
		if err != nil {
			log.Println("Write error:", err)
			break
		}
	}

	conn.Close(websocket.StatusNormalClosure, "bye")
	log.Println("Client disconnected")
}

// --------------------
// Main
// --------------------
func main() {
	r := chi.NewRouter()

	// Routes
	r.Get("/ping", pingHandler)
	r.Get("/health", healthHandler)
	r.Get("/ws", wsHandler)

	server := &http.Server{
		Addr:         ":8080",
		Handler:      r,
		ReadTimeout:  5 * time.Second,
		WriteTimeout: 10 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	log.Println("Server running on http://localhost:8080")
	log.Fatal(server.ListenAndServe())
}