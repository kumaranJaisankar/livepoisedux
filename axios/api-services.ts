/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  ProfileFormData,
  UploadImageResponse,
  UserDetail,
  UserUpdateRequest,
} from "@/types/user";
import { springApiInstance as api } from "./api-instance";

// ---------- Types ----------

// Auth
export interface LoginRequest {
  email: string;
}
export interface LoginResponse {
  token: string;
  user: User;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  // Add other fields as needed
}
export interface RegisterResponse {
  user: User;
  token: string;
}

// User
export interface User {
  id: string;
  name: string;
  email: string;
  // Add other fields as needed
}



// ---------- API Services ----------

// Auth
export const loginUser = async (email: string): Promise<LoginResponse> => {
  try {
    const res = await api.post<LoginResponse>("/auth/login", { email });
    return res.data;
  } catch (error: any) {
    console.error(
      "Error logging in user:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

export const createUser = async (
  data: RegisterRequest
): Promise<RegisterResponse> => {
  try {
    const res = await api.post<RegisterResponse>("/auth/register", data);
    return res.data;
  } catch (error: any) {
    console.error(
      "Error creating user:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

export const getUserByName = async (userName: string): Promise<UserDetail> => {
  try {
    const res = await api.get<UserDetail>(`/profile/${userName}`);
    return res.data;
  } catch (error: any) {
    console.error(
      "Error fetching user by name:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

export const updateUser = async (
  userName: string,
  data: ProfileFormData
): Promise<User> => {
  try {
    const res = await api.put<User>(`/profile/updateProfile/${userName}`, data);
    return res.data;
  } catch (error: any) {
    console.error(
      "Error updating user:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

// Image
export const uploadImage = async (
  formData: FormData
): Promise<UploadImageResponse> => {
  try {
    const res = await api.post<UploadImageResponse>(
      "/images/uploadImage",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return res.data;
  } catch (error: any) {
    console.error(
      "Error uploading image:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

export const getUserImage = async (
  userName: string
): Promise<UploadImageResponse> => {
  try {
    const res = await api.get<UploadImageResponse>(
      `/images/getUserImage?username=${userName}`
    );
    return res.data;
  } catch (error: any) {
    console.error(
      "Error fetching user image:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};


