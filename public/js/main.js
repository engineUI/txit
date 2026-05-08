/**
 * main.js — лайки, счётчик символов, rich-editor для textarea
 * Зависит от apple-emoji.js (window.AE)
 */

// Форматирование чисел (зеркало серверного formatCount)
function formatNum(n) {
  n = parseInt(n) || 0;
  if (n >= 1_000_000_000) {
    const b = n / 1_000_000_000;
    return (Number.isInteger(b) ? b : b.toFixed(1).replace('.', ',')) + 'B';
  }
  return n.toLocaleString('de-DE');
}

// ===== Счётчик символов =====
// maxLen берётся из data-атрибута textarea (выставляется сервером)
(function () {
  const input   = document.getElementById('composeInput');
  const counter = document.getElementById('charCounter');
  if (!input || !counter) return;

  // Читаем лимит из maxlength textarea (сервер выставляет 500 для Premium, 280 для остальных)
  const maxLen = parseInt(input.getAttribute('maxlength')) || 280;

  function updateCounter(len) {
    const left = maxLen - len;
    counter.textContent = left;
    counter.className   = 'char-counter';
    if (left <= 20) counter.classList.add('warning');
    if (left <= 0)  counter.classList.add('danger');
  }

  input.addEventListener('input', function () {
    updateCounter(input.value.length);
  });

  // Экспортируем для rich-editor
  input._maxLen = maxLen;
  input._updateCounter = updateCounter;
})();

// ===== Лайки =====
document.querySelectorAll('.like-btn').forEach(function (btn) {
  btn.addEventListener('click', async function (e) {
    e.preventDefault();
    e.stopPropagation();

    const postId = btn.dataset.postId;
    if (!postId) return;

    try {
      const res = await fetch('/posts/' + postId + '/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (res.status === 401 || res.status === 403) {
        window.location.href = '/login';
        return;
      }
      if (!res.ok) return;

      const data  = await res.json();
      const icon  = btn.querySelector('.action-icon');
      const count = btn.querySelector('.like-count');

      if (data.liked) {
        btn.dataset.liked = 'true';
        btn.classList.add('liked');
        if (icon) {
          icon.innerHTML = '';
          icon.appendChild(window.AE.img('❤️', 'ae'));
        }
      } else {
        btn.dataset.liked = 'false';
        btn.classList.remove('liked');
        if (icon) {
          icon.innerHTML = '';
          icon.appendChild(window.AE.img('🤍', 'ae'));
        }
      }

      if (count) count.textContent = formatNum(data.likesCount);
    } catch (err) {
      console.error('like error:', err);
    }
  });
});

// ===== Rich Editor — textarea с Apple emoji =====
// Заменяет textarea.compose-input на contenteditable div.
// При отправке формы синхронизирует чистый Unicode в скрытый textarea.

(function () {
  // Regex для поиска эмодзи в тексте
  const EMOJI_RE = /\p{Emoji_Presentation}(?:\u200D\p{Emoji_Presentation})*\uFE0F?|\p{Extended_Pictographic}\uFE0F?|\p{Emoji}\uFE0F/gu;

  function hasEmoji(str) {
    EMOJI_RE.lastIndex = 0;
    return EMOJI_RE.test(str);
  }

  // Строит DocumentFragment из текста, заменяя эмодзи на Apple img
  function textToNodes(text) {
    const frag = document.createDocumentFragment();
    EMOJI_RE.lastIndex = 0;
    let last = 0, m;
    while ((m = EMOJI_RE.exec(text)) !== null) {
      if (m.index > last) {
        frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      }
      const imgEl = window.AE.img(m[0], 'ae ae-editor');
      imgEl.dataset.emoji = m[0];
      frag.appendChild(imgEl);
      last = m.index + m[0].length;
    }
    if (last < text.length) {
      frag.appendChild(document.createTextNode(text.slice(last)));
    }
    return frag;
  }

  // Читает plain-text из редактора (img → emoji символ)
  function editorToText(editor) {
    let out = '';
    editor.childNodes.forEach(function (node) {
      if (node.nodeType === Node.TEXT_NODE) {
        out += node.textContent;
      } else if (node.nodeName === 'IMG') {
        out += node.dataset.emoji || node.alt || '';
      } else if (node.nodeName === 'BR') {
        out += '\n';
      } else if (node.nodeName === 'DIV' || node.nodeName === 'P') {
        out += '\n' + node.textContent;
      } else {
        out += node.textContent;
      }
    });
    return out;
  }

  function initRichEditor(textarea) {
    if (!textarea || textarea.dataset.richDone) return;
    textarea.dataset.richDone = '1';

    // Скрываем textarea
    textarea.style.display = 'none';

    // Создаём редактор
    const editor = document.createElement('div');
    editor.className        = 'rich-editor compose-input';
    editor.contentEditable  = 'true';
    editor.setAttribute('role', 'textbox');
    editor.setAttribute('aria-multiline', 'true');
    editor.dataset.placeholder = textarea.placeholder || '';
    editor.spellcheck = true;

    const rows = parseInt(textarea.rows) || 3;
    editor.style.minHeight = (rows * 1.47 * 17) + 'px';

    textarea.parentNode.insertBefore(editor, textarea);

    // Синхронизация editor → textarea
    function sync() {
      textarea.value = editorToText(editor);
      // Читаем лимит из textarea (выставлен сервером через maxlength)
      const maxLen = textarea._maxLen || parseInt(textarea.getAttribute('maxlength')) || 280;
      const counter = document.getElementById('charCounter');
      if (counter) {
        const left = maxLen - textarea.value.length;
        counter.textContent = left;
        counter.className   = 'char-counter';
        if (left <= 20) counter.classList.add('warning');
        if (left <= 0)  counter.classList.add('danger');
      }
      // Вызываем внешний обработчик если есть
      if (textarea._updateCounter) textarea._updateCounter(textarea.value.length);
    }

    editor.addEventListener('input', sync);

    // Перехват вставки — заменяем эмодзи на img
    editor.addEventListener('paste', function (e) {
      e.preventDefault();
      const text = e.clipboardData.getData('text/plain');
      if (!text) return;

      const sel = window.getSelection();
      if (!sel.rangeCount) return;
      const range = sel.getRangeAt(0);
      range.deleteContents();

      const frag = textToNodes(text);
      range.insertNode(frag);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
      sync();
    });

    // Публичный метод для пикера
    editor.insertEmoji = function (emoji) {
      editor.focus();
      const sel = window.getSelection();
      let range;
      if (sel && sel.rangeCount > 0) {
        range = sel.getRangeAt(0);
      } else {
        range = document.createRange();
        range.selectNodeContents(editor);
        range.collapse(false);
      }
      range.deleteContents();

      const imgEl = window.AE.img(emoji, 'ae ae-editor');
      imgEl.dataset.emoji = emoji;
      range.insertNode(imgEl);
      range.setStartAfter(imgEl);
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);
      sync();
    };

    // Связываем textarea с редактором для пикера
    textarea._richEditor = editor;

    // Синхронизируем перед отправкой формы
    const form = textarea.closest('form');
    if (form) {
      form.addEventListener('submit', sync);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('textarea.compose-input').forEach(initRichEditor);
  });
})();
