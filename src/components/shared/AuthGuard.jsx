"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getMe } from "@/lib/api";
import {
  getToken,
  clearToken,
  clearStoredUser,
  setStoredUser,
} from "@/lib/auth";

export default function AuthGuard({ children }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function handleUnauthorized() {
      clearToken();
      clearStoredUser();
      router.replace("/app/login");
    }

    window.addEventListener("chitchat:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("chitchat:unauthorized", handleUnauthorized);
    };
  }, [router]);

  useEffect(() => {
    const token = getToken();

    if (!token) {
      router.replace("/app/login");
      return;
    }

    let cancelled = false;

    async function check() {
      try {
        const user = await getMe();
        if (cancelled) return;

        setStoredUser(user);
        setReady(true);
      } catch (err) {
        if (cancelled) return;

        clearToken();
        clearStoredUser();
        router.replace("/app/login");
      }
    }

    check();

    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900 dark:border-zinc-700 dark:border-t-zinc-100" />
      </main>
    );
  }

  return children;
}
