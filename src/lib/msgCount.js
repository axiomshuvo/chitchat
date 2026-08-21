const COUNTS_KEY = "chitchat_msg_counts";
const TOUCHES_KEY = "chitchat_touches";

function readStore(key) {
  if (typeof window === "undefined") return {};

  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}");
  } catch {
    return {};
  }
}

function writeStore(key, value) {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage can be unavailable in private mode; counts are optional
  }
}

export function readMessageCounts() {
  return readStore(COUNTS_KEY);
}

export function setMessageCount(conversationId, count) {
  if (!conversationId) return;

  const counts = readMessageCounts();
  counts[conversationId] = Math.max(counts[conversationId] ?? 0, count ?? 0);
  writeStore(COUNTS_KEY, counts);
}

export function incrementMessageCount(conversationId) {
  if (!conversationId) return;

  const counts = readMessageCounts();
  counts[conversationId] = (counts[conversationId] ?? 0) + 1;
  writeStore(COUNTS_KEY, counts);
}

export function readTouches() {
  return readStore(TOUCHES_KEY);
}

export function recordTouch(conversationId, time = Date.now()) {
  if (!conversationId) return;

  const touches = readTouches();
  touches[conversationId] = time;
  writeStore(TOUCHES_KEY, touches);
}
