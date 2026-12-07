import { io } from "socket.io-client";

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

const socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
});

export const connectSocket = () => {
  const token = localStorage.getItem("token");
  socket.auth = { token };
  if (!socket.connected) {
    socket.connect();
  }
  return socket;
};

export default socket;
