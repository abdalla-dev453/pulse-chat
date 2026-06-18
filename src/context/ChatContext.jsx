import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { useSocket } from "./SocketContext";
// Assuming useAuth provides { user: { id: string, username: string } }
// If useAuth is not available, replace with a placeholder like: const user = { id: "me", username: "You" };
// import { useAuth } from "../hooks/useAuth"; // Uncomment if useAuth is available

const ChatContext = createContext();

export const useChat = () => useContext(ChatContext);

export const ChatProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [activeConversation, setActiveConversation] = useState("global");
  const [typingUsers, setTypingUsers] = useState({}); // Stores { [conversationId]: [{id, username}] }
  const [lastSeen, setLastSeen] = useState({}); // Stores { [userId]: timestamp }
  const [onlineUsers, setOnlineUsers] = useState([]); // List of online user IDs
  const { socket } = useSocket();

  // Memoize user object to prevent downstream hook chain-reactions
  const user = useMemo(() => ({ id: "me", username: "You" }), []);

  // const { user } = useAuth(); // Uncomment and use this if useAuth is available

  // Handle incoming messages
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMessage) => {
      setMessages((prev) => [...prev, newMessage]);
    };

    const handleTypingStatus = ({
      conversationId,
      userId,
      username,
      isTyping,
    }) => {
      setTypingUsers((prev) => {
        const currentList = prev[conversationId] || [];
        if (isTyping) {
          if (currentList.some((u) => u.id === userId)) return prev;
          return {
            ...prev,
            [conversationId]: [...currentList, { id: userId, username }],
          };
        } else {
          return {
            ...prev,
            [conversationId]: currentList.filter((u) => u.id !== userId),
          };
        }
      });
    };

    const handleReadReceipt = ({
      messageId,
      readerId,
      readerUsername,
      readAt,
    }) => {
      setMessages((prevMessages) =>
        prevMessages.map((msg) => {
          if (msg.id === messageId) {
            const newReadBy = msg.readBy ? [...msg.readBy] : [];
            // Only add if not already present
            if (!newReadBy.some((r) => r.userId === readerId)) {
              newReadBy.push({
                userId: readerId,
                username: readerUsername,
                timestamp: readAt,
              });
            }
            return { ...msg, readBy: newReadBy };
          }
          return msg;
        }),
      );
    };

    const handleMessageDeleted = ({ messageId }) => {
      setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
    };

    const handleMessageEdited = ({ messageId, newText }) => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId
            ? { ...msg, text: newText, isEdited: true }
            : msg,
        ),
      );
    };

    const handleMessageReaction = ({ messageId, emoji, userId, username }) => {
      setMessages((prev) =>
        prev.map((msg) => {
          if (msg.id === messageId) {
            const currentReactions = msg.reactions || {};
            const users = currentReactions[emoji] || [];
            const hasReacted = users.some((u) => u.userId === userId);

            let newReactions = { ...currentReactions };
            if (hasReacted) {
              // Remove reaction if user already reacted with this emoji
              const filteredUsers = users.filter((u) => u.userId !== userId);
              if (filteredUsers.length === 0) {
                delete newReactions[emoji];
              } else {
                newReactions[emoji] = filteredUsers;
              }
            } else {
              // Add reaction
              newReactions[emoji] = [...users, { userId, username }];
            }

            return { ...msg, reactions: newReactions };
          }
          return msg;
        }),
      );
    };

    const handleOnlineList = (userIds) => {
      setOnlineUsers(userIds);
    };

    const handleUserOnline = (userId) => {
      setOnlineUsers((prev) =>
        prev.includes(userId) ? prev : [...prev, userId],
      );
    };

    const handleUserOffline = ({ userId, timestamp }) => {
      // Assuming server sends timestamp
      setOnlineUsers((prev) => prev.filter((id) => id !== userId));
      setLastSeen((prev) => ({ ...prev, [userId]: timestamp }));
    };

    socket.on("message:received", handleNewMessage);
    socket.on("user:typing", handleTypingStatus);
    socket.on("message:read_receipt", handleReadReceipt);
    socket.on("message:deleted", handleMessageDeleted);
    socket.on("message:edited", handleMessageEdited);
    socket.on("message:reaction", handleMessageReaction);
    socket.on("users:online", handleOnlineList);
    socket.on("user:online", handleUserOnline);
    socket.on("user:offline", handleUserOffline);

    return () => {
      socket.off("message:received", handleNewMessage);
      socket.off("user:typing", handleTypingStatus);
      socket.off("message:read_receipt", handleReadReceipt);
      socket.off("message:deleted", handleMessageDeleted);
      socket.off("message:edited", handleMessageEdited);
      socket.off("message:reaction", handleMessageReaction);
      socket.off("users:online", handleOnlineList);
      socket.off("user:online", handleUserOnline);
      socket.off("user:offline", handleUserOffline);
    };
  }, [socket]);

  // Synchronize socket room membership with the active conversation
  useEffect(() => {
    if (!socket || !activeConversation) return;
    socket.emit("room:join", { conversationId: activeConversation });
  }, [socket, activeConversation]);

  // Send message function to be used by ChatInput.jsx
  const sendMessage = useCallback(
    (content) => {
      if (!socket || !content.trim()) return;

      const messageData = {
        id: Date.now().toString(),
        text: content,
        senderId: user.id, // Use actual user ID
        senderUsername: user.username, // Include sender username for display
        timestamp: new Date().toISOString(),
        conversationId: activeConversation,
        readBy: [], // Initialize as empty
      };

      // Optimistic UI update
      setMessages((prev) => [...prev, messageData]);

      // Emit to server
      socket.emit("message:send", messageData);
    },
    [socket, activeConversation, user],
  );

  // Broadcast local user typing status
  const sendTypingStatus = useCallback(
    (isTyping) => {
      if (!socket) return;
      socket.emit("user:typing", {
        conversationId: activeConversation,
        isTyping,
      });
    },
    [socket, activeConversation],
  );

  // Mark message as read
  const markMessageAsRead = useCallback(
    (messageId, conversationId) => {
      if (!socket || !messageId || !conversationId || !user) return;
      socket.emit("message:read", {
        messageId,
        conversationId,
        readerId: user.id,
        readerUsername: user.username,
      });
    },
    [socket, user],
  );

  // Emit delete event to server
  const deleteMessage = useCallback(
    (messageId) => {
      if (!socket || !messageId) return;
      socket.emit("message:delete", {
        messageId,
        conversationId: activeConversation,
      });
    },
    [socket, activeConversation],
  );

  // Emit edit event to server
  const editMessage = useCallback(
    (messageId, newText) => {
      if (!socket || !messageId || !newText.trim()) return;
      socket.emit("message:edit", {
        messageId,
        newText,
        conversationId: activeConversation,
      });
    },
    [socket, activeConversation],
  );

  // Emit reaction event to server
  const addReaction = useCallback(
    (messageId, emoji) => {
      if (!socket || !messageId || !emoji) return;
      socket.emit("message:react", {
        messageId,
        emoji,
        conversationId: activeConversation,
      });
    },
    [socket, activeConversation],
  );

  // Emit group invitation event to server
  const inviteUserToGroup = useCallback(
    (userId) => {
      if (!socket || !userId || !activeConversation) return;
      socket.emit("group:invite", {
        userId,
        conversationId: activeConversation,
      });
    },
    [socket, activeConversation],
  );

  return (
    <ChatContext.Provider
      value={{
        messages,
        sendMessage,
        sendTypingStatus,
        markMessageAsRead,
        deleteMessage,
        editMessage,
        addReaction,
        inviteUserToGroup,
        onlineUsers,
        lastSeen, // Provide lastSeen through context
        user, // Provide current user info to components
        activeTypingUsers: typingUsers[activeConversation] || [],
        activeConversation,
        setActiveConversation,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};
