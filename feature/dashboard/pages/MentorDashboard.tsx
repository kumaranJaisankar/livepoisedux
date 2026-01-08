"use client";
import React, { useState, useEffect } from "react";
import {
  MessageCircle,
  Plus,
  Users,
  Heart,
  Clock,
  MessageSquare,
  ThumbsUp,
  Target,
  Award,
  Calendar,
  ArrowRight,
  Sparkle,
  Check,
  X,
  Loader2,
} from "lucide-react";
import { useSession } from "next-auth/react";
import useUserStore from "@/store/useUserStore";
import SearchCard from "../_components/SearchCard";
import { StartCard } from "../_components/StartCard";
import UserAvatar from "@/components/common/UserAvatar";
import NewsFeed from "../_components/NewsFeeds";
import { useRouter } from "next/navigation";
import {
  useMentorPendingRequests,
  useAcceptMentoringRequest,
  useRejectMentoringRequest,
} from "@/hooks/useMentoringQueries";
import type { MentoringRequestResponseDto } from "@/types/mentoring";
import { SkeletonProfileLoader } from "@/components/common/SkeletonLoaders";

const RequestSkeletonLoader = () => (
  <div className="space-y-3">
    {[1, 2, 3].map((i) => (
      <div
        key={i}
        className="p-3 rounded-xl bg-gray-100 dark:bg-gray-700 animate-pulse"
      >
        <div className="flex items-center justify-between mb-2">
          <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-32"></div>
          <div className="h-5 bg-gray-300 dark:bg-gray-600 rounded-full w-16"></div>
        </div>
        <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-24"></div>
      </div>
    ))}
  </div>
);

const MentoringRequestCard = ({
  request,
  onAccept,
  onReject,
  isProcessing,
}: {
  request: MentoringRequestResponseDto;
  onAccept: (id: number) => void;
  onReject: (id: number) => void;
  isProcessing: number | null;
}) => {
  const statusColors: Record<string, string> = {
    PENDING:
      "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300",
    ACCEPTED:
      "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300",
    REJECTED: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300",
    CANCELED:
      "bg-gray-100 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300",
  };

  const formattedDate = new Date(request.createdAt).toLocaleDateString(
    "en-US",
    { month: "short", day: "numeric", year: "numeric" }
  );

  return (
    <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-200 shadow-sm hover:shadow-md">
      <div className="flex items-start gap-3">
        <UserAvatar
          imageSrc={request.imageUrl}
          name={request.menteeUsername}
          className="h-10 w-10"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="flex-1">
              <p className="font-semibold text-gray-900 dark:text-white text-sm">
                {request.menteeUsername}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Requested on {formattedDate}
              </p>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${
                statusColors[request.status] || statusColors.PENDING
              }`}
            >
              {request.status}
            </span>
          </div>

          {request.status === "PENDING" && (
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => onAccept(request.id)}
                disabled={isProcessing === request.id}
                className="cursor-pointer flex items-center justify-center gap-1.5 px-4 py-2 bg-teal-400 dark:bg-teal-800 hover:dark:bg-teal-900 hover:bg-teal-500 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg text-xs font-medium transition-all duration-200 shadow-sm hover:shadow-md disabled:shadow-none"
                title="Accept request"
              >
                {isProcessing === request.id ? (
                  <>
                    <Loader2 className="animate-spin h-3.5 w-3.5" />
                    <span>Accepting...</span>
                  </>
                ) : (
                  <>
                    <Check size={16} />
                    <span>Accept</span>
                  </>
                )}
              </button>
              <button
                onClick={() => onReject(request.id)}
                disabled={isProcessing === request.id}
                className="cursor-pointer flex items-center justify-center gap-1.5 px-4 py-2 bg-red-400 dark:bg-red-800 hover:dark:bg-red-900 hover:bg-red-500 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg text-xs font-medium transition-all duration-200 shadow-sm hover:shadow-md disabled:shadow-none"
                title="Reject request"
              >
                {isProcessing === request.id ? (
                  <>
                    <Loader2 className="animate-spin h-3.5 w-3.5" />
                    <span>Rejecting...</span>
                  </>
                ) : (
                  <>
                    <X size={16} />
                    <span>Reject</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const MentoringRequestsPanel = () => {
  const [activeTab, setActiveTab] = useState<
    "PENDING" | "ACCEPTED" | "REJECTED"
  >("PENDING");
  const [processingId, setProcessingId] = useState<number | null>(null);
  const { data: session } = useSession();
  const {
    data: requests = [],
    isLoading,
    isError,
    refetch,
  } = useMentorPendingRequests();
  const acceptMutation = useAcceptMentoringRequest(
    session?.preferred_username || ""
  );
  const rejectMutation = useRejectMentoringRequest(
    session?.preferred_username || ""
  );

  // Refetch data when tab changes
  useEffect(() => {
    console.log("📌 Tab changed to:", activeTab);
    refetch();
  }, [activeTab, refetch]);

  const handleAccept = (id: number) => {
    console.log("🎯 handleAccept called with ID:", id);
    setProcessingId(id);
    acceptMutation.mutate(id, {
      onSettled: () => {
        console.log("✅ Accept mutation settled");
        setProcessingId(null);
        // Refetch after mutation settles
        refetch();
      },
    });
  };

  const handleReject = (id: number) => {
    console.log("🎯 handleReject called with ID:", id);
    setProcessingId(id);
    rejectMutation.mutate(id, {
      onSettled: () => {
        console.log("✅ Reject mutation settled");
        setProcessingId(null);
        // Refetch after mutation settles
        refetch();
      },
    });
  };

  const filterRequestsByStatus = (status: string) =>
    requests.filter((req) => req.status === status);

  const pendingRequests = filterRequestsByStatus("PENDING");
  const acceptedRequests = filterRequestsByStatus("ACCEPTED");
  const rejectedRequests = filterRequestsByStatus("REJECTED");

  const tabs = [
    {
      id: "PENDING" as const,
      label: "Pending",
      count: pendingRequests.length,
    },
    {
      id: "ACCEPTED" as const,
      label: "Accepted",
      count: acceptedRequests.length,
    },
    {
      id: "REJECTED" as const,
      label: "Rejected",
      count: rejectedRequests.length,
    },
  ];

  const getDisplayRequests = () => {
    if (activeTab === "PENDING") return pendingRequests;
    if (activeTab === "ACCEPTED") return acceptedRequests;
    return rejectedRequests;
  };

  const displayRequests = getDisplayRequests();

  return (
    <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Mentoring Requests
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 px-2.5 py-1 rounded-full">
            {requests.length} Total
          </span>
          <button
            onClick={() => refetch()}
            disabled={isLoading}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Refresh requests"
          >
            <svg
              className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 mb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium transition-colors duration-200 -mb-px border-b-2 relative ${
              activeTab === tab.id
                ? "border-teal-500 text-teal-600 dark:text-teal-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className="ml-2 inline-flex items-center justify-center h-5 w-5 rounded-full bg-gray-200 dark:bg-gray-700 text-xs font-medium">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      {isLoading ? (
        <RequestSkeletonLoader />
      ) : isError ? (
        <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
          Failed to load requests. Please try again.
        </div>
      ) : displayRequests.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {activeTab === "PENDING"
              ? "No pending requests. You're all caught up!"
              : activeTab === "ACCEPTED"
              ? "No accepted requests yet."
              : "No rejected requests."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayRequests.map((request) => (
            <MentoringRequestCard
              key={request.id}
              request={request}
              onAccept={handleAccept}
              onReject={handleReject}
              isProcessing={processingId}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const QuickActionButton = ({
  icon: Icon,
  text,
}: {
  icon: React.ElementType;
  text: string;
}) => (
  <button className="w-full p-3 bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-left transition-colors duration-200">
    <div className="flex items-center gap-3">
      <Icon size={18} className="text-gray-600 dark:text-gray-300" />
      <span className="font-medium text-sm text-gray-800 dark:text-gray-200">
        {text}
      </span>
    </div>
  </button>
);

const MentorDashboardPage = () => {
  const route = useRouter();
  const [activeFilter, setActiveFilter] = useState("all");
  const { userDetail, loading } = useUserStore();
  const recoveryYears = userDetail?.personalDetails?.yearsSinceRecovery || 0;
  const mentees = userDetail?.mentees;
  const session = useSession();
  const userDetails = session.data?.user;

  const recentForumPosts = [
    {
      id: 1,
      title: "Tips for managing chemotherapy side effects",
      author: "Dr. Sarah Williams",
      authorType: "mentor",
      replies: 24,
      likes: 156,
      timeAgo: "2h ago",
      preview:
        "I wanted to share some practical tips that helped me through my treatment...",
    },
    {
      id: 2,
      title: "Finding hope during difficult recovery periods",
      author: "Michael Rodriguez",
      authorType: "mentee",
      replies: 12,
      likes: 89,
      timeAgo: "4h ago",
      preview:
        "For anyone struggling right now, please know that you're not alone...",
    },
  ];

  const filterTabs = [
    { id: "all", label: "All Posts" },
    { id: "mentor", label: "Mentor Only" },
    { id: "trending", label: "Trending" },
    { id: "recent", label: "Recent" },
  ];

  return (
    <div className="p-4 sm:p-5 lg:p-6  min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Main Content Grid */}
        <header className="mb-6 flex flex-col gap-4 border-b border-slate-100 pb-4 dark:border-slate-800/70 lg:mb-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700 ring-1 ring-teal-100 dark:bg-teal-500/10 dark:text-teal-200 dark:ring-teal-500/30">
              <Sparkle className="h-3 w-3" />
              Mentor overview
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
              Welcome back, {userDetails ? userDetails.name : "Sarah Johnson"}
            </h1>
            <p className="max-w-xl text-sm text-slate-500 dark:text-slate-400">
              See how your mentees are progressing, what needs your attention,
              and what&apos;s happening in the community today.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:border-teal-400/70 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-teal-500/60">
              <Clock className="h-3.5 w-3.5" />
              Next session in 45 min
            </button>
            <button
              //   onClick={() => onPageChange("create-post")}
              className="inline-flex items-center gap-2 rounded-full bg-teal-600 px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:ring-offset-slate-950"
            >
              <Plus className="h-3.5 w-3.5" />
              Create forum post
            </button>
          </div>
        </header>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Welcome Section */}

            <SearchCard />
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <StartCard
                icon={Users}
                label="Active Mentees"
                value={mentees?.length || 0}
                color="teal"
              />
              <StartCard
                icon={MessageSquare}
                label="Forum Posts"
                value="248"
                color="blue"
              />
              <StartCard
                icon={Heart}
                label="Helpful Responses"
                value="1.2k"
                color="green"
              />
              <StartCard
                icon={Award}
                label="Recovery Journey"
                value={`${recoveryYears}Y`}
                color="purple"
              />
            </div>

            {/* My Mentees */}
            <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  My Mentees
                </h2>
                <button className="text-teal-600 dark:text-teal-400 hover:underline text-sm font-medium flex items-center gap-1">
                  View All <ArrowRight size={14} />
                </button>
              </div>
              <div className="space-y-1">
                {loading ? (
                  <SkeletonProfileLoader />
                ) : mentees?.length === 0 ? (
                  <p className="text-sm text-center text-gray-600 dark:text-gray-400">
                    You have no mentees connected yet.
                  </p>
                ) : (
                  mentees?.map((mentee) => (
                    <div
                      key={mentee.username}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200"
                    >
                      <UserAvatar
                        imageSrc={mentee.profileImage}
                        name={
                         mentee.username
                        }
                      />

                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 dark:text-white truncate">
                          {/* mentee.firstName} ${mentee.lastName}`.trim() || */}
                          {`${mentee.username}`}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {mentee.specialization}
                        </p>
                      </div>

                      <button
                        onClick={() =>
                          route.push(
                            `/${session.data?.user_type?.toLowerCase()}/chats/${
                              mentee.username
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
            </div>

            {/* Mentoring Requests Panel */}
            <MentoringRequestsPanel />
            {/* Recent Forum Posts */}
            <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Recent Forum Activity
                </h2>
                <button
                  //   onClick={() => onPageChange("create-post")}
                  className="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2"
                >
                  <Plus size={16} />
                  Create Post
                </button>
              </div>

              {/* Filter Tabs */}
              <div className="flex border-b border-gray-200 dark:border-gray-700 mb-3">
                {filterTabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`px-3 py-2 text-sm font-medium transition-colors duration-200 -mb-px border-b-2 ${
                      activeFilter === tab.id
                        ? "border-teal-500 text-teal-600 dark:text-teal-400"
                        : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {recentForumPosts.map((post) => (
                  <div
                    key={post.id}
                    className="p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200 cursor-pointer"
                  >
                    <h3 className="font-semibold text-gray-800 dark:text-white mb-1">
                      {post.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">
                      {post.preview}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                      <div className="flex items-center gap-2">
                        <span>by {post.author}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs ${
                            post.authorType === "mentor"
                              ? "bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300"
                              : "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                          }`}
                        >
                          {post.authorType}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <MessageCircle size={12} /> {post.replies}
                        </span>
                        <span className="flex items-center gap-1">
                          <ThumbsUp size={12} /> {post.likes}
                        </span>
                        <span>{post.timeAgo}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Quick Actions
              </h2>
              <div className="space-y-2">
                <QuickActionButton
                  icon={MessageSquare}
                  text="Start New Discussion"
                />
                <QuickActionButton icon={Users} text="Find New Mentees" />
                <QuickActionButton icon={Calendar} text="Schedule Session" />
              </div>
            </div>

            <NewsFeed />

            {/* Progress Tracker */}
            <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <Target size={20} className="text-teal-500" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Progress Tracker
                </h2>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  You&apos;ve completed <strong>8 of 10</strong> recovery
                  milestones.
                </p>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                  <div
                    className="bg-teal-500 h-2.5 rounded-full"
                    style={{ width: "80%" }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MentorDashboardPage;
