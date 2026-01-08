"use client";

import { useSession, signOut } from "next-auth/react";
import {
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  LogOut,
  LayoutDashboard,
  Users,
  Settings,
  MessageSquare,
  MessageCircle,
  User as UserIcon,
  MonitorSmartphone,
} from "lucide-react";
import { useTheme } from "next-themes";
import { use, useEffect, useState } from "react";
import { useSidebarStore } from "@/store/useSidebarStore";
import useUserStore from "@/store/useUserStore";
import LogoutDialog from "@/components/common/LogoutDialog";
import { allNavigationItems, formattedDate } from "@/lib/use-case";
import { SidebarProps } from "@/types/sidebar";
import { FilterButton } from "../common/FilterButton";
import UserAvatar from "@/components/common/UserAvatar";
import { APP_NAME } from "@/lib/app-strings";
import { SideBarSkeletonLoader } from "../common/SkeletonLoaders";
import Image from "next/image";
import { APP_LOGO_PATH } from "@/lib/app-images";

export default function Sidebar({
  isAuthenticated,
  currentPage,
  onPageChange,
}: SidebarProps) {
  const { theme, setTheme } = useTheme();
  const { data: session, status } = useSession();

  const { isOpen, toggle } = useSidebarStore();
  const { userDetail, loading: userLoading, userImage } = useUserStore();
  const [mounted, setMounted] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  console.log(theme);

  // Get user profile data from store
  const userProfile = userDetail?.userProfile;
  const userImageSrc = userImage?.image || null;
  const displayName = session?.user?.name || "User";

  const navigationItems = allNavigationItems.filter(
    (item) =>
      isAuthenticated &&
      session?.user_type &&
      item.roles.includes(session?.user_type.toLowerCase())
  );
  const userType: string = session?.user_type || userProfile?.userType || "";

  return (
    <div
      className={`${
        isOpen ? "w-20" : "w-72"
      } transition-all duration-300 bg-white dark:bg-[#1a1a1a] border-r border-teal-100 dark:border-gray-800 flex flex-col h-screen fixed left-0 top-0 z-40`}
    >
      {/* Header with Collapse Button */}
      <div className="relative p-3 border-b border-teal-100 dark:border-gray-800">
        {/* Collapse Button at Top Edge */}
        <button
          onClick={toggle}
          className={`absolute ${
            isOpen ? "-right-3" : "-right-4"
          } top-4 w-8 h-8 bg-white dark:bg-gray-800 border border-teal-200 dark:border-gray-600 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-teal-50 dark:hover:bg-gray-700 hover:text-teal-600 dark:hover:text-teal-400 transition-all duration-200 shadow-sm z-50`}
        >
          {isOpen ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
        <div className="flex items-center gap-3">
          <Image
            src={`${APP_LOGO_PATH}`}
            width={65}
            height={65}
            alt="app-logo"
            unoptimized
          />
          {/* <div className="w-10 h-10 bg-gradient-to-r from-teal-500  text-gray-900 dark:text-white   to-cyan-500 rounded-xl flex items-center justify-center flex-shrink-0">
            LP
          </div> */}
          {!isOpen && (
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white font-inter">
                {APP_NAME}
              </h1>
              <p className="text-sm text-teal-600 dark:text-teal-400">
                Healing Together
              </p>
            </div>
          )}
        </div>
      </div>
      {/* User Avatar */}
      {isAuthenticated && session?.accessToken && (
        <div
          className="p-4 border-b border-teal-100 dark:border-gray-800 cursor-pointer"
          onClick={() => onPageChange("profile", userType)}
        >
          <div className="flex items-center gap-3">
            {userLoading ? (
              <>
                <SideBarSkeletonLoader isOpen={isOpen} />
              </>
            ) : (
              <>
                <UserAvatar
                  name={displayName}
                  imageSrc={userImageSrc}
                  size={isOpen ? "md" : "lg"}
                  alt={displayName}
                />
                {!isOpen && (
                  <div className="inline-block min-w-0">
                    <p className="font-semibold text-base text-gray-900 dark:text-white truncate">
                      {displayName}
                    </p>
                    <p className="text-[11px] text-teal-500 dark:text-teal-600 truncate">
                      {userType}
                    </p>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                      Last Login : {formattedDate(userDetail?.loginDetails)}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
      <nav className="flex-1 p-4 space-y-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id, userType!)}
              className={`cursor-pointer w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 group ${
                isActive
                  ? "bg-gradient-to-r from-teal-500 to-teal-300 text-white shadow-md"
                  : "text-gray-600 dark:text-gray-300 hover:bg-teal-50 dark:hover:bg-gray-800 hover:text-teal-600 dark:hover:text-teal-400"
              }`}
            >
              <Icon size={18} className="flex-shrink-0" />
              {!isOpen && (
                <span className="font-medium text-sm font-inter truncate">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>
      {!isOpen ? (
        <div className="flex justify-center items-center mb-2">
          <div
            className="flex items-center justify-center gap-2 p-2 
                  bg-white dark:bg-gray-800/50 
                  rounded-full shadow-sm"
          >
            <FilterButton
              active={theme === "system"}
              onClick={() => setTheme("system")}
              icon={MonitorSmartphone}
            />
            <FilterButton
              active={theme === "light"}
              onClick={() => setTheme("light")}
              icon={Sun}
            />
            <FilterButton
              active={theme === "dark"}
              onClick={() => setTheme("dark")}
              icon={Moon}
            />
          </div>
        </div>
      ) : (
        <div className="p-3 border-t border-teal-100 dark:border-gray-800">
          <div className="relative">
            <div className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800">
              {theme === "light" ? (
                <Sun size={18} className="flex-shrink-0" />
              ) : (
                <Moon size={18} className="flex-shrink-0" />
              )}
            </div>
          </div>
        </div>
      )}
      {/* Logout Button */}
      <div className="p-3 border-t border-teal-100 dark:border-gray-800">
        <button
          onClick={() => setShowLogoutDialog(true)}
          className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200"
        >
          <LogOut size={18} className="flex-shrink-0" />
          {!isOpen && (
            <span className="fontfont-medium text-sm font-inter">Logout</span>
          )}
        </button>
      </div>
      {!isOpen && (
        <div className="p-3 text-center">
          <p className="text-[10px]  text-slate-500">© Vanna Info Tech</p>
        </div>
      )}

      {/* Logout Dialog */}
      {showLogoutDialog && (
        <LogoutDialog
          onLogout={async () => {
            setShowLogoutDialog(false);
            // Don't sign out yet - let the API route handle it
            window.location.href = "/api/auth/logout";
            await signOut({ redirect: true });
          }}
          onClose={() => setShowLogoutDialog(false)}
        />
      )}
    </div>
  );
}
