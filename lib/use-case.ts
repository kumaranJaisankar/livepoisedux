import { LoginDetails } from "@/types/user";
import {
  BellDot,
  LayoutDashboard,
  MessageCircle,
  MessageSquare,
  Users,
  UserSearchIcon,
} from "lucide-react";
import React from "react";

export interface NavigationItem {
  id: string;
  label: string;
  icon: React.ElementType;
  roles: string[];
}

export const allNavigationItems: NavigationItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: ["admin", "mentor", "mentee"],
  },
  { id: "users", label: "Manage Users", icon: Users, roles: ["admin"] },
  {
    id: "mentor-search",
    icon: UserSearchIcon,
    label: "Find Mentor",
    roles: ["mentee"],
  },
  {
    id: "forums",
    label: "Forums",
    icon: MessageSquare,
    roles: ["admin", "mentor", "mentee"],
  },
  {
    id: "chats",
    label: "Chats",
    icon: MessageCircle,
    roles: ["admin", "mentor", "mentee"],
  },
  //   {
  //     id: "profile",
  //     label: "Profile",
  //     icon: UserIcon,
  //     roles: ["admin", "mentor", "mentee"],
  //   },
  {
    id: "notifications",
    label: "Notifications",
    icon: BellDot,
    roles: ["admin", "mentor", "mentee"],
  },
];

function formatDateTimeMMDDYYYY(isoDateStr: Date | string): string {
  const date = new Date(isoDateStr);
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are zero-indexed
  const day = String(date.getDate()).padStart(2, "0");
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return `${month}-${day}-${year} ${hours}:${minutes}:${seconds}`;
}
export function formattedDate(user?: LoginDetails | null): string {
  return formatDateTimeMMDDYYYY(user?.lastLoggedInAt || "2025-06-10T10:00:00");
}
