package main

import (
	"context"
	"encoding/json"
	"log"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"syscall"
	"time"

	"github.com/GC-OpenSoft-2026/Algorithmic-Trading-Simulator/internal/config"
	"github.com/coder/websocket"
	"github.com/go-chi/chi/v5"

	"github.com/GC-OpenSoft-2026/Algorithmic-Trading-Simulator/internal/matching"
	"github.com/GC-OpenSoft-2026/Algorithmic-Trading-Simulator/internal/models"
)

// Global channels
var orderStream = make(chan models.Order, 1000)
var tradeStream = make(chan models.TradeMessage, 1000)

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

// handleOrder receives JSON from the user and pushes it into the Engine
func handleOrder(w http.ResponseWriter, r *http.Request) {
	var req models.Order
	
	// Parse the JSON body into our Order struct
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid JSON"})
		return
	}

	// Validate basic fields
	if req.ID == "" || req.Quantity <= 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing ID, Symbol, or Quantity"})
		return
	}

	// Push the order into the channel to be processed by the Engine
	orderStream <- req

	writeJSON(w, http.StatusAccepted, map[string]interface{}{
		"message":  "Order accepted into queue",
		"order_id": req.ID,
		"symbol":   req.Symbol,
		"status":   "QUEUED",
		"details":  req,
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

	cfg, err := config.LoadConfig()
	if err != nil {
		log.Fatal("Failed to load configuration:", err)
	}

	log.Println("Initializing the Backend...")

	// Initialize and Start the Matching Engine in the background
	engine := matching.NewEngine(orderStream, tradeStream)
	go engine.Start()

	//Start a simple background worker to log trades as they happen
	// (Later, this will be your WebSocket Broadcaster and Aggregator)
	go func() {
		for trade := range tradeStream {
			log.Printf("[TRADE STREAM] [%s] Match ID: %s & %s | Qty: %d | Price: ₹%.2f", 
				trade.Symbol, trade.MakerOrderID, trade.TakerOrderID, trade.Quantity, trade.Price)
		}
	}()

	// HTTP Route
	r := chi.NewRouter()

	// Routes
	r.Get("/ping", pingHandler)
	r.Get("/health", healthHandler)
	r.Get("/ws", wsHandler)

	// post route to test manual orders
	r.Post("/order", handleOrder)

	address := ":" + strconv.Itoa(cfg.Server.Port)

	server := &http.Server{
		Addr:         address,
		Handler:      r,
		ReadTimeout:  5 * time.Second,
		WriteTimeout: 10 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	done := make(chan os.Signal, 1)
	signal.Notify(done, os.Interrupt, syscall.SIGINT, syscall.SIGTERM)

	go func() {
		slog.Info("Server running on http://localhost" + address)
		log.Fatal(server.ListenAndServe())
	}()

	<-done
	slog.Info("Shutting down server...")

	ctx, cancel := context.WithTimeout(context.Background(), 5 * time.Second)
	defer cancel()

	err = server.Shutdown(ctx)

	if err != nil {
		slog.Error("Server shutdown error:", slog.String("error", err.Error()))
	}

	slog.Info("Server stopped gracefully")
}
