// -----------Post Types-----------//

export interface PostAuthor {
  user_id: string | number;
  name: string;
  role: string;
}

export interface PostCommunity {
  id: string;
  collection: string;
}

export interface Post {
  _id: string;
  updated_at: string;
  community: PostCommunity;
  community_id: string;
  author: PostAuthor;
  title: string;
  content: string;
  tags: string[];
  likes: number;
  visibility: string; // e.g., "public"
}

export type GetPostsResponse = Post[];

// Recursive comment type for comments_tree
export interface PostComment {
  id: string;
  text: string;
  author: PostAuthor;
  created_at: string | null;
  updated_at: string;
  depth: number;
  children_count: number;
  likes: number;
  children: PostComment[];
}

// getPostById response type
export interface GetPostByIdResponse {
  post: Post;
  comments_tree: PostComment[];
}

// -------- Create Post Types --------//

// Community type for response
export interface CommunityInPostResponse {
  id: string;
  updated_at: string;
  name: string;
  description: string;
  tags: string[];
  created_by: PostAuthor;
}

// Create Post request body
export interface CreatePostRequest {
  title: string;
  content: string;
  tags: string[];
  visibility: string; // e.g., "public"
  author: PostAuthor;
}

// Create Post response
export interface CreatePostResponse {
  _id: string;
  updated_at: string;
  community: CommunityInPostResponse;
  community_id: string;
  author: PostAuthor;
  title: string;
  content: string;
  tags: string[];
  likes: number;
  visibility: string;
}
