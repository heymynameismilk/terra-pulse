import type { ConnectionStatus } from "@/shared/geo";

interface SocketHandlers {
  onMessage: (data: unknown) => void;
  onStatus?: (status: ConnectionStatus) => void;
}

const MAX_BACKOFF_MS = 15_000;
const MAX_ATTEMPTS_BEFORE_OPEN = 8;

export function createReconnectingSocket(url: string, handlers: SocketHandlers): () => void {
  let socket: WebSocket | null = null;
  let attempt = 0;
  let everOpened = false;
  let disposed = false;
  let retry: ReturnType<typeof setTimeout> | undefined;

  const setStatus = (status: ConnectionStatus) => handlers.onStatus?.(status);

  const connect = () => {
    if (disposed) return;
    setStatus(attempt === 0 ? "connecting" : "reconnecting");
    socket = new WebSocket(url);

    socket.onopen = () => {
      everOpened = true;
      attempt = 0;
      setStatus("open");
    };

    socket.onmessage = (event) => {
      try {
        handlers.onMessage(JSON.parse(event.data));
      } catch {
        // a non-JSON frame is not actionable; keep the stream alive
      }
    };

    socket.onclose = () => {
      if (disposed) {
        setStatus("closed");
        return;
      }
      if (!everOpened && attempt >= MAX_ATTEMPTS_BEFORE_OPEN) {
        setStatus("closed");
        return;
      }
      const delay = Math.min(2 ** attempt * 1000, MAX_BACKOFF_MS);
      attempt += 1;
      setStatus("reconnecting");
      retry = setTimeout(connect, delay);
    };
  };

  connect();

  return () => {
    disposed = true;
    if (retry) clearTimeout(retry);
    socket?.close();
  };
}
