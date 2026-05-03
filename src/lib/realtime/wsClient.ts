"use client";

import { tokenService } from "@/lib/tokenService";
import { getApiBaseUrl } from "@/lib/apiAsset";

export type RealtimeConnectionState = "idle" | "connecting" | "connected" | "disconnected";

export type RealtimePushEventName =
  | "tournament.participants.updated"
  | "tournament.bracket.updated"
  | "tournament.match.updated"
  | "tournament.updated"
  | "system.ping";

export type RealtimePushEvent = {
  event: RealtimePushEventName | string;
  payload?: unknown;
  createdAt?: string;
};

type Listener = (event: RealtimePushEvent) => void;
type StateListener = (state: RealtimeConnectionState) => void;

type OutgoingMessage = {
  action: "subscribe" | "unsubscribe";
  rooms: string[];
};

const PRIORITY_BY_EVENT: Record<string, number> = {
  "tournament.match.updated": 100,
  "tournament.bracket.updated": 90,
  "tournament.participants.updated": 85,
  "tournament.updated": 80,
  "system.ping": 1,
};

function resolveEventPriority(eventName: string): number {
  return PRIORITY_BY_EVENT[eventName] ?? 10;
}

function resolveWsUrl(): string | null {
  const configured = process.env.NEXT_PUBLIC_WS_URL?.trim();
  if (configured) return configured;

  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (apiBase) {
    return apiBase
      .replace(/^http:\/\//i, "ws://")
      .replace(/^https:\/\//i, "wss://")
      .replace(/\/$/, "") + "/ws";
  }

  // Keep parity with asset/API defaults to avoid accidentally targeting Next dev server origin.
  return getApiBaseUrl()
    .replace(/^http:\/\//i, "ws://")
    .replace(/^https:\/\//i, "wss://")
    .replace(/\/$/, "") + "/ws";
}

class RealtimeClient {
  private socket: WebSocket | null = null;
  private state: RealtimeConnectionState = "idle";
  private allListeners = new Set<Listener>();
  private stateListeners = new Set<StateListener>();
  private roomRefCount = new Map<string, number>();
  private pendingEvents: RealtimePushEvent[] = [];
  private processTimer: number | null = null;
  private reconnectTimer: number | null = null;
  private reconnectAttempts = 0;

  getState(): RealtimeConnectionState {
    return this.state;
  }

  onStateChange(listener: StateListener): () => void {
    this.stateListeners.add(listener);
    listener(this.state);
    return () => {
      this.stateListeners.delete(listener);
    };
  }

  connect(): void {
    if (typeof window === "undefined") return;
    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    const token = tokenService.get();
    if (!token) {
      if (process.env.NODE_ENV !== "production") {
        console.info("[ws] skip connect: no access token in localStorage");
      }
      this.disconnect();
      return;
    }

    const baseUrl = resolveWsUrl();
    if (!baseUrl) return;

    const url = new URL(baseUrl);
    url.searchParams.set("token", token);

    if (process.env.NODE_ENV !== "production") {
      console.info("[ws] connecting", url.toString());
    }

    this.setState("connecting");

    const ws = new WebSocket(url.toString());
    this.socket = ws;

    ws.onopen = () => {
      this.reconnectAttempts = 0;
      this.setState("connected");
      if (process.env.NODE_ENV !== "production") {
        console.info("[ws] connected");
      }
      this.sendSubscriptions();
    };

    ws.onmessage = (event) => {
      this.enqueueIncoming(event.data);
    };

    ws.onerror = () => {
      this.setState("disconnected");
      if (process.env.NODE_ENV !== "production") {
        console.info("[ws] error");
      }
    };

    ws.onclose = () => {
      this.socket = null;
      this.setState("disconnected");
      if (process.env.NODE_ENV !== "production") {
        console.info("[ws] closed");
      }
      this.scheduleReconnect();
    };
  }

  disconnect(): void {
    if (this.reconnectTimer != null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.processTimer != null) {
      window.clearTimeout(this.processTimer);
      this.processTimer = null;
    }

    if (this.socket) {
      this.socket.onopen = null;
      this.socket.onmessage = null;
      this.socket.onerror = null;
      this.socket.onclose = null;
      this.socket.close();
      this.socket = null;
    }

    this.pendingEvents = [];
    this.setState("idle");
  }

  subscribe(roomNames: string[], listener: Listener): () => void {
    const normalized = Array.from(
      new Set(roomNames.map((name) => name.trim()).filter(Boolean)),
    );

    this.allListeners.add(listener);

    const toSubscribe: string[] = [];
    normalized.forEach((roomName) => {
      const current = this.roomRefCount.get(roomName) ?? 0;
      this.roomRefCount.set(roomName, current + 1);
      if (current === 0) {
        toSubscribe.push(roomName);
      }
    });

    if (toSubscribe.length > 0) {
      this.send({ action: "subscribe", rooms: toSubscribe });
    }

    return () => {
      this.allListeners.delete(listener);

      const toUnsubscribe: string[] = [];
      normalized.forEach((roomName) => {
        const current = this.roomRefCount.get(roomName) ?? 0;
        if (current <= 1) {
          this.roomRefCount.delete(roomName);
          toUnsubscribe.push(roomName);
          return;
        }

        this.roomRefCount.set(roomName, current - 1);
      });

      if (toUnsubscribe.length > 0) {
        this.send({ action: "unsubscribe", rooms: toUnsubscribe });
      }
    };
  }

  private setState(next: RealtimeConnectionState): void {
    if (this.state === next) return;
    this.state = next;
    this.stateListeners.forEach((listener) => listener(next));
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer != null) return;

    const delay = Math.min(1000 * 2 ** this.reconnectAttempts, 15000);
    this.reconnectAttempts += 1;

    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  private sendSubscriptions(): void {
    const rooms = Array.from(this.roomRefCount.keys());
    if (rooms.length === 0) return;
    this.send({ action: "subscribe", rooms });
  }

  private send(message: OutgoingMessage): void {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) return;
    this.socket.send(JSON.stringify(message));
  }

  private enqueueIncoming(raw: unknown): void {
    let parsed: unknown = raw;

    if (typeof raw === "string") {
      try {
        parsed = JSON.parse(raw);
      } catch {
        return;
      }
    }

    if (!parsed || typeof parsed !== "object") return;

    const asEvent = parsed as { event?: unknown; payload?: unknown; createdAt?: unknown };
    const eventName = typeof asEvent.event === "string" ? asEvent.event : "";
    if (!eventName) return;

    const event: RealtimePushEvent = {
      event: eventName,
      payload: asEvent.payload,
      createdAt: typeof asEvent.createdAt === "string" ? asEvent.createdAt : undefined,
    };

    this.pendingEvents.push(event);

    if (this.processTimer != null) return;
    this.processTimer = window.setTimeout(() => {
      this.processTimer = null;
      this.flushQueue();
    }, 0);
  }

  private flushQueue(): void {
    const queue = [...this.pendingEvents];
    this.pendingEvents = [];

    queue
      .sort((left, right) => resolveEventPriority(right.event) - resolveEventPriority(left.event))
      .forEach((event) => {
        this.allListeners.forEach((listener) => listener(event));
      });
  }
}

export const realtimeClient = new RealtimeClient();
