import React from "react";
import { MentorMatch } from "@/types/findmentor";
import { Plus } from "lucide-react";
import { useCreateMentoringRequest } from "@/hooks/useMentoringQueries";

interface MentorCardProps {
  mentor: MentorMatch;
  onClick: (mentor: MentorMatch) => void;
  badge?: string | null;
  match_confidence: number;
  requestStatus?: string | null;
}

export function MentorCard(props: MentorCardProps) {
  const { mentor, onClick, badge, requestStatus } = props;
  const { full_name, prefix, suffix, country, about_me, overall_score } =
    mentor;

  const name = [prefix, full_name, suffix].filter(Boolean).join(" ");
  const createRequest = useCreateMentoringRequest();

  // Convert score from 0-1 range to 0-5 range
  const rating = (overall_score * 5).toFixed(1);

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
      onClick={() => onClick(mentor)}
      className="bg-white cursor-pointer relative dark:bg-gray-800 p-4 rounded-lg shadow-md flex space-x-4 border border-transparent hover:border-teal-500 transition-colors duration-200"
    >
      {/* Avatar */}
      {/* <div className="flex-shrink-0">
        <div className="relative inline-flex items-center justify-center w-16 h-16 overflow-hidden bg-gray-100 rounded-full dark:bg-gray-600">
          <span className="font-medium text-gray-700 dark:text-gray-300 text-xl">
            {getInitials(full_name)}
          </span>
        </div>
      </div> */}
      {badge && (
        <div
          className={`absolute top-0 -right-4 px-2 py-1 text-xs font-bold text-white rounded-bl-lg rounded-tr-lg ${
            badge === "🏆 Top Match"
              ? "bg-yellow-500 dark:bg-yellow-900"
              : "bg-green-500 dark:bg-green-900"
          }`}
        >
          {badge}
        </div>
      )}

      <div
        className="flex flex-col justify-center items-center gap-2"
        style={{ marginLeft: "0px" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://i.pravatar.cc/150?u=${full_name}`}
          alt={full_name}
          className="w-14 h-14 rounded-full object-cover flex-shrink-0"
        />
        <span className="flex items-center text-sm text-yellow-500 space-x-1">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.414-1.414L11 10.586V6z"
              clipRule="evenodd"
            ></path>
          </svg>
          <span>Available</span>
        </span>
      </div>
      {/* <div>
        <Avatar
          name={full_name}
          className="w-16 h-16 text-xl border-4  border-teal-200 dark:border-teal-700"
        />
      </div> */}
      {/* Main content area */}
      <div className="flex-grow flex justify-between items-start space-x-4">
        {/* Left part: Name and details */}
        <div className="min-w-0 flex-1">
          <h5 className="text-lg font-bold text-gray-900 dark:text-white truncate">
            {name}
          </h5>
          <div className="flex flex-col text-sm text-gray-600 dark:text-gray-400 mt-1">
            <div className="flex items-center flex-wrap gap-x-4 gap-y-1">
              {/* Rating */}
              <span className="flex items-center space-x-1">
                <svg
                  className="w-4 h-4 text-yellow-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                </svg>
                <span>{rating}</span>
              </span>
              {/* Location */}
              {country && (
                <span className="flex items-center space-x-1">
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                      clipRule="evenodd"
                    ></path>
                  </svg>
                  <span>{country}</span>
                </span>
              )}
            </div>
            {/* Profession */}
            <p className="mt-1 line-clamp-2">{about_me}</p>
          </div>
        </div>

        {/* Right part: Availability and Invite button */}
        <div className="flex-shrink-0 h-full flex flex-col items-end space-y-2 justify-end">
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (!requestStatus) {
                createRequest.mutate({ mentorUsername: mentor.username });
              }
            }}
            disabled={createRequest.isPending || !!requestStatus}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-sm font-medium transition ${
              requestStatus
                ? `${getStatusBadgeClass(
                    requestStatus
                  )} cursor-not-allowed text-xs uppercase tracking-wide`
                : "border-teal-500 text-teal-600 hover:bg-teal-500/10"
            } disabled:opacity-60 disabled:cursor-not-allowed`}
          >
            {requestStatus ? (
              requestStatus
            ) : (
              <>
                <Plus size={20} />
                {createRequest.isPending ? "Sending..." : "Request"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
