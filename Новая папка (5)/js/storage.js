// Работа с localStorage: сохраняем историю переписки между перезагрузками.
const STORAGE_KEY = "sitsa-chat-history";
const MAX_MESSAGES = 100;

export function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];

    // оставляем только корректные записи
    return data.filter(
      (m) => m && typeof m.text === "string" && (m.role === "user" || m.role === "bot")
    );
  } catch (error) {
    console.warn("Не удалось прочитать историю чата:", error);
    return [];
  }
}

export function saveHistory(messages) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_MESSAGES)));
  } catch (error) {
    // например, хранилище заполнено или запрещено в настройках браузера
    console.warn("Не удалось сохранить историю чата:", error);
  }
}

export function clearHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn("Не удалось очистить историю чата:", error);
  }
}
