import React, { useEffect, useRef, useState } from "react";
import { useChat } from "../../context/ChatContext";

const Message = ({ message, isOwn }) => {
  const {
    markMessageAsRead,
    deleteMessage,
    editMessage,
    addReaction,
    activeConversation,
    user,
  } = useChat();
  const messageRef = useRef(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.text);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // Keep local edit state in sync with incoming prop changes (e.g., remote edits)
  useEffect(() => {
    setEditText(message.text);
  }, [message.text]);

  const handleDelete = () => {
    deleteMessage(message.id);
    setShowConfirm(false);
  };

  const handleEditSave = () => {
    if (editText.trim() && editText !== message.text) {
      editMessage(message.id, editText);
    }
    setIsEditing(false);
  };

  // Determine if the current user has read this message
  const currentUserHasRead = message.readBy?.some(
    (reader) => reader.userId === user.id,
  );

  useEffect(() => {
    // Only mark as read if it's not our own message and we haven't already marked it
    if (!messageRef.current || isOwn || currentUserHasRead) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Message is in view, mark as read
            markMessageAsRead(message.id, activeConversation);
            observer.disconnect(); // Disconnect once seen to avoid re-triggering
          }
        });
      },
      { threshold: 0.5 }, // 0.5 is more reliable across different device heights
    );

    observer.observe(messageRef.current);

    return () => {
      if (messageRef.current) {
        observer.disconnect();
      }
    };
  }, [
    message.id,
    activeConversation,
    isOwn,
    currentUserHasRead,
    markMessageAsRead,
    user.id,
  ]);

  // Display logic for read receipts
  const renderReadReceipts = () => {
    // Only show read receipts for messages sent by the current user
    if (!isOwn || !message.readBy || message.readBy.length === 0) return null;

    // Filter out the sender themselves from the readBy list for display purposes
    const readers = message.readBy.filter(
      (reader) => reader.userId !== message.senderId,
    );

    let receiptText = "";
    if (readers.length > 0) {
      const usernames = readers.map((r) => r.username);
      if (usernames.length === 1) {
        receiptText = `Seen by ${usernames[0]}`;
      } else if (usernames.length === 2) {
        receiptText = `Seen by ${usernames[0]} and ${usernames[1]}`;
      } else {
        receiptText = `Seen by ${usernames[0]}, ${usernames[1]} and ${usernames.length - 2} others`;
      }
    } else {
      // If no other readers, but the message has been processed as read (e.g., by the server)
      // and the sender is also in readBy (which shouldn't happen if filtered correctly, but as a fallback)
      // or if we just want a simple "Seen" checkmark if *anyone* has read it.
      // For now, we'll only show detailed receipts if other users have read it.
      return null;
    }

    // Find the latest read timestamp for display
    const latestReadTimestamp = message.readBy.reduce((latest, current) => {
      return new Date(current.timestamp) > new Date(latest.timestamp)
        ? current
        : latest;
    }, message.readBy[0]); // Use the first item as initial latest

    return (
      <span className="text-xs text-slate-500 ml-2 flex items-center gap-1">
        <svg
          viewBox="0 0 24 24"
          className="w-3 h-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        {receiptText}{" "}
        {latestReadTimestamp
          ? ` at ${new Date(latestReadTimestamp.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
          : ""}
      </span>
    );
  };

  return (
    <div
      ref={messageRef}
      className={`flex group relative mb-4 ${isOwn ? "justify-end" : "justify-start"}`}
    >
      {/* Action Buttons (Visible on Hover) */}
      {!isEditing && (
        <div
          className={`opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-all duration-200 ${isOwn ? "order-first mr-2" : "ml-2"}`}
        >
          {/* Reaction Button */}
          <div className="relative">
            <button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-2 rounded-full hover:bg-white/5 text-slate-500 hover:text-slate-300 transition-colors"
              title="Add reaction"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" />
              </svg>
            </button>

            {showEmojiPicker && (
              <div
                className={`absolute bottom-full mb-2 flex bg-slate-900 border border-white/10 p-1.5 rounded-xl shadow-2xl z-20 ${isOwn ? "right-0" : "left-0"}`}
              >
                {["👍", "❤️", "🔥", "😂", "😮", "😢"].map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => {
                      addReaction(message.id, emoji);
                      setShowEmojiPicker(false);
                    }}
                    className="p-1.5 hover:bg-white/5 rounded-lg transition-colors text-lg leading-none"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Own Message Actions */}
          {isOwn && (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 rounded-full hover:bg-blue-500/10 text-slate-500 hover:text-blue-400"
                title="Edit message"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 113 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </button>
              <button
                onClick={() => setShowConfirm(true)}
                className="p-2 rounded-full hover:bg-red-500/10 text-slate-500 hover:text-red-400"
                title="Delete message"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6" />
                </svg>
              </button>
            </>
          )}
        </div>
      )}

      {/* Confirmation Dialog Overlay */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-white/10 p-6 rounded-2xl shadow-2xl max-w-sm w-full animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-semibold text-white mb-2">
              Delete Message?
            </h3>
            <p className="text-slate-400 text-sm mb-6">
              This action cannot be undone. This message will be removed for
              everyone in this chat.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-red-500/20 active:scale-95"
              >
                Delete for everyone
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={`flex flex-col ${isOwn ? "items-end" : "items-start"}`}>
        <div
          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-xl shadow-md ${
            isOwn
              ? "bg-linear-to-br from-blue-600 to-blue-700 text-white rounded-br-none shadow-blue-500/10"
              : "bg-slate-800 text-slate-100 rounded-bl-none border border-white/5"
          }`}
        >
          {isEditing ? (
            <div className="flex flex-col gap-2 min-w-[200px] py-1">
              <input
                autoFocus
                className="w-full bg-black/20 border border-white/10 rounded-lg px-2 py-1 text-sm text-white focus:outline-none focus:border-white/30 transition-colors"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleEditSave();
                  if (e.key === "Escape") setIsEditing(false);
                }}
              />
              <div className="flex justify-end gap-3 px-1">
                <button
                  onClick={() => setIsEditing(false)}
                  className="text-[10px] uppercase tracking-wider font-bold text-white/40 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleEditSave}
                  className="text-[10px] uppercase tracking-wider font-bold text-blue-300 hover:text-blue-100 transition-colors"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm">
              {message.text}
              {message.isEdited && (
                <span className="text-[10px] opacity-40 ml-1 italic font-normal">
                  (edited)
                </span>
              )}
            </p>
          )}
          <div className="flex items-center justify-end text-xs text-white/50 mt-1">
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
            {isOwn && renderReadReceipts()}
          </div>
        </div>

        {/* Reactions Display */}
        {message.reactions && Object.keys(message.reactions).length > 0 && (
          <div
            className={`flex flex-wrap gap-1 mt-1.5 ${isOwn ? "justify-end" : "justify-start"}`}
          >
            {Object.entries(message.reactions).map(([emoji, users]) => {
              const hasReacted = users.some((u) => u.userId === user.id);
              return (
                <button
                  key={emoji}
                  onClick={() => addReaction(message.id, emoji)}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs transition-all duration-200 border ${
                    hasReacted
                      ? "bg-blue-500/10 border-blue-500/40 text-blue-300 shadow-[0_0_10px_-2px_rgba(59,130,246,0.3)]"
                      : "bg-slate-800/40 border-white/5 text-slate-400 hover:bg-slate-700/60 hover:border-white/10"
                  }`}
                >
                  <span className="leading-none">{emoji}</span>
                  <span className="font-bold opacity-80">{users.length}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Message;
