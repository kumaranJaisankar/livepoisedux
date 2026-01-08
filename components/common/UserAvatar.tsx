"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { getImageSrc, getInitials, getAvatarColor } from "@/lib/avatar-utils";

export type AvatarSize = "xsm" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

interface UserAvatarProps {
  /**
   * Display name for the avatar
   */
  name?: string;

  /**
   * Base64 or URL image source
   */
  imageSrc?: string | null;

  /**
   * Loading state
   */
  isLoading?: boolean;

  /**
   * Size of avatar
   * @default "md"
   */
  size?: AvatarSize;

  /**
   * Additional CSS classes
   */
  className?: string;

  /**
   * Alt text for image
   */
  alt?: string;
}

const sizeClasses: Record<AvatarSize, string> = {
  xsm: "w-6 h-6 text-xs",
  sm: "w-8 h-8 text-xs",
  md: "w-12 h-12 text-sm",
  lg: "w-16 h-16 text-lg",
  xl: "w-20 h-20 text-xl",
  "2xl": "w-24 h-24 text-2xl",
  "3xl": "w-28 h-28 text-3xl",
};

const skeletonSizes: Record<AvatarSize, string> = {
  xsm: "w-6 h-6",
  sm: "w-8 h-8",
  md: "w-12 h-12",
  lg: "w-16 h-16",
  xl: "w-20 h-20",
  "2xl": "w-24 h-24",
  "3xl": "w-28 h-28",
};

/**
 * Reusable UserAvatar component with configurable size
 * Displays user image or initials fallback with consistent styling
 *
 * @example
 * // With image
 * <UserAvatar name="John Doe" imageSrc={base64String} size="lg" />
 *
 * // Loading state
 * <UserAvatar name="John Doe" isLoading={true} size="md" />
 *
 * // Just initials
 * <UserAvatar name="Jane Smith" size="sm" />
 */
export default function UserAvatar({
  name = "User",
  imageSrc,
  isLoading = false,
  size = "md",
  className = "",
  alt,
}: UserAvatarProps) {
  const initials = getInitials(name);
  const avatarSrc = getImageSrc(imageSrc);
  const avatarColor = getAvatarColor(name);
  const sizeClass = sizeClasses[size];
  const skeletonSize = skeletonSizes[size];
  //   console.log("UserAvatar Render:", { name, imageSrc, isLoading, size });
  if (isLoading) {
    return (
      <Skeleton
        className={`rounded-full ${skeletonSize} ${className} border-2 border-teal-200 dark:border-teal-700`}
        aria-label="Loading avatar"
      />
    );
  }

  return (
    <Avatar
      className={`${sizeClass} border-2 border-teal-200 dark:border-teal-700 ${className}`}
    >
      {avatarSrc ? (
        <AvatarImage src={avatarSrc} alt={alt || name || "User avatar"} />
      ) : null}
      <AvatarFallback className={`${avatarColor} text-white font-semibold`}>
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
