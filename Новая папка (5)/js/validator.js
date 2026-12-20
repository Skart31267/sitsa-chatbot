// Валидация сообщения пользователя перед отправкой.
export const MAX_LENGTH = 300;

/**
 * Проверяет текст и возвращает объект:
 *  { ok: true, value: "очищенный текст" } или { ok: false, error: "что не так" }
 */
export function validateMessage(rawText) {
  const text = rawText.trim().replace(/\s+/g, " ");

  if (text.length === 0) {
    return { ok: false, error: "Введите сообщение — поле пустое." };
  }

  if (text.length > MAX_LENGTH) {
    return { ok: false, error: `Сообщение слишком длинное: максимум ${MAX_LENGTH} символов.` };
  }

  // Должна быть хотя бы одна буква или цифра (не только знаки "???")
  if (!/[\p{L}\p{N}]/u.test(text)) {
    return { ok: false, error: "Напишите вопрос словами: в сообщении нет букв или цифр." };
  }

  return { ok: true, value: text };
}
