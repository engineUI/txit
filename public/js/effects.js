/**
 * TXit Background Effects
 * Снег, листья, звёзды, пузыри
 */
window.TXitFX = (function () {
  var canvas = document.getElementById('fxCanvas');
  var ctx = canvas ? canvas.getContext('2d') : null;
  var particles = [];
  var animId = null;
  var currentEffect = 'none';

  function resize() {
    if (!canvas) return;
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  // ── Фабрики частиц ──

  function makeSnow() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      r: Math.random() * 4 + 2,
      speed: Math.random() * 1.5 + 0.5,
      drift: (Math.random() - 0.5) * 0.5,
      opacity: Math.random() * 0.6 + 0.3,
      wobble: Math.random() * Math.PI * 2,
    };
  }

  function makeLeaf() {
    var colors = ['#e8a045','#d4622a','#c8392b','#e67e22','#f39c12','#8e4a1e'];
    return {
      x: Math.random() * canvas.width,
      y: -20,
      r: Math.random() * 10 + 6,
      speed: Math.random() * 1.2 + 0.4,
      drift: (Math.random() - 0.5) * 1.5,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.08,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: Math.random() * 0.5 + 0.4,
      wobble: Math.random() * Math.PI * 2,
    };
  }

  function makeStar() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.5,
      opacity: Math.random(),
      speed: Math.random() * 0.02 + 0.005,
      phase: Math.random() * Math.PI * 2,
    };
  }

  function makeBubble() {
    return {
      x: Math.random() * canvas.width,
      y: canvas.height + 20,
      r: Math.random() * 18 + 6,
      speed: Math.random() * 0.8 + 0.3,
      drift: (Math.random() - 0.5) * 0.4,
      opacity: Math.random() * 0.25 + 0.08,
      wobble: Math.random() * Math.PI * 2,
    };
  }

  // ── Инициализация частиц ──

  function initParticles(effect) {
    particles = [];
    if (effect === 'snow') {
      for (var i = 0; i < 120; i++) particles.push(makeSnow());
    } else if (effect === 'leaves') {
      for (var i = 0; i < 40; i++) {
        var l = makeLeaf();
        l.y = Math.random() * canvas.height; // стартуем по всей высоте
        particles.push(l);
      }
    } else if (effect === 'stars') {
      for (var i = 0; i < 200; i++) particles.push(makeStar());
    } else if (effect === 'bubbles') {
      for (var i = 0; i < 60; i++) {
        var b = makeBubble();
        b.y = Math.random() * canvas.height;
        particles.push(b);
      }
    }
  }

  // ── Отрисовка ──

  function drawSnow(p) {
    p.wobble += 0.02;
    p.x += Math.sin(p.wobble) * 0.5 + p.drift;
    p.y += p.speed;
    if (p.y > canvas.height + 10) { Object.assign(p, makeSnow()); p.y = -10; }
    if (p.x > canvas.width + 10) p.x = -10;
    if (p.x < -10) p.x = canvas.width + 10;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,' + p.opacity + ')';
    ctx.fill();
  }

  function drawLeaf(p) {
    p.wobble += 0.03;
    p.x += Math.sin(p.wobble) * 1.2 + p.drift;
    p.y += p.speed;
    p.rotation += p.rotSpeed;
    if (p.y > canvas.height + 30) { Object.assign(p, makeLeaf()); }
    if (p.x > canvas.width + 30) p.x = -30;
    if (p.x < -30) p.x = canvas.width + 30;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = p.opacity;
    // Рисуем листик как эллипс
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    // Прожилка
    ctx.beginPath();
    ctx.moveTo(-p.r * 0.8, 0);
    ctx.lineTo(p.r * 0.8, 0);
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawStar(p) {
    p.phase += p.speed;
    var op = (Math.sin(p.phase) + 1) / 2 * 0.8 + 0.1;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,' + op + ')';
    ctx.fill();
  }

  function drawBubble(p) {
    p.wobble += 0.015;
    p.x += Math.sin(p.wobble) * 0.6 + p.drift;
    p.y -= p.speed;
    if (p.y < -p.r * 2) { Object.assign(p, makeBubble()); }

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,' + (p.opacity * 1.5) + ')';
    ctx.lineWidth = 1;
    ctx.stroke();
    // Блик
    ctx.beginPath();
    ctx.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,' + p.opacity + ')';
    ctx.fill();
  }

  // ── Анимационный цикл ──

  function loop() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      if (currentEffect === 'snow')    drawSnow(p);
      if (currentEffect === 'leaves')  drawLeaf(p);
      if (currentEffect === 'stars')   drawStar(p);
      if (currentEffect === 'bubbles') drawBubble(p);
    }

    animId = requestAnimationFrame(loop);
  }

  // ── Публичный API ──

  function start(effect) {
    if (animId) { cancelAnimationFrame(animId); animId = null; }
    currentEffect = effect;

    if (!canvas) return;

    if (effect === 'none') {
      canvas.style.display = 'none';
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    canvas.style.display = 'block';
    initParticles(effect);
    loop();
  }

  // Автозапуск из localStorage
  document.addEventListener('DOMContentLoaded', function () {
    var saved = localStorage.getItem('txit_effect') || 'none';
    start(saved);
  });

  return { start: start };
})();
