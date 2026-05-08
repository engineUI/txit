/**
 * apple-emoji.js — общие утилиты Apple emoji для TXit
 * Подключается ПЕРВЫМ перед emoji-picker.js и main.js
 */

window.AE = (function () {
  const CDN = 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple@16.0.0/img/apple/64/';

  // Проверенные unified codepoints (некоторые эмодзи дают 404 с авто-конвертацией)
  const MAP = {
    '❤️': '2764-fe0f', '❤': '2764-fe0f',
    '🤍': '1f90d',     '💔': '1f494',
    '💬': '1f4ac',     '🗑️': '1f5d1-fe0f',
    '✨': '2728',       '⭐': '2b50',
    '☀️': '2600-fe0f', '❄️': '2744-fe0f',
    '✅': '2705',       '❌': '274c',
    '⚡': '26a1-fe0f', '🔥': '1f525',
    '📅': '1f4c5',     '📝': '1f4dd',
    '💭': '1f4ad',     '🌱': '1f331',
    '😕': '1f615',     '🌐': '1f310',
    '✈️': '2708-fe0f', '⚽': '26bd',
    '💡': '1f4a1',     '🌿': '1f33f',
    '🍕': '1f355',     '🧑': '1f9d1',
    '👋': '1f44b',     '😀': '1f600',
    '🕐': '1f550',
  };

  function toUnified(emoji) {
    if (MAP[emoji]) return MAP[emoji];
    const pts = [];
    let i = 0;
    while (i < emoji.length) {
      const cp = emoji.codePointAt(i);
      pts.push(cp.toString(16));
      i += cp > 0xFFFF ? 2 : 1;
    }
    return pts.join('-');
  }

  function url(emoji) {
    return CDN + toUnified(emoji) + '.png';
  }

  // Создаёт <img> с тройным fallback
  function img(emoji, cls) {
    cls = cls || 'ae';
    const el  = document.createElement('img');
    el.alt    = emoji;
    el.className = cls;
    el.setAttribute('draggable', 'false');

    const unified = toUnified(emoji);
    const noFE0F  = unified.replace(/-fe0f/g, '');
    const bare    = unified.replace(/-(fe0f|200d)/g, '');

    const tries = [
      CDN + unified + '.png',
      ...(noFE0F !== unified ? [CDN + noFE0F + '.png'] : []),
      ...(bare !== noFE0F    ? [CDN + bare    + '.png'] : []),
    ];
    let attempt = 0;

    el.onerror = function () {
      attempt++;
      if (attempt < tries.length) {
        el.src = tries[attempt];
      } else {
        // Последний fallback — span с системным шрифтом
        const span = document.createElement('span');
        span.textContent = emoji;
        span.style.fontFamily = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        el.replaceWith(span);
      }
    };

    el.src = tries[0];
    return el;
  }

  // Глобальный onerror для серверных img[data-fb]
  window._aeFallback = function (imgEl) {
    const fb = imgEl.getAttribute('data-fb');
    if (fb && imgEl.src !== fb) {
      imgEl.removeAttribute('data-fb');
      imgEl.src = fb;
    } else {
      imgEl.replaceWith(document.createTextNode(imgEl.alt || ''));
    }
  };

  return { CDN, toUnified, url, img };
})();
