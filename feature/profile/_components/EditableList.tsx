import React, { useState } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import type { Achievement, RecoveryMilestone } from "@/types/user";

export type EditableType = "milestone" | "achievement";

// export type MilestoneItem = Pick<RecoveryMilestone, "id" | "title" | "date" | "type">;
// export type AchievementItem = Pick<Achievement, "id" | "title" | "month">;
export type EditableItem = RecoveryMilestone | Achievement;

interface EditableListProps {
  initialItems?: EditableItem[] | null;
  onClose: () => void;
  onSave: (items: EditableItem[]) => void;
  type: EditableType;
}

const isMilestoneItem = (item: EditableItem): item is RecoveryMilestone =>
  "date" in item;

const createEmptyItem = (itemType: EditableType): EditableItem =>
  itemType === "milestone"
    ? { id: Date.now(), title: "", date: "", type: "" }
    : { id: Date.now(), title: "", month: "" };

const EditableList: React.FC<EditableListProps> = ({
  initialItems,
  onClose,
  onSave,
  type,
}) => {
  const [items, setItems] = useState<EditableItem[]>(() => {
    if (!initialItems || initialItems.length === 0) {
      return [createEmptyItem(type)];
    }
    return initialItems;
  });

  const handleAddItem = () => {
    setItems((prev) => [...prev, createEmptyItem(type)]);
  };

  const handleChange = (
    index: number,
    field: keyof RecoveryMilestone | keyof Achievement,
    value: string
  ) => {
    setItems((prevItems) =>
      prevItems.map((item, i) => {
        if (i !== index) return item;
        if (isMilestoneItem(item)) {
          return { ...item, [field]: value } as RecoveryMilestone;
        }
        return { ...item, [field]: value } as Achievement;
      })
    );
  };

  const handleDelete = (id: number | undefined) => {
    setItems((prevItems) => prevItems.filter((item) => item.id !== id));
  };

  const handleSaveChanges = () => {
    const finalItems = items.filter((item) => item?.title?.trim() !== "");
    onSave(finalItems);
  };

  const isMilestone = type === "milestone";

  return (
    <div className="fixed inset-0 bg-black/20 dark:bg-black/20 bg-opacity-60 flex items-center justify-center z-60 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
          <h2 className="text-xl font-semibold">
            {isMilestone ? "Edit Milestones" : "Edit Achievements"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-grow p-6 overflow-y-auto space-y-4">
          {items.map((item, index) => (
            <div
              key={item.id}
              className="p-4 border rounded-md dark:border-gray-600 grid grid-cols-1 md:grid-cols-4 gap-4 items-center"
            >
              <input
                type="text"
                placeholder={
                  isMilestone ? "Milestone Title" : "Achievement Title"
                }
                value={item.title}
                onChange={(e) => handleChange(index, "title", e.target.value)}
                className="md:col-span-2 w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md"
              />
              <input
                type={"month"}
                placeholder={isMilestone ? "" : "Month"}
                value={
                  isMilestoneItem(item) ? item.date || "" : item.month || ""
                }
                onChange={(e) =>
                  handleChange(
                    index,
                    isMilestone ? "date" : "month",
                    e.target.value
                  )
                }
                className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md"
              />
              <div className="flex items-center justify-end space-x-2">
                {isMilestone && (
                  <select
                    value={isMilestoneItem(item) ? item.type || "" : ""}
                    onChange={(e) =>
                      handleChange(index, "type", e.target.value)
                    }
                    className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md"
                  >
                    <option value="">Type</option>
                    <option value="celebration">Celebration</option>
                    <option value="milestone">Milestone</option>
                    <option value="achievement">Achievement</option>
                    <option value="treatment">Treatment</option>
                    <option value="start">Start</option>
                  </select>
                )}
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-2 text-red-500 hover:text-red-700"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
          <button
            onClick={handleAddItem}
            className="flex items-center space-x-2 text-teal-600 hover:text-teal-800"
          >
            <Plus size={20} />
            <span>{isMilestone ? "Add Milestone" : "Add Achievement"}</span>
          </button>
        </div>

        <div className="p-4 border-t dark:border-gray-700 flex justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveChanges}
            className="px-4 py-2 rounded-md text-white bg-teal-600 hover:bg-teal-700"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditableList;
