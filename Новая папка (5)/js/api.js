// «API» бота: база знаний загружается через fetch из JSON-файла,
// ответ подбирается по ключевым словам.
const KNOWLEDGE_URL = "data/knowledge.json";

let knowledgeCache = null;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

/** Загружает базу знаний (один раз, дальше берёт из кэша). */
export async function loadKnowledge() {
  if (knowledgeCache) return knowledgeCache;

  const response = await fetch(KNOWLEDGE_URL);
  if (!response.ok) {
    throw new Error(`Сервер ответил статусом ${response.status}`);
  }

  knowledgeCache = await response.json();
  return knowledgeCache;
}

/** Приводит текст к единому виду: нижний регистр, ё → е, без знаков препинания. */
function normalize(text) {
  return text
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[^a-zа-я0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Находит подходящий ответ: чем длиннее совпавшее ключевое слово, тем выше балл. */
function findAnswer(text, knowledge) {
  const query = normalize(text);
  let bestIntent = null;
  let bestScore = 0;

  for (const intent of knowledge.intents) {
    let score = 0;
    for (const keyword of intent.keywords) {
      if (query.includes(normalize(keyword))) {
        score += keyword.length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestIntent = intent;
    }
  }

  return bestIntent ? bestIntent.answer : knowledge.fallback;
}

/** Возвращает ответ бота с имитацией задержки «печатает…». */
export async function getBotReply(userText) {
  const knowledge = await loadKnowledge();
  await sleep(randomBetween(900, 1700));
  return findAnswer(userText, knowledge);
}
