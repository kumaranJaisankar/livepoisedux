export interface PostAuthor {
  user_id: string;
  name: string;
  role: string;
}

export interface PostCommunity {
  id: string;
  collection: string;
}

// Post type for comment response (slightly simplified for brevity)
export interface PostInCommentResponse {
  id: string;
  updated_at: string;
  community: PostCommunity;
  community_id: string;
  author: PostAuthor;
  title: string;
  content: string;
  tags: string[];
  likes: number;
  visibility: string;
}

// Create Comment request body
export interface CreateCommentRequest {
  text: string;
  parent_id: string | null;
}

// Create Comment response
export interface CreateCommentResponse {
  _id: string;
  updated_at: string;
  post: PostInCommentResponse;
  post_id: string;
  author: PostAuthor;
  text: string;
  parent_id: string | null;
  root_id: string;
  path: string;
  depth: number;
  children_count: number;
  likes: number;
  liked_by: string[]; // array of user IDs or similar
}
