/* eslint-disable @typescript-eslint/no-explicit-any */

import { CreateCommentRequest, CreateCommentResponse } from "@/types/comment";
import { fastApiInstance } from "./api-instance";
import type {
  CreateCommunityRequest,
  CreateCommunityResponse,
  GetCommunitiesResponse,
} from "@/types/forum";
import type {
  CreatePostRequest,
  CreatePostResponse,
  GetPostByIdResponse,
  GetPostsResponse,
} from "@/types/post";
import { FindMentorRequest, FindMentorResponse } from "@/types/findmentor";

//------------------ Community APIs ------------------//

// Create Community (POST)
export const createCommunity = async (
  communityData: CreateCommunityRequest
): Promise<CreateCommunityResponse> => {
  try {
    const response = await fastApiInstance.post<CreateCommunityResponse>(
      "/communities",
      communityData
    );
    return response.data;
  } catch (error: any) {
    console.error(
      "Error creating community:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

// Get Communities (GET)
export const getCommunities = async (): Promise<GetCommunitiesResponse> => {
  try {
    const response = await fastApiInstance.get<GetCommunitiesResponse>(
      "/communities"
    );
    return response.data;
  } catch (error: any) {
    console.error(
      "Error fetching communities:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

//------------------ Post APIs ------------------//

export const createPost = async (
  communityId: string,
  postData: CreatePostRequest
): Promise<CreatePostResponse> => {
  try {
    const response = await fastApiInstance.post<CreatePostResponse>(
      `/communities/${communityId}/posts`,
      postData
    );
    return response.data;
  } catch (error: any) {
    console.error(
      "Error creating post:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

export const getPosts = async (
  communityId: string,
  params: any
): Promise<GetPostsResponse> => {
  try {
    const response = await fastApiInstance.get<GetPostsResponse>(
      `/communities/${communityId}/posts`,
      { params }
    );
    return response.data;
  } catch (error: any) {
    console.error(
      "Error fetching posts:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};
export const getPostById = async (
  postId: string
): Promise<GetPostByIdResponse> => {
  try {
    const response = await fastApiInstance.get<GetPostByIdResponse>(
      `/posts/${postId}?tree=true&limit=50&skip=0`
    );
    return response.data;
  } catch (error: any) {
    console.error(
      `Error fetching post ${postId}:`,
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

// ------------------ Comment APIs ------------------//

export const createComment = async (
  postId: string,
  commentData: CreateCommentRequest
): Promise<CreateCommentResponse> => {
  try {
    const response = await fastApiInstance.post<CreateCommentResponse>(
      `/posts/${postId}/comments`,
      commentData
    );
    return response.data;
  } catch (error: any) {
    console.error(
      "Error creating comment:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};
export const likePost = async (postId: string): Promise<any> => {
  try {
    const response = await fastApiInstance.post(`/posts/${postId}/like`);
    return response.data;
  } catch (error: any) {
    console.error(
      `Error liking post ${postId}:`,
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

// ------------------ MatchMaking APIs ------------------//

export const findMentors = async (
  searchCriteria: FindMentorRequest
): Promise<FindMentorResponse> => {
  try {
    const response = await fastApiInstance.post<FindMentorResponse>(
      "api/matchmaking/find-mentors",
      searchCriteria
    );
    return response.data;
  } catch (error: any) {
    console.error(
      "Error finding mentors:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};
