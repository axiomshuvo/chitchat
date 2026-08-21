"use client";

import { useEffect, useRef, useState } from "react";
import { getStoredUser } from "@/lib/auth";
import Spinner from "@/components/shared/Spinner";
import EmptyState from "@/components/shared/EmptyState";
import ErrorState from "@/components/shared/ErrorState";

function formatTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function senderName(conversation, senderId, currentUserId) {
  if (!conversation || senderId === currentUserId) return null;
  const participants = conversation.participants ?? [];
  const found = participants.find((participant) => participant._id === senderId);
  return found?.name ?? null;
}

export default function MessageList({
  conversation,
  messages,
  loading,
  error,
  onRetry,
}) {
  const currentUserId = getStoredUser()?._id;
  const scrollRef = useRef(null);
  const bottomRef = useRef(null);
  const nearBottomRef = useRef(true);
  const [newCount, setNewCount] = useState(0);

  function isNearBottom() {
    const el = scrollRef.current;
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  }

  function scrollToBottom(smooth = true) {
    bottomRef.current?.scrollIntoView({
      behavior: smooth ? "smooth" : "auto",
    });
  }

  function handleJumpToLatest() {
    scrollToBottom(true);
    setNewCount(0);
  }

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || loading) return undefined;

    function handleScroll() {
      nearBottomRef.current = isNearBottom();
      if (nearBottomRef.current) {
        setNewCount(0);
      }
    }

    handleScroll();
    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [loading]);

  useEffect(() => {
    if (loading) return;

    if (nearBottomRef.current) {
      scrollToBottom(false);
    } else {
      setNewCount((count) => count + 1);
    }
  }, [messages.length, conversation?._id, loading]);

  if (!conversation) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-zinc-500 dark:text-zinc-400">
        <div className="text-center">
          <p className="mb-1 text-lg font-medium text-zinc-700 dark:text-zinc-300">
            Select a conversation
          </p>
          <p>Pick a chat from the sidebar to get started.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return <Spinner label="Loading messages..." />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  if (messages.length === 0) {
    return <EmptyState title="No messages yet" description="Say hello!" />;
  }

  return (
    <div className="relative flex-1 overflow-hidden">
      <div
        ref={scrollRef}
        className="h-full space-y-3 overflow-y-auto p-4"
      >
        {messages.map((message) => {
          const own = message.sender === currentUserId;
          const name = senderName(conversation, message.sender, currentUserId);

          return (
            <div
              key={message._id}
              className={`flex ${own ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[75%] rounded-2xl px-3 py-2 ${
                  own
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-50"
                }`}
              >
                {name ? (
                  <p className="mb-0.5 text-xs font-medium text-indigo-700 dark:text-indigo-300">
                    {name}
                  </p>
                ) : null}
                <p className="whitespace-pre-wrap break-words text-sm">
                  {message.text}
                </p>
                <div className="mt-1 flex items-center justify-end gap-2 text-[11px]">
                  {own && message.status === "failed" ? (
                    <button
                      type="button"
                      onClick={() => onRetry(message)}
                      className="font-medium text-red-300 underline-offset-2 hover:underline"
                    >
                      Retry
                    </button>
                  ) : null}
                  <span
                    className={
                      own
                        ? "text-indigo-100"
                        : "text-zinc-400 dark:text-zinc-500"
                    }
                  >
                    {message.status === "pending"
                      ? "Sending..."
                      : formatTime(message.createdAt)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {newCount > 0 ? (
        <button
          type="button"
          onClick={handleJumpToLatest}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-zinc-900 px-4 py-1.5 text-sm font-medium text-white shadow-lg hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {newCount} new message{newCount === 1 ? "" : "s"}
        </button>
      ) : null}
    </div>
  );
}
