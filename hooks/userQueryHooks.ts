"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import useUserStore from "@/store/useUserStore";
import {
  loginUser,
  getUserByName,
  getUserImage,
  uploadImage,
  updateUser,
} from "../axios/api-services";
import { toast } from "sonner";
import { ProfileFormData } from "@/types/user";

interface UseUserQueriesProps {
  email?: string;
  preferred_username?: string;
  autoSync?: boolean; // Auto-sync with Zustand store
}

export function useUserQueries({
  email,
  preferred_username,
  autoSync = false,
}: UseUserQueriesProps) {
  const queryClient = useQueryClient();
  const { setUser, setUserImage, setLoading } = useUserStore();

  // Login Query - Must succeed first
  const {
    data: loginData,
    isLoading: isLoginLoading,
    isSuccess: isLoginSuccess,
    isError: isLoginError,
  } = useQuery({
    queryKey: ["user", email],
    queryFn: () => loginUser(email!),
    enabled: !!email,
  });

  // User Profile Query - Only enabled after successful login
  const {
    data: userProfile,
    refetch: refetchUserProfile,
    isLoading: isProfileLoading,
    isError: isProfileError,
  } = useQuery({
    queryKey: ["userprofile", preferred_username],
    queryFn: () => getUserByName(preferred_username!),
    enabled: !!preferred_username,
    staleTime: 15 * 60 * 1000, // 15 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes cache
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: 1,
  });

  // update userprofile query to be enabled only after login success

  const { mutate: updateUserProfile } = useMutation({
    mutationFn: ({
      username,
      data,
    }: {
      username: string;
      data: ProfileFormData;
    }) => updateUser(username || "", data),
    onMutate: () => {
      toast.loading("Updating profile...", {
        id: "profile-toast",
        position: "top-right",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["userprofile", preferred_username],
      });
      toast.success("Profile updated!", {
        id: "profile-toast",
        position: "top-right",
      });
    },
    onError: (error) => {
      console.error("Update failed:", error);
      toast.error("Error updating profile", {
        id: "profile-toast",
        position: "top-right",
      });
    },
  });

  // User Image Query - Only enabled after successful login
  const {
    data: userImage,
    refetch: refetchUserImage,
    isLoading: isImageLoading,
  } = useQuery({
    queryKey: ["userImage", preferred_username],
    queryFn: () => getUserImage(preferred_username!),
    enabled: !!preferred_username && isLoginSuccess,
    staleTime: 15 * 60 * 1000, // 15 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes cache
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    retry: 1,
  });

  // Auto-sync with Zustand store when autoSync is enabled
  useEffect(() => {
    if (!autoSync) return;

    setLoading(isLoginLoading || isProfileLoading || isImageLoading);
  }, [autoSync, isLoginLoading, isProfileLoading, isImageLoading, setLoading]);

  useEffect(() => {
    if (!autoSync) return;

    if (userProfile && !isProfileError) {
      setUser(userProfile);
    }
  }, [autoSync, userProfile, isProfileError, setUser]);

  useEffect(() => {
    if (!autoSync) return;

    if (userImage?.image) {
      setUserImage(userImage);
    }
  }, [autoSync, userImage, setUserImage]);

  // Upload Profile Image Mutation
  const { mutate: uploadProfileImage, isPending: isUploading } = useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append("username", preferred_username || "");
      formData.append("imageName", file.name);
      formData.append("image", file);
      return uploadImage(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["userImage", preferred_username],
      });
      toast.success("Profile image uploaded successfully👍");
    },
    onError: () => {
      toast.error("Failed to upload profile image. Please try again.");
    },
  });

  return {
    // Login
    loginData,
    isLoginLoading,
    isLoginSuccess,
    isLoginError,

    // User Profile
    userProfile,
    refetchUserProfile,
    isProfileLoading,
    isProfileError,

    // update user profile
    updateUserProfile,

    // User Image
    userImage,
    refetchUserImage,
    isImageLoading,

    // Mutations
    uploadProfileImage,
    isUploading,

    // Combined loading state
    isLoading: isLoginLoading || isProfileLoading || isImageLoading,
  };
}

// Simplified hook for just syncing user data to store
export function useUserSync(email?: string, preferred_username?: string) {
  return useUserQueries({
    email,
    preferred_username,
    autoSync: true,
  });
}
