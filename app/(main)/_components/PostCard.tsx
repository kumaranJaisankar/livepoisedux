"use client";
import { Post } from "@/types/forums";
import {
  ThumbsUp,
  MessageCircle,
  MoreHorizontal,
  Pin,
  User,
} from "lucide-react";
import Image from "next/image";

interface PostCardProps {
  post: Post;
  onClick: () => void;
}

const PostCard = ({ post, onClick }: PostCardProps) => {
  return (
    <div
      onClick={onClick}
      className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 cursor-pointer hover:shadow-lg hover:border-teal-500/50 transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {post.isAnonymous ? (
            <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
              <User size={20} className="text-gray-500 dark:text-gray-400" />
            </div>
          ) : post.avatar ? (
            <Image
              src={post.avatar}
              alt={post.author}
              width={64}
              height={64}
              className="rounded-full w-10 h-10  object-cover flex-shrink-0"
              unoptimized={false}
              quality={75}
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
              <User size={20} className="text-gray-500 dark:text-gray-400" />
            </div>
          )}
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">
              {post.author}
              {post.authorType === "mentor" && (
                <span className="ml-2 text-xs font-medium bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200 px-2 py-0.5 rounded-full">
                  Mentor
                </span>
              )}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {post.timeAgo}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {post.isPinned && (
            <Pin
              size={16}
              className="text-gray-400 dark:text-gray-500"
              aria-label="Pinned post"
            />
          )}
          <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <MoreHorizontal size={20} />
          </button>
        </div>
      </div>
      <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2 leading-snug">
        {post.title}
      </h2>
      <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
        {post.content}
      </p>
      <div className="flex flex-wrap gap-2 mb-4">
        {post.tags.map((tag) => (
          <span
            key={tag}
            className="px-2.5 py-1 bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 rounded-full text-xs font-medium"
          >
            {tag}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
        <div className="flex items-center gap-1.5">
          <ThumbsUp size={16} />
          <span>{post.likes}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MessageCircle size={16} />
          <span>{post.replies}</span>
        </div>
      </div>
    </div>
  );
};

export default PostCard;
