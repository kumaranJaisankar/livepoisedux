"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Languages, MapPin, Target, Briefcase, Filter } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import useUserStore from "@/store/useUserStore";
import { MentorCard } from "./_components/MentorCard";
import ProfileDialog from "@/feature/mentorsearch/_components/ProfileDialog";
import useTypingEffect from "@/hooks/useTypingEffect";
import { findMentors } from "@/axios/forum-service";
import type {
  FindMentorRequest,
  FindMentorResponse,
  MentorMatch,
} from "@/types/findmentor";
import { useMenteeRequests } from "@/hooks/useMentoringQueries";

interface QuickFilter {
  label: string;
  value: string;
}

interface SearchFilters {
  condition: string;
  preferred_country: string;
  preferred_languages: string[];
  min_experience_years: number;
}

const quickFilters: QuickFilter[] = [
  { label: "Trauma specialists", value: "Trauma" },
  { label: "Wheelchair users", value: "Wheelchair" },
  { label: "Pain management", value: "Pain management" },
  { label: "Career mentors", value: "Career" },
  { label: "New injuries", value: "New injury support" },
];

export default function MentorSearch(): React.JSX.Element {
  const { userDetail } = useUserStore();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedMentor, setSelectedMentor] = useState<MentorMatch | null>(
    null
  );
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const resultsRef = useRef<HTMLElement | null>(null);

  const { data: menteeRequests, isLoading: isLoadingMenteeRequests } =
    useMenteeRequests();
  console.log("menteeRequests", menteeRequests);
  const [filters, setFilters] = useState<SearchFilters>({
    condition: userDetail?.personalDetails?.conditionDetails || "",
    preferred_country: "",
    preferred_languages: [],
    min_experience_years: 0,
  });

  const mutation = useMutation<FindMentorResponse, Error, FindMentorRequest>({
    mutationFn: findMentors,
  });

  const searchCriteria: FindMentorRequest = useMemo(
    () => ({
      user_id: userDetail?.userProfile?.userId || null,
      username: userDetail?.userProfile?.username || "",
      query: searchQuery,
      condition: filters.condition,
      preferred_country: filters.preferred_country,
      preferred_languages: filters.preferred_languages,
      min_experience_years:
        typeof filters.min_experience_years === "string"
          ? parseInt(filters.min_experience_years, 10) || 0
          : filters.min_experience_years,
      top_k: 5,
    }),
    [userDetail, searchQuery, filters]
  );

  const handleSearch = (e?: React.FormEvent<HTMLFormElement>): void => {
    e?.preventDefault();
    mutation.mutate(searchCriteria);
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    setFilters((prevFilters) => ({
      ...prevFilters,
      [name]: value,
    }));
  };

  const handleLanguageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ): void => {
    const { value } = e.target;
    setFilters((prevFilters) => ({
      ...prevFilters,
      preferred_languages: value
        .split(",")
        .map((lang) => lang.trim())
        .filter(Boolean),
    }));
  };

  const handleQuickFilter = (value: string): void => {
    setSearchQuery(value);
    mutation.mutate({
      ...searchCriteria,
      query: value,
    });
  };

  const handleMentorClick = (mentor: MentorMatch): void => {
    setSelectedMentor(mentor);
  };

  const handleCloseDialog = (): void => {
    setSelectedMentor(null);
  };

  // Helper function to get the request status for a mentor
  const getMentorRequestStatus = (mentorUsername: string): string | null => {
    if (!menteeRequests) return null;
    const request = menteeRequests.find(
      (req) => req.mentorUsername === mentorUsername
    );
    return request ? request.status : null;
  };

  const { mainMentors, suggestedMentors } = useMemo<{
    mainMentors: MentorMatch[];
    suggestedMentors: MentorMatch[];
  }>(() => {
    if (!mutation.data?.matches) {
      return { mainMentors: [], suggestedMentors: [] };
    }

    const sortedMentors = [...mutation.data.matches].sort(
      (a, b) => b.match_confidence - a.match_confidence
    );

    const main: MentorMatch[] = [];
    const suggested: MentorMatch[] = [];

    sortedMentors.forEach((mentor) => {
      if (mentor.overall_score >= 0.1 && mentor.match_confidence > 50) {
        main.push(mentor);
      } else {
        suggested.push(mentor);
      }
    });

    return { mainMentors: main, suggestedMentors: suggested };
  }, [mutation.data]);

  useEffect(() => {
    if (!mutation.isIdle && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [mutation.status]);

  return (
    <div className="min-h-screen bg-slate-50 py-10 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-6xl px-4">
        <div className="mb-8 rounded-2xl bg-gradient-to-r from-teal-600/15 via-teal-500/15 to-teal-300/15 p-6 shadow-lg ring-1 ring-slate-200 dark:from-teal-600/20 dark:via-teal-500/20 dark:to-teal-300/20 dark:ring-white/10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-teal-600 dark:text-teal-200">
                Mentorship network
              </p>
              <h1 className="mt-2 text-2xl font-semibold leading-tight text-slate-900 dark:text-white md:text-3xl">
                Find a mentor who understands your journey
              </h1>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-200 md:text-base lg:max-w-lg">
                Search by lived experience, condition focus, languages, or
                professional expertise. we surface the most compatible, active
                mentors first.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 rounded-xl bg-white/70 p-4 text-center text-xs uppercase tracking-wide text-slate-500 ring-1 ring-white/60 backdrop-blur dark:bg-white/10 dark:text-slate-200 dark:ring-white/20 lg:w-auto lg:flex-shrink-0">
              <div>
                <p className="text-2xl font-semibold text-slate-900 dark:text-white">
                  850+
                </p>
                <p className="mt-1">Screened mentors</p>
              </div>
              <div>
                <p className="text-2xl font-semibold text-slate-900 dark:text-white">
                  42
                </p>
                <p className="mt-1">Conditions covered</p>
              </div>
            </div>
          </div>{" "}
        </div>

        <section className="mb-8 rounded-3xl bg-white p-6 shadow-2xl shadow-teal-500/10 ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
          <form onSubmit={handleSearch} className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row">
              <div className="relative flex-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M21 21l-4.35-4.35M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"
                    />
                  </svg>
                </div>
                <input
                  type="search"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-base text-slate-900 outline-none transition focus:border-teal-400 focus:bg-white focus:ring-2 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900"
                  placeholder={`Search ${useTypingEffect(
                    "mentors by story, skill, lived experience..."
                  )}`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={isLoadingMenteeRequests || mutation.isPending}
                className={`${
                  isLoadingMenteeRequests || mutation.isPending
                    ? "cursor-not-allowed"
                    : ""
                } flex items-center justify-center rounded-2xl bg-gradient-to-r from-teal-600 to-teal-300 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-teal-500/30 transition hover:translate-y-[1px] hover:shadow-none disabled:from-slate-400 disabled:to-slate-400 disabled:cursor-not-allowed disabled:shadow-none`}
              >
                Search mentors
              </button>
            </div>

            <div className="flex flex-wrap gap-3">
              {quickFilters.map((chip) => {
                const active =
                  searchQuery.toLowerCase() === chip.value.toLowerCase();
                return (
                  <button
                    key={chip.value}
                    type="button"
                    onClick={() => handleQuickFilter(chip.value)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-teal-100 text-teal-800 ring-1 ring-teal-400 dark:bg-teal-500/20 dark:text-teal-100 dark:ring-teal-400/40"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
              <span className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-teal-500" />
                Advanced Filters
              </span>
              <button
                type="button"
                onClick={() => setShowFilters((prev) => !prev)}
                className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-teal-600 transition hover:bg-teal-50 dark:text-teal-200 dark:hover:bg-teal-500/10"
              >
                {showFilters ? "Hide" : "Show"} filters
                <svg
                  className={`h-4 w-4 transition ${
                    showFilters ? "rotate-180" : "rotate-0"
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M6 9l6 6 6-6"
                  />
                </svg>
              </button>
            </div>

            {showFilters && (
              <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800/70 md:grid-cols-2 lg:grid-cols-4">
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  <span className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-teal-500" />
                    Condition focus
                  </span>
                  <input
                    type="text"
                    name="condition"
                    placeholder="e.g. Tetraplegia"
                    value={filters.condition}
                    onChange={handleFilterChange}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 focus:border-teal-400 focus:ring-1 focus:ring-teal-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                </label>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  <span className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-teal-500" />
                    Preferred country
                  </span>
                  <input
                    type="text"
                    name="preferred_country"
                    placeholder="e.g. Italy"
                    value={filters.preferred_country}
                    onChange={handleFilterChange}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 focus:border-teal-400 focus:ring-1 focus:ring-teal-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                </label>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  <span className="flex items-center gap-2">
                    <Languages className="h-4 w-4 text-teal-500" />
                    Languages
                  </span>
                  <input
                    type="text"
                    name="preferred_languages"
                    placeholder="en, it, es"
                    onChange={handleLanguageChange}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 focus:border-teal-400 focus:ring-1 focus:ring-teal-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                </label>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  <span className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-teal-500" />
                    Minimum experience (years)
                  </span>
                  <input
                    type="number"
                    name="min_experience_years"
                    placeholder="5"
                    min={0}
                    value={
                      filters.min_experience_years > 0
                        ? filters.min_experience_years
                        : ""
                    }
                    onChange={handleFilterChange}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 focus:border-teal-400 focus:ring-1 focus:ring-teal-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                </label>
              </div>
            )}
          </form>
        </section>

        <section ref={resultsRef} className="space-y-6">
          {mutation.isIdle && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-300">
              Begin by describing what you’re looking for, or tap a quick
              filter.
            </div>
          )}

          {mutation.isPending && (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex justify-center gap-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="h-3 w-3 animate-bounce rounded-full bg-teal-400"
                    style={{ animationDelay: `${idx * 120}ms` }}
                  />
                ))}
              </div>
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-300">
                Matching you with mentors…
              </p>
            </div>
          )}

          {mutation.isError && (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-red-800 dark:border-red-500/40 dark:bg-red-500/5 dark:text-red-200">
              We couldn’t find mentors matching those filters. Try simplifying
              your search or removing a filter.
            </div>
          )}

          {mutation.isSuccess && (
            <div>
              {mainMentors.length > 0 ? (
                <div className="grid gap-5 lg:grid-cols-2">
                  {mainMentors.map((mentor, index) => {
                    let badge = null;
                    if (index === 0 && mentor.match_confidence >= 80) {
                      badge = "🏆 Top Match";
                    } else if (mentor.match_confidence >= 50) {
                      badge = "✅ Good Match";
                    }
                    const requestStatus = getMentorRequestStatus(
                      mentor.username
                    );
                    return (
                      <MentorCard
                        key={mentor.user_id}
                        mentor={mentor}
                        badge={badge}
                        match_confidence={mentor.match_confidence}
                        requestStatus={requestStatus}
                        onClick={() => handleMentorClick(mentor)}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300">
                  No mentors fit those filters yet. Try broadening your search.
                </div>
              )}

              {suggestedMentors.length > 0 && (
                <div className="mt-8">
                  <hr className="my-8 border-slate-200 dark:border-slate-700" />
                  <h2 className="mb-4 text-sm font-bold text-slate-400 dark:text-slate-500">
                    Related Mentors
                  </h2>
                  <div className="grid gap-5 lg:grid-cols-2">
                    {suggestedMentors.map((mentor) => {
                      const requestStatus = getMentorRequestStatus(
                        mentor.username
                      );
                      return (
                        <MentorCard
                          key={mentor.user_id}
                          mentor={mentor}
                          match_confidence={mentor.match_confidence}
                          requestStatus={requestStatus}
                          onClick={() => handleMentorClick(mentor)}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
      <ProfileDialog
        mentor={selectedMentor}
        onClose={handleCloseDialog}
        requestStatus={
          selectedMentor
            ? getMentorRequestStatus(selectedMentor.username)
            : null
        }
      />
    </div>
  );
}
