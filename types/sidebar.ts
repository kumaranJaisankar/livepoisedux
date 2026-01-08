export interface User {
  name: string;
  role: "admin" | "mentor" | "mentee";
}

export interface SidebarProps {
  isAuthenticated: boolean;
  currentPage: string;
  onPageChange: (page: string, userType: string) => void;
}
