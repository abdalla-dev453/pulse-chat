import React, { useState, useMemo, useEffect } from "react";
import { useChat } from "../../context/ChatContext";
import { useUserSearch } from "../../hooks/useUserSearch";

const formatLastSeen = (timestamp) => {
  if (!timestamp) return "Never seen";
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.round(diffMs / (1000 * 60));
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffMinutes < 1) return "Last seen just now";
  if (diffMinutes < 60) return `Last seen ${diffMinutes}m ago`;
  if (diffHours < 24) return `Last seen ${diffHours}h ago`;
  if (diffDays < 7) return `Last seen ${diffDays}d ago`;

  return `Last seen on ${date.toLocaleDateString()}`;
};

const MemberListModal = ({
  isOpen,
  onClose,
  groupMembers = [],
  groupName = "Group",
}) => {
  const { onlineUsers, lastSeen, inviteUserToGroup } = useChat();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("members"); // "members" or "invite"
  const [sharedMedia, setSharedMedia] = useState([]); // Mock state for shared media
  const [isLoadingMedia, setIsLoadingMedia] = useState(false); // Mock state for media loading

  // Consume custom search hook
  const {
    searchResults,
    isSearching,
    searchError,
    hasMore,
    page,
    setPage,
    loadMore,
  } = useUserSearch(searchTerm, activeTab, groupMembers);

  // Pull-to-refresh states
  const [pullOffset, setPullOffset] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [startY, setStartY] = useState(0);
  const [startX, setStartX] = useState(0);
  const PULL_THRESHOLD = 60;

  const triggerRefresh = async () => {
    setIsRefreshing(true);
    try {
      // Simulate a refresh logic (e.g., refetching current tab data)
      if (activeTab === "members") {
        // In a real app, you might call a function to refresh the group member list
      } else if (activeTab === "invite" && searchTerm) {
        setPage(1);
        // Re-trigger the search effect logic would happen via state resets
      }
      await new Promise((resolve) => setTimeout(resolve, 1000)); // Artificial delay
    } finally {
      setIsRefreshing(false);
      setPullOffset(0);
    }
  };

  const handleTouchStart = (e) => {
    if (e.currentTarget.scrollTop === 0) {
      setStartY(e.touches[0].pageY);
      setStartX(e.touches[0].pageX);
    }
  };

  const handleTouchMove = (e) => {
    if (startY === 0 || e.currentTarget.scrollTop > 0) return;

    const currentY = e.touches[0].pageY;
    const currentX = e.touches[0].pageX;

    const diffY = currentY - startY;
    const diffX = currentX - startX;

    // Detect dominant horizontal movement early and ignore the pull-to-refresh logic.
    // We only perform this check if the user hasn't already established a significant vertical pull.
    if (pullOffset === 0 && Math.abs(diffX) > Math.abs(diffY)) {
      setStartY(0);
      return;
    }

    if (diffY > 0) {
      setPullOffset(Math.min(diffY * 0.4, 80)); // 0.4 resistance factor
    }
  };

  const handleTouchEnd = () => {
    if (pullOffset > PULL_THRESHOLD) {
      // Trigger haptic feedback if supported
      if (navigator.vibrate) {
        navigator.vibrate(50); // Vibrate for 50ms
      }
      triggerRefresh();
    } else {
      setPullOffset(0);
    }
    setStartY(0);
    setStartX(0);
  };

  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    // Trigger when user is within 50px of the bottom
    if (scrollHeight - scrollTop <= clientHeight + 50) {
      loadMore();
    }
  };

  // Mock fetching shared media when the media tab is active
  useEffect(() => {
    if (activeTab === "media") {
      setIsLoadingMedia(true);
      // Simulate API call
      const timer = setTimeout(() => {
        setSharedMedia([
          {
            id: "m1",
            type: "image",
            url: "https://via.placeholder.com/150/FF0000/FFFFFF?text=Image+1",
            thumbnail: "https://via.placeholder.com/50/FF0000/FFFFFF?text=I1",
            sender: "Alice",
            timestamp: new Date().toISOString(),
          },
          {
            id: "m2",
            type: "image",
            url: "https://via.placeholder.com/150/00FF00/FFFFFF?text=Image+2",
            thumbnail: "https://via.placeholder.com/50/00FF00/FFFFFF?text=I2",
            sender: "Bob",
            timestamp: new Date().toISOString(),
          },
          {
            id: "m3",
            type: "file",
            url: "/path/to/document.pdf",
            filename: "document.pdf",
            sender: "Charlie",
            timestamp: new Date().toISOString(),
          },
          {
            id: "m4",
            type: "image",
            url: "https://via.placeholder.com/150/0000FF/FFFFFF?text=Image+3",
            thumbnail: "https://via.placeholder.com/50/0000FF/FFFFFF?text=I3",
            sender: "David",
            timestamp: new Date().toISOString(),
          },
          {
            id: "m5",
            type: "video",
            url: "/path/to/video.mp4",
            thumbnail: "https://via.placeholder.com/50/FFFF00/000000?text=V1",
            filename: "clip.mp4",
            sender: "Alice",
            timestamp: new Date().toISOString(),
          },
        ]);
        setIsLoadingMedia(false);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setSharedMedia([]); // Clear media when tab is not active
    }
  }, [activeTab]);

  // Filter members based on search term
  const filteredMembers = useMemo(() => {
    return groupMembers.filter((member) =>
      member.username?.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [groupMembers, searchTerm]);

  // Sort members: online first, then alphabetically
  const sortedMembers = useMemo(() => {
    return [...filteredMembers].sort((a, b) => {
      const aIsOnline = onlineUsers.includes(a.id);
      const bIsOnline = onlineUsers.includes(b.id);

      if (aIsOnline && !bIsOnline) return -1;
      if (!aIsOnline && bIsOnline) return 1;
      return a.username.localeCompare(b.username);
    });
  }, [filteredMembers, onlineUsers]);

  const handleInvite = (userId) => {
    inviteUserToGroup(userId);
    // Optionally provide feedback or remove user from the invite list
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="glass-premium p-6 rounded-3xl w-full max-w-md relative z-10 border-white/10 shadow-blue-500/10 shadow-2xl animate-fade-in-scale">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-2 mb-4">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab("members")}
              className={`pb-2 text-sm font-bold transition-all ${
                activeTab === "members"
                  ? "text-blue-400 border-b-2 border-blue-400"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              Members
            </button>
            <button
              onClick={() => setActiveTab("invite")}
              className={`pb-2 text-sm font-bold transition-all ${
                activeTab === "invite"
                  ? "text-blue-400 border-b-2 border-blue-400"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              Invite
            </button>
            <button
              onClick={() => setActiveTab("media")}
              className={`pb-2 text-sm font-bold transition-all ${
                activeTab === "media"
                  ? "text-blue-400 border-b-2 border-blue-400"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              Media
            </button>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            title="Close"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
          {activeTab === "members"
            ? `${groupName} Members`
            : activeTab === "invite"
              ? "Find people to invite"
              : "Shared Media"}
        </h3>

        {/* Search Bar (only for members and invite tabs) */}
        {activeTab !== "media" && (
          <div className="mb-4 relative group">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-500">
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <input
              type="text"
              placeholder={
                activeTab === "members"
                  ? "Search members..."
                  : "Search users..."
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/40 transition-all duration-300"
            />
          </div>
        )}

        {/* Member List */}
        <div
          className="max-h-96 overflow-y-auto space-y-3 pr-2 relative touch-none md:touch-auto"
          onScroll={handleScroll}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Refresh Indicator */}
          <div
            className="absolute left-0 right-0 flex justify-center pointer-events-none transition-all duration-200 ease-out z-20"
            style={{
              top: isRefreshing ? "10px" : `${pullOffset - 30}px`,
              opacity: pullOffset > 10 || isRefreshing ? 1 : 0,
              transform: `rotate(${pullOffset * 2}deg)`,
            }}
          >
            <div className="bg-blue-600 p-2 rounded-full shadow-lg shadow-blue-500/40">
              <svg
                viewBox="0 0 24 24"
                className={`w-4 h-4 text-white ${isRefreshing ? "animate-spin" : ""}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
              >
                <path d="M23 4v6h-6M1 20v-6h6" />
                <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l5.64 4.36A9 9 0 0020.49 15" />
              </svg>
            </div>
          </div>

          <div
            style={{
              transform: `translateY(${pullOffset > PULL_THRESHOLD ? PULL_THRESHOLD / 2 : pullOffset / 2}px)`,
            }}
            className="transition-transform duration-150"
          >
            {activeTab === "members" ? (
              sortedMembers.length > 0 ? (
                sortedMembers.map((member) => {
                  const isOnline = onlineUsers.includes(member.id);
                  const lastSeenTimestamp = lastSeen[member.id];

                  return (
                    <div
                      key={member.id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors"
                    >
                      <div className="relative w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 font-semibold text-lg">
                        {member.username
                          ? member.username[0].toUpperCase()
                          : "?"}
                        {isOnline && (
                          <span className="absolute bottom-0 right-0 flex w-2.5 h-2.5">
                            <span className="absolute inset-0 w-2.5 h-2.5 bg-emerald-400/60 rounded-full animate-ping" />
                            <span className="relative w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-slate-900" />
                          </span>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-base font-semibold text-slate-100">
                          {member.username}
                        </p>
                        {isOnline ? (
                          <span className="text-xs text-emerald-400 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />{" "}
                            Online
                          </span>
                        ) : (
                          <p className="text-xs text-slate-500">
                            {formatLastSeen(lastSeenTimestamp)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-8 text-center text-slate-500 text-sm italic">
                  No members found matching "{searchTerm}"
                </div>
              )
            ) : activeTab === "invite" ? (
              isSearching && page === 1 ? (
                <div className="py-8 text-center text-slate-500 text-sm animate-pulse">
                  Searching users...
                </div>
              ) : searchError ? (
                <div className="py-8 text-center text-red-400 text-sm bg-red-400/5 rounded-xl border border-red-400/20 mx-2">
                  {searchError}
                </div>
              ) : searchResults.length > 0 ? (
                <>
                  {searchResults.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-semibold">
                          {user.username[0].toUpperCase()}
                        </div>
                        <p className="text-base font-semibold text-slate-100">
                          {user.username}
                        </p>
                      </div>
                      <button
                        onClick={() => handleInvite(user.id)}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-colors"
                      >
                        Invite
                      </button>
                    </div>
                  ))}
                  {isSearching && page > 1 && (
                    <div className="py-4 text-center text-slate-500 text-xs animate-pulse">
                      Loading more...
                    </div>
                  )}
                </>
              ) : searchTerm.trim() && !isSearching ? (
                <div className="py-8 text-center text-slate-500 text-sm">
                  No users found to invite
                </div>
              ) : (
                <div className="py-8 text-center text-slate-500 text-sm italic">
                  Type to search for people...
                </div>
              )
            ) : /* Media Tab */
            isLoadingMedia ? (
              <div className="py-8 text-center text-slate-500 text-sm animate-pulse">
                Loading shared media...
              </div>
            ) : sharedMedia.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {sharedMedia.map((item) => (
                  <div
                    key={item.id}
                    className="aspect-square rounded-lg overflow-hidden bg-slate-800 group relative"
                  >
                    {item.type === "image" ? (
                      <img
                        src={item.thumbnail}
                        alt={item.sender}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-700 text-[10px] text-slate-400 p-1 text-center break-all">
                        {item.filename || "File"}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-1">
                      <span className="text-[8px] text-white font-bold truncate w-full text-center">
                        {item.sender}
                      </span>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 text-[8px] text-blue-400 hover:underline"
                      >
                        View
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-500 text-sm italic">
                No shared media yet
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
