import { TOKEN_KEY, clearToken, clearStoredUser } from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export class ApiError extends Error {
  constructor(message, status = 0, isAuthError = false) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.isAuthError = isAuthError;
  }
}

async function apiFetch(path, { method = "GET", body, timeout = 15000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  const headers = { "Content-Type": "application/json" };

  if (typeof window !== "undefined") {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new ApiError("Request timed out. Please try again.", 408);
    }
    throw new ApiError("Network error. Check your connection and try again.");
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.error?.message ||
      data?.message ||
      `Request failed (${response.status})`;

    const isAuthError =
      response.status === 401 || data?.error?.code === "NO_TOKEN";

    if (isAuthError) {
      clearToken();
      clearStoredUser();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("chitchat:unauthorized"));
      }
    }

    throw new ApiError(message, response.status, isAuthError);
  }

  return data;
}

export function login({ phone, name }) {
  return apiFetch("/auth/login", { method: "POST", body: { phone, name } });
}

export function getMe() {
  return apiFetch("/auth/me");
}

export function searchUsers(q) {
  const query = encodeURIComponent(q);
  return apiFetch(`/users/search?q=${query}`);
}

export function listConversations() {
  return apiFetch("/conversations");
}

export function startConversation(userId) {
  return apiFetch("/conversations", { method: "POST", body: { userId } });
}

export function getMessages(conversationId, { limit, before } = {}) {
  const params = new URLSearchParams();
  if (limit) params.set("limit", String(limit));
  if (before) params.set("before", String(before));

  const query = params.toString();
  return apiFetch(
    `/conversations/${conversationId}/messages${query ? `?${query}` : ""}`,
  );
}

export function sendMessage({ conversationId, text }) {
  return apiFetch("/messages", {
    method: "POST",
    body: { conversationId, text },
  });
}

export function createGroup({ name, participantIds }) {
  return apiFetch("/conversations/group", {
    method: "POST",
    body: { name, participantIds },
  });
}
