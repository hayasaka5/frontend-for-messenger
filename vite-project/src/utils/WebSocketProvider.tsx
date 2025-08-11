import { set } from "lodash";
import { createContext, useContext, useState, useEffect, act } from "react";
import { io, Socket } from "socket.io-client";

const WebSocketContext = createContext<any>(null);
 interface ActiveUser {
  name: string;
  email: string;
  colorProfile: string;
}

export const WebSocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [chats, setChats] = useState<Object[] | null>(null);
  const [messages, setMessages]=useState<Object[] | null>(null)
  const [chat, setChat] = useState(null);
  const [error, setError] = useState<string | null>(null);
  const [activeUser, setActiveUser] = useState<ActiveUser | null>(null);
  const [passwordChangeError, setPasswordChangeError] = useState<string | null>(null);
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState<string | null>(null);
  const [emailChangeError, setEmailChangeError] = useState<string | null>(null);
  const [emailChangeSuccess, setEmailChangeSuccess] = useState<string | null>(null);
  useEffect(() => {
    console.log("activeUser", activeUser);
}, [activeUser])

  useEffect(() => {
    const newSocket = io("http://localhost:3000", {
      withCredentials: true,
      transports: ["websocket"],
    });
  
    setSocket(newSocket);
    newSocket.on("connect", () => {
      console.log("✅ WebSocket подключен");
      console.log("📤 Отправляю запрос get_chats...");
      newSocket.emit("get_chats");
      newSocket.emit("get_current_user")   
    });

    newSocket.on("chats_received", (chatsData) => {
      console.log("📥 Чаты получены:", chatsData);
      setChats(chatsData);
    });

    newSocket.on("chat_found", (foundChat) => {
      console.log("📥 Найденный чат:", foundChat);
      setChat(foundChat);
      setError(null);
    });

    newSocket.on("chat_not_found", (errorMessage) => {
      console.log("❌ Чат не найден:", errorMessage);
      setError(errorMessage);
      setChat(null);
    });
    newSocket.on("email_change_error", (data) => {
      const msg = typeof data === 'string' ? data : data?.message || 'Unknown error'
    setEmailChangeError(msg);
    setEmailChangeSuccess(null);})
    newSocket.on("email_changed", (data) => {
      const msg = typeof data === 'string' ? data : data?.message || 'Unknown error'
      setEmailChangeSuccess(msg);
      setEmailChangeError(null);
    })
    newSocket.on("password_changed", (data) => {
      const msg = typeof data === 'string' ? data : data?.message || 'Unknown error';
      setPasswordChangeSuccess(msg);  
      setPasswordChangeError(null);
    }) 
    newSocket.on("password_change_error", (data) => {
      const msg = typeof data === 'string' ? data : data?.message || 'Unknown error';
      setPasswordChangeError(msg);
      setPasswordChangeSuccess(null);
    });

    newSocket.on("current_user", (currentUser) => {
      setActiveUser(currentUser);
    })
    newSocket.on('chat_messages',(messages)=>{
      console.log(messages)
      setMessages(messages)
    })
  
    
    newSocket.on("disconnect", () => {
      console.log("❌ WebSocket отключен");
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);
  const sendFirstMessage = (activeChat:string,message:string) => {
    socket?.emit("create_chat_with_message", { receiverId: activeChat, message });
  }
  const loadChats = () => {
    if (socket) {
      console.log("📤 Повторный запрос get_chats...");
      socket.emit("get_chats");
    } else {
      console.error("❌ Socket не инициализирован!");
    }
  };
  const setCurrentChat = (chatId: string) => {
    socket?.emit('set_current_chat', chatId);
};
  const loadChat=(chatId:string)=>{
    socket?.emit('load_chat',chatId)
  }
  const findChat =(id2:string)=>{
    socket?.emit("find_chat",id2)
  }
  const changePassword=(oldPassword:string,newPassword:string)=>{
    socket?.emit('change_password',{oldPassword,newPassword})
  }
  const changeEmail=(password:string,newEmail:string)=>{
    socket?.emit('change_email',{password,newEmail})}
  const sendMessage=(chatId:string,message:string)=>{
    console.log(`send message:`+chatId, message)
        socket?.emit('send_message', { chatId, message });

  }
  const changeProfilePictureColor=(color:string)=>{
    socket?.emit('change_profile_picture_color', color);}
  return (
    <WebSocketContext.Provider value={{changeProfilePictureColor,setEmailChangeError,emailChangeError,emailChangeSuccess,changeEmail,setPasswordChangeError,setPasswordChangeSuccess,passwordChangeError, passwordChangeSuccess,changePassword,chats, loadChats, findChat, sendFirstMessage,loadChat, messages, activeUser ,sendMessage, setCurrentChat,setMessages, chat, error }}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error("useWebSocket must be used within a WebSocketProvider");
  }
  return context;
};
