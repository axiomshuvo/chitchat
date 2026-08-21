"use client";

import { useCallback, useEffect, useState } from "react";
import { listConversations } from "@/lib/api";

function sortConversations(list) {
  return [...list].sort((a, b) => {
    const aTime = a?.updatedAt ? new Date(a.updatedAt).getTime() : 0;
    const bTime = b?.updatedAt ? new Date(b.updatedAt).getTime() : 0;
    return bTime - aTime;
  });
}

export default function useConversations() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchInitial() {
      try {
        const result = await listConversations();
        if (!cancelled) {
          setConversations(sortConversations(result?.data ?? []));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not load conversations.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchInitial();

    return () => {
      cancelled = true;
    };
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setError("");

    try {
      const result = await listConversations();
      setConversations(sortConversations(result?.data ?? []));
    } catch (err) {
      setError(err.message || "Could not load conversations.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  return { conversations, loading, error, refreshing, refresh };
}
