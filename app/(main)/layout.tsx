"use client";

import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSidebarStore } from "@/store/useSidebarStore";
import { useSession } from "next-auth/react";
import LoadingPage from "./_components/Loading";
import Sidebar from "@/components/layout/Sidebar";
import { useUserSync } from "@/hooks/userQueryHooks";

const MainLayout = ({ children }: { children: ReactNode }) => {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const { isOpen } = useSidebarStore();

  // Derive authentication status from NextAuth session (backed by Keycloak)
  const isAuthenticated = status === "authenticated";

  // Sync user data from API to Zustand store (login first, then fetch profile)
  const { isLoginError } = useUserSync(
    session?.user?.email ?? undefined,
    session?.preferred_username
  );

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/signin");
    }

    // Handle expired refresh token - force re-authentication
    if (session?.error === "RefreshTokenExpired") {
      console.warn("Refresh token expired. Redirecting to login...");
      router.push("/api/auth/logout");
    }

    // Handle login failure
    if (isLoginError) {
      console.error("Login API failed. Unable to fetch user data.");
    }
  }, [status, session?.error, router, isLoginError]);

  const currentPage = pathname.split("/").pop() || "dashboard";

  const handlePageChange = (page: string, userType: string) => {
    const user_type: string = userType.toLowerCase();
    if (user_type) {
      router.push(`/${user_type}/${page}`);
    }
  };

  if (status === "loading") {
    return <LoadingPage title="Checking authentication status.... " />;
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar
        isAuthenticated={isAuthenticated}
        currentPage={currentPage}
        onPageChange={handlePageChange}
      />
      <main
        className={`flex-1  overflow-y-auto transition-all duration-300 ${
          isOpen ? "ml-20" : "ml-72"
        }`}
      >
        {children}
      </main>
    </div>
  );
};

export default MainLayout;
