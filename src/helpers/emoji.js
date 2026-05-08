/**
 * Серверный хелпер для Apple emoji
 * CDN: emoji-datasource-apple@16.0.0 на jsDelivr
 * Формат: {unified}.png где unified = hex codepoints через дефис, нижний регистр
 */

const APPLE_CDN = 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple@16.0.0/img/apple/64/';

// Таблица известных unified для эмодзи которые часто дают 404
// (проверено вручную по CDN)
const KNOWN = {
  '❤️':  '2764-fe0f',
  '❤':   '2764-fe0f',
  '🤍':  '1f90d',
  '💬':  '1f4ac',
  '🗑️': '1f5d1-fe0f',
  '📅':  '1f4c5',
  '📝':  '1f4dd',
  '✨':  '2728',
  '💭':  '1f4ad',
  '🌱':  '1f331',
  '😕':  '1f615',
  '👁️': '1f441-fe0f',
  '🚪':  '1f6aa',
  '👤':  '1f464',
};

function toUnified(emoji) {
  if (KNOWN[emoji]) return KNOWN[emoji];
  const pts = [];
  let i = 0;
  while (i < emoji.length) {
    const cp = emoji.codePointAt(i);
    pts.push(cp.toString(16));
    i += cp > 0xFFFF ? 2 : 1;
  }
  return pts.join('-');
}

/**
 * Возвращает HTML строку <img> для одного эмодзи
 * @param {string} emoji — символ эмодзи
 * @param {string} cls   — CSS класс
 */
function emojiImg(emoji, cls = 'ae') {
  const unified = toUnified(emoji);
  const src     = `${APPLE_CDN}${unified}.png`;
  const noFE0F  = unified.replace(/-fe0f/g, '');
  // data-fb — fallback URL без FE0F, вызывается из window._aeFallback
  const fb = (noFE0F !== unified)
    ? ` data-fb="${APPLE_CDN}${noFE0F}.png"`
    : '';
  return `<img src="${src}" alt="${emoji}" class="${cls}"${fb} onerror="window._aeFallback(this)">`;
}

/**
 * Заменяет все эмодзи в тексте на <img> теги (для постов и комментариев)
 * Сначала экранирует HTML, потом заменяет эмодзи
 */
// ZWJ + Extended_Pictographic + Emoji+FE0F — порядок важен
const EMOJI_RE = /\p{Emoji_Presentation}(?:\u200D\p{Emoji_Presentation})*\uFE0F?|\p{Extended_Pictographic}\uFE0F?|\p{Emoji}\uFE0F/gu;

function renderEmojis(text) {
  if (!text) return '';
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  return escaped.replace(EMOJI_RE, (m) => emojiImg(m, 'ae ae-inline'));
}

module.exports = { emojiImg, renderEmojis, APPLE_CDN, toUnified };

/**
 * Форматирует число для отображения
 * 1 000 → 1.000
 * 10 000 → 10.000
 * 1 000 000 → 1.000.000
 * 1 000 000 000+ → 1B, 2.5B и т.д.
 */
function formatCount(n) {
  n = parseInt(n) || 0;
  if (n >= 1_000_000_000) {
    const b = n / 1_000_000_000;
    return (Number.isInteger(b) ? b : b.toFixed(1).replace('.', ',')) + 'B';
  }
  // Разделитель тысяч — точка (как в задании)
  return n.toLocaleString('de-DE'); // de-DE использует точку как разделитель тысяч
}

module.exports = { emojiImg, renderEmojis, APPLE_CDN, toUnified, formatCount };
