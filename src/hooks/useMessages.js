"use client";

import { useCallback, useEffect, useState } from "react";
import { getMessages, sendMessage } from "@/lib/api";
import { getStoredUser } from "@/lib/auth";

export default function useMessages(conversationId) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!conversationId) {
      return;
    }

    let cancelled = false;

    async function fetchMessages() {
      setLoading(true);
      setError("");

      try {
        const result = await getMessages(conversationId, { limit: 50 });
        if (!cancelled) {
          const list = result?.messages ?? [];
          setMessages(
            [...list].sort(
              (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
            ),
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not load messages.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchMessages();

    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  const appendMessage = useCallback((message) => {
    if (!message || message.conversation !== conversationId) return;

    setMessages((prev) => {
      if (prev.some((item) => item._id === message._id)) {
        return prev;
      }
      return [...prev, { ...message, status: "delivered" }].sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
      );
    });
  }, [conversationId]);

  const send = useCallback(
    async (text) => {
      const trimmed = text.trim();
      if (!trimmed || !conversationId) return false;

      const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const currentUserId = getStoredUser()?._id;

      const optimistic = {
        _id: tempId,
        conversation: conversationId,
        sender: currentUserId,
        text: trimmed,
        createdAt: new Date().toISOString(),
        status: "pending",
      };

      setMessages((prev) => [...prev, optimistic]);

      try {
        const saved = await sendMessage({ conversationId, text: trimmed });
        setMessages((prev) =>
          prev.map((message) =>
            message._id === tempId
              ? { ...saved, status: "delivered" }
              : message,
          ),
        );
        return true;
      } catch {
        setMessages((prev) =>
          prev.map((message) =>
            message._id === tempId ? { ...message, status: "failed" } : message,
          ),
        );
        return false;
      }
    },
    [conversationId],
  );

  const retry = useCallback(
    async (message) => {
      if (!conversationId || !message) return;

      setMessages((prev) =>
        prev.map((item) =>
          item._id === message._id ? { ...item, status: "pending" } : item,
        ),
      );

      try {
        const saved = await sendMessage({
          conversationId,
          text: message.text,
        });
        setMessages((prev) =>
          prev.map((item) =>
            item._id === message._id
              ? { ...saved, status: "delivered" }
              : item,
          ),
        );
      } catch {
        setMessages((prev) =>
          prev.map((item) =>
            item._id === message._id ? { ...item, status: "failed" } : item,
          ),
        );
      }
    },
    [conversationId],
  );

  return { messages, loading, error, send, retry, appendMessage };
}
