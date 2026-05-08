/**
 * TXit Image Cropper
 * Модальный кроппер для аватара (1:1) и баннера (3:1)
 */
window.TXitCrop = (function () {

  var modal, canvas, ctx, img;
  var cropX, cropY, cropW, cropH;
  var isDragging = false, isResizing = false;
  var dragStartX, dragStartY, dragStartCropX, dragStartCropY;
  var resizeHandle = null;
  var aspectRatio = 1; // 1 для аватара, 3 для баннера
  var onDone = null;
  var scale = 1; // масштаб отображения

  var HANDLE_SIZE = 10;

  // ── Создаём модалку ──
  function createModal() {
    if (document.getElementById('cropModal')) return;

    var m = document.createElement('div');
    m.id = 'cropModal';
    m.innerHTML = `
      <div class="crop-overlay" id="cropOverlay">
        <div class="crop-dialog">
          <div class="crop-header">
            <span class="crop-title" id="cropTitle">Обрезать изображение</span>
            <button class="crop-close" id="cropClose">×</button>
          </div>
          <div class="crop-canvas-wrap">
            <canvas id="cropCanvas"></canvas>
          </div>
          <div class="crop-hint">Перетащи рамку · Тяни за углы чтобы изменить размер</div>
          <div class="crop-footer">
            <button class="btn btn-ghost btn-sm" id="cropCancel">Отмена</button>
            <button class="btn btn-primary btn-sm" id="cropApply">Применить</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(m);

    canvas = document.getElementById('cropCanvas');
    ctx    = canvas.getContext('2d');

    document.getElementById('cropClose').onclick  = close;
    document.getElementById('cropCancel').onclick = close;
    document.getElementById('cropApply').onclick  = apply;

    // Mouse events
    canvas.addEventListener('mousedown',  onDown);
    canvas.addEventListener('mousemove',  onMove);
    canvas.addEventListener('mouseup',    onUp);
    canvas.addEventListener('mouseleave', onUp);

    // Touch events
    canvas.addEventListener('touchstart',  onTouchDown, { passive: false });
    canvas.addEventListener('touchmove',   onTouchMove,  { passive: false });
    canvas.addEventListener('touchend',    onUp);
  }

  // ── Открыть кроппер ──
  function open(file, ratio, title, callback) {
    createModal();
    aspectRatio = ratio || 1;
    onDone = callback;

    document.getElementById('cropTitle').textContent = title || 'Обрезать изображение';
    document.getElementById('cropModal').style.display = 'flex';

    var reader = new FileReader();
    reader.onload = function (e) {
      img = new Image();
      img.onload = function () { initCrop(); draw(); };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function close() {
    var m = document.getElementById('cropModal');
    if (m) m.style.display = 'none';
  }

  // ── Инициализация ──
  function initCrop() {
    var maxW = Math.min(window.innerWidth - 48, 560);
    var maxH = Math.min(window.innerHeight - 200, 400);

    scale = Math.min(maxW / img.width, maxH / img.height, 1);
    canvas.width  = Math.round(img.width  * scale);
    canvas.height = Math.round(img.height * scale);

    // Начальная рамка — по центру, занимает 80% меньшей стороны
    var minSide = Math.min(canvas.width, canvas.height) * 0.8;
    cropW = aspectRatio >= 1 ? minSide * aspectRatio : minSide;
    cropH = aspectRatio >= 1 ? minSide : minSide / aspectRatio;

    // Не выходим за пределы
    if (cropW > canvas.width)  { cropW = canvas.width;  cropH = cropW / aspectRatio; }
    if (cropH > canvas.height) { cropH = canvas.height; cropW = cropH * aspectRatio; }

    cropX = (canvas.width  - cropW) / 2;
    cropY = (canvas.height - cropH) / 2;
  }

  // ── Отрисовка ──
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Изображение
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    // Затемнение вне рамки
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Вырезаем рамку (показываем оригинал)
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,1)';
    ctx.fillRect(cropX, cropY, cropW, cropH);
    ctx.restore();

    // Рисуем изображение в рамке поверх
    ctx.save();
    ctx.beginPath();
    ctx.rect(cropX, cropY, cropW, cropH);
    ctx.clip();
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    // Рамка
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(cropX, cropY, cropW, cropH);

    // Сетка (правило третей)
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 0.5;
    for (var i = 1; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cropX + cropW * i / 3, cropY);
      ctx.lineTo(cropX + cropW * i / 3, cropY + cropH);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cropX, cropY + cropH * i / 3);
      ctx.lineTo(cropX + cropW, cropY + cropH * i / 3);
      ctx.stroke();
    }

    // Ручки по углам
    ctx.fillStyle = '#fff';
    var handles = getHandles();
    handles.forEach(function (h) {
      ctx.fillRect(h.x - HANDLE_SIZE / 2, h.y - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
    });
  }

  function getHandles() {
    return [
      { id: 'tl', x: cropX,          y: cropY },
      { id: 'tr', x: cropX + cropW,  y: cropY },
      { id: 'bl', x: cropX,          y: cropY + cropH },
      { id: 'br', x: cropX + cropW,  y: cropY + cropH },
    ];
  }

  function hitHandle(x, y) {
    var hs = HANDLE_SIZE + 6;
    return getHandles().find(function (h) {
      return Math.abs(x - h.x) < hs && Math.abs(y - h.y) < hs;
    });
  }

  function inCrop(x, y) {
    return x >= cropX && x <= cropX + cropW && y >= cropY && y <= cropY + cropH;
  }

  function getCanvasPos(e) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width  / r.width),
      y: (e.clientY - r.top)  * (canvas.height / r.height),
    };
  }

  // ── Обработчики мыши ──
  function onDown(e) {
    var p = getCanvasPos(e);
    var h = hitHandle(p.x, p.y);
    if (h) {
      isResizing = true;
      resizeHandle = h.id;
    } else if (inCrop(p.x, p.y)) {
      isDragging = true;
      dragStartX = p.x; dragStartY = p.y;
      dragStartCropX = cropX; dragStartCropY = cropY;
    }
  }

  function onMove(e) {
    if (!isDragging && !isResizing) {
      var p = getCanvasPos(e);
      canvas.style.cursor = hitHandle(p.x, p.y) ? 'nwse-resize' : inCrop(p.x, p.y) ? 'move' : 'default';
      return;
    }
    e.preventDefault();
    var p = getCanvasPos(e);

    if (isDragging) {
      cropX = clamp(dragStartCropX + (p.x - dragStartX), 0, canvas.width  - cropW);
      cropY = clamp(dragStartCropY + (p.y - dragStartY), 0, canvas.height - cropH);
    }

    if (isResizing) {
      var minSize = 40;
      var nx = cropX, ny = cropY, nw = cropW, nh = cropH;

      if (resizeHandle === 'br') {
        nw = clamp(p.x - cropX, minSize, canvas.width  - cropX);
        nh = nw / aspectRatio;
        if (ny + nh > canvas.height) { nh = canvas.height - ny; nw = nh * aspectRatio; }
      } else if (resizeHandle === 'bl') {
        nw = clamp(cropX + cropW - p.x, minSize, cropX + cropW);
        nh = nw / aspectRatio;
        nx = cropX + cropW - nw;
        if (ny + nh > canvas.height) { nh = canvas.height - ny; nw = nh * aspectRatio; nx = cropX + cropW - nw; }
      } else if (resizeHandle === 'tr') {
        nw = clamp(p.x - cropX, minSize, canvas.width - cropX);
        nh = nw / aspectRatio;
        ny = cropY + cropH - nh;
        if (ny < 0) { ny = 0; nh = cropY + cropH; nw = nh * aspectRatio; }
      } else if (resizeHandle === 'tl') {
        nw = clamp(cropX + cropW - p.x, minSize, cropX + cropW);
        nh = nw / aspectRatio;
        nx = cropX + cropW - nw;
        ny = cropY + cropH - nh;
        if (nx < 0) { nx = 0; nw = cropX + cropW; nh = nw / aspectRatio; ny = cropY + cropH - nh; }
        if (ny < 0) { ny = 0; nh = cropY + cropH; nw = nh * aspectRatio; nx = cropX + cropW - nw; }
      }

      cropX = nx; cropY = ny; cropW = nw; cropH = nh;
    }

    draw();
  }

  function onUp() { isDragging = false; isResizing = false; resizeHandle = null; }

  // ── Touch ──
  function onTouchDown(e) {
    e.preventDefault();
    var t = e.touches[0];
    onDown({ clientX: t.clientX, clientY: t.clientY });
  }
  function onTouchMove(e) {
    e.preventDefault();
    var t = e.touches[0];
    onMove({ clientX: t.clientX, clientY: t.clientY, preventDefault: function(){} });
  }

  // ── Применить ──
  function apply() {
    // Рисуем кроп в реальном размере
    var realX = cropX / scale;
    var realY = cropY / scale;
    var realW = cropW / scale;
    var realH = cropH / scale;

    var out = document.createElement('canvas');
    out.width  = Math.round(realW);
    out.height = Math.round(realH);
    var octx = out.getContext('2d');
    octx.drawImage(img, realX, realY, realW, realH, 0, 0, out.width, out.height);

    var dataUrl = out.toDataURL('image/jpeg', 0.92);
    close();
    if (onDone) onDone(dataUrl);
  }

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  return { open: open, close: close };
})();
