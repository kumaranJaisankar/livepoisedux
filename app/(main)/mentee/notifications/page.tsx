/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { Bell, User, MessageSquare, CheckCircle } from "lucide-react";

const notifications = [
  {
    id: 1,
    type: "new_follower",
    user: "John Doe",
    avatar: "https://randomuser.me/api/portraits/men/75.jpg",
    timestamp: "2 hours ago",
    read: false,
  },
  {
    id: 2,
    type: "post_like",
    user: "Jane Smith",
    avatar: "https://randomuser.me/api/portraits/women/75.jpg",
    post: "My recovery journey",
    timestamp: "5 hours ago",
    read: false,
  },
  {
    id: 3,
    type: "new_message",
    user: "Sam Wilson",
    avatar: "https://randomuser.me/api/portraits/men/76.jpg",
    message: "Hey, I saw your post and wanted to connect.",
    timestamp: "1 day ago",
    read: true,
  },
  {
    id: 4,
    type: "mentor_request",
    user: "Dr. Emily Carter",
    avatar: "https://randomuserme/api/portraits/women/76.jpg",
    status: "accepted",
    timestamp: "2 days ago",
    read: true,
  },
];

const NotificationIcon = ({ type }: { type: string }) => {
  switch (type) {
    case "new_follower":
      return <User className="w-6 h-6 text-blue-500" />;
    case "post_like":
      return <CheckCircle className="w-6 h-6 text-green-500" />;
    case "new_message":
      return <MessageSquare className="w-6 h-6 text-purple-500" />;
    case "mentor_request":
      return <Bell className="w-6 h-6 text-yellow-500" />;
    default:
      return <Bell className="w-6 h-6 text-gray-500" />;
  }
};

const NotificationItem = ({ notification }: { notification: any }) => {
  const { type, user, avatar, timestamp, read } = notification;

  const renderContent = () => {
    switch (type) {
      case "new_follower":
        return (
          <p>
            <span className="font-bold">{user}</span> started following you.
          </p>
        );
      case "post_like":
        return (
          <p>
            <span className="font-bold">{user}</span> liked your post:{" "}
            <span className="italic">
              &quot;{(notification as any).post}&quot;
            </span>
            .
          </p>
        );
      case "new_message":
        return (
          <div>
            <p>
              <span className="font-bold">{user}</span> sent you a new message.
            </p>
            <p className="text-sm text-gray-500 mt-1">
              &quot;{(notification as any).message}&quot;
            </p>
          </div>
        );
      case "mentor_request":
        return (
          <p>
            Your mentor request to <span className="font-bold">{user}</span> was{" "}
            <span className="font-semibold text-green-600">
              {notification.status}
            </span>
            .
          </p>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className={`flex items-start p-4 border-b border-gray-200 dark:border-gray-700 ${
        !read ? "bg-blue-50 dark:bg-gray-800" : "bg-white dark:bg-gray-900"
      }`}
    >
      <div className="flex-shrink-0 mr-4">
        <div className="w-10 h-10 flex items-center justify-center bg-gray-200 dark:bg-gray-700 rounded-full">
          <NotificationIcon type={type} />
        </div>
      </div>
      <div className="flex-grow">
        <div className="text-gray-800 dark:text-gray-200">
          {renderContent()}
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {timestamp}
        </p>
      </div>
      {!read && (
        <div className="w-3 h-3 bg-blue-500 rounded-full self-center ml-4"></div>
      )}
    </div>
  );
};

const NotificationsPage = () => {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="max-w-3xl mx-auto py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Notifications
            </h1>
          </div>
          <div>
            {notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
              />
            ))}
          </div>
          <div className="p-4 text-center">
            <button className="text-teal-500 dark:text-teal-400 hover:underline">
              Mark all as read
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;
