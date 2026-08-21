"use client";

import MessageList from "./MessageList";
import MessageComposer from "./MessageComposer";
import { getStoredUser } from "@/lib/auth";

function displayName(conversation) {
  if (!conversation) return "";
  if (conversation.type === "group") {
    return conversation.name || "Group";
  }
  return conversation.participant?.name || "Unknown";
}

export default function ChatPanel({
  conversation,
  messages,
  loading,
  error,
  onSend,
  onRetry,
  onLogout,
  onSearch,
}) {
  const user = getStoredUser();

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-zinc-50 dark:bg-black">
      <header className="flex items-center justify-between gap-3 border-b border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-zinc-900 dark:text-zinc-50">
            {conversation ? displayName(conversation) : "Select a conversation"}
          </h1>
          {conversation?.type === "group" ? (
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
              {conversation.participants?.length ?? 0} members
            </p>
          ) : user?.name ? (
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
              {user.name}
            </p>
          ) : null}
        </div>
        <div className="flex flex-shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onSearch}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Search
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Log out
          </button>
        </div>
      </header>

      <MessageList
        conversation={conversation}
        messages={messages}
        loading={loading}
        error={error}
        onRetry={onRetry}
      />

      <MessageComposer disabled={!conversation} onSend={onSend} />
    </div>
  );
}
