// Точка входа: связывает хранилище, «API», валидацию и интерфейс.
import { loadKnowledge, getBotReply } from "./api.js";
import { loadHistory, saveHistory, clearHistory } from "./storage.js";
import { validateMessage } from "./validator.js";
import * as ui from "./ui.js";

const state = {
  history: [],
  greeting: "Здравствуйте! Чем могу помочь?",
  isBusy: false,
};

/** Создаёт сообщение, сохраняет его в историю и показывает в чате. */
function addMessage(role, text) {
  const message = { role, text, time: Date.now() };
  state.history.push(message);
  saveHistory(state.history);
  ui.renderMessage(message);
}

/** Показывает ошибку в чате, но не сохраняет её в историю. */
function showErrorMessage(text) {
  ui.renderMessage({ role: "bot", text, isError: true });
}

async function handleSend(rawText) {
  if (state.isBusy) return; // пока бот печатает, новые сообщения не принимаем

  const check = validateMessage(rawText);
  if (!check.ok) {
    ui.showFormError(check.error);
    return;
  }
  ui.showFormError("");

  addMessage("user", check.value);
  ui.clearInput();

  state.isBusy = true;
  ui.setBusy(true);
  ui.showTyping();

  try {
    const reply = await getBotReply(check.value);
    ui.hideTyping();
    addMessage("bot", reply);
  } catch (error) {
    console.error(error);
    ui.hideTyping();
    showErrorMessage(
      "Не удалось получить ответ. Проверьте подключение и запустите проект через локальный сервер, затем повторите попытку."
    );
  } finally {
    state.isBusy = false;
    ui.setBusy(false);
    ui.focusInput();
  }
}

function resetChat() {
  if (state.isBusy) return;
  state.history = [];
  clearHistory();
  ui.clearChat();
  ui.showFormError("");
  addMessage("bot", state.greeting);
  ui.focusInput();
}

function bindEvents() {
  // Отправка по кнопке
  ui.elements.sendBtn.addEventListener("click", () => handleSend(ui.getInputValue()));

  // Отправка по Enter
  ui.elements.inputEl.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSend(ui.getInputValue());
    }
  });

  // Убираем сообщение об ошибке, как только человек начал исправлять текст
  ui.elements.inputEl.addEventListener("input", () => ui.showFormError(""));

  // Очистка диалога
  ui.elements.clearBtn.addEventListener("click", resetChat);

  // Не даём форме перезагрузить страницу
  document.getElementById("chat-form").addEventListener("submit", (e) => e.preventDefault());
}

async function init() {
  bindEvents();

  // Показываем сохранённую переписку
  state.history = loadHistory();
  state.history.forEach(ui.renderMessage);

  // Загружаем базу знаний через fetch
  try {
    const knowledge = await loadKnowledge();
    state.greeting = knowledge.greeting;
    ui.renderChips(knowledge.suggestions, handleSend);
  } catch (error) {
    console.error(error);
    showErrorMessage(
      "Не удалось загрузить базу знаний. Откройте проект через локальный сервер (например, Live Server в VS Code), а не двойным кликом по файлу."
    );
  }

  if (state.history.length === 0) {
    addMessage("bot", state.greeting);
  }
}

init();
