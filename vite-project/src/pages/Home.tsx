import { useState, useCallback, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import debounce from "lodash/debounce";
import styles from "./Home.module.scss";
import { AppDispatch } from "../utils/store";
import { findUsers } from "../utils/usersSlice";
import burgerMenu from "../img/burgerMenu.png";
import { useWebSocket } from "../utils/WebSocketProvider";
import arrow from "../img/arrow.png";
import { useNavigate } from "react-router-dom";
import { format, isToday, isYesterday,differenceInDays  } from "date-fns";
// Types for users and chats
interface User {
  _id: string;
  name: string;
  colorProfile: string;
}

interface Chat {
  _id: string;
  name: string;
  isGroup: boolean;
  updatedAt:Date;
  participants: User[];
  colorProfile: string;
  lastMessage?: {
    text: string;
    sender: {
      name: string;
    };
    createdAt: string;
  };
}
interface Message{
  _id:string,
  chatId: string,
    sender: {
        _id: string,
        name: string,},
    text: string,
    createdAt: string,
}
const Home = () => {
  const [message, setMessage] = useState<string>(""); // Message input value
  const [activeChat, setActiveChat] = useState<string>(""); // Active chat ID
  const [activeChatName, setActiveChatName] = useState<string>(""); // Active chat name
  const [findValue, setFindValue] = useState<string>(""); // Search input value
  const [users, setUsers] = useState<User[]>([]); // Users list
  const [isSearchResultVisible, setIsSearchResultVisible] = useState<boolean>(false); // Controls visibility of results
  const [isSearching, setIsSearching] = useState<boolean>(false); // Indicates if search is in progress
  const [hasSearched, setHasSearched] = useState<boolean>(false); // Tracks if a search has been performed
  const dispatch = useDispatch<AppDispatch>();
  const { setCurrentChat,findChat, loadChat, chats, messages, chat ,setMessages, sendFirstMessage, activeUser, sendMessage} = useWebSocket();
  const [isFirstMessage, setIsFirstMessage] = useState<boolean>(false);
  const messageList = Array.isArray(messages?.messages) ? messages.messages : [];
  const chatBodyRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const [isMobileChatListVisible, setIsMobileChatListVisible] = useState<boolean | null>(null);
useEffect(() => {
  if (chatBodyRef.current) {
    chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
  }
}, [messageList]); // Прокручивает вниз при изменении сообщений
  const handleMessageSend=()=>{
    if(isFirstMessage===false){
      sendMessage(activeChat,message)
      setMessage('')
    }else{
      sendFirstMessage(activeChat,message)
      setMessage('')
    }
  }
  const handleSettingsNavigation = () => {
    navigate("/settings");}
  const formatTimeMessage = (dateString: string | Date) => {
    const date = new Date(dateString);
    return format(date, "HH:mm");
  }

  const formatTimestamp = (dateString: string | Date) => {
    const date = new Date(dateString);

    if (isToday(date)) {
        return format(date, "HH:mm"); // Сегодня → показываем время
    }
   
    if (differenceInDays(new Date(), date) < 7) {
        return format(date, "EEE"); // В течение недели → сокращенное название дня (Mon, Tue, etc.)
    }
    
    return format(date, "dd.MM.yyyy"); // Старше недели → полная дата
};
const useDeviceSize = () => {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return isMobile;
};
const isMobile = useDeviceSize();
useEffect(() => {
  if (isMobile) {
    setIsMobileChatListVisible(false); // Скрываем список чатов на мобильных
  } else {
    setIsMobileChatListVisible(true); // Показываем на десктопе
  }
  console.log(`isMobile:`+isMobile)
  console.log(`isMobileChatListVisible:`+isMobileChatListVisible)
}, [isMobile]);


  useEffect(() => {
    console.log(`chat:`+activeChat)
}, [activeChat])
  const handleUserCardClick = (user: User) => {
    findChat({id2:user._id});
    if(!chat){
      setActiveChat(user._id);
      setActiveChatName(user.name);
      setIsSearchResultVisible(false);
      setIsFirstMessage(true);
      setMessages([])
    }
    if(isMobile){
      setIsMobileChatListVisible(true)
    }
  }
  const handleChatItemClick=(chat:Chat)=>{
  setIsFirstMessage(false)
    setActiveChat(chat._id)
    loadChat(chat._id)
    setActiveChatName(chat.name);
    setCurrentChat(chat._id)
    if(isMobile){
      setIsMobileChatListVisible(true)
    }
  }
  // Debounced API request
  const handleInput = useCallback(
    debounce(async (value: string) => {
      if (!value.trim()) {
        setUsers([]);
        setHasSearched(false);
        return;
      }

      console.log("🔍 Searching users:", value);
      setIsSearching(true);
      setHasSearched(true);

      try {
        const response = await dispatch(findUsers({ name: value })).unwrap();
        setUsers(response);
      } catch (error) {
        console.error("❌ Search error:", error);
        setUsers([]);
      } finally {
        setIsSearching(false);
      }
    }, 500),
    [dispatch]
  );

  return (
<div className={styles.home}>
  {/* Left column */}
  <div className={styles[isMobileChatListVisible && isMobile ? 'none' : 'left']} >

    {/* Search bar */}
    <div className={styles.search}>
      <img src={burgerMenu} alt="settings" onClick={handleSettingsNavigation}/>
      <input
        type="text"
        placeholder="Find user by name"
        value={findValue}
        onFocus={() => setIsSearchResultVisible(true)}
        onChange={(e) => {
          const value = e.target.value;
          setFindValue(value);
          handleInput(value);
        }}
      />
    </div>

    {/* Search results */}
    {isSearchResultVisible && findValue.trim() && (
      <div className={styles.results}>
        {isSearching ? (
          <div className={styles.loading}>🔄 Searching...</div>
        ) : users.length > 0 ? (
          users.map((user) => (
            <div key={user._id} className={styles.userCard} onClick={() => handleUserCardClick(user)}>
                 {user.colorProfile.startsWith('http') ? (
                <img src={user.colorProfile} alt="Profile" className={styles.profileImage} />
              ) : (
                <div className={styles[user.colorProfile]}>
                  {user.name[0]}
                </div>
              )}
              {user.name}
              <div className={styles.colors}>
              <div></div>
              </div>
            </div>
          ))
        ) : hasSearched ? (
          <div className={styles.noResults}>❌ No users found</div>
        ) : null}
      </div>
    )}

    {/* Chatter list (hidden when searching) */}
    {isSearchResultVisible ? null : (
      <div className={styles.chats}>
        {chats && chats.length > 0 ? (
          chats.map((chat: Chat) => (
            <div
              key={chat._id}
              className={`${styles.chatItem} ${chat._id === activeChat ? styles.activeChat : ""}`}
              onClick={()=>handleChatItemClick(chat)}
            >
              {chat.colorProfile.startsWith('http') ? (
                <img src={chat.colorProfile} alt="Profile" className={styles.profileImage} />
              ) : (
                <div className={styles[chat.colorProfile]}>
                  {chat.name[0]}
                </div>
              )}
              <div className={styles.chatContent}> <div className={styles.chatHeader}> <div>{chat.name}</div> <div >{formatTimestamp(chat.updatedAt)}</div></div> 
              {chat.lastMessage && (
                <div className={styles.lastMessage}>
                 {chat.lastMessage.text}
                </div>
              )}
              </div>
              
            </div>
          ))
        ) : (
          <p className={styles.noChats}>No chats available</p>
        )}
      </div>
    )}
  </div>


  <div className={styles[isMobileChatListVisible===false ? 'none':'right']}  onClick={() => setIsSearchResultVisible(false)}>
    {activeChat.length>0 ? (
      <div className={styles.chatWindow}>
        <div className={styles.chatHeader}>
          {!isMobile ? <div className={styles.dot}></div> : <img src={arrow} alt="backArrow" className={styles.backArrow} onClick={()=>setIsMobileChatListVisible(false)}/>}
          
          {activeChatName}
        </div>
        <div className={styles.chatBody}>
        <div className={styles.chatBody} ref={chatBodyRef}>
        {messageList.length > 0 ? (
  messageList.map((message: Message) => (
    <div key={message._id} className={styles.chatItem}>
      <div className={styles[message.sender._id === activeUser.id ? 'rightChat' : 'leftChat']} >
          {message.text}
      </div>
     <div className={styles[message.sender._id === activeUser.id ? 'rightTime' : 'leftTime']}>{formatTimeMessage(message.createdAt)} </div> 
      </div>
  ))
) : (
  <div className={styles.noMessages}>No messages</div>
)}


</div>


        </div>
        <div className={styles.chatFooter}>
        <textarea
  value={message}
  onChange={(e) => setMessage(e.target.value)}
  placeholder="Write a message..."
></textarea>
         <div className={styles.circleArrow} onClick={handleMessageSend}><img src={arrow} alt="sendArrow" /></div>

        </div>
      </div>
    ) : (
      <div className={styles.noActiveChat}>Select a chat to start messaging</div>
    )}
 

</div>
</div>

  );
};

export default Home;
