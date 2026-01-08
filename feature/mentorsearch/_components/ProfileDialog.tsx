"use client";
import React from "react";
import { LucideIcon } from "lucide-react";
import {
  Globe,
  Briefcase,
  BookOpen,
  Target,
  Clock,
  X,
  Users,
} from "lucide-react";
import { MentorMatch } from "@/types/findmentor";
import UserAvatar from "../../../components/common/UserAvatar";
import { useCreateMentoringRequest } from "@/hooks/useMentoringQueries";

const infoPill = (
  label: string,
  value: string | number | undefined | null,
  Icon?: LucideIcon
): React.JSX.Element | null => {
  if (!value) return null;
  return (
    <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700 dark:bg-slate-900/40 dark:text-slate-200">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="h-4 w-4 text-teal-500" />}
        <p className="font-semibold uppercase tracking-wide text-xs text-slate-500 dark:text-slate-400">
          {label}
        </p>
      </div>
      <p className="mt-1 leading-relaxed">{value}</p>
    </div>
  );
};

interface ProfileDialogProps {
  mentor: MentorMatch | null;
  onClose: () => void;
  requestStatus?: string | null;
}

const ProfileDialog = ({
  mentor,
  onClose,
  requestStatus,
}: ProfileDialogProps): React.JSX.Element | null => {
  const createRequest = useCreateMentoringRequest();

  if (!mentor) return null;

  const {
    full_name,
    prefix,
    suffix,
    country,
    about_me,
    personal_story,
    injury_type,
    condition_details,
    mentorship_goals,
    years_experience,
    avatarSeed = full_name || "mentor",
    availability,
    match_confidence,
    overall_score,
  } = mentor;

  const name = [prefix, full_name, suffix].filter(Boolean).join(" ");
  const avatarUrl = `https://i.pravatar.cc/150?u=${encodeURIComponent(
    avatarSeed || "mentor"
  )}`;

  // Helper to get status badge styling
  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "ACCEPTED":
        return "bg-green-100 text-green-700 border-green-300 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700";
      case "PENDING":
        return "bg-yellow-100 text-yellow-700 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700";
      case "REJECTED":
        return "bg-red-100 text-red-700 border-red-300 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700";
      case "CANCELED":
        return "bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-900/30 dark:text-gray-300 dark:border-gray-700";
      default:
        return "bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700";
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm px-3 py-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-slate-500 shadow hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-400 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <span className="sr-only">Close dialog</span>
          <X className="h-4 w-4" />
        </button>

        <div className="flex max-h-[90vh] flex-col overflow-y-auto lg:flex-row">
          {/* Mentor info */}
          <div className="sticky top-0 flex w-full flex-col items-center gap-4 border-b border-slate-100 px-6 py-6 lg:w-1/3 lg:border-b-0 lg:border-r lg:px-8 lg:py-8 dark:border-slate-800">
            <div className="relative shrink-0">
              <UserAvatar imageSrc={avatarUrl} name={name} size="3xl" />
              {/* <img
                src={avatarUrl}
                alt={name}
                className="h-36 w-36 rounded-full border-4 border-white shadow-lg dark:border-slate-800"
              /> */}
              <span className="absolute -right-1 bottom-4 h-4 w-4 rounded-full border-2 border-white bg-green-400 dark:border-slate-900" />
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
                {name}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {injury_type || "Senior Mentor"}
              </p>
            </div>
            <div className="flex w-full flex-col gap-2 justify-between h-full">
              <div className="flex w-full flex-col gap-2 ">
                <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                  <Clock className="h-3.5 w-3.5" />
                  <span className="truncate">
                    {availability || "Accepting new mentees"}
                  </span>
                </div>
                <button
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold shadow-sm transition focus:outline-none focus:ring-2 ${
                    requestStatus
                      ? `${getStatusBadgeClass(
                          requestStatus
                        )} cursor-not-allowed`
                      : "bg-teal-500 text-white hover:bg-teal-600 focus:ring-teal-300 dark:focus:ring-teal-800"
                  } disabled:opacity-60 disabled:cursor-not-allowed`}
                  onClick={() => {
                    if (!requestStatus) {
                      createRequest.mutate({ mentorUsername: mentor.username });
                    }
                  }}
                  disabled={createRequest.isPending || !!requestStatus}
                >
                  <Users className="h-4 w-4" />
                  {requestStatus
                    ? requestStatus
                    : createRequest.isPending
                    ? "Sending..."
                    : "Connect with Mentor"}
                </button>
              </div>
              {typeof match_confidence === "number" && (
                <div className="flex items-center justify-center rounded-lg bg-teal-50 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-teal-700 dark:bg-teal-500/15 dark:text-teal-100">
                  Match Score&nbsp;
                  <span className="text-base">{match_confidence}%</span>
                </div>
              )}
            </div>
          </div>
          {/* Mentor details */}
          <div className="flex w-full flex-col gap-5 px-6 py-6 lg:w-2/3 lg:px-8 lg:py-8">
            {infoPill("About", about_me, BookOpen)}
            {infoPill("Personal Story", personal_story, BookOpen)}
            {infoPill(
              "Specializations",
              condition_details &&
                `${injury_type ? `${injury_type} · ` : ""}${condition_details}`,
              Briefcase
            )}
            {infoPill("Mentorship Goals", mentorship_goals, Target)}

            <div className="mt-2 flex flex-wrap gap-3">
              {country && infoPill("Based In", country, Globe)}
              {years_experience &&
                infoPill(
                  "Experience",
                  `${years_experience} years guiding mentees`,
                  Briefcase
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileDialog;
