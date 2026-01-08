import MentorSearch from "@/feature/mentorsearch/MentorSearchPage";
import { APP_NAME } from "@/lib/app-strings";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: `Mentor Search | ${APP_NAME}`,
  description: "MENTOR SEARCH - Mentee",
};

export default function MentorSearchPage() {
  return <MentorSearch />;
}
