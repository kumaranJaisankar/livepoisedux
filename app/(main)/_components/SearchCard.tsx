"use client";
import React from "react";
import { Search } from "lucide-react";

const SearchCard = () => {
  return (
    <div className="relative mb-6">
      <input
        type="text"
        placeholder="Search for mentors, posts, or topics..."
        className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 transition-shadow"
      />
      <div className="absolute inset-y-0 left-0 flex items-center pl-3">
        <Search size={20} className="text-gray-400" />
      </div>
    </div>
  );
};

export default SearchCard;
