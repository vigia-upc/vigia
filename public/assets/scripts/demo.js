/* Demo interactiva de Vigía (feature/interactive-demo).
   Simula la app y el panel para dirigentes en memoria: no hay servidor.
   Los reportes se borran al recargar; solo las preferencias (zona, onboarding,
   notificaciones) se guardan en localStorage, como haría la app en el celular. */
(function () {
  'use strict';

  var root = document.getElementById('demo');
  if (!root) { return; }

  /* ---------- Datos base ---------- */
  var DISTRICTS = [
    'Los Olivos', 'Independencia', 'Comas', 'San Juan de Lurigancho',
    'San Martín de Porres', 'Rímac', 'Cercado de Lima', 'Ate',
    'San Miguel', 'La Victoria', 'Surquillo', 'San Juan de Miraflores'
  ];
  var COLS = 4;
  var TYPES = [
    { id: 'call', label: 'Llamada amenazante', icon: 'fa-phone' },
    { id: 'note', label: 'Nota o panfleto', icon: 'fa-note-sticky' },
    { id: 'visit', label: 'Visita intimidatoria', icon: 'fa-person-walking' },
    { id: 'photo', label: 'Mensaje con fotos', icon: 'fa-image' }
  ];
  var HOURS = [
    { label: 'Mañana (6 a 12 h)', from: 6, to: 12 },
    { label: 'Tarde (12 a 18 h)', from: 12, to: 18 },
    { label: 'Noche (18 a 24 h)', from: 18, to: 24 },
    { label: 'Madrugada (0 a 6 h)', from: 0, to: 6 }
  ];
  var MIN_REPORTS = 5;        // US55: umbral para mostrar una zona (30 días)
  var MAX_SENDS = 3;          // US56: máximo de envíos por dispositivo
  var SEND_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 horas
  var DEMO_CODE = 'ASOC-OLIVOS-2026';
  var STORE = { onboarded: 'vigia-demo-onboarded', zone: 'vigia-demo-zone', push: 'vigia-demo-push' };
  var DAY = 24 * 60 * 60 * 1000;

  function neighborsOf(name) {
    var i = DISTRICTS.indexOf(name);
    var r = Math.floor(i / COLS);
    var c = i % COLS;
    return DISTRICTS.filter(function (d, j) {
      var rr = Math.floor(j / COLS);
      var cc = j % COLS;
      return j !== i && Math.abs(rr - r) <= 1 && Math.abs(cc - c) <= 1;
    });
  }

  /* Generador pseudoaleatorio con semilla, para que la demo siempre muestre lo mismo */
  var seed = 20261130;
  function rand() {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  }

  var WEIGHTS = [16, 6, 9, 11, 13, 4, 8, 7, 3, 10, 2, 9];
  var now = Date.now();
  var reports = [];
  DISTRICTS.forEach(function (d, i) {
    var total = WEIGHTS[i] * 2;
    for (var k = 0; k < total; k++) {
      reports.push({
        id: 'r' + i + '-' + k,
        district: d,
        type: TYPES[Math.floor(rand() * TYPES.length)].id,
        hour: Math.floor(rand() * 24),
        time: now - Math.floor(rand() * 56 * DAY) - DAY,
        similar: Math.floor(rand() * 6),
        mine: false
      });
    }
  });

  /* ---------- Estado ---------- */
  var state = {
    view: 'home',
    history: [],
    zone: read(STORE.zone) || 'Los Olivos',
    push: read(STORE.push) !== 'off',
    offline: false,
    queue: [],
    sends: [],
    report: null,
    timerId: null,
    startedAt: 0,
    alerts: [],
    seenAlerts: 0,
    silencedUntil: 0,
    scope: 'mine',
    watchZone: '',
    reacted: {},
    dashZone: 'Los Olivos'
  };

  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function write(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* modo privado */ } }
  function remove(key) { try { localStorage.removeItem(key); } catch (e) { /* modo privado */ } }

  /* ---------- Utilidades ---------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (text !== undefined) { n.textContent = text; }
    return n;
  }
  function typeLabel(id) {
    for (var i = 0; i < TYPES.length; i++) { if (TYPES[i].id === id) { return TYPES[i].label; } }
    return id;
  }
  function fillSelect(select, keepFirst) {
    var first = keepFirst ? select.querySelector('option') : null;
    select.innerHTML = '';
    if (first) { select.appendChild(first); }
    DISTRICTS.forEach(function (d) {
      var o = el('option', null, d);
      o.value = d;
      select.appendChild(o);
    });
  }
  function inLast(r, days) { return now - r.time <= days * DAY; }
  function countFor(district, days) {
    return reports.filter(function (r) { return r.district === district && inLast(r, days) && !r.pending; }).length;
  }
  function levelOf(count) {
    if (count < MIN_REPORTS) { return { id: 'none', label: 'Sin datos suficientes' }; }
    if (count < 10) { return { id: 'low', label: 'Riesgo bajo' }; }
    if (count < 16) { return { id: 'mid', label: 'Riesgo medio' }; }
    return { id: 'high', label: 'Riesgo alto' };
  }
  function weekLabel(time) {
    var d = new Date(time);
    var day = d.getDay() || 7;
    d.setDate(d.getDate() - day + 1);
    return 'Semana del ' + ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2);
  }

  var toastTimer = null;
  function toast(message) {
    var t = $('demo-toast');
    t.textContent = message;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 3800);
  }

  /* ---------- Navegación entre pantallas (US40) ---------- */
  var TITLES = { home: 'Inicio', report: 'Reporte anónimo', map: 'Mapa de calor', alerts: 'Alertas', community: 'Comunidad', settings: 'Ajustes', onboarding: 'Bienvenida' };

  function go(view, fromBack) {
    if (view !== 'report') { stopTimer(); }
    if (!fromBack && state.view !== view) { state.history.push(state.view); }
    state.view = view;
    Array.prototype.forEach.call(root.querySelectorAll('.app-view'), function (v) {
      v.hidden = v.getAttribute('data-view') !== view;
    });
    $('demo-screen-title').textContent = TITLES[view];
    $('demo-back').hidden = view === 'home' || view === 'onboarding';
    Array.prototype.forEach.call(root.querySelectorAll('.phone-nav button'), function (b) {
      if (b.getAttribute('data-go') === view) { b.setAttribute('aria-current', 'page'); } else { b.removeAttribute('aria-current'); }
    });
    root.querySelector('.phone-nav').hidden = view === 'onboarding' || view === 'report';
    if (view === 'report') { startReport(); }
    if (view === 'map') { renderMap(); }
    if (view === 'alerts') { renderAlerts(); state.seenAlerts = state.alerts.length; renderBadge(); }
    if (view === 'community') { renderFeed(); }
    if (view === 'home') { renderHome(); }
    $('demo-screen').scrollTop = 0;
  }

  root.addEventListener('click', function (e) {
    var target = e.target.closest('[data-go]');
    if (target && root.contains(target)) { go(target.getAttribute('data-go')); }
  });
  $('demo-back').addEventListener('click', function () {
    if (state.view === 'report' && state.report && state.report.step > 1 && state.report.step < 6) {
      showStep(state.report.step - 1);
      return;
    }
    go(state.history.pop() || 'home', true);
  });
  $('demo-open-settings').addEventListener('click', function () { go('settings'); });

  /* ---------- Onboarding (US37, US38, US39, US41, US48) ---------- */
  var onbStep = 1;
  function showOnb(n) {
    onbStep = n;
    Array.prototype.forEach.call(root.querySelectorAll('.onb-step'), function (s) {
      s.hidden = Number(s.getAttribute('data-onb')) !== n;
    });
    Array.prototype.forEach.call(root.querySelectorAll('.onb-dots span'), function (dot, i) {
      dot.classList.toggle('is-active', i === n - 1);
    });
    $('demo-onb-next').textContent = n === 3 ? 'Empezar' : 'Siguiente';
  }
  function finishOnboarding() {
    write(STORE.onboarded, 'yes');
    go('home');
  }
  $('demo-onb-next').addEventListener('click', function () {
    if (onbStep < 3) { showOnb(onbStep + 1); return; }
    setZone($('demo-onb-zone').value);
    finishOnboarding();
  });
  $('demo-onb-skip').addEventListener('click', finishOnboarding);

  function setZone(z) {
    state.zone = z;
    write(STORE.zone, z);
    $('demo-settings-zone').value = z;
    renderHome();
  }

  /* ---------- Home ---------- */
  function renderHome() {
    $('demo-home-zone').textContent = state.zone;
    var count = countFor(state.zone, 30);
    var lvl = levelOf(count);
    $('demo-home-summary').textContent = lvl.id === 'none'
      ? 'Aún no hay suficientes reportes en ' + state.zone + ' para mostrar su nivel de riesgo.'
      : state.zone + ': ' + lvl.label.toLowerCase() + ' (' + count + ' reportes en 30 días).';
    var p = $('demo-pending');
    p.hidden = state.queue.length === 0;
    p.querySelector('span').textContent = state.queue.length + (state.queue.length === 1 ? ' reporte pendiente de envío. Se enviará cuando vuelva la conexión.' : ' reportes pendientes de envío. Se enviarán cuando vuelva la conexión.');
  }

  /* ---------- Reporte anónimo (US01 a US10, US54, US56) ---------- */
  function buildTypes() {
    var box = $('demo-types');
    TYPES.forEach(function (t) {
      var label = el('label', 'choice');
      var input = el('input');
      input.type = 'radio';
      input.name = 'demo-type';
      input.value = t.id;
      var icon = el('i', 'fa-solid ' + t.icon);
      icon.setAttribute('aria-hidden', 'true');
      label.appendChild(input);
      label.appendChild(icon);
      label.appendChild(el('span', null, t.label));
      box.appendChild(label);
    });
  }

  function startReport() {
    state.report = { step: 1, type: '', zone: state.zone, desc: '', photo: false };
    root.querySelectorAll('input[name="demo-type"]').forEach(function (i) { i.checked = false; });
    $('demo-report-zone').value = state.zone;
    $('demo-desc').value = '';
    $('demo-photo').value = '';
    $('demo-photo-preview').hidden = true;
    $('demo-type-error').hidden = true;
    $('demo-limit-error').hidden = true;
    state.startedAt = Date.now();
    stopTimer();
    $('demo-timer').textContent = '0';
    state.timerId = setInterval(function () {
      $('demo-timer').textContent = Math.floor((Date.now() - state.startedAt) / 1000);
    }, 500);
    showStep(1);
  }
  function stopTimer() { if (state.timerId) { clearInterval(state.timerId); state.timerId = null; } }

  function showStep(n) {
    state.report.step = n;
    Array.prototype.forEach.call(root.querySelectorAll('.wizard-step'), function (s) {
      s.hidden = Number(s.getAttribute('data-step')) !== n;
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-step-dot]'), function (d) {
      var k = Number(d.getAttribute('data-step-dot'));
      d.classList.toggle('is-done', k < n);
      d.classList.toggle('is-current', k === n);
    });
    root.querySelector('.wizard-steps').hidden = n === 6;
    root.querySelector('.report-timer').hidden = n === 6;
    if (n === 5) { renderSummary(); }
  }

  Array.prototype.forEach.call(root.querySelectorAll('[data-next]'), function (b) {
    b.addEventListener('click', function () {
      var r = state.report;
      if (r.step === 2) {
        var chosen = root.querySelector('input[name="demo-type"]:checked');
        if (!chosen) { $('demo-type-error').hidden = false; return; }
        r.type = chosen.value;
        $('demo-type-error').hidden = true;
      }
      if (r.step === 3) { r.zone = $('demo-report-zone').value; }
      if (r.step === 4) { r.desc = $('demo-desc').value.trim(); }
      showStep(r.step + 1);
    });
  });

  /* US54: la foto se vuelve a dibujar en un canvas, así se descartan los metadatos EXIF */
  $('demo-photo').addEventListener('change', function () {
    var file = this.files && this.files[0];
    if (!file) { return; }
    var img = new Image();
    var url = URL.createObjectURL(file);
    img.onload = function () {
      var canvas = $('demo-photo-canvas');
      var ctx = canvas.getContext('2d');
      var side = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      state.report.photo = true;
      $('demo-photo-preview').hidden = false;
    };
    img.src = url;
  });

  function renderSummary() {
    var r = state.report;
    var dl = $('demo-summary');
    dl.innerHTML = '';
    [['Tipo', typeLabel(r.type)], ['Distrito', r.zone], ['Descripción', r.desc || 'Sin descripción'], ['Foto', r.photo ? 'Sí, sin metadatos' : 'No'], ['Tus datos', 'Ninguno: el reporte es anónimo']].forEach(function (row) {
      dl.appendChild(el('dt', null, row[0]));
      dl.appendChild(el('dd', null, row[1]));
    });
  }

  $('demo-send').addEventListener('click', function () {
    var t = Date.now();
    state.sends = state.sends.filter(function (s) { return t - s < SEND_WINDOW_MS; });
    if (state.sends.length >= MAX_SENDS) {
      var err = $('demo-limit-error');
      err.textContent = 'Alcanzaste el límite de ' + MAX_SENDS + ' reportes en 24 horas desde este dispositivo. Así evitamos reportes falsos o masivos sin guardar tu identidad.';
      err.hidden = false;
      return;
    }
    state.sends.push(t);
    stopTimer();
    var seconds = Math.max(1, Math.round((t - state.startedAt) / 1000));
    var r = state.report;
    var item = { id: 'me' + t, district: r.zone, type: r.type, hour: new Date().getHours(), time: t, similar: 0, mine: true, pending: state.offline };
    reports.push(item);
    if (state.offline) {
      state.queue.push(item);
      $('demo-done-title').textContent = 'Reporte guardado en cola';
      $('demo-done-text').textContent = 'No hay conexión estable. Tu reporte quedó guardado en este celular y se enviará solo cuando vuelva la señal. Tiempo: ' + seconds + ' s.';
    } else {
      $('demo-done-title').textContent = 'Reporte enviado';
      $('demo-done-text').textContent = 'Listo en ' + seconds + ' segundos. Tu reporte ya suma al mapa de ' + r.zone + ' y nadie sabrá quién lo hizo.' + (seconds <= 30 ? ' Lo lograste en menos de 30 segundos.' : '');
      notifyNeighbors(item);
    }
    showStep(6);
    renderHome();
  });

  /* ---------- Mapa de calor (US11 a US18, US55) ---------- */
  function renderMap() {
    var box = $('demo-heatmap');
    var filter = $('demo-map-filter').value;
    box.innerHTML = '';
    DISTRICTS.forEach(function (d) {
      var count = countFor(d, 30);
      var lvl = levelOf(count);
      var b = el('button', 'heat-cell lvl-' + lvl.id);
      b.type = 'button';
      b.setAttribute('role', 'listitem');
      b.setAttribute('aria-label', d + ': ' + lvl.label);
      if (filter && filter !== d) { b.classList.add('is-dim'); }
      if (d === state.zone) { b.classList.add('is-mine'); }
      b.appendChild(el('span', 'heat-name', d));
      b.appendChild(el('span', 'heat-level', lvl.id === 'none' ? 'Sin datos' : lvl.label.replace('Riesgo ', '')));
      b.addEventListener('click', function () { showZone(d); });
      box.appendChild(b);
    });
    if (filter) { showZone(filter); } else if (state.zone) { showZone(state.zone); } // US14
  }

  function showZone(d) {
    var box = $('demo-zone-detail');
    box.innerHTML = '';
    var list = reports.filter(function (r) { return r.district === d && inLast(r, 30) && !r.pending; });
    var lvl = levelOf(list.length);
    box.appendChild(el('h4', 'zone-title', d + (d === state.zone ? ' (tu zona)' : '')));
    if (lvl.id === 'none') {
      box.appendChild(el('p', null, 'Aún no hay suficientes reportes en esta zona. Solo mostramos el nivel de riesgo cuando hay ' + MIN_REPORTS + ' reportes o más en 30 días, para evitar marcas falsas y proteger a quien reportó.'));
      return;
    }
    var recent = list.filter(function (r) { return inLast(r, 7); }).length;
    box.appendChild(el('p', null, lvl.label + ': ' + list.length + ' reportes en 30 días, ' + recent + ' en los últimos 7 días.'));
    var ul = el('ul', 'zone-types');
    TYPES.forEach(function (t) {
      var n = list.filter(function (r) { return r.type === t.id; }).length;
      ul.appendChild(el('li', null, t.label + ': ' + n));
    });
    box.appendChild(ul);
    box.appendChild(el('p', 'app-hint', 'Datos agregados por distrito. No se muestran direcciones ni negocios.'));
  }
  $('demo-map-filter').addEventListener('change', renderMap);

  /* ---------- Alertas (US19 a US24) ---------- */
  function inScope(district) {
    if (district === state.watchZone) { return true; }
    if (state.scope === 'all') { return true; }
    if (district === state.zone) { return true; }
    return state.scope === 'near' && neighborsOf(state.zone).indexOf(district) !== -1;
  }
  function addAlert(r, fromWatch) {
    state.alerts.unshift({ district: r.district, type: r.type, time: r.time, watch: fromWatch });
    renderBadge();
    if (state.view === 'alerts') { renderAlerts(); }
    if (Date.now() < state.silencedUntil) { return; }
    if (state.push) { toast('Alerta: ' + typeLabel(r.type).toLowerCase() + ' reportada en ' + r.district + '.'); }
  }
  function notifyNeighbors(r) {
    if (inScope(r.district) && !r.mine) { addAlert(r, r.district === state.watchZone); }
  }
  function seedAlerts() {
    state.alerts = [];
    reports.filter(function (r) { return inLast(r, 7) && !r.mine && inScope(r.district); })
      .sort(function (a, b) { return b.time - a.time; })
      .slice(0, 8)
      .forEach(function (r) { state.alerts.push({ district: r.district, type: r.type, time: r.time, watch: r.district === state.watchZone }); });
  }
  function renderBadge() {
    var n = Math.max(0, state.alerts.length - state.seenAlerts);
    var badge = $('demo-alert-badge');
    badge.hidden = n === 0;
    badge.textContent = n;
  }
  function renderAlerts() {
    var ul = $('demo-alert-list');
    ul.innerHTML = '';
    if (!state.alerts.length) {
      ul.appendChild(el('li', 'empty', 'No hay alertas recientes en tu zona.'));
      return;
    }
    state.alerts.forEach(function (a) {
      var li = el('li', 'alert-item');
      li.appendChild(el('strong', null, typeLabel(a.type)));
      li.appendChild(el('span', null, a.district + (a.watch ? ' (zona que evalúas)' : '') + ' · ' + weekLabel(a.time)));
      li.appendChild(el('small', null, 'Sin datos del negocio afectado.'));
      ul.appendChild(li);
    });
  }
  Array.prototype.forEach.call(root.querySelectorAll('input[name="demo-scope"]'), function (i) {
    i.addEventListener('change', function () { state.scope = this.value; seedAlerts(); renderAlerts(); });
  });
  $('demo-silence').addEventListener('change', function () {
    state.silencedUntil = this.checked ? Date.now() + 60 * 60 * 1000 : 0;
    toast(this.checked ? 'Alertas silenciadas por 1 hora. Seguirán guardándose en el historial.' : 'Alertas activadas de nuevo.');
  });
  $('demo-watch-zone').addEventListener('change', function () {
    state.watchZone = this.value;
    seedAlerts();
    renderAlerts();
    if (this.value) { toast('Recibirás alertas de ' + this.value + ' mientras la evalúas.'); }
  });
  $('demo-simulate-neighbor').addEventListener('click', function () {
    var pool = state.watchZone ? [state.watchZone] : [state.zone].concat(neighborsOf(state.zone));
    var r = {
      id: 'n' + Date.now(), district: pool[Math.floor(Math.random() * pool.length)],
      type: TYPES[Math.floor(Math.random() * TYPES.length)].id, hour: new Date().getHours(),
      time: Date.now(), similar: 0, mine: false
    };
    reports.push(r);
    if (inScope(r.district)) { addAlert(r, r.district === state.watchZone); } else { toast('Un vecino reportó en ' + r.district + ', fuera del alcance de tus alertas.'); }
  });

  /* ---------- Comunidad (US25 a US28) ---------- */
  function renderFeed() {
    var ul = $('demo-feed');
    var filter = $('demo-feed-filter').value;
    ul.innerHTML = '';
    var items = reports.filter(function (r) {
      return now - r.time >= DAY && inLast(r, 30) && (!filter || r.district === filter);
    }).sort(function (a, b) { return b.time - a.time; }).slice(0, 12);
    var mineWaiting = reports.filter(function (r) { return r.mine; }).length;
    if (mineWaiting) {
      ul.appendChild(el('li', 'feed-note', 'Tu reporte aparecerá en el feed dentro de 24 horas, sin la fecha exacta.'));
    }
    if (!items.length) {
      ul.appendChild(el('li', 'empty', 'No hay reportes recientes en esta zona.'));
      return;
    }
    items.forEach(function (r) {
      var li = el('li', 'feed-item');
      li.appendChild(el('strong', null, typeLabel(r.type)));
      li.appendChild(el('span', null, r.district + ' · ' + weekLabel(r.time)));
      var btn = el('button', 'feed-react');
      btn.type = 'button';
      var done = state.reacted[r.id];
      btn.setAttribute('aria-pressed', done ? 'true' : 'false');
      btn.textContent = 'Me pasó algo similar (' + (r.similar + (done ? 1 : 0)) + ')';
      btn.addEventListener('click', function () {
        state.reacted[r.id] = !state.reacted[r.id];
        renderFeed();
      });
      li.appendChild(btn);
      ul.appendChild(li);
    });
  }
  $('demo-feed-filter').addEventListener('change', renderFeed);

  /* ---------- Ajustes (US48 a US52, US08) ---------- */
  $('demo-settings-zone').addEventListener('change', function () {
    setZone(this.value);
    seedAlerts();
    toast('Zona de interés actualizada: ' + this.value + '.');
  });
  $('demo-push').addEventListener('change', function () {
    state.push = this.checked;
    write(STORE.push, this.checked ? 'on' : 'off');
  });
  $('demo-offline').addEventListener('change', function () {
    state.offline = this.checked;
    $('demo-wifi-icon').className = this.checked ? 'fa-solid fa-plane' : 'fa-solid fa-wifi';
    if (!this.checked && state.queue.length) {
      var n = state.queue.length;
      state.queue.forEach(function (r) { r.pending = false; r.time = Date.now(); });
      state.queue = [];
      toast(n === 1 ? 'Conexión recuperada: tu reporte pendiente se envió.' : 'Conexión recuperada: se enviaron ' + n + ' reportes pendientes.');
      renderHome();
    }
  });
  $('demo-clear').addEventListener('click', function () {
    remove(STORE.onboarded);
    remove(STORE.zone);
    remove(STORE.push);
    state.zone = 'Los Olivos';
    state.push = true;
    $('demo-push').checked = true;
    state.history = [];
    toast('Se borraron tus datos de este dispositivo.');
    showOnb(1);
    go('onboarding', true);
  });

  /* ---------- Panel para asociaciones (US29 a US36, US53) ---------- */
  var dashFails = 0;  // US53: 3 intentos fallidos bloquean 30 minutos
  var dashLock = 0;
  $('dash-login').addEventListener('submit', function (e) {
    e.preventDefault();
    var code = $('dash-code').value.trim().toUpperCase();
    var err = $('dash-code-error');
    var t = Date.now();
    if (dashLock > t) {
      err.textContent = 'Demasiados intentos. Vuelve a intentarlo en ' + Math.ceil((dashLock - t) / 60000) + ' minutos.';
      err.hidden = false;
      return;
    }
    if (!code) { err.textContent = 'Ingresa el código de tu asociación.'; err.hidden = false; return; }
    if (code !== DEMO_CODE) {
      dashFails += 1;
      if (dashFails >= 3) {
        dashFails = 0;
        dashLock = t + 30 * 60 * 1000;
        err.textContent = 'Fallaste 3 intentos. Por seguridad el acceso queda bloqueado 30 minutos.';
      } else {
        err.textContent = 'El código no es válido o venció. ' + (dashFails === 2 ? 'Te queda 1 intento.' : 'Te quedan ' + (3 - dashFails) + ' intentos.');
      }
      err.hidden = false;
      return;
    }
    dashFails = 0;
    err.hidden = true;
    $('dash-assoc').textContent = 'Asociación de Comerciantes de Los Olivos';
    $('dash-login').hidden = true;
    $('dash-body').hidden = false;
    renderDash();
    $('dash-zone').focus();
  });
  $('dash-logout').addEventListener('click', function () {
    $('dash-body').hidden = true;
    $('dash-login').hidden = false;
    $('dash-code').value = '';
  });
  $('dash-zone').addEventListener('change', function () { state.dashZone = this.value; renderDash(); });

  function bars(container, rows) {
    container.innerHTML = '';
    var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat([1]));
    rows.forEach(function (r) {
      var row = el('div', 'bar-row');
      row.appendChild(el('span', 'bar-label', r[0]));
      var track = el('span', 'bar-track');
      var fill = el('span', 'bar-fill');
      fill.style.width = Math.round((r[1] / max) * 100) + '%';
      track.appendChild(fill);
      row.appendChild(track);
      row.appendChild(el('span', 'bar-value', String(r[1])));
      container.appendChild(row);
    });
  }

  function dashData(zone) {
    var list = reports.filter(function (r) { return r.district === zone && !r.pending; });
    var last30 = list.filter(function (r) { return inLast(r, 30); });
    var prev30 = list.filter(function (r) { return !inLast(r, 30) && inLast(r, 60); });
    var byHour = HOURS.map(function (h) { return [h.label, last30.filter(function (r) { return r.hour >= h.from && r.hour < h.to; }).length]; });
    var byType = TYPES.map(function (t) { return [t.label, last30.filter(function (r) { return r.type === t.id; }).length]; });
    var weeks = [];
    for (var w = 7; w >= 0; w--) {
      var from = now - (w + 1) * 7 * DAY;
      var to = now - w * 7 * DAY;
      weeks.push(['S-' + w, list.filter(function (r) { return r.time > from && r.time <= to; }).length]);
    }
    return { last30: last30, prev30: prev30, byHour: byHour, byType: byType, weeks: weeks };
  }

  function renderDash() {
    var zone = state.dashZone;
    var d = dashData(zone);
    var kpis = $('dash-kpis');
    kpis.innerHTML = '';
    var top = d.byType.slice().sort(function (a, b) { return b[1] - a[1]; })[0];
    var peak = d.byHour.slice().sort(function (a, b) { return b[1] - a[1]; })[0];
    var diff = d.last30.length - d.prev30.length;
    [['Reportes en 30 días', String(d.last30.length)],
     ['Frente a los 30 días previos', (diff > 0 ? '+' : '') + diff],
     ['Tipo más frecuente', top[1] ? top[0] : 'Sin datos'],
     ['Horario de mayor riesgo', peak[1] ? peak[0] : 'Sin datos']].forEach(function (k) {
      var box = el('div', 'kpi');
      box.appendChild(el('span', 'kpi-value', k[1]));
      box.appendChild(el('span', 'kpi-label', k[0]));
      kpis.appendChild(box);
    });
    bars($('dash-hours'), d.byHour);
    bars($('dash-types'), d.byType);
    var cols = $('dash-weeks');
    cols.innerHTML = '';
    var max = Math.max.apply(null, d.weeks.map(function (w) { return w[1]; }).concat([1]));
    d.weeks.forEach(function (w, i) {
      var c = el('div', 'col');
      var bar = el('span', 'col-bar');
      bar.style.height = Math.round((w[1] / max) * 100) + '%';
      bar.setAttribute('title', w[1] + ' reportes');
      c.appendChild(el('span', 'col-value', String(w[1])));
      c.appendChild(bar);
      c.appendChild(el('span', 'col-label', i === d.weeks.length - 1 ? 'Actual' : w[0]));
      cols.appendChild(c);
    });
    var tbody = $('dash-compare').querySelector('tbody');
    tbody.innerHTML = '';
    [zone].concat(neighborsOf(zone)).forEach(function (z) {
      var n = countFor(z, 30);
      var tr = el('tr', z === zone ? 'is-current' : '');
      tr.appendChild(el('td', null, z + (z === zone ? ' (tu zona)' : '')));
      tr.appendChild(el('td', null, String(n)));
      tr.appendChild(el('td', null, levelOf(n).label));
      tbody.appendChild(tr);
    });
    if ($('dash-weekly').checked) { renderWeekly(); }
  }

  /* US32: exporta un CSV con datos agregados (sin datos de comerciantes) */
  $('dash-export').addEventListener('click', function () {
    var zone = state.dashZone;
    var d = dashData(zone);
    var lines = ['Vigía - Reporte agregado de ' + zone, 'Generado;' + new Date().toLocaleDateString('es-PE'), '', 'Indicador;Valor', 'Reportes en 30 días;' + d.last30.length, 'Reportes en los 30 días previos;' + d.prev30.length, '', 'Horario;Reportes'];
    d.byHour.forEach(function (r) { lines.push(r[0] + ';' + r[1]); });
    lines.push('', 'Tipo de incidente;Reportes');
    d.byType.forEach(function (r) { lines.push(r[0] + ';' + r[1]); });
    lines.push('', 'Distrito;Reportes en 30 días');
    [zone].concat(neighborsOf(zone)).forEach(function (z) { lines.push(z + ';' + countFor(z, 30)); });
    var blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'vigia-reporte-' + zone.toLowerCase().replace(/\s+/g, '-') + '.csv';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });

  /* US36: vista previa del resumen periódico */
  function renderWeekly() {
    var zone = state.dashZone;
    var d = dashData(zone);
    var last = d.weeks[d.weeks.length - 1][1];
    var before = d.weeks[d.weeks.length - 2][1];
    var box = $('dash-summary');
    box.hidden = false;
    box.innerHTML = '';
    box.appendChild(el('strong', null, 'Resumen semanal de ' + zone + ' (vista previa)'));
    box.appendChild(el('p', null, 'Esta semana hubo ' + last + ' reportes (' + (last >= before ? '+' : '') + (last - before) + ' frente a la semana anterior). Lo recibirás cada lunes sin tener que entrar al panel.'));
  }
  $('dash-weekly').addEventListener('change', function () {
    if (this.checked) { renderWeekly(); } else { $('dash-summary').hidden = true; }
  });

  /* ---------- Inicio ---------- */
  ['demo-onb-zone', 'demo-report-zone', 'demo-settings-zone', 'dash-zone'].forEach(function (id) { fillSelect($(id), false); });
  ['demo-map-filter', 'demo-watch-zone', 'demo-feed-filter'].forEach(function (id) { fillSelect($(id), true); });
  buildTypes();
  $('demo-onb-zone').value = state.zone;
  $('demo-settings-zone').value = state.zone;
  $('dash-zone').value = state.dashZone;
  $('demo-push').checked = state.push;
  seedAlerts();
  renderBadge();

  if (read(STORE.onboarded) === 'yes') {
    go('home', true);
  } else {
    showOnb(1);
    go('onboarding', true);
  }
}());
