/* eslint-disable react-hooks/refs */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useCallback, useMemo } from "react";

// Types for WebSocket messaging
interface ParsedMessage {
  sender_username: string;
  receiver_username: string;
  content: string;
  timestamp: string;
}

interface SocketEntry {
  ws: WebSocket;
  subscribers: Set<(data: ParsedMessage) => void>;
  connected: boolean;
}

type MessageHandler = (data: ParsedMessage) => void;

interface UseChatSocketReturn {
  subscribe: (handler: MessageHandler) => () => void;
  send: (payload: Record<string, any>) => void;
  connected: boolean;
}

// Module-level cache: one socket per username
const sockets: Record<string, SocketEntry> = {};

function parseIncoming(
  rawData: string,
  username: string
): ParsedMessage | null {
  // Try JSON first
  try {
    const obj = JSON.parse(rawData);
    return obj as ParsedMessage;
  } catch (e) {
    const messageText = rawData + "";
    // Try pattern "You to recipient: message" or "sender: message"
    const match = messageText.match(/^([^:]+):\s*(.+)$/);
    if (match) {
      const senderRaw = match[1].trim();
      const content = match[2].trim();
      let sender = senderRaw;
      let receiver = username; // default receiver is current user

      const youToMatch = senderRaw.match(/^You to\s+(.+)$/i);
      if (youToMatch) {
        // it's an outgoing echo: sender is current user, receiver is captured
        receiver = youToMatch[1].trim();
        sender = username;
      }

      return {
        sender_username: sender,
        receiver_username: receiver,
        content,
        timestamp: new Date().toISOString(),
      };
    }
  }
  // If we couldn't parse, return null
  return null;
}

function ensureSocket(username: string): SocketEntry | null {
  if (!username) return null;
  if (sockets[username]) return sockets[username];

  const baseWsUrl =
    process.env.NEXT_PUBLIC_FAST_API_BASE_WS_URL || "ws://localhost:8000";

  const wsUrl = `${baseWsUrl}/chat/ws/${encodeURIComponent(username)}`;
  const ws = new WebSocket(wsUrl);
  const entry: SocketEntry = {
    ws,
    subscribers: new Set(),
    connected: false,
  };

  ws.onopen = () => {
    entry.connected = true;
    console.debug("[useChatSocket] connected", username);
  };

  ws.onmessage = (event: MessageEvent<string>) => {
    const parsed = parseIncoming(event.data, username);
    if (!parsed) return;
    entry.subscribers.forEach((fn) => {
      try {
        fn(parsed);
      } catch (err) {
        console.error("[useChatSocket] subscriber error:", err);
      }
    });
  };

  ws.onclose = (ev: CloseEvent) => {
    entry.connected = false;
    console.debug(
      "[useChatSocket] socket closed",
      username,
      ev.code,
      ev.reason
    );
  };

  ws.onerror = (err: Event) => {
    console.error("[useChatSocket] socket error", username, err);
    entry.connected = false;
  };

  sockets[username] = entry;
  return entry;
}

export default function useChatSocket(username: string): UseChatSocketReturn {
  const socketRef = useRef<SocketEntry | null>(null);

  useEffect(() => {
    if (!username) return;
    socketRef.current = ensureSocket(username);
  }, [username]);

  const subscribe = useCallback(
    (handler: MessageHandler): (() => void) => {
      if (!username) return () => {};
      const entry = ensureSocket(username);
      if (!entry) return () => {};
      entry.subscribers.add(handler);
      // return unsubscribe
      return () => {
        entry.subscribers.delete(handler);
      };
    },
    [username]
  );

  const send = useCallback(
    (payload: Record<string, any>): void => {
      if (!username) throw new Error("no username");
      const entry = ensureSocket(username);
      if (!entry || !entry.ws) throw new Error("no socket");
      if (entry.ws.readyState !== WebSocket.OPEN) {
        throw new Error("socket not open");
      }
      entry.ws.send(JSON.stringify(payload));
    },
    [username]
  );

  const connected = useMemo(
    () =>
      !!(
        socketRef.current &&
        socketRef.current.ws &&
        socketRef.current.ws.readyState === WebSocket.OPEN
      ),
    [socketRef.current?.ws?.readyState]
  );

  return { subscribe, send, connected };
}
