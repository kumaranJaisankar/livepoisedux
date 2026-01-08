import { useState } from "react";
import { Plus } from "lucide-react";
import {
  useGoals,
  useCreateGoal,
  useDeleteGoal,
  useUpdateGoal,
} from "@/hooks/useGoalQueries";
import EmptyStateButton from "@/components/common/EmptyStateButton";
import DeleteConfirmDialog from "@/components/common/DeleteConformationDialog";
import CreateGoalDialog from "@/components/goals/CreateGoalDialog";
import { Goal, GoalCreateRequest } from "@/types/goals";
import GoalItem from "./GoalItem";
import { GoalLoaderSkeleton } from "@/components/common/SkeletonLoaders";

interface DeleteDialogState {
  open: boolean;
  goalId: number | null;
  goalTitle: string;
}

interface EditDialogState {
  open: boolean;
  goal: Goal | null;
}

interface GoalTrackerProps {
  username?: string;
  goals?: Goal[];
}

const GoalTracker: React.FC<GoalTrackerProps> = ({ username }) => {
  // expanded state moved to child component
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialog, setEditDialog] = useState<EditDialogState>({
    open: false,
    goal: null,
  });
  const [deleteDialog, setDeleteDialog] = useState<DeleteDialogState>({
    open: false,
    goalId: null,
    goalTitle: "",
  });
  // hover state moved to child component

  const {
    data: goals = [],
    isLoading,
    isError,
    isSuccess,
  } = useGoals(username);

  const createMutation = useCreateGoal(username);
  const updateMutation = useUpdateGoal(username);
  const deleteMutation = useDeleteGoal(username);

  const handleCreateGoal = (formData: Omit<GoalCreateRequest, "username">) => {
    if (!username) {
      console.warn("Username is required to create a goal");
      return;
    }

    const goalData: GoalCreateRequest = {
      ...formData,
      username,
    };

    createMutation.mutate(goalData, {
      onSuccess: () => {
        setDialogOpen(false);
      },
    });
  };

  const handleEditGoal = (goal: Goal) => {
    setEditDialog({ open: true, goal });
  };

  const handleUpdateGoal = (formData: Omit<GoalCreateRequest, "username">) => {
    if (!username || !editDialog.goal) {
      console.warn("Username and goal data are required to update a goal");
      return;
    }

    const goalData: GoalCreateRequest = {
      ...formData,
      username,
    };

    updateMutation.mutate(
      { goalId: editDialog.goal.id, data: goalData },
      {
        onSuccess: () => {
          setEditDialog({ open: false, goal: null });
        },
      }
    );
  };

  const handleDeleteClick = (
    e: React.MouseEvent,
    goalId: number,
    goalTitle: string
  ) => {
    e.stopPropagation();
    setDeleteDialog({ open: true, goalId, goalTitle });
  };

  const handleDeleteConfirm = () => {
    if (deleteDialog.goalId) {
      deleteMutation.mutate(deleteDialog.goalId, {
        onSuccess: () => {
          setDeleteDialog({ open: false, goalId: null, goalTitle: "" });
        },
      });
    }
  };

  return (
    <div className="rounded-2xl bg-white p-4 shadow-lg dark:bg-gray-800/40">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Milestones Tracker</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Track, create, and complete goals
          </p>
        </div>
        <button
          onClick={() => setDialogOpen(true)}
          className="cursor-pointer inline-flex items-center gap-2 rounded-md bg-teal-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
        >
          <Plus size={16} /> Create Goal
        </button>
      </div>

      {isLoading && <p className="text-sm text-gray-500">Loading goals...</p>}
      {isError && <p className="text-sm text-red-500">Failed to load goals.</p>}

      <div className="space-y-4">
        {isLoading ? (
          <>
            {[1, 2, 3].map((i) => (
              <GoalLoaderSkeleton key={i} />
            ))}
          </>
        ) : goals.length === 0 && isSuccess ? (
          <EmptyStateButton
            onClick={() => setDialogOpen(true)}
            text="+ Add your first goal to track your progress!🎯"
          />
        ) : (
          goals.map((goal: Goal) => (
            <GoalItem
              key={goal.id}
              goal={goal}
              username={username}
              onDeleteClick={handleDeleteClick}
              onEditClick={handleEditGoal}
            />
          ))
        )}
      </div>

      <CreateGoalDialog
        key="create-dialog"
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleCreateGoal}
        isLoading={createMutation.isPending}
        isEditMode={false}
      />

      <CreateGoalDialog
        key={`edit-dialog-${editDialog.goal?.id || "empty"}`}
        open={editDialog.open}
        onClose={() => setEditDialog({ open: false, goal: null })}
        onSubmit={handleUpdateGoal}
        isLoading={updateMutation.isPending}
        initialData={editDialog.goal || undefined}
        isEditMode={true}
      />

      <DeleteConfirmDialog
        open={deleteDialog.open}
        onClose={() =>
          setDeleteDialog({ open: false, goalId: null, goalTitle: "" })
        }
        onConfirm={handleDeleteConfirm}
        isLoading={deleteMutation.isPending}
        goalTitle={deleteDialog.goalTitle}
      />
    </div>
  );
};

export default GoalTracker;
