import React, { useMemo } from "react";
import { useChat } from "../../context/ChatContext";

const GroupOnlineCount = ({ members = [] }) => {
  const { onlineUsers } = useChat();

  // Compute the number of members currently online
  const onlineCount = useMemo(() => {
    if (!members.length) return 0;
    return members.filter((memberId) => onlineUsers.includes(memberId)).length;
  }, [members, onlineUsers]);

  // Only show the indicator if there are members to track
  if (members.length === 0) return null;

  return (
    <div className="flex items-center gap-2 mt-1">
      <div className="relative flex items-center justify-center">
        {/* Pulse effect if anyone is online */}
        {onlineCount > 0 && (
          <span className="absolute flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
          </span>
        )}
        {/* Static dot if everyone is offline */}
        {onlineCount === 0 && (
          <span className="relative inline-flex h-2 w-2 rounded-full bg-slate-600"></span>
        )}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
        {onlineCount} / {members.length} Online
      </span>
    </div>
  );
};

export default GroupOnlineCount;
