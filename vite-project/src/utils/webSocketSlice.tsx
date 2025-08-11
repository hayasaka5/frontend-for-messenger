import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "./store";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";


const isAuthenticated:Boolean = useSelector((state: RootState) => state.auth.isAuthenticated);
interface WebSocketState {
    contacts: string[];
    messages: string[];
    isConnected: boolean;
}

const initialState: WebSocketState = {
    contacts: [],
    messages: [],
    isConnected: false,
};

if(isAuthenticated) {

}
const socket = io("http://localhost:3000", {
    withCredentials: true, // Передача куков
    transports: ["websocket"], // Принудительно используем WebSocket
  });
  
  socket.on("connect", () => {
    console.log("✅ WebSocket подключен");
  });
  
  socket.on("message", (data) => {
    console.log("📩 Сообщение от сервера:", data);
  });
  
  socket.on("disconnect", () => {
    console.log("❌ WebSocket отключен");
  });
  
  // Отправка сообщения
  socket.emit("message", { text: "Привет, сервер!" });
export const webSocketSlice = createSlice({
    name: "webSocket",
    initialState,
    reducers: {
        addContact: (state, action: PayloadAction<string>) => {
            state.contacts.push(action.payload);
        },
        addMessage: (state, action: PayloadAction<string>) => {
            state.messages.push(action.payload);
        },
        setConnected: (state, action: PayloadAction<boolean>) => {
            state.isConnected = action.payload;
        },
    },
});
export default webSocketSlice.reducer;