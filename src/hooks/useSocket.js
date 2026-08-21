"use client";

import { useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { getToken } from "@/lib/auth";

export default function useSocket({ onMessageNew, onConversationUpdated }) {
  const callbacksRef = useRef({ onMessageNew, onConversationUpdated });

  useEffect(() => {
    callbacksRef.current = { onMessageNew, onConversationUpdated };
  }, [onMessageNew, onConversationUpdated]);

  useEffect(() => {
    const token = getToken();
    if (!token) return undefined;

    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL, {
      auth: { token },
    });

    socket.on("message:new", (message) => {
      callbacksRef.current.onMessageNew?.(message);
    });

    socket.on("conversation:updated", (payload) => {
      callbacksRef.current.onConversationUpdated?.(payload);
    });

    return () => {
      socket.disconnect();
    };
  }, []);
}
