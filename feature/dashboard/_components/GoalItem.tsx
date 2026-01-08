import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Target,
  CheckCircle,
  Award,
  Trash2,
  Edit3,
} from "lucide-react";
import { Goal, Milestone } from "@/types/goals";
import { useCompleteGoal } from "@/hooks/useGoalQueries";

interface GoalItemProps {
  goal: Goal;
  username?: string;
  onDeleteClick: (
    e: React.MouseEvent,
    goalId: number,
    goalTitle: string
  ) => void;
  onEditClick?: (goal: Goal) => void;
}

const GoalItem: React.FC<GoalItemProps> = ({
  goal,
  username,
  onDeleteClick,
  onEditClick,
}) => {
  const [expanded, setExpanded] = useState<boolean>(false);
  const [hovered, setHovered] = useState<boolean>(false);

  // Local mutation instance ensures per-item pending state
  const completeMutation = useCompleteGoal(username);

  const status = goal.status || "PENDING";

  const handleToggle = () => setExpanded((prev) => !prev);

  const handleCompleteMilestone = (
    milestoneId: number,
    milestone: Milestone
  ) => {
    if (!username) return;
    completeMutation.mutate({
      milestoneId,
      milestoneDto: {
        title: milestone.title,
        description: milestone.description,
        status: "COMPLETED",
        completionDate: milestone.completionDate,
      },
    });
  };

  return (
    <div
      className="group relative rounded-lg border border-gray-200 dark:border-gray-700"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className="flex cursor-pointer items-center justify-between p-4"
        onClick={handleToggle}
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full ${
              status === "COMPLETED"
                ? "bg-green-500/10 text-green-500"
                : status === "ACTIVE"
                ? "bg-blue-500/10 text-blue-500"
                : "bg-gray-500/10 text-gray-500"
            }`}
          >
            <Target size={20} />
          </div>
          <div>
            <h3 className="font-semibold">{goal.title}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {goal.description}
            </p>
            <p className="text-xs text-gray-400">
              {goal.startDate} → {goal.endDate}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {hovered && (
            <button
              onClick={(e) => onDeleteClick(e, goal.id, goal.title)}
              className="z-10 rounded-full bg-red-100 p-1.5 text-red-600 opacity-0 transition-opacity hover:bg-red-200 group-hover:opacity-100 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50"
              aria-label="Delete goal"
            >
              <Trash2 size={16} />
            </button>
          )}
          {hovered && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEditClick?.(goal);
              }}
              className="cursor-pointer z-10 rounded-full bg-teal-100 p-1.5 text-teal-600 opacity-0 transition-opacity hover:bg-teal-200 group-hover:opacity-100 dark:bg-teal-900/30 dark:text-teal-400 dark:hover:bg-teal-900/50"
              aria-label="Edit goal"
            >
              <Edit3 size={16} />
            </button>
          )}
          <span
            className={`rounded-full px-2 py-1 text-xs font-medium ${
              status === "COMPLETED"
                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                : status === "ACTIVE"
                ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
                : status === "INACTIVE"
                ? "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
                : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
            }`}
          >
            {status}
          </span>
          {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-200 p-4 dark:border-gray-700">
          <div>
            <h4 className="mb-2 font-semibold">Milestones</h4>
            {goal.milestones && goal.milestones.length > 0 ? (
              <ul className="space-y-2">
                {goal.milestones.map((milestone) => (
                  <li key={milestone.id} className="flex items-center gap-3">
                    <CheckCircle
                      size={16}
                      className={
                        milestone.status === "COMPLETED"
                          ? "text-green-500"
                          : milestone.status === "IN_PROGRESS"
                          ? "text-blue-500"
                          : "text-gray-400"
                      }
                    />
                    <span
                      className={
                        milestone.status === "COMPLETED"
                          ? "text-gray-500 line-through"
                          : ""
                      }
                    >
                      {milestone.title}
                    </span>
                    <span className="text-xs text-gray-400">
                      (Due: {milestone.completionDate})
                    </span>
                    <span className="text-xs text-gray-500">
                      [{milestone.status}]
                    </span>
                    {milestone.status !== "COMPLETED" && milestone.id && (
                      <button
                        onClick={() =>
                          handleCompleteMilestone(milestone.id!, milestone)
                        }
                        disabled={completeMutation.isPending}
                        className="ml-auto inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-70"
                      >
                        <CheckCircle className="h-3 w-3" />
                        {"Complete"}
                        {/* {completeMutation.isPending ? "..." : "Complete"} */}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-400">No milestones yet</p>
            )}
          </div>
          {goal.achievements && goal.achievements.length > 0 && (
            <div className="mt-4">
              <h4 className="mb-2 font-semibold">Achievements</h4>
              <div className="flex flex-wrap gap-2">
                {goal.achievements.map((achievement) => (
                  <div
                    key={achievement?.id}
                    className="flex items-center gap-2 rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
                  >
                    <Award size={14} />
                    {achievement?.badgeName}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GoalItem;
