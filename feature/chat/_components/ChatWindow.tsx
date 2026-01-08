import React from "react";
import {
  Send,
  Paperclip,
  Smile,
  Phone,
  Video,
  MoreHorizontal,
} from "lucide-react";
import UserAvatar from "@/components/common/UserAvatar";
import { ChatMessagesSkeleton } from "@/components/common/SkeletonLoaders";
import type { Mentee, Mentor } from "@/types/user";
import { format } from "date-fns";
import { chatTimeStamp } from "@/lib/date-time-utils";

type ChatUser = Mentee | Mentor;

interface NormalizedMessage {
  id: string;
  sender: string;
  receiver: string;
  content: string;
  isOwn: boolean;
  timestamp: string;
}

interface ChatWindowProps {
  selectedChat: ChatUser | null;
  messages: NormalizedMessage[];
  isLoadingHistory: boolean;
  wsConnected: boolean;
  message: string;
  setMessage: (message: string) => void;
  sendMessage: () => void;
  handleKeyPress: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  selectedChat,
  messages,
  isLoadingHistory,
  wsConnected,
  message,
  setMessage,
  sendMessage,
  handleKeyPress,
  messagesEndRef,
}) => {
  if (!selectedChat) {
    return (
      <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Send size={36} className="text-white" />
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
              Choose a conversation
            </h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-sm">
              Select someone from your conversations to start messaging and get
              the support you need
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
      {/* Chat Header */}
      <div className="p-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <UserAvatar
              imageSrc={selectedChat.profileImage}
              name={selectedChat.username}
            />
          </div>
          <div>
            <h3 className="font-semibold text-base text-gray-900 dark:text-white">
              {`${selectedChat.firstName} ${selectedChat.lastName}`.trim() ||
                selectedChat.username}
            </h3>
            <div className="flex items-center gap-2">
              {wsConnected ? (
                <span className="text-[10px] text-green-500">● Connected</span>
              ) : (
                <span className="text-[10px] text-red-500">● Disconnected</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center">
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
            <Phone size={16} className="text-gray-500 dark:text-gray-400" />
          </button>
          {/* <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
            <Video size={16} className="text-gray-500 dark:text-gray-400" />
          </button> */}
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
            <MoreHorizontal
              size={16}
              className="text-gray-500 dark:text-gray-400"
            />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {isLoadingHistory ? (
          <ChatMessagesSkeleton />
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No messages yet. Start the conversation!
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-end gap-2 ${
                msg.isOwn ? "justify-end" : "justify-start"
              }`}
            >
              {!msg.isOwn && (
                <div className="rounded-full self-start shrink-0 overflow-hidden">
                  <UserAvatar
                    imageSrc={selectedChat.profileImage}
                    name={selectedChat.username}
                    size="xsm"
                  />
                </div>
              )}
              <div
                className={`max-w-lg px-3 py-2 rounded-xl ${
                  msg.isOwn
                    ? "bg-teal-500 text-white rounded-br-none"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-none"
                }`}
              >
                <p className="text-sm leading-relaxed">{msg.content}</p>
                {/* <p>{msg.timestamp}</p> */}
                {msg.timestamp && (
                  <p
                    className={`text-[10px] mt-1 ${
                      msg.isOwn
                        ? "text-teal-100"
                        : "text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    {chatTimeStamp(msg.timestamp)}
                  </p>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-2 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shrink-0">
        <div className="relative">
          <input
            type="text"
            placeholder="Type a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            className="w-full pl-10 pr-20 py-2 bg-gray-100 dark:bg-gray-700 border-none rounded-full text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <button className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full">
              <Paperclip
                size={18}
                className="text-gray-500 dark:text-gray-400"
              />
            </button>
          </div>
          <div className="absolute right-1.5 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
            <button className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full">
              <Smile size={18} className="text-gray-500 dark:text-gray-400" />
            </button>
            <button
              onClick={sendMessage}
              disabled={!message.trim()}
              className="flex items-center justify-center w-8 h-8 bg-teal-500 hover:bg-teal-600 disabled:bg-gray-400 dark:disabled:bg-gray-600 text-white rounded-full transition-colors shadow-sm"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
