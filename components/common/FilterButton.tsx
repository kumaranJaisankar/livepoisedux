export const FilterButton = ({
  active,
  onClick,
  icon: Icon,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ size: number }>;
}) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
      active
        ? "bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-300"
        : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
    }`}
  >
    <Icon size={16} />
  </button>
);
