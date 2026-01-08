export interface Post {
  id: string | number;
  title: string;
  content: string;
  author: string;
  authorType: "mentor" | "mentee";
  avatar: string | null;
  timeAgo: string;
  replies: number;
  likes: number;
  tags: string[];
  isPinned: boolean;
  isAnonymous: boolean;
}

export interface Flair {
  id: string;
  label: string;
  color: string;
}

export interface Privacy {
  id: string;
  label: string;
  icon: React.ElementType;
}

export interface Comment {
  id: string | number;
  postId: string | number;
  author: string;
  authorType: "mentee" | "mentor";
  avatar: string | null;
  timeAgo: string;
  content: string;
  likes: number;
  isAnonymous?: boolean;
  replies: Comment[];
}
