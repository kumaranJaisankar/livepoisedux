import Forum from "@/feature/forum/ForumPage";
import { APP_NAME } from "@/lib/app-strings";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: `Forum - Mentor | ${APP_NAME}`,
  description: "FORUM - Mentor",
};

export default function MentorForum() {
  return <Forum />;
}
