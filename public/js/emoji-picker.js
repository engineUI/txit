/**
 * emoji-picker.js — iOS-style эмодзи пикер
 * Зависит от apple-emoji.js (window.AE)
 */

(function () {
  // ===== Категории =====
  var CATEGORIES = [
    { id: 'recent',   icon: '🕐', label: 'Недавние', emojis: [] },
    { id: 'smileys',  icon: '😀', label: 'Смайлы',
      emojis: ['😀','😃','😄','😁','😆','😅','🤣','😂','🙂','🙃','😉','😊','😇','🥰','😍','🤩','😘','😗','😚','😙','🥲','😋','😛','😜','🤪','😝','🤑','🤗','🤭','🤫','🤔','🤐','🤨','😐','😑','😶','😏','😒','🙄','😬','🤥','😌','😔','😪','🤤','😴','😷','🤒','🤕','🤢','🤮','🤧','🥵','🥶','🥴','😵','🤯','🤠','🥳','🥸','😎','🤓','🧐','😕','😟','🙁','😮','😯','😲','😳','🥺','😦','😧','😨','😰','😥','😢','😭','😱','😖','😣','😞','😓','😩','😫','🥱','😤','😡','😠','🤬','😈','👿','💀','💩','🤡','👹','👺','👻','👽','👾','🤖'] },
    { id: 'gestures', icon: '👋', label: 'Жесты',
      emojis: ['👋','🤚','✋','🖖','👌','🤌','🤏','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','🖕','👇','☝️','👍','👎','✊','👊','🤛','🤜','👏','🙌','👐','🤲','🤝','🙏','✍️','💅','🤳','💪','🦾','🦵','🦶','👂','🦻','👃','🧠','🦷','🦴','👀','👅','👄','💋'] },
    { id: 'people',   icon: '🧑', label: 'Люди',
      emojis: ['👶','🧒','👦','👧','🧑','👱','👨','🧔','👩','🧓','👴','👵','🙍','🙎','🙅','🙆','💁','🙋','🧏','🙇','🤦','🤷','👮','💂','🥷','👷','🤴','👸','👳','👲','🧕','🤵','👰','🤰','🤱','👼','🎅','🤶','🧙','🧝','🧛','🧟','🧞','🧜','🧚','🦸','🦹','👫','👬','👭','💏','💑','👪'] },
    { id: 'nature',   icon: '🌿', label: 'Природа',
      emojis: ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🙈','🙉','🙊','🐔','🐧','🐦','🐤','🦆','🦅','🦉','🦇','🐺','🐗','🐴','🦄','🐝','🐛','🦋','🐌','🐞','🐜','🦟','🌸','🌺','🌻','🌹','🌷','🌼','💐','🍀','🌿','🌱','🌲','🌳','🌴','🌵','🍃','🍂','🍁','🌾','🌊','🌈','⭐','🌟','✨','⚡','🔥','🌙','☀️','❄️','🌍','🌎','🌏'] },
    { id: 'food',     icon: '🍕', label: 'Еда',
      emojis: ['🍎','🍊','🍋','🍇','🍓','🫐','🍒','🍑','🥭','🍍','🥥','🥝','🍅','🍆','🥑','🥦','🥬','🥒','🌶️','🧄','🧅','🥔','🍠','🥐','🥖','🍞','🥨','🧀','🥚','🍳','🧈','🥞','🧇','🥓','🥩','🍗','🍖','🌭','🍔','🍟','🍕','🥪','🥙','🧆','🌮','🌯','🥗','🥘','🍝','🍜','🍲','🍛','🍣','🍱','🥟','🍤','🍙','🍚','🍘','🍥','🥮','🍢','🧁','🍰','🎂','🍮','🍭','🍬','🍫','🍿','🍩','🍪','🍯','🧃','🥤','🧋','☕','🍵','🍺','🍻','🥂','🍷','🥃','🍸','🍹'] },
    { id: 'activity', icon: '⚽', label: 'Активность',
      emojis: ['⚽','🏀','🏈','⚾','🥎','🎾','🏐','🏉','🥏','🎱','🏓','🏸','🏒','🥍','🏑','🏏','🥅','⛳','🎣','🤿','🎽','🎿','🛷','🥌','🎯','🪀','🎮','🕹️','🎲','🧩','🃏','🎭','🎨','🎤','🎧','🎼','🎹','🥁','🎷','🎺','🎸','🎻','🎬','🏆','🥇','🥈','🥉','🏅','🎖️'] },
    { id: 'travel',   icon: '✈️', label: 'Путешествия',
      emojis: ['🚗','🚕','🚙','🚌','🏎️','🚓','🚑','🚒','🚐','🛻','🚚','🚛','🚜','🏍️','🛵','🚲','🛴','🛹','🚁','🛸','✈️','🛩️','🚀','🛶','⛵','🚤','🛥️','🚢','🚂','🚄','🚅','🚇','🚊','🚝','🚞','🏠','🏡','🏢','🏥','🏦','🏨','🏪','🏫','🏬','🏭','🗼','🗽','⛪','🕌','⛩️','🏞️','🌁','🌃','🌆','🌇','🌉','🎠','🎡','🎢','🎪'] },
    { id: 'objects',  icon: '💡', label: 'Объекты',
      emojis: ['⌚','📱','💻','⌨️','🖥️','🖨️','🖱️','💽','💾','💿','📀','📷','📸','📹','🎥','📞','☎️','📺','📻','🧭','⏱️','⏰','🕰️','⌛','⏳','📡','🔋','🔌','💡','🔦','🕯️','🧯','💰','💵','💸','💳','🪙','📈','📉','📊','📋','📌','📍','✂️','🗑️','🔒','🔓','🔑','🗝️','🔨','⛏️','🛠️','⚔️','🛡️','🔧','🔩','⚙️','🔗','📎','📏','📐','✏️','🖊️','📝','📁','📂','📅','📆','📦','📫','📬','📭','📮','✉️','📧','📨','📩','📤','📥','📜','📃','📄','📑'] },
    { id: 'symbols',  icon: '❤️', label: 'Символы',
      emojis: ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❣️','💕','💞','💓','💗','💖','💘','💝','💟','☮️','✝️','☪️','🕉️','☸️','✡️','🔯','☯️','🛐','⛎','♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓','🆔','☢️','☣️','🆚','❌','⭕','🛑','⛔','📛','🚫','💯','💢','♨️','🔞','📵','🔕','🔇','🔈','🔉','🔊','📣','📢','💬','💭','🗯️','♠️','♣️','♥️','♦️','🃏','🀄','🎴','🔀','🔁','🔂','▶️','⏩','⏭️','⏯️','◀️','⏪','⏮️','🔼','⏫','🔽','⏬','⏸️','⏹️','⏺️','🎦','🔅','🔆','📶','🔱','⚜️','🔰','♻️','✅','❇️','✳️','❎','🌐','💠','🌀','💤','🏧','♿','🅿️','🚺','🚹','🚼','⚧️','🚻','🚮','🔃','🔄'] },
  ];

  // ===== localStorage =====
  function getRecent() {
    try { return JSON.parse(localStorage.getItem('txit_emoji_recent') || '[]'); }
    catch (e) { return []; }
  }
  function saveRecent(emoji) {
    var list = getRecent();
    list = [emoji].concat(list.filter(function(e){ return e !== emoji; })).slice(0, 40);
    localStorage.setItem('txit_emoji_recent', JSON.stringify(list));
  }

  // ===== Построение пикера =====
  function buildPicker(onSelect) {
    var wrap = document.createElement('div');
    wrap.className = 'ep-wrap';

    // Поиск
    var searchWrap = document.createElement('div');
    searchWrap.className = 'ep-search-wrap';
    var searchInput = document.createElement('input');
    searchInput.className = 'ep-search';
    searchInput.type = 'text';
    searchInput.placeholder = 'Поиск...';
    searchInput.autocomplete = 'off';
    searchInput.spellcheck = false;
    searchWrap.appendChild(searchInput);
    wrap.appendChild(searchWrap);

    // Вкладки
    var tabs = document.createElement('div');
    tabs.className = 'ep-tabs';
    wrap.appendChild(tabs);

    // Тело
    var body = document.createElement('div');
    body.className = 'ep-body';
    wrap.appendChild(body);

    var searchPanel = document.createElement('div');
    searchPanel.className = 'ep-search-panel';
    searchPanel.style.display = 'none';
    body.appendChild(searchPanel);

    var catPanel = document.createElement('div');
    catPanel.className = 'ep-cat-panel';
    body.appendChild(catPanel);

    // Обновляем недавние
    CATEGORIES[0].emojis = getRecent();

    CATEGORIES.forEach(function(cat, idx) {
      // Вкладка
      var tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'ep-tab' + (idx === 0 ? ' ep-tab-active' : '');
      tab.title = cat.label;
      var tabImg = window.AE.img(cat.icon, 'ep-tab-icon');
      tabImg.onerror = function() {
        tabImg.replaceWith(document.createTextNode(cat.icon));
      };
      tab.appendChild(tabImg);
      tabs.appendChild(tab);

      // Секция
      var section = document.createElement('div');
      section.className = 'ep-section';
      section.id = 'ep-sec-' + cat.id;

      var title = document.createElement('div');
      title.className = 'ep-section-title';
      title.textContent = cat.label;
      section.appendChild(title);

      if (cat.id === 'recent' && cat.emojis.length === 0) {
        var empty = document.createElement('p');
        empty.className = 'ep-empty';
        empty.textContent = 'Недавних нет';
        section.appendChild(empty);
      } else {
        var grid = document.createElement('div');
        grid.className = 'ep-grid';
        buildGrid(grid, cat.emojis, onSelect);
        section.appendChild(grid);
      }

      catPanel.appendChild(section);

      tab.addEventListener('click', function() {
        searchInput.value = '';
        searchPanel.style.display = 'none';
        catPanel.style.display = '';
        tabs.querySelectorAll('.ep-tab').forEach(function(t){ t.classList.remove('ep-tab-active'); });
        tab.classList.add('ep-tab-active');
        section.scrollIntoView({ block: 'start' });
      });
    });

    // Поиск
    searchInput.addEventListener('input', function() {
      var q = searchInput.value.trim();
      if (!q) {
        searchPanel.style.display = 'none';
        catPanel.style.display = '';
        return;
      }
      catPanel.style.display = 'none';
      searchPanel.style.display = '';
      searchPanel.innerHTML = '';
      var all = [];
      CATEGORIES.slice(1).forEach(function(c){ all = all.concat(c.emojis); });
      var grid = document.createElement('div');
      grid.className = 'ep-grid';
      buildGrid(grid, all.slice(0, 64), onSelect);
      searchPanel.appendChild(grid);
    });

    return wrap;
  }

  function buildGrid(container, emojis, onSelect) {
    emojis.forEach(function(emoji) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ep-emoji-btn';
      btn.title = emoji;

      var imgEl = window.AE.img(emoji, 'ep-emoji-img');
      btn.appendChild(imgEl);

      btn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        saveRecent(emoji);
        onSelect(emoji);
      });

      container.appendChild(btn);
    });
  }

  // ===== Инициализация триггера =====
  function initPicker(triggerBtn, textarea) {
    var popup = null;

    function getPopup() {
      if (popup) return popup;
      popup = document.createElement('div');
      popup.className = 'ep-popup';
      var inner = buildPicker(function(emoji) {
        // Используем rich editor если есть, иначе вставляем в textarea
        var editor = textarea._richEditor;
        if (editor && editor.insertEmoji) {
          editor.insertEmoji(emoji);
        } else {
          var s = textarea.selectionStart || 0;
          var e2 = textarea.selectionEnd || 0;
          textarea.value = textarea.value.slice(0, s) + emoji + textarea.value.slice(e2);
          textarea.setSelectionRange(s + emoji.length, s + emoji.length);
          textarea.focus();
          textarea.dispatchEvent(new Event('input', { bubbles: true }));
        }
      });
      popup.appendChild(inner);
      document.body.appendChild(popup);
      return popup;
    }

    function position() {
      var rect = triggerBtn.getBoundingClientRect();
      var sy   = window.scrollY || 0;
      var sx   = window.scrollX || 0;
      var PW = 320, PH = 400;
      var top  = rect.top + sy - PH - 8;
      var left = rect.left + sx;
      if (top < sy + 8) top = rect.bottom + sy + 8;
      if (left + PW > window.innerWidth - 8) left = window.innerWidth - PW - 8;
      if (left < 8) left = 8;
      popup.style.top  = top  + 'px';
      popup.style.left = left + 'px';
    }

    function open() {
      getPopup();
      position();
      popup.classList.add('ep-popup-open');
      triggerBtn.classList.add('ep-trigger-active');
      setTimeout(function() {
        document.addEventListener('click', outside);
      }, 10);
    }

    function close() {
      if (!popup) return;
      popup.classList.remove('ep-popup-open');
      triggerBtn.classList.remove('ep-trigger-active');
      document.removeEventListener('click', outside);
    }

    function outside(e) {
      if (!popup) return;
      if (!popup.contains(e.target) && e.target !== triggerBtn && !triggerBtn.contains(e.target)) {
        close();
      }
    }

    triggerBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      if (popup && popup.classList.contains('ep-popup-open')) {
        close();
      } else {
        open();
      }
    });
  }

  // ===== Авто-инициализация =====
  document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.emoji-trigger').forEach(function(btn) {
      var targetId = btn.dataset.target;
      var textarea = targetId
        ? document.getElementById(targetId)
        : btn.closest('form') && btn.closest('form').querySelector('textarea');
      if (textarea) initPicker(btn, textarea);
    });
  });

})();
