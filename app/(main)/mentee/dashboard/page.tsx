import MenteeDashboardPage from "@/feature/dashboard/pages/MenteeDashboard";
import { APP_NAME } from "@/lib/app-strings";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: `Dashboard - Mentee | ${APP_NAME}`,
  description: "DASHBOARD - Mentee",
};

export default function MenteeDashboard() {
  return <MenteeDashboardPage />;
}
