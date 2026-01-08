export interface ChatListItem {
  id: number;
  name: string;
  role: "Mentor" | "Mentee";
  lastMessage: string;
  timestamp: string;
  unread: number;
  online: boolean;
  avatar: string;
}

export interface Message {
  id: number;
  sender: string;
  content: string;
  timestamp: string;
  isOwn: boolean;
}

export interface ChatMessage {
  id: string;
  updated_at: string; // ISO date string
  sender_username: string;
  receiver_username: string;
  content: string;
  timestamp: string; // ISO date string
  is_encrypted: boolean;
}

// The response is an array of ChatMessage
export type GetChatHistoryResponse = ChatMessage[];
