import { ComponentType } from "react";

type StatCardColor = "teal" | "blue" | "green" | "purple";

type StatCardProps = {
  icon: ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: string | number;
  color?: StatCardColor;
  title?: string;
};

const colorClasses: Record<
  StatCardColor,
  {
    bg: string;
    text: string;
  }
> = {
  teal: {
    bg: "bg-teal-100 dark:bg-teal-900/30",
    text: "text-teal-600 dark:text-teal-400",
  },
  blue: {
    bg: "bg-blue-100 dark:bg-blue-900/30",
    text: "text-blue-600 dark:text-blue-400",
  },
  green: {
    bg: "bg-green-100 dark:bg-green-900/30",
    text: "text-green-600 dark:text-green-400",
  },
  purple: {
    bg: "bg-purple-100 dark:bg-purple-900/30",
    text: "text-purple-600 dark:text-purple-400",
  },
};

export const StartCard = ({
  icon: Icon,
  label,
  value,
  color = "teal",
  title
}: StatCardProps) => {
  const classes = colorClasses[color];

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm flex items-center gap-4">
      <div
        className={`w-10 h-10 ${classes.bg} rounded-xl flex items-center justify-center flex-shrink-0`}
      >
        <Icon size={20} className={classes.text} />
      </div>

      <div>
        {title && (
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {title}
          </p>
        )}
        <p className="text-xl font-bold text-gray-900 dark:text-white">
          {value}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      </div>
    </div>
  );
};
