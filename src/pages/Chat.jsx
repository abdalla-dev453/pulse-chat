import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useChat } from "../hooks/useChat";
import { Message } from "../components/chat/Message";
import { ConversationItem } from "../components/chat/ConversationItem";
import { ChatInput } from "../components/chat/ChatInput";

const Chat = () => {
  const { user, logout } = useAuth();
  const {
    conversations,
    activeConversation,
    setActiveConversation,
    sendMessage,
    getConversationMessages,
  } = useChat();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const activeChat = conversations.find((c) => c.id === activeConversation);
  const chatMessages = getConversationMessages(activeConversation);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleSendMessage = (content) => {
    sendMessage(content, activeConversation);
  };

  return (
    <div className="flex h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 absolute md:relative w-full md:w-[320px] h-full bg-slate-800/50 backdrop-blur-xl border-r border-slate-700/50 transition-transform duration-300 z-40`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-700/50">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold bg-linear-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              Chats
            </h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden text-slate-400 hover:text-white text-xl"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Conversations List */}
        <div className="p-4 space-y-2 overflow-y-auto h-[calc(100%-120px)]">
          {conversations.map((conversation) => (
            <button
              key={conversation.id}
              onClick={() => {
                setActiveConversation(conversation.id);
                setSidebarOpen(false);
              }}
              className="w-full"
            >
              <ConversationItem
                conversation={conversation}
                isActive={activeConversation === conversation.id}
              />
            </button>
          ))}
        </div>

        {/* User Info & Logout */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-700/50 bg-slate-900/50">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-semibold text-white">{user?.name}</p>
              <p className="text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 text-sm font-semibold transition"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="h-16 border-b border-slate-700/50 flex items-center justify-between px-4 md:px-6 bg-slate-800/50 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-slate-400 hover:text-white"
            >
              ☰
            </button>
            <div>
              <h2 className="font-semibold text-xl text-white">
                {activeChat?.name}
              </h2>
              <p className="text-xs text-slate-400">Online</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="p-2 hover:bg-slate-700 rounded-lg transition text-slate-300 hover:text-white">
              ☎️
            </button>
            <button className="p-2 hover:bg-slate-700 rounded-lg transition text-slate-300 hover:text-white">
              📹
            </button>
          </div>
        </div>

        {/* Messages Container */}
        <div className="flex-1 p-4 md:p-6 overflow-y-auto space-y-4 scroll-smooth">
          {chatMessages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <p className="text-slate-400 text-center">
                Start a conversation with {activeChat?.name}
              </p>
            </div>
          ) : (
            chatMessages.map((msg) => (
              <Message key={msg.id} message={msg} isOwn={msg.sender === "me"} />
            ))
          )}
        </div>

        {/* Chat Input */}
        <ChatInput onSendMessage={handleSendMessage} isLoading={false} />
      </div>
    </div>
  );
};

export default Chat;
