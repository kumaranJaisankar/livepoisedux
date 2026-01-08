import { Skeleton } from "../ui/skeleton";

export const SkeletonProfileLoader = () => {
  return (
    <div className="flex items-center space-x-4">
      <Skeleton className="h-12 w-12 rounded-full" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-[250px]" />
        <Skeleton className="h-4 w-[200px]" />
      </div>
    </div>
  );
};

export const SideBarSkeletonLoader = ({ isOpen }: { isOpen: boolean }) => {
  return (
    <div className="flex items-center space-x-4">
      <Skeleton
        className={`${isOpen ? "h-12 w-12" : "h-16 w-16"} rounded-full`}
      />
      {!isOpen && (
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-32" />
        </div>
      )}
    </div>
  );
};

export const GoalLoaderSkeleton = () => {
  return (
    <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 flex-1">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-48" />
            <Skeleton className="h-2 w-24" />
          </div>
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
    </div>
  );
};

export const ChatListItemSkeleton = () => {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl">
      <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex justify-between items-center">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-16" />
        </div>
        <Skeleton className="h-3 w-48" />
      </div>
    </div>
  );
};

export const ChatListSkeleton = () => {
  return (
    <div className="p-2 space-y-1">
      {[...Array(8)].map((_, i) => (
        <ChatListItemSkeleton key={i} />
      ))}
    </div>
  );
};

export const ChatMessageSkeleton = ({ isOwn }: { isOwn: boolean }) => {
  return (
    <div
      className={`flex items-end gap-2 ${
        isOwn ? "justify-end" : "justify-start"
      }`}
    >
      {!isOwn && <Skeleton className="w-6 h-6 rounded-full flex-shrink-0" />}
      <div className="space-y-1">
        <Skeleton
          className={`h-12 ${isOwn ? "w-48" : "w-56"} rounded-xl ${
            isOwn ? "rounded-br-none" : "rounded-bl-none"
          }`}
        />
        <Skeleton className="h-2 w-16" />
      </div>
    </div>
  );
};

export const ChatMessagesSkeleton = () => {
  return (
    <div className="p-4 space-y-3">
      <ChatMessageSkeleton isOwn={false} />
      <ChatMessageSkeleton isOwn={true} />
      <ChatMessageSkeleton isOwn={false} />
      <ChatMessageSkeleton isOwn={false} />
      <ChatMessageSkeleton isOwn={true} />
      <ChatMessageSkeleton isOwn={true} />
    </div>
  );
};
