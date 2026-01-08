/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { Search, Send } from "lucide-react";
import useChatSocket from "@/hooks/useChatSocket";
import { useSession } from "next-auth/react";
import useUserStore from "@/store/useUserStore";
import UserAvatar from "@/components/common/UserAvatar";
import { getChatHistory } from "@/axios/chat-service";
import type { Mentee, Mentor } from "@/types/user";
import type { ChatMessage } from "@/types/chats";
import { ChatListSkeleton } from "@/components/common/SkeletonLoaders";
import ChatWindow from "./_components/ChatWindow";
import { useParams, useRouter } from "next/navigation";

type ChatUser = Mentee | Mentor;

interface NormalizedMessage {
  id: string;
  sender: string;
  receiver: string;
  content: string;
  isOwn: boolean;
  timestamp: string;
}

const Chat: React.FC = () => {
  const route = useRouter();
  const { chatId } = useParams<{ chatId?: string }>();
  const { data: userDetails } = useSession();
  const { userDetail: user, loading } = useUserStore();
  const [selectedChat, setSelectedChat] = useState<ChatUser | null>(null);
  const [message, setMessage] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [messages, setMessages] = useState<NormalizedMessage[]>([]);
  const [allMessages, setAllMessages] = useState<NormalizedMessage[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(false);
  const [wsConnected, setWsConnected] = useState<boolean>(false);

  const userType = user?.userProfile?.userType ?? userDetails?.user_type;
  const chatList =
    userType === "Mentor" ? user?.mentees || [] : user?.mentors || [];

  const normalizeParam = (param?: string | string[]): string => {
    if (!param) return "";
    return Array.isArray(param) ? param[0] : param;
  };
  useEffect(() => {
    if (chatId && chatList.length > 0) {
      const decodedChatId = decodeURIComponent(chatId);
      const chatUser = chatList.find((chat) => chat.username === decodedChatId);
      if (chatUser) {
        setSelectedChat(chatUser);
        selectedChatRef.current = chatUser;
      }
    }
  }, [chatId, chatList]);

  // Determine username from user store / auth
  const username =
    user?.userProfile?.username || userDetails?.user?.email || "unknown";

  // WebSocket reference (centralized via useChatSocket)
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const selectedChatRef = useRef(selectedChat);
  const instanceId = useRef(Math.random().toString(36).slice(2, 9));
  const reconnectTimeoutRef = useRef(null);
  const isReconnectingRef = useRef(false);
  const usernameRef = useRef(username);

  // Normalize message format from API/WebSocket to internal format
  const normalizeMessage = (msg: Record<string, any>): NormalizedMessage => {
    const sender = msg.sender_username || msg.sender || "";
    const receiver = msg.receiver_username || msg.receiver || "";
    const currentUsername = usernameRef.current || username;
    const isOwn = sender.toLowerCase() === currentUsername.toLowerCase();

    return {
      id: msg.id || `msg-${Date.now()}-${Math.random()}`,
      sender: sender,
      receiver: receiver,
      content: msg.content || "",
      isOwn: isOwn,
      timestamp: msg.timestamp || msg.updated_at || new Date().toISOString(),
    };
  };

  // Update refs when they change
  useEffect(() => {
    selectedChatRef.current = selectedChat;
  }, [selectedChat]);

  // Debug: log selectedChat changes to help diagnose null refs
  useEffect(() => {
    console.log(
      "[Chat debug] selectedChat state changed:",
      selectedChat,
      "instance:",
      instanceId.current
    );
  }, [selectedChat]);

  // Helper to upsert a message into an array and always return a new array reference
  const upsertMessage = (
    arr: NormalizedMessage[],
    newMsg: NormalizedMessage
  ): NormalizedMessage[] => {
    const idx = arr.findIndex((m) => m.id === newMsg.id);
    if (idx === -1) {
      return [...arr, newMsg];
    }
    // Replace the existing item with the new one (merge fields if needed)
    const updated = arr.slice();
    updated[idx] = { ...updated[idx], ...newMsg };
    return updated;
  };

  // Helper to dedupe optimistic messages with server echoes
  // Matches by content, sender/receiver, and timestamp window (within 5s)
  const dedupeAndUpsert = (
    arr: NormalizedMessage[],
    newMsg: NormalizedMessage
  ): NormalizedMessage[] => {
    // First try exact ID match
    const idxById = arr.findIndex((m) => m.id === newMsg.id);
    if (idxById !== -1) {
      const updated = arr.slice();
      updated[idxById] = { ...updated[idxById], ...newMsg };
      return updated;
    }

    // Try to find optimistic (temp-*) message with matching content + sender/receiver
    const newTimestamp = new Date(newMsg.timestamp).getTime();
    const idxByContent = arr.findIndex((m) => {
      if (!m.id.startsWith("temp-")) return false; // only match temps
      if (m.content !== newMsg.content) return false;
      if (m.sender !== newMsg.sender) return false;
      if (m.receiver !== newMsg.receiver) return false;
      // Check if timestamp is within 5 seconds (to handle clock skew)
      const existingTs = new Date(m.timestamp).getTime();
      return Math.abs(newTimestamp - existingTs) < 5000;
    });

    if (idxByContent !== -1) {
      // Replace the temp message with the server version
      const updated = arr.slice();
      updated[idxByContent] = newMsg;
      return updated;
    }

    // No match found, add as new
    return [...arr, newMsg];
  };

  useEffect(() => {
    usernameRef.current = username;
  }, [username]);

  // Scroll to bottom when messages change
  const scrollToBottom = useCallback((): void => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Use centralized chat socket hook to avoid multiple sockets across mounts
  const { subscribe, send: socketSend, connected } = useChatSocket(username);

  useEffect(() => {
    setWsConnected(!!connected);
  }, [connected]);

  useEffect(() => {
    if (!username) return;

    const handler = (data: Record<string, any>): void => {
      try {
        // data is expected to be an object with sender_username/receiver_username/content
        if (!data || typeof data !== "object") return;

        console.log(
          "[useChatSocket] Message received:",
          data,
          "instance:",
          instanceId.current
        );

        const normalizedMsg = normalizeMessage(data);
        const currentUsername = usernameRef.current || username;
        const msgSender = normalizedMsg.sender?.toLowerCase();
        const msgReceiver = normalizedMsg.receiver?.toLowerCase();

        // Use dedupeAndUpsert to merge server echoes with optimistic messages
        setAllMessages((prev) => dedupeAndUpsert(prev, normalizedMsg));

        const currentSelectedChat = selectedChatRef.current;
        console.log(
          "[useChatSocket] Current selected chat:",
          currentSelectedChat,
          "instance:",
          instanceId.current
        );
        if (currentSelectedChat) {
          const selUsername = currentSelectedChat.username?.toLowerCase();
          const isForSelectedChat =
            msgSender === selUsername ||
            msgReceiver === selUsername ||
            (msgReceiver === currentUsername.toLowerCase() &&
              msgSender === selUsername);

          if (isForSelectedChat) {
            setMessages((prev) => dedupeAndUpsert(prev, normalizedMsg));
          }
        }
      } catch (err) {
        console.error("[useChatSocket] handler error:", err);
      }
    };

    const unsub = subscribe(handler);
    return unsub;
  }, [subscribe, username]);

  // Load chat history when a chat is selected
  useEffect(() => {
    if (!selectedChat || !username || username === "unknown") {
      setMessages([]);
      return;
    }

    const loadHistory = async () => {
      setIsLoadingHistory(true);
      try {
        const history = await getChatHistory({
          user1: username,
          user2: selectedChat.username,
        });

        // Normalize all messages from history
        const normalizedHistory = (history || []).map(normalizeMessage);

        // Get stored messages for this chat from allMessages
        const selUsername = selectedChat.username?.toLowerCase();
        const currentUsername = usernameRef.current || username;
        const storedMessages = allMessages.filter((msg) => {
          const msgSender = msg.sender?.toLowerCase();
          const msgReceiver = msg.receiver?.toLowerCase();
          return (
            msgSender === selUsername ||
            msgReceiver === selUsername ||
            (msgReceiver === currentUsername.toLowerCase() &&
              msgSender === selUsername)
          );
        });

        // Merge history and stored messages, removing duplicates
        const messageMap = new Map();

        // Add history messages first
        normalizedHistory.forEach((msg) => {
          messageMap.set(msg.id, msg);
        });

        // Add stored messages (will overwrite if same ID, or add new ones)
        storedMessages.forEach((msg) => {
          if (!messageMap.has(msg.id)) {
            messageMap.set(msg.id, msg);
          }
        });

        // Convert to array and sort by timestamp
        const mergedMessages = Array.from(messageMap.values()).sort((a, b) => {
          const timeA = new Date(a.timestamp).getTime();
          const timeB = new Date(b.timestamp).getTime();
          return timeA - timeB;
        });

        setMessages(mergedMessages);
      } catch (error) {
        console.error("[Chat] Error loading history:", error);
        // Even if history fails, show stored messages for this chat
        const selUsername = selectedChat.username?.toLowerCase();
        const currentUsername = usernameRef.current || username;
        const storedMessages = allMessages.filter((msg) => {
          const msgSender = msg.sender?.toLowerCase();
          const msgReceiver = msg.receiver?.toLowerCase();
          return (
            msgSender === selUsername ||
            msgReceiver === selUsername ||
            (msgReceiver === currentUsername.toLowerCase() &&
              msgSender === selUsername)
          );
        });
        setMessages(storedMessages);
      } finally {
        setIsLoadingHistory(false);
      }
    };

    loadHistory();
  }, [selectedChat, username]);

  // Sync messages when allMessages changes and a chat is selected
  useEffect(() => {
    if (!selectedChat || !username || username === "unknown") return;

    const selUsername = selectedChat.username?.toLowerCase();
    const currentUsername = usernameRef.current || username;

    // Filter messages for the selected chat
    const relevantMessages = allMessages.filter((msg) => {
      const msgSender = msg.sender?.toLowerCase();
      const msgReceiver = msg.receiver?.toLowerCase();
      return (
        msgSender === selUsername ||
        msgReceiver === selUsername ||
        (msgReceiver === currentUsername.toLowerCase() &&
          msgSender === selUsername)
      );
    });

    // Merge with current messages, removing duplicates
    setMessages((prev) => {
      const messageMap = new Map();

      // Add existing messages
      prev.forEach((msg) => {
        messageMap.set(msg.id, msg);
      });

      // Add new messages from allMessages
      relevantMessages.forEach((msg) => {
        if (!messageMap.has(msg.id)) {
          messageMap.set(msg.id, msg);
        }
      });

      // Convert to array and sort by timestamp
      const merged = Array.from(messageMap.values()).sort((a, b) => {
        const timeA = new Date(a.timestamp).getTime();
        const timeB = new Date(b.timestamp).getTime();
        return timeA - timeB;
      });

      return merged;
    });
  }, [allMessages, selectedChat, username]);

  const sendMessage = useCallback((): void => {
    if (!message.trim() || !selectedChat) return;
    if (!connected) {
      console.error("[Chat] WebSocket not connected");
      alert("Connection lost. Please refresh the page.");
      return;
    }

    const messageData = {
      receiver: selectedChat.username,
      content: message.trim(),
    };

    try {
      // Send via centralized socket
      socketSend(messageData);

      // Optimistically add message to UI
      const optimisticMsg = normalizeMessage({
        id: `temp-${Date.now()}`,
        sender_username: username,
        receiver_username: selectedChat.username,
        content: message.trim(),
        timestamp: new Date().toISOString(),
      });

      // Upsert optimistic message into allMessages and current messages
      setAllMessages((prev) => upsertMessage(prev, optimisticMsg));
      setMessages((prev) => upsertMessage(prev, optimisticMsg));

      setMessage("");
    } catch (error) {
      console.error("[Chat] Error sending message:", error);
      alert("Failed to send message. Please try again.");
    }
  }, [message, selectedChat, connected, socketSend, username]);

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="h-screen bg-gray-50 dark:bg-gray-900 p-2 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 h-full">
        {/* Chat List Card */}
        <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Conversations
            </h2>

            {/* Search */}
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
              />
            </div>
          </div>

          {/* Chat List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {loading ? (
              <ChatListSkeleton />
            ) : (
              chatList.map((chat) => (
                <div
                  key={chat.username} // Uses: "kumaran@gmail.com"
                  onClick={() => {
                    route.push(`/mentor/chats/${chat.username}`);
                    // Update state and the ref immediately so WS handler sees the selection
                    // setSelectedChat(chat);
                    // selectedChatRef.current = chat;
                    // console.log(chat);
                    // console.log(
                    //   "[Chat] selected chat clicked:",
                    //   chat?.username,
                    //   "instance:",
                    //   instanceId.current
                    // );
                  }}
                  className={`flex items-center gap-3 p-3 cursor-pointer rounded-xl transition-colors duration-200 ${
                    selectedChat?.username === chat.username
                      ? "bg-teal-100 dark:bg-teal-800/50"
                      : "hover:bg-gray-100 dark:hover:bg-gray-700/50"
                  }`}
                >
                  {/* Renders an image if profileImage is not null, otherwise renders a fallback Avatar */}

                  <UserAvatar
                    imageSrc={chat.profileImage}
                    name={chat.username}
                    size="lg"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      {/* Displays the user's name. Since firstName and lastName are empty, it shows the username. */}
                      <p className="font-semibold text-gray-800 dark:text-white truncate">
                        {`${chat.firstName} ${chat.lastName}`.trim() ||
                          chat.username}
                      </p>
                      {/* This is currently a placeholder and would need to be connected to real message data. */}
                      <p className="text-xs text-gray-400 dark:text-gray-500">
                        10:30 AM
                      </p>
                    </div>
                    {/* This is also a placeholder for the last message preview. */}
                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                      Last message here...
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Window Card */}
        <ChatWindow
          selectedChat={selectedChat}
          messages={messages}
          isLoadingHistory={isLoadingHistory}
          wsConnected={wsConnected}
          message={message}
          setMessage={setMessage}
          sendMessage={sendMessage}
          handleKeyPress={handleKeyPress}
          messagesEndRef={messagesEndRef}
        />
      </div>
    </div>
  );
};

export default Chat;
