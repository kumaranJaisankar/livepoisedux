import MentorDashboardPage from "@/feature/dashboard/pages/MentorDashboard";
import { APP_NAME } from "@/lib/app-strings";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: `Dashboard - Mentor | ${APP_NAME}`,
  description: "DASHBOARD - Mentor",
};

export default function MentorDashboard() {
  return <MentorDashboardPage />;
}
