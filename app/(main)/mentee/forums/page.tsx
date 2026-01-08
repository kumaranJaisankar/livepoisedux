import Forum from "@/feature/forum/ForumPage";
import { APP_NAME } from "@/lib/app-strings";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: `Forum - Mentee | ${APP_NAME}`,
  description: "FORUM - Mentee",
};

export default function MenteeForum() {
  return <Forum />;
}
