import { useState, useMemo } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { GoalStatus, MilestoneCreateRequest, Goal } from "@/types/goals";
import AddMilestoneDialog from "./AddMilestoneDialog";

interface CreateGoalDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: GoalFormData) => void;
  isLoading?: boolean;
  initialData?: Goal; // For edit mode
  isEditMode?: boolean; // Flag for edit mode
}

interface GoalFormData {
  title: string;
  description: string;
  status: GoalStatus;
  startDate: string;
  endDate: string;
  milestones: (MilestoneCreateRequest & { id?: number })[]; // Include id for existing milestones
}

const getDefaultFormData = (): GoalFormData => ({
  title: "",
  description: "",
  status: "ACTIVE",
  startDate: "",
  endDate: "",
  milestones: [],
});

const getFormDataFromGoal = (goal: Goal): GoalFormData => ({
  title: goal.title,
  description: goal.description,
  status: goal.status,
  startDate: goal.startDate,
  endDate: goal.endDate,
  milestones: goal.milestones.map((m) => ({
    title: m.title,
    description: m.description || "",
    completionDate: m.completionDate,
    status: m.status,
    id: m.id,
  })),
});

const CreateGoalDialog: React.FC<CreateGoalDialogProps> = ({
  open,
  onClose,
  onSubmit,
  isLoading = false,
  initialData,
  isEditMode = false,
}) => {
  // Compute form data based on mode
  const formData = useMemo(
    () =>
      isEditMode && initialData
        ? getFormDataFromGoal(initialData)
        : getDefaultFormData(),
    [isEditMode, initialData]
  );

  const [form, setForm] = useState<GoalFormData>(formData);
  const [milestoneDialogOpen, setMilestoneDialogOpen] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddMilestone = (milestone: MilestoneCreateRequest) => {
    setForm((prev) => ({
      ...prev,
      milestones: [...prev.milestones, milestone],
    }));
    setMilestoneDialogOpen(false);
  };

  const removeMilestone = (index: number) => {
    setForm((prev) => ({
      ...prev,
      milestones: prev.milestones.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
    // Reset form
    setForm({
      title: "",
      description: "",
      status: "ACTIVE",
      startDate: "",
      endDate: "",
      milestones: [],
    });
  };

  const handleClose = () => {
    setForm({
      title: "",
      description: "",
      status: "ACTIVE",
      startDate: "",
      endDate: "",
      milestones: [],
    });
    onClose();
  };

  if (!open) return null;

  const dialogTitle = isEditMode ? "Edit Goal" : "Create New Goal";
  const submitButtonText = isLoading
    ? isEditMode
      ? "Updating..."
      : "Creating..."
    : isEditMode
    ? "Update Goal"
    : "Create Goal";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] rounded-xl bg-white shadow-xl dark:bg-gray-800 flex flex-col">
        {/* Fixed Header */}
        <div className="flex-shrink-0 border-b border-gray-200 dark:border-gray-700 p-2 px-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              {dialogTitle}
            </h3>
            <button
              onClick={handleClose}
              aria-label="Close"
              className="cursor-pointer p-2 hover:bg-gray-100 dark:hover:bg-gray-500 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <form
          className="flex-1 overflow-y-auto p-6 space-y-5"
          onSubmit={handleSubmit}
          id="goalForm"
        >
          {/* Goal Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
              Goal Title *
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              placeholder="e.g., Improve Flexibility"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
            />
          </div>

          {/* Goal Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
              Description *
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              required
              placeholder="Describe your goal..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
            />
          </div>

          {/* Status and Dates Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                Status *
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                required
                disabled={!isEditMode}
                className={`
      w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-white
      ${!isEditMode && "opacity-70 cursor-not-allowed"}
    `}
              >
                <option value="ACTIVE">Active</option>
                <option value="PENDING">Pending</option>
                <option value="INACTIVE">Inactive</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                Start Date *
              </label>
              <input
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                End Date *
              </label>
              <input
                type="date"
                name="endDate"
                value={form.endDate}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
              />
            </div>
          </div>

          {/* Milestones Section */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                Milestones
              </h4>
              <button
                type="button"
                onClick={() => setMilestoneDialogOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-teal-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-700"
              >
                <Plus size={14} />
                Add Milestone
              </button>
            </div>

            {/* Added Milestones List */}
            {form.milestones.length > 0 && (
              <div className="space-y-2">
                {form.milestones.map((milestone, index) => (
                  <div
                    key={index}
                    className="flex items-start justify-between rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900/50"
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {milestone.title}
                      </p>
                      {milestone.description && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {milestone.description}
                        </p>
                      )}
                      <div className="mt-1 flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                        <span>Due: {milestone.completionDate}</span>
                        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                          {milestone.status}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeMilestone(index)}
                      className="ml-2 rounded-full p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>

        {/* Fixed Form Actions Footer */}
        <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-3 px-4 flex justify-end gap-3 rounded-b-xl">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="goalForm"
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {submitButtonText}
          </button>
        </div>
      </div>

      <AddMilestoneDialog
        open={milestoneDialogOpen}
        onClose={() => setMilestoneDialogOpen(false)}
        onAdd={handleAddMilestone}
      />
    </div>
  );
};

export default CreateGoalDialog;
