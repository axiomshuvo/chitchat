"use client";

import Spinner from "@/components/shared/Spinner";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";
import { avatarColor } from "@/lib/avatar";

function formatTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();

  if (sameDay) {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });
}

function displayName(conversation) {
  if (conversation?.type === "group") {
    return conversation.name || "Group";
  }
  return conversation?.participant?.name || "Unknown";
}

function isGroup(conversation) {
  return conversation?.type === "group";
}

export default function ConversationList({
  conversations,
  loading,
  error,
  refreshing,
  refresh,
  selectedId,
  unread = {},
  msgCounts = {},
  onSelect,
}) {
  if (loading) {
    return <Spinner label="Loading conversations..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={refresh} />;
  }

  if (conversations.length === 0) {
    return (
      <EmptyState
        title="No conversations yet."
        description="Start a new chat to see it here."
      />
    );
  }

  return (
    <nav className="flex-1 overflow-y-auto">
      <ul className="divide-y divide-zinc-100 dark:divide-zinc-900">
        {conversations.map((conversation) => {
          const selected = conversation._id === selectedId;
          const unreadCount = unread[conversation._id] ?? 0;

          return (
            <li key={conversation._id}>
              <button
                type="button"
                onClick={() => onSelect(conversation._id)}
                title={
                  unreadCount > 0
                    ? `${unreadCount} unread message${unreadCount === 1 ? "" : "s"}`
                    : undefined
                }
                className={`flex w-full items-start gap-3 border-l-2 px-4 py-3 text-left transition-colors ${
                  selected
                    ? "border-indigo-600 bg-indigo-50 dark:border-indigo-400 dark:bg-indigo-900/20"
                    : "border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-900"
                }`}
              >
                <div
                  className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-sm font-semibold ${avatarColor(
                    displayName(conversation),
                  )}`}
                >
                  {displayName(conversation).charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`truncate text-sm ${
                        unreadCount > 0
                          ? "font-semibold text-zinc-900 dark:text-zinc-50"
                          : "font-medium text-zinc-900 dark:text-zinc-50"
                      }`}
                    >
                      {displayName(conversation)}
                    </span>
                    <span className="flex-shrink-0 text-xs text-zinc-400 dark:text-zinc-500">
                      {formatTime(conversation.updatedAt)}
                    </span>
                  </div>

                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <span
                      className={`truncate text-sm ${
                        unreadCount > 0
                          ? "font-medium text-zinc-800 dark:text-zinc-200"
                          : "text-zinc-500 dark:text-zinc-400"
                      }`}
                    >
                      {conversation.lastMessage?.text || "No messages yet"}
                    </span>
                    <span className="flex flex-shrink-0 items-center gap-1.5">
                      {isGroup(conversation) ? (
                        <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-200">
                          {conversation.participants?.length ?? 0} members
                        </span>
                      ) : null}
                      {msgCounts[conversation._id] > 0 ? (
                        <span
                          title={`${msgCounts[conversation._id]} messages in this chat`}
                          className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                        >
                          {msgCounts[conversation._id]} msgs
                        </span>
                      ) : null}
                      {unreadCount > 0 ? (
                        <span
                          title={`${unreadCount} unread message${unreadCount === 1 ? "" : "s"}`}
                          className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-indigo-600 px-1.5 text-[11px] font-semibold text-white"
                        >
                          {unreadCount > 99 ? "99+" : unreadCount}
                        </span>
                      ) : null}
                    </span>
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
      {refreshing ? (
        <p className="p-3 text-center text-xs text-zinc-400 dark:text-zinc-500">
          Refreshing...
        </p>
      ) : null}
    </nav>
  );
}
