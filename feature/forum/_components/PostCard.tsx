"'use client';";
import {
  ThumbsUp,
  MessageCircle,
  MoreHorizontal,
  Pin,
  User,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { likePost } from "@/axios/forum-service";
import { useState } from "react";
import { formatDistance } from "date-fns/formatDistance";
import type { Post } from "@/types/post";

interface PostCardProps {
  post: Post;
  onClick: () => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, onClick }) => {
  const queryClient = useQueryClient();
  const [isLiked, setIsLiked] = useState(false);

  const likeMutation = useMutation({
    mutationFn: () => likePost(post._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts", post.community_id] });
    },
    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: ["posts", post.community_id],
      });
      const previousPosts = queryClient.getQueryData([
        "posts",
        post.community_id,
      ]);
      queryClient.setQueryData(
        ["posts", post.community_id],
        (oldData: Post[]) => {
          if (!oldData) return oldData;
          return oldData.map((p: Post) =>
            p._id === post._id ? { ...p, likes: p.likes + 1 } : p
          );
        }
      );
      setIsLiked(true);
      return { previousPosts };
    },
    onError: (err, newPost, context) => {
      if (context?.previousPosts) {
        queryClient.setQueryData(
          ["posts", post.community_id],
          context.previousPosts
        );
      }
      setIsLiked(false);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["posts", post.community_id] });
    },
  });
  // const toast = useToast();
  // const showToast = () => {
  //   toast({
  //     title: "Action Successful!",
  //     description: "Your item has been created successfully.",
  //     status: "success", // info | warning | error
  //     duration: 3000,
  //     isClosable: true,
  //     position: "bottom-right",
  //   });
  // };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isLiked) {
      likeMutation.mutate();
    }
  };

  return (
    <div
      className={`bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg p-6 hover:border-teal-300 dark:hover:border-teal-600 transition-all duration-200 cursor-pointer`}
      onClick={onClick}
    >
      <div className="flex items-start gap-4">
        <img
          src={`https://i.pravatar.cc/150?u=${post.author.name}`}
          alt={post.author.name}
          className="w-10 h-10 rounded-full object-cover flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-gray-800 dark:text-white truncate">
              {post.author.name}
            </h3>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                post.author.role === "mentor"
                  ? "bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300"
                  : "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
              }`}
            >
              {post.author.role}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400 ml-auto flex-shrink-0">
              {/* {post.updated_at} */}
              {formatDistance(new Date(post.updated_at), new Date(), {
                addSuffix: true,
              })}
              {/* {new Date(post.updated_at).toLocaleString()} */}
            </span>
          </div>
          <h2 className="text-base font-bold text-gray-900 dark:text-white my-2 line-clamp-1">
            {post.title}
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">
            {post.content}
          </p>
          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>
          <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mt-4">
            <div className="flex items-center gap-5">
              <button
                onClick={handleLike}
                disabled={isLiked}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors ${
                  isLiked
                    ? "text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/20"
                    : "hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                <ThumbsUp size={16} />
                <span>{post.likes}</span>
              </button>
              <div className="flex items-center gap-1.5 px-3 py-1.5">
                <MessageCircle size={16} />
                <span>0</span>
              </div>
            </div>
            <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
              <MoreHorizontal
                size={18}
                className="text-gray-500 dark:text-gray-400"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostCard;
