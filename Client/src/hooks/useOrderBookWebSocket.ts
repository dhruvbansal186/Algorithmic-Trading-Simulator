import { useEffect, useRef } from "react";

export function useOrderBookWebSocket(symbol: string, onOrderBookUpdate: (data: any) => void) {
    const callbackRef = useRef(onOrderBookUpdate);
    useEffect(() => { callbackRef.current = onOrderBookUpdate; });

    useEffect(() => {
        const token = localStorage.getItem('access_token');
        if (!token) return;

        const wsUrl = `ws://localhost:8080/v1/ws?token=${token}`;
        const ws = new WebSocket(wsUrl);

        ws.onopen = () => {
            console.log(`OrderBook WS Connected for ${symbol}`);
            ws.send(JSON.stringify({ action: "subscribe", topic: `orderbook:${symbol}` }));
        };

        ws.onmessage = (event) => {
            try {
                const payload = JSON.parse(event.data);
                
                if (payload && typeof payload === 'object' && 'data' in payload) {
                    callbackRef.current({ topic: payload.topic, data: payload.data });
                    return;
                }

                callbackRef.current(payload);
                
            } catch (err) {
                console.error('Failed to parse orderbook WS message', err);
            }
        };

        return () => {
            if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
                ws.close();
                console.log(`OrderBook WS Closed for ${symbol}`);
            }
        };
    }, [symbol]); 
}
