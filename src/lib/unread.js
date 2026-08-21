const UNREAD_KEY = "chitchat_unread";

export function readUnreadCounts() {
  if (typeof window === "undefined") return {};

  try {
    return JSON.parse(localStorage.getItem(UNREAD_KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function writeUnreadCounts(counts) {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(UNREAD_KEY, JSON.stringify(counts));
  } catch {
    // storage can be unavailable in private mode; unread counts are optional
  }
}

export function clearUnreadCount(conversationId) {
  if (!conversationId) return;

  const counts = readUnreadCounts();
  if (counts[conversationId] === undefined) return;

  delete counts[conversationId];
  writeUnreadCounts(counts);
}

export function bumpUnreadCount(conversationId) {
  if (!conversationId) return;

  const counts = readUnreadCounts();
  counts[conversationId] = (counts[conversationId] ?? 0) + 1;
  writeUnreadCounts(counts);
}
