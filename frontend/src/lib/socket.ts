import { io } from "socket.io-client";

// Connect to backend (we'll set this up on port 3000 later)
export const socket = io("http://localhost:3000");
