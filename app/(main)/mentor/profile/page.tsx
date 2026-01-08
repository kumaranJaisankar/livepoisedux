import Profile from "@/feature/profile/ProfilePage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profile | Mentor",
};

export default function ProfilePage() {
  return <Profile />;
}
