"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { searchUsers, startConversation } from "@/lib/api";
import { avatarColor } from "@/lib/avatar";

function conversationLabel(conversation) {
  if (conversation?.type === "group") {
    return conversation.name || "Group";
  }
  return conversation?.participant?.name || "Unknown";
}

function matchConversation(conversation, query) {
  const label = conversationLabel(conversation).toLowerCase();
  const participant = conversation?.participant;
  const phone = String(participant?.phone ?? "").toLowerCase();
  const participants = conversation?.participants ?? [];
  const memberNameMatch = participants.some((member) =>
    String(member?.name ?? "").toLowerCase().includes(query),
  );
  const memberPhoneMatch = participants.some((member) =>
    String(member?.phone ?? "").toLowerCase().includes(query),
  );

  return (
    label.includes(query) ||
    phone.includes(query) ||
    memberNameMatch ||
    memberPhoneMatch
  );
}

export default function SearchModal({
  conversations = [],
  onClose,
  onConversationStarted,
  onConversationSelected,
  onAddToGroup,
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [startingId, setStartingId] = useState(null);
  const inputRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const trimmed = query.trim().toLowerCase();

  const matchedConversations = useMemo(() => {
    if (!trimmed) return [];
    return conversations.filter((conversation) =>
      matchConversation(conversation, trimmed),
    );
  }, [conversations, trimmed]);

  function handleQueryChange(value) {
    setQuery(value);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    const next = value.trim();

    if (!next) {
      setResults([]);
      setError("");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    timerRef.current = setTimeout(async () => {
      try {
        const users = await searchUsers(next);
        setResults(users ?? []);
      } catch (err) {
        setError(err.message || "Search failed. Please try again.");
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
  }

  async function handleMessage(userId) {
    setStartingId(userId);
    setError("");

    try {
      const conversation = await startConversation(userId);
      onConversationStarted(conversation);
    } catch (err) {
      setError(err.message || "Could not start conversation.");
    } finally {
      setStartingId(null);
    }
  }

  function handleAddToGroup(user) {
    onAddToGroup(user);
  }

  const hasPeopleResults = !loading && !error && results.length > 0;
  const showEmpty =
    !loading &&
    !error &&
    trimmed &&
    results.length === 0 &&
    matchedConversations.length === 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[10vh]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white shadow-xl dark:bg-zinc-950"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
          <h2 className="mb-3 text-base font-semibold text-zinc-900 dark:text-zinc-50">
            Search
          </h2>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            placeholder="Search people, groups, or phone numbers"
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 shadow-sm outline-none transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-indigo-500 dark:focus:ring-indigo-900/30"
          />
        </div>

        <div className="max-h-[50vh] overflow-y-auto p-2">
          {loading ? (
            <p className="p-4 text-sm text-zinc-500 dark:text-zinc-400">
              Searching...
            </p>
          ) : null}

          {!loading && error ? (
            <p className="p-4 text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          ) : null}

          {showEmpty ? (
            <p className="p-4 text-sm text-zinc-500 dark:text-zinc-400">
              No people or chats found.
            </p>
          ) : null}

          {!loading && !error && matchedConversations.length > 0 ? (
            <div>
              <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                Chats
              </p>
              <ul>
                {matchedConversations.map((conversation) => (
                  <li key={conversation._id}>
                    <button
                      type="button"
                      onClick={() => onConversationSelected(conversation._id)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-zinc-50 dark:hover:bg-zinc-900"
                    >
                      <div
                        className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-sm font-semibold ${avatarColor(
                          conversationLabel(conversation),
                        )}`}
                      >
                        {conversationLabel(conversation).charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-50">
                          {conversationLabel(conversation)}
                        </p>
                        <p className="truncate text-sm text-zinc-500 dark:text-zinc-400">
                          {conversation?.type === "group"
                            ? `${conversation.participants?.length ?? 0} members`
                            : conversation?.participant?.phone}
                        </p>
                      </div>
                      {conversation?.type === "group" ? (
                        <span className="flex-shrink-0 rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-200">
                          Group
                        </span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {hasPeopleResults ? (
            <div>
              <p className="px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                People
              </p>
              <ul>
                {results.map((user) => (
                  <li
                    key={user._id}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                  >
                    <div
                      className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-sm font-semibold ${avatarColor(
                        user.name,
                      )}`}
                    >
                      {(user.name || "?").charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-50">
                        {user.name}
                      </p>
                      <p className="truncate text-sm text-zinc-500 dark:text-zinc-400">
                        {user.phone}
                      </p>
                    </div>
                    <div className="flex flex-shrink-0 gap-2">
                      <button
                        type="button"
                        disabled={startingId === user._id}
                        onClick={() => handleMessage(user._id)}
                        className="rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
                      >
                        Message
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddToGroup(user)}
                        className="rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                      >
                        Add to group
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
