/* Belledú Studio. Sin librerías. Para cambiar el número de WhatsApp, edita WA aquí y los enlaces del HTML. */
(function () {
  'use strict';
  var WA = 'https://wa.me/593997342939?text=';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var wa = function (t) { return WA + encodeURIComponent(t); };
  function safe(fn) { try { fn(); } catch (e) { console.warn(e); } }
  function press(list, b) { list.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function mix(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }
  function css(c, a) { return 'rgba(' + c.map(Math.round).join(',') + ',' + (a == null ? 1 : a) + ')'; }
  // tono de una hebra: 0 oscuro, .5 medio, 1 claro
  function shade(p, t) { return t < .5 ? mix(p[0], p[1], t * 2) : mix(p[1], p[2], t * 2 - 1); }
  function rnd(i) { var x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); }
  function fit(c) {
    var d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    var x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); return { x: x, w: w, h: h };
  }

  /* Portada: melena en movimiento + selector de tono */
  function hero() {
    var c = $('canvas.hair'); if (!c) return;
    var tones = $$('.tone'), parse = function (b) { return b.dataset.c.split(',').map(rgb); };
    var now = parse(tones[0]), goal = now, seen = true, mx = 0, tx = 0, last = 0;
    function draw(ms) {
      var f = fit(c), x = f.x, w = f.w, h = f.h, t = ms / 1000, n = w < 760 ? 130 : 230, small = w < 760;
      x.clearRect(0, 0, w, h); x.lineCap = 'round';
      mx += (tx - mx) * .05;
      now = now.map(function (v, i) { return mix(v, goal[i], calm ? 1 : .07); });
      for (var i = 0; i < n; i++) {
        var k = (i * 0.618034) % 1, s = k - .5, r = rnd(i + 1), wob = Math.sin(t * .55 + k * 5 + r) * 16 + mx * 34 * (r + .3);
        var tone = .12 + .5 * r + .28 * Math.sin(k * 15), g, W = small ? w * .5 : w * .2;
        x.beginPath();
        if (small) {
          var y0 = h * .04;
          x.moveTo(w * 1.1, y0 + s * W * .6);
          x.bezierCurveTo(w * .3, y0 + s * W + wob, w * .75, h * .3 + s * W - wob, -20, h * .2 + s * W * .8 + wob);
          g = x.createLinearGradient(w, y0, 0, h * .3);
        } else {
          x.moveTo(w * .8 + s * W * 1.1, -20);
          x.bezierCurveTo(w * .42 + s * W * .9 + wob, h * .34, w * 1.12 + s * W * 1.6 - wob, h * .56, w * .8 + s * W * 1.9 + wob, h + 30);
          g = x.createLinearGradient(0, 0, 0, h);
        }
        g.addColorStop(0, css(shade(now, tone * .5)));
        g.addColorStop(.3, css(shade(now, Math.min(1, tone + .32))));
        g.addColorStop(.55, css(shade(now, tone * .55)));
        g.addColorStop(.8, css(shade(now, Math.min(1, tone + .25))));
        g.addColorStop(1, css(shade(now, tone * .7)));
        x.strokeStyle = g; x.lineWidth = 1.2 + r * (small ? 3 : 5); x.stroke();
      }
    }
    function loop(ms) { if (!c.isConnected) return; if (seen && ms - last > 30) { last = ms; draw(ms); } requestAnimationFrame(loop); }
    if (calm) { draw(0); new ResizeObserver(function () { draw(0); }).observe(c); }
    else {
      new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(c);
      $('.hero').addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - .5; });
      requestAnimationFrame(loop);
    }
    function pick(b) {
      press(tones, b); goal = parse(b);
      document.body.style.setProperty('--bg', b.dataset.bg);
      $$('.portrait img').forEach(function (i) { var on = i.dataset.id === b.dataset.id; i.classList.toggle('on', on); i.setAttribute('aria-hidden', !on); });
      $('#tono').textContent = b.dataset.n;
      $('#quiero').href = wa('Hola Belledú, vi el tono ' + b.dataset.n + ' en su página y quiero saber si me queda. ¿Me ayudan?');
      if (calm) draw(0);
    }
    tones.forEach(function (b) { b.addEventListener('click', function () { pick(b); }); });
    pick(tones[0]);
  }

  function panels() {
    var p = $$('.panel');
    function open(b) { p.forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-expanded', x === b); }); }
    p.forEach(function (b) {
      b.addEventListener('click', function () { open(b); });
      b.addEventListener('focus', function () { open(b); });
      b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') open(b); });
    });
  }

  /* Rueda de color y mechones */
  function lab() {
    var w = $('.wheel'); if (!w) return;
    // rueda de pigmentos: amarillo arriba, violeta abajo
    var C = ['#f4d13d', '#f0aa35', '#e8812f', '#dc5a30', '#c73437', '#a03160', '#6f4596', '#4f529f', '#3a6fb0', '#2f8c9a', '#4a9a5c', '#a3b845'];
    var N = [
      { a: 0, o: 'violeta', l: [['#9a7420', '#dcb03c', '#f9e08a'], ['#3d2560', '#6f4596', '#b99ad8'], ['#8d7760', '#c9b397', '#f1e6d5']] },
      { a: 2, o: 'azul', l: [['#7a3410', '#c9692a', '#f0a45e'], ['#1d3b66', '#3a6fb0', '#92b9e2'], ['#4a3a2f', '#8a7260', '#c4ae99']] },
      { a: 4, o: 'verde', l: [['#4a1112', '#9b3030', '#d3675c'], ['#1e4d2b', '#4a9a5c', '#a3d3aa'], ['#2b211c', '#5c493e', '#9a8473']] }];
    var pt = function (r, d) { var a = (d - 90) * Math.PI / 180; return (150 + r * Math.cos(a)).toFixed(1) + ' ' + (150 + r * Math.sin(a)).toFixed(1); };
    w.innerHTML = C.map(function (c, i) {
      var a = i * 30 - 14, b = i * 30 + 14;
      return '<path fill="' + c + '" d="M' + pt(146, a) + 'A146 146 0 0 1 ' + pt(146, b) + 'L' + pt(78, b) + 'A78 78 0 0 0 ' + pt(78, a) + 'Z"/>';
    }).join('') + '<g class="needle"><path d="M150 84V216" stroke="#fff" stroke-width="2"/><circle cx="150" cy="80" r="11" fill="none" stroke="#fff" stroke-width="3"/><circle cx="150" cy="220" r="11" fill="#fff"/></g>';
    var seg = $$('path', w).slice(0, 12), btn = $$('#matiz .chip'), cur = 0;
    function lock(c, p) {
      var f = fit(c), x = f.x; x.clearRect(0, 0, f.w, f.h); p = p.map(rgb);
      for (var i = 0; i < 120; i++) {
        var k = (i * .618034) % 1, s = k - .5, r = rnd(i + 3), t = .15 + r * .5, m = f.w * .5, W = f.w * .62;
        var g = x.createLinearGradient(0, 0, 0, f.h);
        g.addColorStop(0, css(shade(p, t * .6))); g.addColorStop(.32, css(shade(p, Math.min(1, t + .4)))); g.addColorStop(.6, css(shade(p, t * .7))); g.addColorStop(.85, css(shade(p, t + .25))); g.addColorStop(1, css(shade(p, t)));
        x.strokeStyle = g; x.lineWidth = 1 + r * 2.4; x.beginPath(); x.moveTo(m + s * W * .9, -5);
        x.bezierCurveTo(m + s * W + f.w * .24, f.h * .35, m + s * W - f.w * .24, f.h * .6, m + s * W * .75 + r * 6, f.h * (.93 + r * .1)); x.stroke();
      }
    }
    function show(k) {
      if (!w.isConnected) return;
      cur = k; var d = N[k]; press(btn, btn[k]);
      seg.forEach(function (s, i) { s.style.opacity = i === d.a || i === d.a + 6 ? 1 : .28; });
      $('.needle', w).style.transform = 'rotate(' + d.a * 30 + 'deg)';
      $('#opuesto').textContent = 'Matiz ' + d.o;
      $$('.locks canvas').forEach(function (c, i) { lock(c, d.l[i]); });
    }
    btn.forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
    show(0); new ResizeObserver(function () { show(cur); }).observe($('.locks'));
  }

  /* Make up: pintar la pantalla con labial */
  function paint() {
    var c = $('#lienzo'); if (!c) return;
    var lips = $$('.lip'), col = lips[0].dataset.c, box = $('.paint'), p = null, due = 0, strokes = [], f, wipe = $('#borrar');
    // pincelada continua: cuerpo, sombra abajo a la derecha y brillo arriba a la izquierda
    function run(s) {
      var x = f.x, c = rgb(s.c), q = s.p;
      function line(o, w, col) {
        x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(q[0][0] + o, q[0][1] + o);
        for (var i = 1; i < q.length - 1; i++) x.quadraticCurveTo(q[i][0] + o, q[i][1] + o, (q[i][0] + q[i + 1][0]) / 2 + o, (q[i][1] + q[i + 1][1]) / 2 + o);
        var e = q[q.length - 1]; x.lineTo(e[0] + o + .1, e[1] + o); x.stroke();
      }
      x.lineCap = x.lineJoin = 'round';
      line(1.5, 32, css(mix(c, [30, 0, 10], .45)));
      line(-.5, 29, css(c));
      line(-3, 17, css(mix(c, [255, 200, 200], .14)));
      line(-6, 4, css(mix(c, [255, 240, 238], .55)));
      line(-1, 1.5, css(mix(c, [255, 240, 238], .25)));
    }
    function all() { f = fit(c); f.x.clearRect(0, 0, f.w, f.h); strokes.forEach(run); }
    // trazo de bienvenida
    function hello() {
      f = fit(c); var s = { c: col, p: [] }, small = f.w < 760;
      for (var i = 0; i <= 60; i++) { var t = i / 60; s.p.push(small ? [f.w * (.08 + .2 * t), 46 + Math.sin(t * 9) * 16] : [f.w * (.33 + .13 * t), f.h * .78 + Math.sin(t * 13) * 26 * (1 - t * .4)]); }
      strokes = [s]; all();
    }
    var at = function (e) { var r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    box.addEventListener('pointerdown', function (e) { if (e.target.closest('a,button')) return; p = { c: col, p: [at(e)] }; strokes.push(p); if (e.pointerType === 'mouse') e.preventDefault(); wipe.hidden = false; });
    addEventListener('pointermove', function (e) { if (!p) return; var q = at(e), l = p.p[p.p.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) < 5) return; p.p.push(q); if (!due) due = requestAnimationFrame(function () { due = 0; all(); }); });
    ['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function () { p = null; }); });
    wipe.addEventListener('click', function () { strokes = []; all(); wipe.hidden = true; });
    lips.forEach(function (b) { b.addEventListener('click', function () { press(lips, b); col = b.dataset.c; $('#labial').textContent = b.getAttribute('aria-label'); if (wipe.hidden) hello(); }); });
    var w0 = 0; new ResizeObserver(function () { if (wipe.hidden) hello(); else if (c.clientWidth !== w0) all(); w0 = c.clientWidth; }).observe(c);
  }

  function looks() {
    var box = $('#ocasion'); if (!box) return;
    var D = [
      ['Novia', 'Piel luminosa que se ve a piel, ojos suaves y un labial que aguanta besos y brindis.', ['Champaña', '#e9cdb6'], ['Rosa empolvado', '#cf9a92'], ['Topo suave', '#8f6f62'], ['Labio nude', '#b87668']],
      ['Graduación', 'Mirada abierta, rubor fresco y brillo donde pega la luz. Pensado para la foto del birrete.', ['Durazno', '#f0b594'], ['Oro rosa', '#c98468'], ['Cacao', '#6f4233'], ['Labio malva', '#b4506a']],
      ['Noche', 'Ahumado profundo, delineado limpio y labio con carácter.', ['Bronce', '#a86a3c'], ['Berenjena', '#54283f'], ['Carbón', '#2b2628'], ['Labio cereza', '#a3122a']],
      ['Día a día', 'Quince minutos de cara: cejas en orden, mejilla con vida y un toque satinado.', ['Vainilla', '#f3dcc4'], ['Canela clara', '#c4926f'], ['Terracota', '#ad5a3e'], ['Labio rosado', '#c77d78']]];
    box.innerHTML = D.map(function (d) { return '<button type="button" class="chip" aria-pressed="false">' + d[0] + '</button>'; }).join('');
    var b = $$('.chip', box);
    function show(i) {
      var d = D[i]; press(b, b[i]); $('#dice').textContent = d[1];
      $$('#pans .pan').forEach(function (p, j) { p.style.setProperty('--c', d[j + 2][1]); });
      $('#nombres').innerHTML = d.slice(2).map(function (x) { return '<span>' + x[0] + '</span>'; }).join('');
      $('#pedir').href = wa('Hola Belledú, quiero un maquillaje estilo "' + d[0] + '" como el de su página. ¿Qué fechas tienen?');
    }
    b.forEach(function (x, i) { x.addEventListener('click', function () { show(i); }); }); show(0);
  }

  function undertone() {
    var out = $('#rs'); if (!out) return; var a = {};
    var R = {
      f: ['Subtono frío', 'Los labiales con base azul te iluminan y hacen ver los dientes más blancos.', [['Rojo cereza', '#a3122a'], ['Frambuesa', '#a82355'], ['Malva', '#9a5a72']]],
      c: ['Subtono cálido', 'Los tonos con base naranja o dorada te dan ese efecto de recién llegada de la playa.', [['Terracota', '#a8452c'], ['Coral', '#dc6450'], ['Caramelo', '#a4643f']]],
      n: ['Subtono neutro', 'Te mueves bien en los dos lados. Puedes elegir por ánimo y no por regla.', [['Rosa malva', '#b4506a'], ['Nude rosado', '#b87668'], ['Rojo clásico', '#b8202e']]] };
    function smear(l) { out.innerHTML = l.map(function (x) { return '<div><i style="--c:' + x[1] + '"></i><span>' + x[0] + '</span></div>'; }).join(''); }
    smear(R.n[2]);
    $$('[data-q]').forEach(function (q) {
      var b = $$('.chip', q);
      b.forEach(function (x) { x.addEventListener('click', function () {
        press(b, x); a[q.dataset.q] = x.dataset.v; var v = Object.keys(a).map(function (k) { return a[k]; });
        if (v.length < 3) { $('#rt').textContent = v.length === 1 ? 'Te faltan dos' : 'Te falta una'; return; }
        var n = { f: 0, c: 0, n: 0 }; v.forEach(function (k) { n[k]++; });
        var r = R[n.f >= 2 ? 'f' : n.c >= 2 ? 'c' : 'n'];
        $('#rt').textContent = r[0]; $('#rp').textContent = r[1]; smear(r[2]);
      }); });
    });
  }

  function booking() {
    var f = $('#cita'); if (!f) return; var P = { servicio: '', dia: '' };
    function up() {
      var n = $('#nombre').value.trim(), d = P.dia === 'Tengo una fecha de evento' ? 'Es para un evento, les cuento la fecha por aquí.' : 'Me gustaría ' + P.dia.toLowerCase() + '.';
      var t = 'Hola Belledú' + (n ? ', soy ' + n : '') + '. Quiero una cita para ' + (P.servicio === 'Novia' ? 'maquillaje de novia' : P.servicio.toLowerCase()) + '. ' + d + ' ¿Qué horarios tienen?';
      $('#mensaje').textContent = t; $('#enviar').href = wa(t);
    }
    ['servicio', 'dia'].forEach(function (g) {
      var b = $$('[data-g=' + g + ']', f); P[g] = b[0].textContent;
      b.forEach(function (x) { x.addEventListener('click', function () { press(b, x); P[g] = x.textContent; up(); }); });
    });
    $('#nombre').addEventListener('input', up);
    f.addEventListener('submit', function (e) { e.preventDefault(); }); up();
  }

  function init() { [hero, panels, lab, paint, looks, undertone, booking].forEach(safe); }
  window.__BELLEDU__ = { init: init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
