import { useWebSocket } from '@/hooks/use-websocket';

interface WebSocketProviderProps {
  children: React.ReactNode;
}

export function WebSocketProvider({ children }: WebSocketProviderProps) {
  useWebSocket();
  return <>{children}</>;
}
