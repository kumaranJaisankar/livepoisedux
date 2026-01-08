"use client";
import React from "react";
import { Loader2 } from "lucide-react";

// Tailwind + Lucide Loading Page (TypeScript)
const LoadingPage: React.FC<{ title: string }> = ({ title }) => {
  return (
    <div className="flex items-center justify-center w-screen h-screen bg-gray-50 dark:bg-gray-900">
      <div className="flex flex-col items-center gap-6 p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700">
        <Loader2 className="w-12 h-12 animate-spin text-teal-600 dark:text-teal-400" />
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">
          Loading…
        </h2>
        <p className="text-gray-500 dark:text-gray-400 text-center max-w-sm">
          {title}
        </p>
      </div>
    </div>
  );
};

export default LoadingPage;
