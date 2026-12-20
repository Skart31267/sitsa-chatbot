// Всё, что связано с DOM: отрисовка сообщений, индикатор, блокировка элементов.
const appEl = document.getElementById("app");
const windowEl = document.getElementById("chat-window");
const chipsEl = document.getElementById("chips");
const inputEl = document.getElementById("message-input");
const sendBtn = document.getElementById("send-btn");
const clearBtn = document.getElementById("clear-btn");
const errorEl = document.getElementById("form-error");

export const elements = { inputEl, sendBtn, clearBtn };

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
}

export function scrollToBottom() {
  windowEl.scrollTop = windowEl.scrollHeight;
}

/** Добавляет сообщение в окно чата. Текст вставляется через textContent — это защита от XSS. */
export function renderMessage({ role, text, time, isError = false }) {
  const message = document.createElement("div");
  message.className = `message message--${role}`;
  if (isError) message.classList.add("message--error");

  const textEl = document.createElement("p");
  textEl.className = "message__text";
  textEl.textContent = text;

  const timeEl = document.createElement("time");
  timeEl.className = "message__time";
  timeEl.textContent = formatTime(time ?? Date.now());

  message.append(textEl, timeEl);
  windowEl.append(message);
  scrollToBottom();
}

export function clearChat() {
  windowEl.replaceChildren();
}

/** Индикатор «бот печатает». */
export function showTyping() {
  const typing = document.createElement("div");
  typing.id = "typing";
  typing.className = "message message--bot typing";
  typing.setAttribute("aria-label", "Бот печатает");

  for (let i = 0; i < 3; i++) {
    const dot = document.createElement("span");
    dot.className = "typing__dot";
    typing.append(dot);
  }

  const label = document.createElement("span");
  label.className = "typing__label";
  label.textContent = "бот печатает…";
  typing.append(label);

  windowEl.append(typing);
  scrollToBottom();
}

export function hideTyping() {
  document.getElementById("typing")?.remove();
}

/** Блокирует ввод и кнопки, пока бот «печатает». */
export function setBusy(isBusy) {
  inputEl.disabled = isBusy;
  sendBtn.disabled = isBusy;
  clearBtn.disabled = isBusy;
  chipsEl.querySelectorAll("button").forEach((btn) => (btn.disabled = isBusy));
  appEl.dataset.busy = String(isBusy);
  windowEl.setAttribute("aria-busy", String(isBusy));
}

export function showFormError(message) {
  errorEl.textContent = message;
  inputEl.setAttribute("aria-invalid", message ? "true" : "false");
}

export function getInputValue() {
  return inputEl.value;
}

export function clearInput() {
  inputEl.value = "";
}

export function focusInput() {
  inputEl.focus();
}

/** Рисует кнопки быстрых вопросов. */
export function renderChips(suggestions, onChipClick) {
  chipsEl.replaceChildren();
  for (const text of suggestions) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = text;
    chip.addEventListener("click", () => onChipClick(text));
    chipsEl.append(chip);
  }
}
