/**
 * EmptyStateButton - A reusable dashed border button for empty states
 *
 * Usage:
 * <EmptyStateButton onClick={() => handleAction()} text="+ Add your first goal to track your progress!🎯" />
 */

const EmptyStateButton = ({
  onClick,
  text = "Add something new",
}: {
  onClick: () => void;
  text?: string;
}) => {
  return (
    <button
      onClick={onClick}
      className="cursor-pointer w-full flex items-center justify-center h-32 border-2 border-dashed border-gray-300 hover:border-teal-500 dark:border-gray-600 hover:dark:border-teal-500 rounded-xl text-gray-600 dark:text-gray-400 hover:text-teal-500 dark:hover:text-teal-500 transition-colors"
    >
      <p>{text}</p>
    </button>
  );
};

export default EmptyStateButton;
