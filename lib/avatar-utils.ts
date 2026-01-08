/**
 * Helper functions for user avatar and image handling
 */

/**
 * Converts base64 string to data URL for image src
 * @param base64String - Base64 encoded image string
 * @returns Data URL or null if invalid
 */
export function getImageSrc(base64String?: string | null): string | null {
  if (!base64String || base64String.trim() === "") {
    return null;
  }

  // If already a data URL, return as is
  if (base64String.startsWith("data:image")) {
    return base64String;
  }

  // If it's a regular URL, return as is
  if (
    base64String.startsWith("http://") ||
    base64String.startsWith("https://")
  ) {
    return base64String;
  }

  // Convert base64 to data URL
  // Assume JPEG if no format specified, adjust as needed
  return `data:image/jpeg;base64,${base64String}`;
}

/**
 * Generates initials from first and last name
 * @param firstName - User's first name
 * @param lastName - User's last name
 * @returns Initials (e.g., "JD" for "John Doe")
 */
export function getInitials(name?: string | null): string {
  if (!name) return "?";
  const words = name.split(" ");
  if (words.length > 1) {
    return words[0][0].toUpperCase() + words[1][0].toUpperCase();
  }
  return name[0].toUpperCase();
}

/**
 * Generates a consistent background color based on user's name
 * @param name - User's full name or identifier
 * @returns Tailwind CSS background class
 */
export function getAvatarColor(name?: string | null): string {
  const colors = [
    "bg-teal-500",
    "bg-blue-500",
    "bg-purple-500",
    "bg-pink-500",
    "bg-indigo-500",
    "bg-cyan-500",
    "bg-emerald-500",
    "bg-amber-500",
  ];

  if (!name) {
    return colors[0];
  }

  // Simple hash function to get consistent color
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  return colors[Math.abs(hash) % colors.length];
}

/**
 * Formats last login date
 * @param dateString - ISO date string
 * @returns Formatted date string
 */
export function formatLastLogin(dateString?: string | null): string {
  if (!dateString) {
    return "Never";
  }

  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "Unknown";
  }
}
