"use client";

import { useEffect, useRef, useState } from "react";
import { searchUsers, createGroup } from "@/lib/api";

export default function GroupModal({
  onClose,
  onGroupCreated,
  initialSelected = [],
}) {
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(initialSelected);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const searchInputRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    searchInputRef.current?.focus();

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  function handleSearchChange(value) {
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

  function toggleUser(user) {
    setSelected((prev) =>
      prev.some((item) => item._id === user._id)
        ? prev.filter((item) => item._id !== user._id)
        : [...prev, user],
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName || selected.length === 0) {
      setError("Enter a group name and select at least one participant.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const group = await createGroup({
        name: trimmedName,
        participantIds: selected.map((user) => user._id),
      });
      onGroupCreated(group);
    } catch (err) {
      setError(err.message || "Could not create group.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[8vh]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white shadow-xl dark:bg-zinc-950"
        onClick={(event) => event.stopPropagation()}
      >
        <form onSubmit={handleSubmit}>
          <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
            <h2 className="mb-3 text-base font-semibold text-zinc-900 dark:text-zinc-50">
              New group
            </h2>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Group name"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 shadow-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus:ring-zinc-800"
            />
          </div>

          <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search participants"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 shadow-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus:ring-zinc-800"
            />

            {selected.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {selected.map((user) => (
                  <button
                    key={user._id}
                    type="button"
                    onClick={() => toggleUser(user)}
                    className="flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                  >
                    {user.name}
                    <span className="text-zinc-400">×</span>
                  </button>
                ))}
              </div>
            ) : null}

            <div className="mt-2 max-h-[35vh] overflow-y-auto">
              {loading ? (
                <p className="p-2 text-sm text-zinc-500 dark:text-zinc-400">
                  Searching...
                </p>
              ) : null}

              {!loading && error ? (
                <p className="p-2 text-sm text-red-600 dark:text-red-400">
                  {error}
                </p>
              ) : null}

              {!loading && !error && query.trim() && results.length === 0 ? (
                <p className="p-2 text-sm text-zinc-500 dark:text-zinc-400">
                  No users found.
                </p>
              ) : null}

              {!loading && !error && results.length > 0 ? (
                <ul>
                  {results.map((user) => {
                    const isSelected = selected.some(
                      (item) => item._id === user._id,
                    );

                    return (
                      <li key={user._id}>
                        <button
                          type="button"
                          onClick={() => toggleUser(user)}
                          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-zinc-100 dark:hover:bg-zinc-900 ${
                            isSelected ? "bg-zinc-50 dark:bg-zinc-900" : ""
                          }`}
                        >
                          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-zinc-200 text-sm font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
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
                          {isSelected ? (
                            <span className="text-sm text-zinc-900 dark:text-zinc-50">
                              ✓
                            </span>
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          </div>

          <div className="flex gap-2 p-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !name.trim() || selected.length === 0}
              className="flex-1 rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              {submitting ? "Creating..." : "Create group"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
