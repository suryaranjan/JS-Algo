/*This handles:

Connection states
Reconnection with exponential backoff
Random jitter
Maximum retries
Heartbeats
Cleanup
Stale callback prevention
Offline/online state
Message parsing
Manual disconnect
Send-before-connected protection*/

// src/websocket/useWebSocket.ts

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

type ConnectionState =
  | "idle"
  | "connecting"
  | "open"
  | "closing"
  | "closed"
  | "error";

type WebSocketOptions<T> = {
  url: string;
  protocols?: string | string[];
  enabled?: boolean;
  maxRetries?: number;
  heartbeatInterval?: number;
  parseMessage?: (event: MessageEvent) => T;
  onMessage?: (message: T) => void;
};

export function useWebSocket<T>({
  url,
  protocols,
  enabled = true,
  maxRetries = 8,
  heartbeatInterval = 30_000,
  parseMessage = (event) => JSON.parse(event.data) as T,
  onMessage,
}: WebSocketOptions<T>) {
  const socketRef = useRef<WebSocket | null>(null);
  const retryTimerRef = useRef<number | null>(null);
  const heartbeatTimerRef = useRef<number | null>(null);
  const retryCountRef = useRef(0);
  const manuallyClosedRef = useRef(false);
  const onMessageRef = useRef(onMessage);

  const [status, setStatus] =
    useState<ConnectionState>("idle");

  const [lastMessage, setLastMessage] = useState<T | null>(
    null,
  );

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  const clearTimers = useCallback(() => {
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }

    if (heartbeatTimerRef.current !== null) {
      window.clearInterval(heartbeatTimerRef.current);
      heartbeatTimerRef.current = null;
    }
  }, []);

  const disconnect = useCallback(() => {
    manuallyClosedRef.current = true;
    clearTimers();

    const socket = socketRef.current;

    if (
      socket &&
      (socket.readyState === WebSocket.OPEN ||
        socket.readyState === WebSocket.CONNECTING)
    ) {
      setStatus("closing");
      socket.close(1000, "Client closed connection");
    }

    socketRef.current = null;
    setStatus("closed");
  }, [clearTimers]);

  useEffect(() => {
    if (!enabled) {
      disconnect();
      return;
    }

    manuallyClosedRef.current = false;
    let disposed = false;

    function connect() {
      if (disposed || manuallyClosedRef.current) return;

      if (!navigator.onLine) {
        setStatus("closed");
        return;
      }

      const existingSocket = socketRef.current;

      if (
        existingSocket?.readyState === WebSocket.OPEN ||
        existingSocket?.readyState === WebSocket.CONNECTING
      ) {
        return;
      }

      setStatus("connecting");

      const socket = new WebSocket(url, protocols);
      socketRef.current = socket;

      socket.onopen = () => {
        if (disposed) return;

        retryCountRef.current = 0;
        setStatus("open");

        heartbeatTimerRef.current = window.setInterval(() => {
          if (socket.readyState === WebSocket.OPEN) {
            socket.send(
              JSON.stringify({
                type: "ping",
                timestamp: Date.now(),
              }),
            );
          }
        }, heartbeatInterval);
      };

      socket.onmessage = (event) => {
        try {
          const message = parseMessage(event);

          setLastMessage(message);
          onMessageRef.current?.(message);
        } catch (error) {
          console.error("Invalid WebSocket message", error);
        }
      };

      socket.onerror = (error) => {
        console.error("WebSocket error", error);
        setStatus("error");
      };

      socket.onclose = (event) => {
        if (heartbeatTimerRef.current !== null) {
          window.clearInterval(
            heartbeatTimerRef.current,
          );
          heartbeatTimerRef.current = null;
        }

        socketRef.current = null;

        if (
          disposed ||
          manuallyClosedRef.current ||
          event.code === 1000
        ) {
          setStatus("closed");
          return;
        }

        if (retryCountRef.current >= maxRetries) {
          setStatus("closed");
          return;
        }

        const attempt = retryCountRef.current++;

        const exponentialDelay = Math.min(
          1000 * 2 ** attempt,
          30_000,
        );

        const jitter = Math.random() * 500;
        const delay = exponentialDelay + jitter;

        retryTimerRef.current = window.setTimeout(
          connect,
          delay,
        );
      };
    }

    function handleOnline() {
      retryCountRef.current = 0;
      connect();
    }

    function handleOffline() {
      socketRef.current?.close(
        1001,
        "Browser went offline",
      );
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    connect();

    return () => {
      disposed = true;
      manuallyClosedRef.current = true;
      clearTimers();

      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);

      socketRef.current?.close(
        1000,
        "Component unmounted",
      );

      socketRef.current = null;
    };
  }, [
    url,
    protocols,
    enabled,
    maxRetries,
    heartbeatInterval,
    parseMessage,
    clearTimers,
    disconnect,
  ]);

  const send = useCallback((data: unknown) => {
    const socket = socketRef.current;

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      return false;
    }

    socket.send(
      typeof data === "string"
        ? data
        : JSON.stringify(data),
    );

    return true;
  }, []);

  return {
    status,
    lastMessage,
    send,
    disconnect,
  };
}


// Usage
type ChatMessage = {
  id: string;
  text: string;
  sender: string;
};

export function Chat() {
  const { status, lastMessage, send } =
    useWebSocket<ChatMessage>({
      url: "wss://your-server.example/ws",
      onMessage(message) {
        console.log("Received:", message);
      },
    });

  return (
    <section>
      <p>Status: {status}</p>
      <p>Latest message: {lastMessage?.text}</p>

      <button
        disabled={status !== "open"}
        onClick={() =>
          send({
            type: "chat-message",
            text: "Hello",
          })
        }
      >
        Send
      </button>
    </section>
  );
}


/*
WebSocket scenarios to mention
Authentication: prefer a secure cookie or short-lived connection token.
Reconnect: use exponential backoff and jitter.
Duplicate messages: assign every message an ID and deduplicate.
Ordering: use server sequence numbers.
Missed messages: reconnect using the last processed sequence number.
Heartbeat: detect half-open connections using ping/pong.
Backpressure: monitor socket.bufferedAmount.
Visibility: optionally reduce activity while the tab is hidden.
Cleanup: close the socket and clear timers on unmount.
React Strict Mode: ensure setup and cleanup are symmetrical. */