"use client";
import {
  Book,
  Calendar,
  CheckCircle,
  MessageSquare,
  Target,
  TrendingUp,
  Video,
  Sparkles,
  Clock,
  MessageCircle,
} from "lucide-react";
import { ElementType } from "react";
import { StartCard } from "../_components/StartCard";
import useUserStore from "@/store/useUserStore";
import SearchCard from "../_components/SearchCard";
import NewsFeed from "../_components/NewsFeeds";
import { useSession } from "next-auth/react";
import GoalTracker from "../_components/GoalTracker";
import {
  useMenteeRequests,
  useMenteeConnection,
} from "@/hooks/useMentoringQueries";
import { useRouter } from "next/navigation";
import UserAvatar from "@/components/common/UserAvatar";
import { SkeletonProfileLoader } from "@/components/common/SkeletonLoaders";

const QuickActionButton = ({
  icon: Icon,
  label,
}: {
  icon: ElementType;
  label: string;
}) => (
  <button className="flex flex-col items-center gap-2 rounded-2xl bg-gray-100/50 p-4 text-center transition-colors duration-200 hover:bg-teal-100/60 dark:bg-gray-800/60 dark:hover:bg-gray-700/50">
    <div className="rounded-full bg-white p-3 text-teal-500">
      <Icon size={24} />
    </div>
    <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
      {label}
    </span>
  </button>
);

const MenteeDashboardPage = () => {
  const { userDetail, loading } = useUserStore();
  const { data: session } = useSession();
  const mentorList = userDetail?.mentors || [];
  const route = useRouter();
  const userDetails = session?.user;
  const menteeRequests = useMenteeRequests();
  const menteeConnection = useMenteeConnection();
  return (
    <div className="min-h-screen bg-gray-50/50 p-4 text-gray-900 dark:bg-gray-900/95 dark:text-white">
      <header className="mb-6 flex flex-col gap-4 border-b border-slate-100 pb-4 dark:border-slate-800/70 lg:mb-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700 ring-1 ring-teal-100 dark:bg-teal-500/10 dark:text-teal-200 dark:ring-teal-500/30">
            <Sparkles className="h-3 w-3" />
            Today&apos;s Mentorship Snapshot
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
            Welcome back, {userDetails?.name} 👋
          </h1>
          <p className="max-w-xl text-sm text-slate-500 dark:text-slate-400">
            Track your progress, prepare for upcoming sessions, and stay aligned
            with your mentorship goals.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:border-teal-400/70 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-teal-500/60">
            <Clock className="h-3.5 w-3.5" />
            Next session · Jul 28, 4:00 PM
          </button>
          <button className="inline-flex items-center gap-2 rounded-full bg-teal-600 px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:ring-offset-slate-950">
            <Calendar className="h-3.5 w-3.5" />
            Book a session
          </button>
        </div>
      </header>

      <main className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="col-span-1 flex flex-col gap-6 lg:col-span-2">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <StartCard
              icon={TrendingUp}
              title="Overall Progress"
              value="75%"
              label="+5% this month"
              color="teal"
            />
            <StartCard
              icon={CheckCircle}
              title="Tasks Completed"
              value="24"
              label="+3 this week"
              color="blue"
            />
            <StartCard
              icon={Calendar}
              title="Upcoming Sessions"
              value="2"
              label="Next: July 28th"
              color="purple"
            />
            <StartCard
              icon={MessageSquare}
              title="Unread Messages"
              value="3"
              label="From your mentor"
              color="green"
            />
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-lg dark:bg-gray-800/60">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  My Mentor
                </p>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Your active connection
                </h2>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {menteeConnection.data ? "Connected" : "Not connected"}
              </span>
            </div>

            <div className="space-y-1">
              {loading ? (
                <SkeletonProfileLoader />
              ) : mentorList?.length === 0 ? (
                <p className="text-sm text-center text-gray-600 dark:text-gray-400">
                  You have no mentees connected yet.
                </p>
              ) : (
                mentorList?.map((mentor) => (
                  <div
                    key={mentor.username}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200"
                  >
                    <UserAvatar
                      imageSrc={mentor.profileImage}
                      name={
                        `${mentor.firstName} ${mentor.lastName}`.trim() ||
                        mentor.username
                      }
                    />

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 dark:text-white truncate">
                        {/* mentee.firstName} ${mentee.lastName}`.trim() || */}
                        {`${mentor.username}`}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {mentor.specialization}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        route.push(
                          `/${session?.user_type?.toLowerCase()}/chats/${
                            mentor.username
                          }`
                        )
                      }
                      className="cursor-pointer p-2 text-gray-500 hover:text-teal-500 hover:bg-teal-100 dark:hover:bg-gray-700 rounded-full transition-colors duration-200"
                    >
                      <MessageCircle size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* {menteeConnection.isLoading ? (
              <div className="flex items-center gap-3 animate-pulse">
                <div className="h-12 w-12 rounded-full bg-gray-200 dark:bg-gray-700" />
                <div className="space-y-2 flex-1">
                  <div className="h-3 w-32 rounded bg-gray-200 dark:bg-gray-700" />
                  <div className="h-3 w-24 rounded bg-gray-200 dark:bg-gray-700" />
                </div>
              </div>
            ) : menteeConnection.isError ? (
              <p className="text-sm text-red-500">Failed to load connection.</p>
            ) : !menteeConnection.data ? (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                You don&apos;t have an active mentor connection yet. Send a
                request to connect.
              </p>
            ) : (
              <div className="flex items-center gap-3">
                <UserAvatar
                  imageSrc={menteeConnection.data.imageUrl}
                  name={menteeConnection.data.mentorUsername}
                />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {menteeConnection.data.mentorUsername}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Connected on{" "}
                    {new Date(
                      menteeConnection.data.connectedAt
                    ).toLocaleDateString()}
                  </p>
                </div>
                <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-700 dark:bg-teal-900/40 dark:text-teal-200">
                  Active
                </span>
                <button
                  onClick={() =>
                    route.push(
                      `/${session?.user_type?.toLowerCase()}/chats/${
                        menteeConnection?.data?.mentorUsername
                      }`
                    )
                  }
                  className="cursor-pointer p-2 text-gray-500 hover:text-teal-500 hover:bg-teal-100 dark:hover:bg-gray-700 rounded-full transition-colors duration-200"
                >
                  <MessageCircle size={18} />
                </button>
              </div>
            )} */}
          </div>

          <GoalTracker
            // goals={goals}
            username={userDetail?.userProfile?.username}
          />
        </div>

        <aside className="col-span-1 flex flex-col gap-6">
          <SearchCard />
          <div className="rounded-2xl bg-white p-4 shadow-lg dark:bg-gray-800/40">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold">My Mentoring Requests</h2>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {menteeRequests.data?.length ?? 0} total
              </span>
            </div>

            {menteeRequests.isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="animate-pulse rounded-lg border border-gray-200 bg-gray-100/60 p-3 dark:border-gray-700 dark:bg-gray-800"
                  >
                    <div className="h-3 w-32 rounded bg-gray-300 dark:bg-gray-700" />
                    <div className="mt-2 h-3 w-24 rounded bg-gray-300 dark:bg-gray-700" />
                  </div>
                ))}
              </div>
            ) : menteeRequests.isError ? (
              <p className="text-sm text-red-500">Failed to load requests.</p>
            ) : (menteeRequests.data?.length ?? 0) === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No requests yet. Find a mentor and send a request!
              </p>
            ) : (
              <div className="space-y-3">
                {menteeRequests.data?.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900/40"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {" "}
                        <UserAvatar
                          imageSrc={req.imageUrl}
                          name={req.mentorUsername}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            Mentor: {req.mentorUsername}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Sent: {new Date(req.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold capitalize ${
                          req.status === "PENDING"
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200"
                            : req.status === "ACCEPTED"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-200"
                            : req.status === "REJECTED"
                            ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-200"
                            : "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
                        }`}
                      >
                        {req.status.toLowerCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-lg dark:bg-gray-800/40">
            <h2 className="mb-4 text-lg font-bold">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <QuickActionButton icon={Calendar} label="Book a Session" />
              <QuickActionButton icon={Video} label="Join Meeting" />
              <QuickActionButton icon={Target} label="View Goals" />
              <QuickActionButton icon={Book} label="Browse Resources" />
            </div>
          </div>
          <NewsFeed />
        </aside>
      </main>
    </div>
  );
};

export default MenteeDashboardPage;
