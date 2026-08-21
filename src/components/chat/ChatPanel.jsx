"use client";

import MessageList from "./MessageList";
import MessageComposer from "./MessageComposer";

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
}) {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-zinc-50 dark:bg-black">
      <header className="border-b border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
        <h1 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          {conversation ? displayName(conversation) : "Select a conversation"}
        </h1>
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
