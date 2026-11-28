const STORAGE_PREFIX = "zeno-chat-history:";
const MAX_SAVED_MESSAGES = 100;

function storageKey(userId) {
  return `${STORAGE_PREFIX}${userId}`;
}

export function loadChatHistory(userId) {
  if (!userId || typeof window === "undefined") return [];

  try {
    const saved = window.localStorage.getItem(storageKey(userId));
    if (!saved) return [];

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item) => item
        && ["user", "assistant"].includes(item.role)
        && typeof item.content === "string")
      .slice(-MAX_SAVED_MESSAGES)
      .map((item) => ({
        role: item.role,
        content: item.content,
        sources: Array.isArray(item.sources)
          ? item.sources.filter((source) => source && typeof source.url === "string")
          : [],
        error: item.error === true,
        stopped: item.stopped === true || item.streaming === true,
        // A page reload ends any in-flight stream.
        streaming: false,
      }));
  } catch {
    return [];
  }
}

export function saveChatHistory(userId, messages) {
  if (!userId || typeof window === "undefined") return;

  try {
    const saved = messages
      .slice(-MAX_SAVED_MESSAGES)
      .map(({ role, content, sources, error, stopped, streaming }) => ({
        role,
        content,
        ...(sources?.length ? { sources } : {}),
        ...(error ? { error: true } : {}),
        ...(stopped ? { stopped: true } : {}),
        ...(streaming ? { streaming: true } : {}),
      }));
    window.localStorage.setItem(storageKey(userId), JSON.stringify(saved));
  } catch {
    // Storage can be disabled or full; chat should remain usable either way.
  }
}

export function clearChatHistory(userId) {
  if (!userId || typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(storageKey(userId));
  } catch {
    // Storage can be disabled; the in-memory chat can still be cleared.
  }
}
