import React from "react";
import { useQuery } from "@tanstack/react-query";
import type { Achievement } from "@/types/user";

const getIcon = async (contextName: string): Promise<string> => {
  const contextNameQuery = contextName
    ?.trim()
    .toLowerCase()
    .replace(/[0-9+]/g, " ")
    .replace(/of|the|and|for|month|year/g, "") // remove filler words
    .trim()
    .split(" ")[0];
  if (!contextNameQuery) {
    return `https://api.iconify.design/material-symbols/award_star.svg`;
  }
  const res = await fetch(
    `https://api.iconify.design/search?query=${encodeURIComponent(
      contextNameQuery
    )}`
  );
  const data = await res.json();

  const color = getComputedStyle(document.documentElement)
    .getPropertyValue("--color-teal-400")
    .trim();
  if (!data.icons || data.icons.length === 0) {
    return `https://api.iconify.design/mdi:award.svg?color=${encodeURIComponent(
      color
    )}`;
  }
  return `https://api.iconify.design/${
    data.icons[0]
  }.svg?color=${encodeURIComponent(color)}`;
};

interface AchievementCardProps {
  achievement: Achievement;
}

const AchievementCard: React.FC<AchievementCardProps> = ({ achievement }) => {
  const { data: iconUrl, isLoading } = useQuery<string>({
    queryKey: ["achievementIcon", achievement.title],
    queryFn: () => getIcon(achievement.title || ""),
    enabled: !!achievement.title,
    staleTime: Infinity,
    gcTime: Infinity,
  });

  return (
    <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
      <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900/30 rounded-xl flex items-center justify-center">
        {isLoading ? (
          <div className="w-6 h-6 rounded-full animate-pulse bg-gray-300"></div>
        ) : (
          <img
            src={iconUrl}
            alt={achievement.title}
            className="w-8 h-8  text-teal-600 dark:text-teal-400"
          />
        )}
      </div>
      <div>
        <h4 className="font-semibold text-gray-900 dark:text-white">
          {achievement.title}
        </h4>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          {achievement.month}
        </p>
      </div>
    </div>
  );
};

export default AchievementCard;
