/* eslint-disable react-hooks/set-state-in-effect */
"use client";
import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getCommunities,
  createCommunity,
  getPosts,
  createPost,
  getPostById,
} from "@/axios/forum-service";
import {
  Plus,
  Users,
  MessageSquare,
  Flame,
  ArrowUp,
  Clock,
  Hash,
  X,
} from "lucide-react";
import PostCard from "./_components/PostCard";
import PostDetail from "./_components/PostDetails";
import CreatePost from "./_components/CreatePost";
import { useSession } from "next-auth/react";
import useUserStore from "@/store/useUserStore";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  GetCommunitiesResponse,
  CreateCommunityRequest,
} from "@/types/forum";
import type {
  GetPostsResponse,
  GetPostByIdResponse,
  CreatePostRequest,
} from "@/types/post";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const Forum = () => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const session = useSession();
  const userType = session.data?.user_type?.toLowerCase() || "mentee";
  const { userDetail } = useUserStore();
  const [selectedCommunity, setSelectedCommunity] = useState<string | null>(
    null
  );
  const [selectedPost, setSelectedPost] = useState<string | null>(null);
  const [showCreateCommunity, setShowCreateCommunity] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [activeFilter, setActiveFilter] = useState<
    "latest" | "popular" | "top"
  >("latest");

  const {
    data: communities,
    isLoading: communitiesLoading,
    isError: communitiesError,
  } = useQuery<GetCommunitiesResponse>({
    queryKey: ["communities"],
    queryFn: getCommunities,
  });

  useEffect(() => {
    if (!selectedCommunity && communities && communities.length > 0) {
      setSelectedCommunity(communities[0].id);
    }
  }, [communities, selectedCommunity]);

  const {
    data: posts,
    isLoading: postsLoading,
    isError: postsError,
  } = useQuery<GetPostsResponse>({
    queryKey: ["posts", selectedCommunity, activeFilter],
    queryFn: () => getPosts(selectedCommunity!, { sortBy: activeFilter }),
    enabled: !!selectedCommunity && !selectedPost,
  });

  const {
    data: postDetail,
    isLoading: postDetailLoading,
    isError: postDetailError,
  } = useQuery<GetPostByIdResponse>({
    queryKey: ["post", selectedPost],
    queryFn: () => getPostById(selectedPost!),
    enabled: !!selectedPost,
  });

  const createCommunityMutation = useMutation({
    mutationFn: createCommunity,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["communities"] });
      setShowCreateCommunity(false);
      toast.success("Community created successfully!", {
        position: "top-right",
      });
    },
    onError: () => {
      toast.error("Failed to create community. Please try again.", {
        position: "top-right",
      });
    },
  });

  const createPostMutation = useMutation({
    mutationFn: ({
      communityId,
      postData,
    }: {
      communityId: string;
      postData: CreatePostRequest;
    }) => createPost(communityId, postData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts", selectedCommunity] });
      setShowCreatePost(false);
      toast.success("Post created successfully!", { position: "top-right" });
    },
    onError: () => {
      toast.error("Failed to create post. Please try again.", {
        position: "top-right",
      });
    },
  });

  const handleCreateCommunity = (formData: {
    name: string;
    description: string;
    tags: string[];
  }) => {
    const communityData: CreateCommunityRequest = {
      ...formData,
      created_by: {
        user_id:
          `${userDetail?.userProfile.userId}` ||
          `${userDetail?.userProfile.profileId}` ||
          "unknown",
        name: userDetail?.userProfile.username || "Anonymous",
        role: "Mentor",
      },
    };
    createCommunityMutation.mutate(communityData);
  };

  const handleCreatePost = (postData: {
    title: string;
    content: string;
    tags: string[];
    visibility: string;
  }) => {
    if (!selectedCommunity) return;
    createPostMutation.mutate({
      communityId: selectedCommunity,
      postData: {
        ...postData,
        author: {
          user_id:
            `${userDetail?.userProfile.userId}` ||
            `${userDetail?.userProfile.profileId}` ||
            "unknown",
          name: userDetail?.userProfile.username || "Anonymous",
          role: "Mentor",
        },
      },
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 lg:px-8 py-6">
        <div className="flex gap-6 min-h-screen">
          {/* Left Sidebar: Communities */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-6 max-h-[calc(100vh-3rem)] overflow-y-auto space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Communities
                </h2>
                <button
                  onClick={() => setShowCreateCommunity(true)}
                  className="cursor-pointer p-1.5 rounded-md bg-teal-500 hover:bg-teal-600 dark:hover:bg-teal-700 text-white transition-colors"
                  title="Create community"
                >
                  <Plus size={16} />
                </button>
              </div>

              <nav className="space-y-1">
                {communitiesLoading ? (
                  <CommunitySkeleton />
                ) : communitiesError ? (
                  <p className="text-xs text-red-500 px-2 py-1">
                    Failed to load communities
                  </p>
                ) : (
                  communities?.map((community) => (
                    <div
                      key={community.id}
                      onClick={() => {
                        setSelectedCommunity(community.id);
                        setSelectedPost(null);
                      }}
                      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedCommunity === community.id
                          ? "bg-teal-100 dark:bg-teal-900/50 text-teal-800 dark:text-teal-200 font-semibold"
                          : "hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300"
                      }`}
                    >
                      <div className="w-8 h-8 rounded-md bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        <Users size={16} />
                      </div>
                      <span>{community.name}</span>
                    </div>
                  ))
                )}
              </nav>
            </div>
          </aside>

          {/* Main Content */}
          <main className="absolut flex-1 min-w-0">
            {/* Filter Tabs */}
            <div className="sticky top-0 z-20 bg-white dark:bg-gray-900 mb-6 pb-3 border-b border-gray-200 dark:border-gray-800 pt-6">
              <div className="flex items-center justify-between">
                <nav className="flex gap-1">
                  <FilterButton
                    active={activeFilter === "latest"}
                    onClick={() => setActiveFilter("latest")}
                    icon={Clock}
                    label="Latest"
                  />
                  <FilterButton
                    active={activeFilter === "popular"}
                    onClick={() => setActiveFilter("popular")}
                    icon={Flame}
                    label="Popular"
                  />
                  <FilterButton
                    active={activeFilter === "top"}
                    onClick={() => setActiveFilter("top")}
                    icon={ArrowUp}
                    label="Top"
                  />
                </nav>
                <button
                  onClick={() => setShowCreatePost(true)}
                  className="cursor-pointer px-6 py-2 rounded-md bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium flex items-center gap-2 transition-colors"
                >
                  <Plus size={16} />
                  <span className="hidden sm:inline">New Post</span>
                </button>
              </div>
            </div>

            {/* Posts Feed */}
            <div className="space-y-4">
              {postsLoading ? (
                <PostsSkeleton />
              ) : postsError ? (
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 text-center">
                  <p className="text-sm text-red-500">Failed to load posts</p>
                </div>
              ) : posts?.length === 0 ? (
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-12 text-center">
                  <MessageSquare
                    size={48}
                    className="mx-auto text-gray-400 dark:text-gray-600 mb-4"
                  />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    No posts yet
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    Be the first to create a post in this community!
                  </p>
                  <button
                    onClick={() => setShowCreatePost(true)}
                    className="px-4 py-2 rounded-md bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium inline-flex items-center gap-2"
                  >
                    <Plus size={16} />
                    Create Post
                  </button>
                </div>
              ) : (
                posts?.map((post) => (
                  <PostCard
                    key={post._id}
                    post={post}
                    onClick={() =>
                      router.push(`/${userType}/forums/${post._id}`)
                    }
                  />
                ))
              )}
            </div>
          </main>

          {/* Right Sidebar */}
          <aside className="hidden xl:block w-80 flex-shrink-0">
            <div className="sticky top-6 max-h-[calc(100vh-3rem)] overflow-y-auto space-y-4">
              {/* Trending Topics */}
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
                  Trending Topics
                </h3>
                <div className="space-y-3">
                  {[
                    { tag: "mentalhealth", posts: "1.2k" },
                    { tag: "recovery", posts: "856" },
                    { tag: "mindfulness", posts: "743" },
                    { tag: "anxiety-support", posts: "621" },
                    { tag: "selfcare", posts: "512" },
                  ].map((item) => (
                    <button
                      key={item.tag}
                      className="w-full text-left flex items-start gap-2 group"
                    >
                      <Hash
                        size={16}
                        className="text-gray-400 dark:text-gray-600 mt-0.5 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 group-hover:text-teal-600 dark:group-hover:text-teal-400 truncate">
                          {item.tag}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {item.posts} posts
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* About */}
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
                  About Forums
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Connect with mentors and mentees, share experiences, and find
                  support in our community forums.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {showCreateCommunity && (
        <CreateCommunityForm
          onSubmit={handleCreateCommunity}
          onClose={() => setShowCreateCommunity(false)}
          isLoading={createCommunityMutation.isPending}
        />
      )}

      {showCreatePost && selectedCommunity && (
        <CreatePost
          onSubmit={handleCreatePost}
          onClose={() => setShowCreatePost(false)}
          isLoading={createPostMutation.isPending}
        />
      )}
    </div>
  );
};

interface FilterButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ size: number }>;
  label: string;
}

const FilterButton: React.FC<FilterButtonProps> = ({
  active,
  onClick,
  icon: Icon,
  label,
}) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
      active
        ? "bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-300"
        : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
    }`}
  >
    <Icon size={16} />
    <span>{label}</span>
  </button>
);

// Skeleton Loaders
const CommunitySkeleton = () => (
  <div className="space-y-2">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="flex items-center gap-3 px-3 py-2">
        <Skeleton className="w-5 h-5 rounded" />
        <Skeleton className="h-4 flex-1" />
      </div>
    ))}
  </div>
);

const PostsSkeleton = () => (
  <div className="space-y-4">
    {[...Array(3)].map((_, i) => (
      <div
        key={i}
        className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6"
      >
        <div className="flex items-start gap-4">
          <Skeleton className="w-10 h-10 rounded-full" />
          <div className="flex-1 space-y-3">
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-5 w-3/4" />
            </div>
            <Skeleton className="h-16 w-full" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

interface CreateCommunityFormProps {
  onSubmit: (data: {
    name: string;
    description: string;
    tags: string[];
  }) => void;
  onClose: () => void;
  isLoading: boolean;
}

const CreateCommunityForm: React.FC<CreateCommunityFormProps> = ({
  onSubmit,
  onClose,
  isLoading,
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ name, description, tags: tags.split(",").map((t) => t.trim()) });
  };

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-800 rounded-lg w-full max-w-lg shadow-xl">
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Create a Post
          </h2>
          <button
            onClick={onClose}
            className="cursor-pointer p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
          >
            <X size={20} className="text-gray-500 dark:text-gray-400" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
              Name
            </label>
            <input
              type="text"
              placeholder="e.g., Mindfulness & Meditation"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
              Description
            </label>
            <textarea
              placeholder="What is this community about?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none resize-none"
              rows={4}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              placeholder="e.g., wellness, anxiety, support"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer px-4 py-2 rounded-md border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className=" cursor-pointer px-4 py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              disabled={isLoading}
            >
              {isLoading ? "Creating..." : "Create Community"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Forum;
