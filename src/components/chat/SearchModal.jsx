"use client";

import { useEffect, useRef, useState } from "react";
import { searchUsers, startConversation } from "@/lib/api";
import { avatarColor } from "@/lib/avatar";

export default function SearchModal({
  onClose,
  onConversationStarted,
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

  function handleQueryChange(value) {
    setQuery(value);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    const trimmed = value.trim();

    if (!trimmed) {
      setResults([]);
      setError("");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    timerRef.current = setTimeout(async () => {
      try {
        const users = await searchUsers(trimmed);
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
            Search users
          </h2>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            placeholder="Search by name or phone"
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

          {!loading && !error && query.trim() && results.length === 0 ? (
            <p className="p-4 text-sm text-zinc-500 dark:text-zinc-400">
              No users found.
            </p>
          ) : null}

          {!loading && !error && results.length > 0 ? (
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
