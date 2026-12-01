/* Demo interactiva de Vigía (feature/demo-figma).
   Reproduce las pantallas del prototipo de Figma (01 a 30) dentro de un teléfono simulado.
   Todo ocurre en el navegador: no hay servidor ni almacenamiento. Nada se guarda
   (ni la zona ni las preferencias): al recargar la página la demo empieza de cero. */
(function () {
  'use strict';

  var app = document.getElementById('vg-app');
  if (!app) { return; }

  /* ================= Datos base ================= */
  var REGIONS = {
    'Lima Este': ['San Juan de Lurigancho', 'El Agustino', 'Lurigancho', 'Santa Anita', 'Ate'],
    'Lima Norte': ['Los Olivos', 'San Martín de Porres', 'Independencia', 'Comas'],
    'Lima Centro': ['Cercado de Lima', 'La Victoria', 'Rímac']
  };
  var SHORT = { 'San Juan de Lurigancho': 'SJL', 'San Martín de Porres': 'SMP' };
  var BASE = {
    'San Juan de Lurigancho': 14, 'El Agustino': 9, 'Lurigancho': 6, 'Santa Anita': 5, 'Ate': 8,
    'Los Olivos': 3, 'San Martín de Porres': 7, 'Independencia': 4, 'Comas': 11,
    'Cercado de Lima': 10, 'La Victoria': 12, 'Rímac': 6
  };
  /* Posición de cada distrito en el mapa esquemático de su zona (porcentajes) */
  var POS = {
    'San Juan de Lurigancho': [50, 46], 'El Agustino': [22, 78], 'Lurigancho': [80, 20], 'Santa Anita': [60, 84], 'Ate': [84, 62],
    'Los Olivos': [42, 48], 'San Martín de Porres': [22, 76], 'Independencia': [72, 40], 'Comas': [58, 14],
    'Cercado de Lima': [38, 50], 'La Victoria': [66, 78], 'Rímac': [60, 18]
  };
  var SECTOR_NAMES = {
    'El Agustino': ['Catalina Huanca', 'Villa Hermosa'], 'Lurigancho': ['Chosica', 'Huachipa'],
    'Santa Anita': ['Los Ficus', 'Cooperativa Universal'], 'Ate': ['Vitarte', 'Salamanca'],
    'Los Olivos': ['Pro', 'Villa Sol'], 'San Martín de Porres': ['Fiori', 'Palao'],
    'Independencia': ['Tahuantinsuyo', 'Ermitaño'], 'Comas': ['Collique', 'Retablo'],
    'Cercado de Lima': ['Barrios Altos', 'Mesa Redonda'], 'La Victoria': ['Gamarra', 'La Parada'],
    'Rímac': ['Ciudad y Campo', 'Flor de Amancaes']
  };
  var TYPES = [
    { id: 'call', label: 'Llamada de cobro de cupo' },
    { id: 'threat', label: 'Amenaza directa' },
    { id: 'flyer', label: 'Panfleto o nota amenazante' },
    { id: 'attack', label: 'Ataque a mi negocio' },
    { id: 'other', label: 'Otro' }
  ];
  var HOURS = ['Mañana (6 a. m. a 12 m.)', 'Tarde (12 m. a 6 p. m.)', 'Noche (6 p. m. a 6 a. m.)'];
  var MIN_REPORTS = 5;            // US55: umbral para mostrar una zona
  var MAX_SENDS = 3;              // US56: envíos por dispositivo cada 24 horas
  var DAY = 24 * 60 * 60 * 1000;
  var PANEL_CODE = 'SJL-4K7P';    // código de prueba del panel
  var MAX_TRIES = 3;              // US53: intentos antes del bloqueo
  var LOCK_MIN = 30;              // US53: minutos de bloqueo
  var ASSOC = 'Asociación de Comerciantes de Canto Grande';

  var ALL = [];
  Object.keys(REGIONS).forEach(function (r) { ALL = ALL.concat(REGIONS[r]); });
  function regionOf(d) {
    for (var r in REGIONS) { if (REGIONS[r].indexOf(d) !== -1) { return r; } }
    return '';
  }
  function short(d) { return SHORT[d] || d; }
  function typeIndex(id) { for (var i = 0; i < TYPES.length; i++) { if (TYPES[i].id === id) { return i; } } return 0; }
  function typeLabel(id) { return TYPES[typeIndex(id)].label; }

  /* Reparte n en partes enteras proporcionales a los pesos (resto mayor) */
  function split(n, w) {
    var sum = w.reduce(function (a, b) { return a + b; }, 0);
    var raw = w.map(function (x) { return n * x / sum; });
    var out = raw.map(Math.floor);
    var left = n - out.reduce(function (a, b) { return a + b; }, 0);
    raw.map(function (x, i) { return [x - Math.floor(x), i]; })
      .sort(function (a, b) { return b[0] - a[0]; })
      .slice(0, left).forEach(function (p) { out[p[1]] += 1; });
    return out;
  }

  var DATA = {};
  function buildData() {
    DATA = {};
    ALL.forEach(function (d) {
      var n = BASE[d];
      if (d === 'San Juan de Lurigancho') {
        DATA[d] = { total: 14, weeks: [2, 3, 6, 3], types: [6, 3, 5, 0, 0], hours: [7, 5, 2],
          sectors: [['Canto Grande', 6], ['Zárate', 5], ['Otros', 3]] };
        return;
      }
      var s = split(n, [5, 4, 3]);
      var names = SECTOR_NAMES[d];
      DATA[d] = { total: n, weeks: split(n, [2, 3, 4, 3]), types: split(n, [5, 3, 3, 1, 1]), hours: split(n, [5, 4, 2]),
        sectors: [[names[0], s[0]], [names[1], s[1]], ['Otros', s[2]]] };
    });
  }
  buildData();

  function level(d) {
    var n = DATA[d].total;
    if (n < MIN_REPORTS) { return { id: 'none', label: 'Datos insuficientes', short: 'Sin datos' }; }
    if (n >= 12) { return { id: 'high', label: 'Riesgo alto', short: 'Alto' }; }
    if (n >= 7) { return { id: 'mid', label: 'Riesgo medio', short: 'Medio' }; }
    return { id: 'low', label: 'Riesgo bajo', short: 'Bajo' };
  }

  var POSTS = [
    { d: 'San Juan de Lurigancho', t: 'call', w: 2, txt: 'Exigencia de pago semanal mediante llamada telefónica.', s: 4 },
    { d: 'San Juan de Lurigancho', t: 'flyer', w: 2, txt: 'Dejaron una nota escrita exigiendo comunicarse a un número.', s: 3 },
    { d: 'San Juan de Lurigancho', t: 'threat', w: 3, txt: 'Personas desconocidas rondando comercios de la cuadra.', s: 2 },
    { d: 'El Agustino', t: 'call', w: 1, txt: 'Llamadas desde números distintos pidiendo un pago por "protección".', s: 4 },
    { d: 'El Agustino', t: 'attack', w: 3, txt: 'Lanzaron un objeto contra la puerta de un local por la noche.', s: 1 },
    { d: 'Comas', t: 'flyer', w: 1, txt: 'Aparecieron panfletos con amenazas en varios puestos del mercado.', s: 6 },
    { d: 'Comas', t: 'call', w: 2, txt: 'Pedido de cupo semanal a mototaxistas y bodegas.', s: 3 },
    { d: 'La Victoria', t: 'threat', w: 1, txt: 'Advertencias verbales a comerciantes para que paguen una cuota.', s: 4 },
    { d: 'La Victoria', t: 'call', w: 2, txt: 'Mensajes de voz exigiendo un pago diario.', s: 2 },
    { d: 'San Martín de Porres', t: 'call', w: 1, txt: 'Llamada pidiendo un pago a cambio de "no tener problemas".', s: 2 },
    { d: 'Cercado de Lima', t: 'flyer', w: 2, txt: 'Nota amenazante dejada bajo la puerta de un taller.', s: 1 },
    { d: 'Ate', t: 'other', w: 2, txt: 'Seguimiento sospechoso a un repartidor de la zona.', s: 1 }
  ];

  /* ================= Fechas ================= */
  var MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
  var MONTHS_LONG = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function monday(weeksAgo) {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - 7 * (weeksAgo || 0));
    return d;
  }
  function dShort(d) { return d.getDate() + ' ' + MONTHS[d.getMonth()]; }
  function dLong(d) { return d.getDate() + ' de ' + MONTHS_LONG[d.getMonth()]; }
  function clock(t) {
    var d = new Date(t);
    var h = d.getHours();
    var m = ('0' + d.getMinutes()).slice(-2);
    return (h % 12 || 12) + ':' + m + (h < 12 ? ' a. m.' : ' p. m.');
  }
  function dayWord(t) {
    var a = new Date(); a.setHours(0, 0, 0, 0);
    var b = new Date(t); b.setHours(0, 0, 0, 0);
    var diff = Math.round((b - a) / DAY);
    return diff === 0 ? 'hoy' : (diff === 1 ? 'mañana' : 'el ' + dLong(b));
  }
  function weekRange() {
    var a = monday(0);
    var b = new Date(a.getTime() + 6 * DAY);
    return a.getMonth() === b.getMonth()
      ? 'Semana del ' + a.getDate() + ' al ' + dLong(b)
      : 'Semana del ' + dLong(a) + ' al ' + dLong(b);
  }

  /* ================= Estado ================= */
  /* Preferencias solo en memoria durante la visita: se pierden al recargar */
  var saved = {};
  var state;
  function freshState() {
    var zone = saved.zone || 'San Juan de Lurigancho';
    var alertOn = saved.alertOn || {};
    if (!saved.alertOn) { alertOn[zone] = true; alertOn['Los Olivos'] = true; }
    return {
      screen: saved.onboarded ? 'home' : 'splash',
      history: [],
      zone: zone,
      onbPick: zone,
      search: '',
      push: saved.push !== false,
      dark: false,
      cvd: 'none',
      scope: saved.scope || 'mine',
      alertOn: alertOn,
      silence: saved.silence || { on: false, hours: 8, until: 0 },
      offline: false,
      queue: [],
      sends: [],
      report: null,
      reportStart: 0,
      mapZone: zone,
      mapPeriod: 30,
      zoneView: zone,
      alerts: [
        { id: 1, kind: 'incident', d: 'San Juan de Lurigancho', t: 'call', title: 'Nuevo incidente reportado en tu zona', when: 'Hace 10 min', icon: 'alertCircle' },
        { id: 2, kind: 'assoc', d: 'San Juan de Lurigancho', t: '', title: 'Un comerciante se unió a tu asociación', when: 'Hace 45 min', icon: 'users' },
        { id: 3, kind: 'eval', d: 'Los Olivos', t: 'flyer', title: 'Nueva actividad en Los Olivos', when: 'Zona en evaluación · Hace 2 horas', icon: 'alertTri', warn: true },
        { id: 4, kind: 'mine', d: 'San Juan de Lurigancho', t: '', title: 'Tu reporte fue registrado y sumado a tu distrito', when: 'Ayer', icon: 'check' }
      ],
      alertView: 1,
      feedZone: zone,
      feedType: 'all',
      reacted: { 0: true },
      sheet: false,
      code: '',
      tries: 0,
      lockUntil: 0,
      panelOk: false,
      panelZone: 'San Juan de Lurigancho',
      panelPeriod: 30,
      weekly: !!saved.weekly
    };
  }
  state = freshState();
  applyA11y();

  function persist() {
    saved.zone = state.zone; saved.push = state.push; saved.scope = state.scope;
    saved.alertOn = state.alertOn; saved.silence = state.silence; saved.weekly = state.weekly;
  }

  /* ================= Utilidades de render ================= */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var P = {
    back: '<path d="m15 18-6-6 6-6"/>',
    chevR: '<path d="m9 18 6-6-6-6"/>',
    arrowR: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    alertTri: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    alertCircle: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8"/><path d="m16 7 3 3"/><path d="m13.5 9.5 2 2"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    chart: '<path d="M3 21h18"/><path d="M7 17v-5"/><path d="M12 17V7"/><path d="M17 17v-8"/>',
    calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    building: '<path d="M3 21h18"/><path d="M5 21V9l7-5 7 5v12"/><path d="M10 21v-5h4v5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
    caret: '<path d="m7 10 5 5 5-5"/>'
  };
  function ic(name, size, cls) {
    var s = size || 20;
    return '<svg class="vg-ic' + (cls ? ' ' + cls : '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + P[name] + '</svg>';
  }
  function checkDot(on) {
    return on
      ? '<span class="vg-radio is-on" aria-hidden="true">' + ic('check', 12) + '</span>'
      : '<span class="vg-radio" aria-hidden="true"></span>';
  }
  function header(title, sub, opts) {
    opts = opts || {};
    var back = opts.noBack ? '' : '<button type="button" class="vg-back" data-act="back" aria-label="Volver">' + ic('back', 18) + '</button>';
    return '<header class="vg-head">' + back +
      '<div><h3 class="vg-h-title" tabindex="-1">' + esc(title) + '</h3>' + (sub ? '<p class="vg-h-sub">' + esc(sub) + '</p>' : '') + '</div></header>';
  }
  function bigTitle(title, sub) {
    return '<header class="vg-head-big"><h3 class="vg-title-xl" tabindex="-1">' + esc(title) + '</h3>' + (sub ? '<p class="vg-h-sub">' + esc(sub) + '</p>' : '') + '</header>';
  }
  function progress(n) {
    var h = '<div class="vg-progress" role="progressbar" aria-label="Paso ' + n + ' de 4" aria-valuemin="1" aria-valuemax="4" aria-valuenow="' + n + '">';
    for (var i = 1; i <= 4; i++) { h += '<span class="' + (i <= n ? 'is-on' : '') + '"></span>'; }
    return h + '</div>';
  }
  function infoBox(text, icon, cls) {
    return '<div class="vg-info' + (cls ? ' ' + cls : '') + '">' + ic(icon || 'shield', 16) + '<p>' + text + '</p></div>';
  }
  function btn(label, act, kind, arg, extra) {
    return '<button type="button" class="vg-btn' + (kind ? ' vg-btn-' + kind : '') + '" data-act="' + act + '"' +
      (arg !== undefined ? ' data-arg="' + esc(arg) + '"' : '') + (extra || '') + '>' + label + '</button>';
  }
  function toggle(on, act, arg, label) {
    return '<button type="button" class="vg-switch" role="switch" aria-checked="' + (on ? 'true' : 'false') + '" aria-label="' + esc(label) + '" data-act="' + act + '"' +
      (arg !== undefined ? ' data-arg="' + esc(arg) + '"' : '') + '><span></span></button>';
  }
  function bar(label, value, unit, max, tone) {
    var pct = max ? Math.round(value / max * 100) : 0;
    return '<div class="vg-bar"><div class="vg-bar-top"><span>' + esc(label) + '</span><small>' + value + ' ' + unit + '</small></div>' +
      '<div class="vg-bar-track"><span class="' + (tone || '') + '" style="width:' + pct + '%"></span></div></div>';
  }
  function chipSelect(text, cls, id, options, value, label) {
    var opts = options.map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (o[0] === value ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
    }).join('');
    return '<label class="vg-chip ' + cls + '"><span>' + esc(text) + '</span>' + ic('caret', 12) +
      '<select data-change="' + id + '" aria-label="' + esc(label) + '">' + opts + '</select></label>';
  }
  function districtOptions(withAll) {
    var o = withAll ? [['all', 'Todos los distritos']] : [];
    return o.concat(ALL.map(function (d) { return [d, d]; }));
  }
  function remainingSends() {
    var t = Date.now();
    state.sends = state.sends.filter(function (s) { return t - s < DAY; });
    return MAX_SENDS - state.sends.length;
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  /* Tonos de barras como en el Figma: las dos primeras azul marino y el resto gris */
  function tone(i) { return i < 2 ? '' : 'is-soft'; }

  /* ================= Componentes ================= */
  var LOGO = '<svg viewBox="0 0 120 150" width="44" height="55" aria-hidden="true" focusable="false">' +
    '<path fill="#16355e" d="M60 4C31.3 4 8 27.3 8 56c0 37 52 90 52 90s52-53 52-90C112 27.3 88.7 4 60 4Z"/>' +
    '<path fill="#fafaf5" d="M17 56Q60 14 103 56Q60 98 17 56Z"/>' +
    '<circle fill="#16355e" cx="60" cy="56" r="18"/><circle fill="#f2c744" cx="60" cy="56" r="12"/></svg>';

  function norm(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

  /* Lista de distritos con buscador (pantallas 04, 08 y cambio de zona) */
  function listItems(mode) {
    var sel = mode === 'report' ? state.report.d : state.onbPick;
    var items;
    if (state.search.trim()) {
      var q = norm(state.search.trim());
      items = ALL.filter(function (d) { return norm(d).indexOf(q) !== -1 || norm(short(d)).indexOf(q) !== -1; });
    } else {
      var first = mode === 'report' ? state.zone : 'San Juan de Lurigancho';
      items = [first, 'Los Olivos', 'San Martín de Porres', 'Independencia', sel]
        .filter(function (d, i, a) { return a.indexOf(d) === i; }).slice(0, 5);
      if (items.indexOf(sel) === -1) { items[items.length - 1] = sel; }
    }
    if (!items.length) { return '<p class="vg-empty-line">No encontramos ese distrito. Prueba con otro nombre.</p>'; }
    return items.map(function (d) {
      var sub = mode === 'report' && d === state.zone ? 'Tu zona de interés' : regionOf(d);
      var on = d === sel;
      return '<button type="button" class="vg-opt' + (on ? ' is-on' : '') + '" data-act="pick" data-arg="' + esc(d) + '" aria-pressed="' + on + '">' +
        '<span class="vg-opt-text"><strong>' + esc(d) + '</strong><small>' + esc(sub) + '</small></span>' + checkDot(on) + '</button>';
    }).join('');
  }
  function districtPicker(mode) {
    return '<label class="vg-search">' + ic('search', 18) +
      '<input type="search" data-input="search" value="' + esc(state.search) + '" placeholder="Buscar distrito de Lima..." aria-label="Buscar distrito de Lima" autocomplete="off"></label>' +
      '<div class="vg-list" data-list="' + mode + '">' + listItems(mode) + '</div>';
  }

  var BLOCKS = [[6, 7, 28, 13], [40, 5, 22, 10], [70, 9, 24, 15], [6, 29, 20, 17], [32, 25, 30, 12], [70, 33, 24, 12],
    [6, 55, 28, 13], [40, 57, 22, 15], [70, 53, 24, 12], [10, 79, 28, 12], [44, 81, 24, 11], [74, 75, 20, 15]];
  function mapHTML(region, sel, mini) {
    var h = '<div class="vg-map' + (mini ? ' is-mini' : '') + '"' + (mini ? ' aria-hidden="true"' : '') + '>';
    BLOCKS.forEach(function (b) {
      h += '<span class="vg-block" style="left:' + b[0] + '%;top:' + b[1] + '%;width:' + b[2] + '%;height:' + b[3] + '%"></span>';
    });
    REGIONS[region].forEach(function (d) {
      var p = POS[d];
      var lv = level(d);
      if (d === sel) {
        h += '<span class="vg-ring" style="left:' + p[0] + '%;top:' + p[1] + '%"></span>';
        if (!mini) { h += '<span class="vg-map-label' + (p[1] < 40 ? ' is-below' : '') + '" style="left:' + Math.min(Math.max(p[0], 26), 74) + '%;top:' + p[1] + '%">' + esc(d) + '</span>'; }
      }
      var style = 'left:' + p[0] + '%;top:' + p[1] + '%';
      h += mini
        ? '<span class="vg-mk lvl-' + lv.id + '" style="' + style + '"></span>'
        : '<button type="button" class="vg-mk lvl-' + lv.id + (d === sel ? ' is-sel' : '') + '" style="' + style + '" data-act="mapPick" data-arg="' + esc(d) + '" aria-label="' + esc(d + ': ' + lv.label) + '"></button>';
    });
    if (!mini) { h += '<button type="button" class="vg-map-mine" data-act="mapMine">' + ic('pin', 14) + 'Mi zona</button>'; }
    return h + '</div>';
  }

  function alertCard(a) {
    var c = a.icon === 'alertTri' ? 'warn' : '';
    return '<button type="button" class="vg-alert' + (a.warn ? ' is-warn' : '') + '" data-act="openAlert" data-arg="' + a.id + '">' +
      '<span class="vg-alert-ic ' + c + '">' + ic(a.icon, 16) + '</span>' +
      '<span class="vg-alert-text"><strong>' + esc(a.title) + '</strong><small>' + esc(a.kind === 'incident' ? a.d + ' · ' + a.when : a.when) + '</small></span></button>';
  }
  function allowed(d) {
    if (state.scope === 'all') { return true; }
    if (state.alertOn[d]) { return true; }
    return state.scope === 'near' && state.alertOn[state.zone] && regionOf(d) === regionOf(state.zone);
  }
  function visibleAlerts() { return state.alerts.filter(function (a) { return allowed(a.d); }); }
  function silencedNow() { return state.silence.on && state.silence.until > Date.now(); }
  function silenceText() {
    return 'Silenciadas hasta ' + dayWord(state.silence.until) + ' a las ' + clock(state.silence.until);
  }

  /* Datos del panel según el periodo elegido (30 o 7 días) */
  function panelData(d, days) {
    var x = DATA[d];
    if (days === 30) { return x; }
    var n = x.weeks[3];
    return { total: n, weeks: x.weeks, types: split(n, x.types.map(function (v) { return v || 0.0001; })),
      hours: split(n, x.hours.map(function (v) { return v || 0.0001; })), sectors: x.sectors.map(function (s, i) { return [s[0], split(n, x.sectors.map(function (q) { return q[1] || 0.0001; }))[i]]; }) };
  }
  function topTypes(types, k) {
    return types.map(function (v, i) { return [TYPES[i].label, v]; })
      .filter(function (r) { return r[1] > 0; })
      .sort(function (a, b) { return b[1] - a[1]; }).slice(0, k);
  }
  function sectorsOf(x) {
    var named = [];
    var rest = 0;
    x.sectors.forEach(function (s) {
      if (s[0] !== 'Otros' && s[1] >= MIN_REPORTS) { named.push(s); } else { rest += s[1]; }
    });
    return { named: named, rest: rest };
  }

  /* ================= Pantallas ================= */
  var S = {};

  S.splash = function () {
    return { cls: 'vg-navy vg-splash', body:
      '<button type="button" class="vg-splash-tap" data-act="splash" aria-label="Entrar a Vigía">' +
      '<span class="vg-logo-tile">' + LOGO + '</span><span class="vg-splash-name">Vigía</span>' +
      '<span class="vg-splash-tag">Reporta extorsión, protege tu negocio</span></button>',
      actions: '<p class="vg-splash-foot">100% anónimo · Sin cuenta</p>' };
  };

  function onbTop(n) {
    return '<div class="vg-onb-top"><span>Paso ' + n + ' de 3</span><button type="button" class="vg-pill-btn" data-act="skip">Saltar</button></div>';
  }
  function dots(n) {
    var h = '<div class="vg-dots" aria-hidden="true">';
    for (var i = 1; i <= 3; i++) { h += '<span class="' + (i === n ? 'is-on' : '') + '"></span>'; }
    return h + '</div>';
  }
  S.onb1 = function () {
    return { body: onbTop(1) +
      '<div class="vg-illu" aria-hidden="true"><span class="vg-illu-phone"><span class="vg-illu-check">' + ic('check', 22) + '</span></span></div>' +
      '<h3 class="vg-title-lg" tabindex="-1">Reporta en segundos, sin dar tu nombre</h3>' +
      '<p class="vg-text">Denuncia extorsión de forma 100% anónima, en menos de 30 segundos, sin compartir tu nombre ni tus datos personales.</p>' + dots(1),
      actions: btn('Siguiente', 'onbNext', 'primary', 2) };
  };
  S.onb2 = function () {
    return { body: onbTop(2) +
      '<div class="vg-illu" aria-hidden="true"><span class="vg-radar"><span></span><span></span><span class="vg-radar-c"></span>' +
      '<i class="r1"></i><i class="r2"></i><i class="r3"></i></span></div>' +
      '<h3 class="vg-title-lg" tabindex="-1">Ubica el riesgo cerca de ti</h3>' +
      '<p class="vg-text">Mira un mapa de calor por distrito y recibe alertas si hay incidentes en tu zona.</p>' + dots(2),
      actions: btn('Siguiente', 'onbNext', 'primary', 3) };
  };
  S.onb3 = function () {
    return { body: onbTop(3) +
      '<h3 class="vg-title-lg" tabindex="-1">Elige tu zona de interés</h3>' +
      '<p class="vg-text">Configúrala una sola vez para centrar el mapa y tus alertas. Sin GPS ni cuenta.</p>' +
      infoBox('Solo guardamos tu distrito en este dispositivo.') + districtPicker('onb'),
      actions: dots(3) + btn('Guardar zona y empezar', 'onbSave', 'primary') + '<p class="vg-foot-note">Esta introducción solo se muestra la primera vez.</p>' };
  };

  S.home = function () {
    var x = DATA[state.zone];
    var warn = x.total < MIN_REPORTS
      ? '<div class="vg-warn-card">' + ic('info', 18) + '<p><strong>Aún no hay datos suficientes en tu zona</strong><small>Mostramos el riesgo desde 5 reportes en 30 días.</small></p></div>'
      : '<div class="vg-warn-card">' + ic('alertTri', 18) + '<p><strong>' + plural(x.weeks[3], 'incidente reportado', 'incidentes reportados') + ' esta semana</strong><small>En tu zona: ' + esc(state.zone) + '</small></p></div>';
    var pending = state.queue.length
      ? '<div class="vg-pending">' + ic('clock', 16) + '<p>' + plural(state.queue.length, 'reporte pendiente', 'reportes pendientes') + ' de envío. Se enviará solo cuando vuelva la conexión.</p></div>'
      : '';
    var al = visibleAlerts().slice(0, 2);
    return { nav: 'home', cls: 'vg-home', body:
      '<div class="vg-home-head"><div><p>Hola,</p><h3 class="vg-home-title" tabindex="-1">Reporta y mantente informado</h3></div>' +
      '<button type="button" class="vg-gear" data-act="go" data-arg="settings" aria-label="Ajustes">' + ic('gear', 18) + '</button></div>' +
      '<div class="vg-home-body">' + warn + pending +
      '<button type="button" class="vg-btn vg-btn-primary vg-btn-report" data-act="startReport">' + ic('plus', 16) + 'Reportar incidente</button>' +
      '<div class="vg-sec-head"><h4>Mapa de calor</h4><button type="button" class="vg-link" data-act="tab" data-arg="map">Ver mapa ' + ic('arrowR', 14) + '</button></div>' +
      '<button type="button" class="vg-mini-map" data-act="tab" data-arg="map" aria-label="Abrir el mapa de calor">' + mapHTML(regionOf(state.zone), state.zone, true) + '</button>' +
      '<div class="vg-sec-head"><h4>Alertas recientes</h4><button type="button" class="vg-link" data-act="tab" data-arg="alerts">Ver todas ' + ic('arrowR', 14) + '</button></div>' +
      (al.length ? al.map(alertCard).join('') : '<p class="vg-empty-line">No hay alertas recientes en tu zona.</p>') +
      '<button type="button" class="vg-link vg-link-center" data-act="panel">' + ic('users', 16) + '¿Eres dirigente? Acceso para asociaciones</button></div>' };
  };

  function reportHead(n) { return header('Nuevo reporte', 'Paso ' + n + ' de 4') + progress(n); }

  S.notice = function () {
    var checks = ['No pedimos nombre, DNI, teléfono ni cuenta.', 'Solo registramos el distrito, nunca tu ubicación exacta.',
      'Quitamos de tus fotos el GPS, la fecha y el modelo de celular.', 'Toma menos de 30 segundos.'];
    return { body: header('Nuevo reporte', 'Antes de empezar') +
      '<div class="vg-hero-ic">' + ic('shield', 26) + '</div>' +
      '<h3 class="vg-title-lg vg-center">Tu reporte es 100% anónimo</h3>' +
      '<p class="vg-text vg-center">Así protegemos tu identidad y la de tu negocio:</p>' +
      '<ul class="vg-checks">' + checks.map(function (c) { return '<li><span class="vg-radio is-on" aria-hidden="true">' + ic('check', 12) + '</span>' + c + '</li>'; }).join('') + '</ul>',
      actions: btn('Entendido, empezar', 'go', 'primary', 'rep1') + '<p class="vg-foot-note">Puedes cancelar en cualquier momento.</p>' };
  };
  S.rep1 = function () {
    var r = state.report;
    return { body: reportHead(1) + '<h3 class="vg-title-md">¿Qué tipo de incidente quieres reportar?</h3>' +
      '<div class="vg-list" role="radiogroup" aria-label="Tipo de incidente">' + TYPES.map(function (t) {
        var on = r.t === t.id;
        return '<button type="button" class="vg-opt vg-opt-sm' + (on ? ' is-on' : '') + '" role="radio" aria-checked="' + on + '" data-act="pickType" data-arg="' + t.id + '"><span class="vg-opt-text"><strong>' + t.label + '</strong></span>' + checkDot(on) + '</button>';
      }).join('') + '</div>' +
      (r.err ? '<p class="vg-error" role="alert">' + ic('info', 14) + 'Elige el tipo de incidente para continuar.</p>' : ''),
      actions: btn('Siguiente', 'repNext', 'primary', 2) + '<p class="vg-foot-note">Tu reporte es 100% anónimo</p>' };
  };
  S.rep2 = function () {
    return { body: reportHead(2) + '<h3 class="vg-title-md">¿En qué distrito ocurrió?</h3>' + districtPicker('report') +
      infoBox('Solo se registra el distrito. Nunca tu ubicación exacta ni la de tu negocio.'),
      actions: btn('Siguiente', 'repNext', 'primary', 3) };
  };
  S.rep3 = function () {
    var r = state.report;
    var drop = r.photo
      ? '<div class="vg-photo"><img src="' + r.photo + '" alt="Vista previa de la foto adjunta, sin metadatos" width="64" height="64">' +
        '<p><strong>Foto lista</strong><small>Metadatos eliminados en tu celular: ubicación GPS, fecha y modelo del teléfono.</small></p>' +
        '<button type="button" class="vg-link" data-act="removePhoto">Quitar</button></div>'
      : '<label class="vg-drop">' + ic('image', 22) + '<span>Toca para tomar o elegir una foto</span><input type="file" accept="image/*" data-change="photo" class="vg-file"></label>';
    return { body: reportHead(3) + '<h3 class="vg-title-md">Cuéntanos qué pasó (opcional)</h3>' +
      '<textarea class="vg-textarea" data-input="desc" rows="4" maxlength="280" aria-label="Descripción opcional" placeholder="Escribe brevemente lo sucedido, sin incluir tu nombre ni datos personales.">' + esc(r.desc) + '</textarea>' +
      '<p class="vg-small">No pedimos tu nombre, DNI ni foto de tu rostro en ningún momento.</p>' +
      '<p class="vg-label">Adjuntar foto (opcional)</p>' + drop +
      infoBox('Antes de enviarla, quitamos de la foto la ubicación GPS, la fecha y el modelo de tu celular.', 'shield', 'is-yellow'),
      actions: btn('Siguiente', 'repNext', 'primary', 4) };
  };
  S.rep4 = function () {
    var r = state.report;
    var left = remainingSends();
    return { body: reportHead(4) + '<h3 class="vg-title-md">Revisa tu reporte</h3>' +
      '<div class="vg-summary"><div class="vg-summary-head"><span>Resumen</span><button type="button" class="vg-link" data-act="go" data-arg="rep1">Editar</button></div>' +
      '<dl><dt>Categoría</dt><dd>' + esc(typeLabel(r.t)) + '</dd><dt>Distrito</dt><dd>' + esc(r.d) + '</dd>' +
      '<dt>Descripción</dt><dd>' + (r.desc ? esc(r.desc) : 'Sin descripción') + '</dd>' +
      '<dt>Foto</dt><dd>' + (r.photo ? '1 foto, sin GPS, fecha ni modelo de celular' : 'Sin foto') + '</dd></dl></div>' +
      '<p class="vg-small">Este reporte se enviará sin ningún dato que te identifique.</p>' +
      infoBox('Te quedan ' + left + ' de ' + MAX_SENDS + ' reportes en las próximas 24 horas.', 'info'),
      actions: btn('Enviar reporte anónimo', 'send', 'primary') };
  };
  S.sent = function () {
    return { cls: 'vg-navy vg-center-screen', body:
      '<div class="vg-done"><span class="vg-done-ic">' + ic('check', 28) + '</span><h3 class="vg-title-lg" tabindex="-1">¡Reporte enviado!</h3>' +
      '<p>Tu reporte anónimo fue registrado. Se suma a las estadísticas de tu distrito y lo verá tu asociación de comerciantes como dato agregado.</p>' +
      '<p class="vg-done-left">Te quedan ' + remainingSends() + ' de ' + MAX_SENDS + ' reportes hoy.</p></div>',
      actions: btn('Volver al inicio', 'tab', 'white', 'home') };
  };
  S.queued = function () {
    var q = state.queue[state.queue.length - 1] || state.lastQueued;
    return { body: header('Nuevo reporte', 'Modo sin conexión') +
      '<div class="vg-hero-ic">' + ic('clock', 26) + '</div>' +
      '<h3 class="vg-title-lg vg-center">Reporte guardado en cola</h3>' +
      '<p class="vg-text vg-center">No detectamos conexión estable. Tu reporte quedó guardado en este celular y se enviará solo cuando vuelva tu señal.</p>' +
      '<div class="vg-summary is-pending"><span class="vg-pill vg-pill-yellow">' + (state.queue.length ? 'Pendiente de envío' : 'Enviado') + '</span>' +
      '<dl><dt>Categoría</dt><dd>' + esc(typeLabel(q.t)) + '</dd><dt>Distrito</dt><dd>' + esc(q.d) + '</dd>' +
      '<dt>Privacidad</dt><dd>100% anónimo, sin datos personales</dd></dl></div>' +
      infoBox('Puedes cerrar la app con tranquilidad; tu reporte no se perderá.', 'info', 'is-outline'),
      actions: btn('Volver al inicio', 'tab', 'primary', 'home') + btn('Reintentar envío ahora', 'retry', 'outline') };
  };
  S.limit = function () {
    var next = state.sends.length ? state.sends[0] + DAY : Date.now() + DAY;
    var bars = '';
    for (var i = 0; i < MAX_SENDS; i++) { bars += '<span class="' + (i < state.sends.length ? 'is-on' : '') + '"></span>'; }
    return { body: header('Nuevo reporte') +
      '<div class="vg-hero-ic">' + ic('clock', 26) + '</div>' +
      '<h3 class="vg-title-lg vg-center">Llegaste al límite de hoy</h3>' +
      '<p class="vg-text vg-center">Para evitar reportes falsos, cada celular puede enviar hasta ' + MAX_SENDS + ' reportes cada 24 horas. Podrás reportar de nuevo ' + dayWord(next) + ' a las ' + clock(next) + '</p>' +
      '<div class="vg-quota"><div><span>Reportes enviados</span><strong>' + state.sends.length + ' de ' + MAX_SENDS + '</strong></div><div class="vg-quota-bars">' + bars + '</div></div>' +
      '<div class="vg-info is-yellow">' + ic('phone', 16) + '<p>¿Es una emergencia? Llama a la Policía al 105. No necesitas la app para eso.</p></div>',
      actions: btn('Volver al inicio', 'tab', 'primary', 'home') + '<a class="vg-btn vg-btn-outline" href="tel:105">Llamar al 105</a>' };
  };

  S.map = function () {
    var d = state.mapZone;
    var x = DATA[d];
    var lv = level(d);
    var n = state.mapPeriod === 30 ? x.total : x.weeks[3];
    var sum = lv.id === 'none'
      ? 'Aún no hay suficientes reportes. Toca para ver más.'
      : n + ' reportes (' + state.mapPeriod + ' días) · ' + lv.label + '. Toca una zona para ver su detalle.';
    return { nav: 'map', body:
      '<div class="vg-head-row"><h3 class="vg-title-xl" tabindex="-1">Mapa de calor</h3><span class="vg-pill vg-pill-soft"><i class="vg-dot"></i>Hace 5 min</span></div>' +
      '<div class="vg-chips">' + chipSelect((d === state.zone ? 'Mi zona: ' : 'Zona: ') + short(d), 'is-navy', 'mapZone', districtOptions(false), d, 'Distrito del mapa') +
      chipSelect('Últimos ' + state.mapPeriod + ' días', '', 'mapPeriod', [['30', 'Últimos 30 días'], ['7', 'Últimos 7 días']], String(state.mapPeriod), 'Periodo') + '</div>' +
      mapHTML(regionOf(d), d, false) +
      '<div class="vg-legend"><span><i class="lvl-high"></i>Alto</span><span><i class="lvl-mid"></i>Medio</span><span><i class="lvl-low"></i>Bajo</span><small>Solo datos agregados</small></div>' +
      '<button type="button" class="vg-row-card" data-act="openZone" data-arg="' + esc(d) + '"><span><strong>' + (d === state.zone ? 'Tu zona: ' : '') + esc(d) + '</strong><small>' + sum + '</small></span>' + ic('chevR', 18) + '</button>' };
  };

  function alertsButton(d) {
    return state.alertOn[d]
      ? '<button type="button" class="vg-btn vg-btn-outline" data-act="alertsOff" data-arg="' + esc(d) + '" aria-pressed="true">' + ic('check', 16) + 'Alertas activadas en esta zona</button>'
      : btn('Activar alertas en esta zona', 'alertsOn', 'primary', d);
  }
  S.zone = function () {
    var d = state.zoneView;
    var x = DATA[d];
    var lv = level(d);
    var top = '<div class="vg-zone-map">' + mapHTML(regionOf(d), d, true) + '</div>';
    var close = '<button type="button" class="vg-close" data-act="back" aria-label="Cerrar">' + ic('x', 16) + '</button>';
    if (lv.id === 'none') {
      return { cls: 'vg-sheet-screen', body: top + '<div class="vg-sheet-body"><div class="vg-sheet-head"><div><h3 class="vg-title-lg" tabindex="-1">' + esc(d) + '</h3><span class="vg-pill vg-pill-soft">Datos insuficientes</span></div>' + close + '</div>' +
        '<div class="vg-empty"><span class="vg-empty-ic">' + ic('info', 26) + '</span><h4>Aún no hay suficientes reportes en esta zona</h4>' +
        '<p>Mostramos una zona solo cuando tiene ' + MIN_REPORTS + ' reportes o más en 30 días, para que nadie pueda identificar a quién reportó.</p></div></div>',
        actions: alertsButton(d) + btn('Volver al mapa', 'back', 'outline') };
    }
    var tt = topTypes(x.types, 3);
    var max = tt.length ? tt[0][1] : 1;
    return { cls: 'vg-sheet-screen', body: top + '<div class="vg-sheet-body"><span class="vg-handle" aria-hidden="true"></span>' +
      '<div class="vg-sheet-head"><div><h3 class="vg-title-lg" tabindex="-1">' + esc(d) + '</h3><span class="vg-pill ' + (lv.id === 'high' ? 'vg-pill-yellow' : 'vg-pill-soft') + '">' + lv.label + '</span></div>' + close + '</div>' +
      '<div class="vg-stats vg-stats-2"><div><strong>' + x.total + '</strong><small>Reportes en 30 días</small></div><div><strong>+' + x.weeks[3] + '</strong><small>Esta semana</small></div></div>' +
      infoBox('Datos agregados (mín. 5 reportes por zona). Nunca se muestran nombres ni direcciones de negocios.', 'shield', 'is-outline') +
      '<h4 class="vg-h4">Tipos de incidente más frecuentes</h4>' +
      tt.map(function (r, i) { return bar(r[0], r[1], 'reportes', max, tone(i)); }).join('') + '</div>',
      actions: alertsButton(d) };
  };

  S.alerts = function () {
    var list = visibleAlerts();
    if (!list.length) {
      return { nav: 'alerts', body: bigTitle('Alertas') +
        '<div class="vg-empty"><span class="vg-empty-ic">' + ic('bell', 26) + '</span><h4>No hay alertas recientes en tu zona</h4>' +
        '<p>Te avisaremos apenas se publique un nuevo reporte en ' + esc(state.zone) + '.</p>' + btn('Ir al mapa de calor', 'tab', 'outline', 'map') +
        '<button type="button" class="vg-link vg-link-center" data-act="go" data-arg="alertcfg">Configurar alertas</button></div>' };
    }
    return { nav: 'alerts', body: bigTitle('Alertas') +
      (silencedNow() ? infoBox(silenceText() + '. Siguen guardándose aquí.', 'bell') : '') +
      list.map(alertCard).join('') +
      '<button type="button" class="vg-link vg-link-center" data-act="go" data-arg="alertcfg">Configurar alertas</button>' };
  };
  S.alert = function () {
    var a = state.alerts.filter(function (q) { return q.id === state.alertView; })[0] || state.alerts[0];
    var x = DATA[a.d];
    var lv = level(a.d);
    var pill = a.t ? typeLabel(a.t) : (a.kind === 'assoc' ? 'Asociación' : 'Tu reporte');
    var rows = '<dt>Distrito</dt><dd>' + esc(a.d) + '</dd>' +
      (a.t ? '<dt>Tipo</dt><dd>' + esc(typeLabel(a.t)) + '</dd>' : '') +
      '<dt>Reportes similares esta semana</dt><dd>' + x.weeks[3] + '</dd>' +
      '<dt>Nivel de riesgo de la zona</dt><dd>' + lv.short + '</dd>';
    return { body: header('Detalle de alerta') + '<span class="vg-pill vg-pill-navy">' + esc(pill) + '</span>' +
      '<h3 class="vg-title-lg">' + esc(a.title) + '</h3><p class="vg-small">' + esc(a.d + ' · ' + a.when.replace('Zona en evaluación · ', '')) + '</p>' +
      '<dl class="vg-table">' + rows + '</dl>' +
      '<div class="vg-alert-map">' + mapHTML(regionOf(a.d), a.d, true) + '</div>' +
      infoBox('Sin nombre ni dirección de ningún negocio. Solo mostramos el distrito.'),
      actions: btn('Ver en el mapa', 'mapOf', 'primary', a.d) + btn(silencedNow() ? 'Alertas silenciadas' : 'Silenciar alertas 2 h', 'silence2', 'outline') };
  };
  S.alertcfg = function () {
    var ds = Object.keys(state.alertOn);
    if (ds.indexOf(state.zone) === -1) { ds.unshift(state.zone); } else { ds.splice(ds.indexOf(state.zone), 1); ds.unshift(state.zone); }
    var rest = ALL.filter(function (d) { return ds.indexOf(d) === -1; });
    var seg = [['mine', 'Mi distrito'], ['near', 'Vecinos'], ['all', 'Toda Lima']].map(function (s) {
      return '<button type="button" class="' + (state.scope === s[0] ? 'is-on' : '') + '" aria-pressed="' + (state.scope === s[0]) + '" data-act="scope" data-arg="' + s[0] + '">' + s[1] + '</button>';
    }).join('');
    var sil = state.silence;
    var chips = sil.on ? '<div class="vg-seg vg-seg-chips">' + [2, 8, 24].map(function (h) {
      return '<button type="button" class="' + (sil.hours === h ? 'is-yellow' : '') + '" aria-pressed="' + (sil.hours === h) + '" data-act="silHours" data-arg="' + h + '">' + h + ' horas</button>';
    }).join('') + '</div><p class="vg-sil-note">' + silenceText() + '</p>' : '';
    return { body: header('Configuración de alertas') +
      '<h4 class="vg-h4">Alcance</h4><p class="vg-small">Recibe alertas por distrito, sin usar tu ubicación exacta.</p>' +
      '<div class="vg-seg" role="group" aria-label="Alcance de las alertas">' + seg + '</div>' +
      '<h4 class="vg-h4">Distritos con alertas activas</h4>' +
      ds.map(function (d) {
        return '<div class="vg-set-row"><span><strong>' + esc(d) + '</strong><small>' + (d === state.zone ? 'Mi zona principal' : 'Zona en evaluación') + '</small></span>' + toggle(!!state.alertOn[d], 'alertToggle', d, 'Alertas de ' + d) + '</div>';
      }).join('') +
      (rest.length ? '<label class="vg-dashed">+ Activar alertas para otro distrito<select data-change="addAlert" aria-label="Activar alertas para otro distrito"><option value="">Elige un distrito</option>' +
        rest.map(function (d) { return '<option value="' + esc(d) + '">' + esc(d) + '</option>'; }).join('') + '</select></label>' : '') +
      '<div class="vg-set-card"><div class="vg-set-row is-flat"><span><strong>Silenciar temporalmente</strong><small>Pausa las notificaciones sin perder el historial</small></span>' +
      toggle(sil.on, 'silence', undefined, 'Silenciar temporalmente') + '</div>' + chips + '</div>',
      actions: btn('Guardar preferencias', 'saveAlerts', 'primary') };
  };

  S.community = function () {
    var items = POSTS.map(function (p, i) { p.i = i; return p; }).filter(function (p) {
      return (state.feedZone === 'all' || p.d === state.feedZone) && (state.feedType === 'all' || p.t === state.feedType);
    });
    var chips = '<div class="vg-chips">' +
      chipSelect('Distrito: ' + (state.feedZone === 'all' ? 'Todos' : short(state.feedZone)), 'is-navy', 'feedZone', districtOptions(true), state.feedZone, 'Distrito del feed') +
      chipSelect('Tipo: ' + (state.feedType === 'all' ? 'Todos' : typeLabel(state.feedType)), '', 'feedType', [['all', 'Todos los tipos']].concat(TYPES.map(function (t) { return [t.id, t.label]; })), state.feedType, 'Tipo de incidente') + '</div>';
    var head = bigTitle('Comunidad', 'Feed anónimo de reportes recientes') + chips;
    if (!items.length) {
      var where = state.feedZone === 'all' ? 'Lima' : state.feedZone;
      return { nav: 'community', body: head + '<div class="vg-empty"><span class="vg-empty-ic">' + ic('users', 26) + '</span><h4>No hay reportes recientes en ' + esc(where) + '</h4>' +
        '<p>Es una buena señal. La actividad aparecerá aquí apenas se publique, siempre con 24 h de retraso.</p>' + btn('Ver otro distrito', 'feedOther', 'outline') + '</div>' };
    }
    return { nav: 'community', body: head + infoBox('Se publican con 24 h de retraso como mínimo y sin datos de negocios.', 'clock') +
      items.map(function (p) {
        var on = !!state.reacted[p.i];
        return '<article class="vg-post"><div class="vg-post-top"><span class="vg-pill vg-pill-navy">' + esc(typeLabel(p.t)) + '</span><small>Semana del ' + dShort(monday(p.w)) + '</small></div>' +
          '<h4>' + esc(p.d) + ' (zona aproximada)</h4><p>' + esc(p.txt) + '</p>' +
          '<button type="button" class="vg-react' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" data-act="react" data-arg="' + p.i + '">Me pasó algo similar · ' + (p.s + (on ? 1 : 0)) + '</button></article>';
      }).join('') };
  };

  var CVD = [['none', 'Ninguno'], ['protan', 'Protanopía'], ['deutan', 'Deuteranopía'], ['tritan', 'Tritanopía']];
  function applyA11y() {
    var ph = document.getElementById('vg-phone');
    if (!ph) { return; }
    ph.setAttribute('data-vg-theme', state.dark ? 'dark' : 'light');
    ph.setAttribute('data-cvd', state.cvd);
  }

  S.settings = function () {
    var n = Object.keys(state.alertOn).filter(function (d) { return state.alertOn[d]; }).length;
    var scope = { mine: 'Mi distrito', near: 'Vecinos', all: 'Toda Lima' }[state.scope];
    return { body: header('Ajustes') +
      '<div class="vg-device-card">' + ic('shield', 18) + '<p><strong>Guardado solo en tu dispositivo</strong><small>Tus preferencias y tu zona no se guardan en ningún servidor ni se vinculan a una cuenta.</small></p></div>' +
      '<h4 class="vg-h4">Preferencias</h4>' +
      '<div class="vg-set-row"><span><small>Zona de interés</small><strong>' + esc(state.zone) + '</strong></span><button type="button" class="vg-pill-btn is-outline" data-act="changeZone">Cambiar</button></div>' +
      '<div class="vg-set-row"><span><strong>Notificaciones push</strong><small>Alertas de nuevos reportes en tu zona</small></span>' + toggle(state.push, 'push', undefined, 'Notificaciones push') + '</div>' +
      '<button type="button" class="vg-set-row" data-act="go" data-arg="alertcfg"><span><strong>Alcance y silencio de alertas</strong><small>' + scope + ' · ' + plural(n, 'distrito activo', 'distritos activos') + '</small></span>' + ic('chevR', 18) + '</button>' +
      '<h4 class="vg-h4">Accesibilidad</h4>' +
      '<div class="vg-set-row"><span><strong>Modo oscuro</strong><small>Fondo azul noche para usar la app de noche</small></span>' + toggle(state.dark, 'dark', undefined, 'Modo oscuro') + '</div>' +
      '<div class="vg-set-row is-col"><span><strong>Modo para daltonismo</strong><small>Ajusta los colores y marca los niveles del mapa con letras</small></span>' +
      '<div class="vg-seg is-4" role="group" aria-label="Modo para daltonismo">' + CVD.map(function (o) {
        return '<button type="button" class="' + (state.cvd === o[0] ? 'is-on' : '') + '" aria-pressed="' + (state.cvd === o[0]) + '" data-act="cvd" data-arg="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div>' +
      '<p class="vg-a11y-note">Protanopía: no distingue el rojo · Deuteranopía: el verde · Tritanopía: el azul y el amarillo</p></div>' +
      '<h4 class="vg-h4">Asociación</h4>' +
      '<button type="button" class="vg-set-row" data-act="panel">' + ic('building', 18, 'vg-row-ic') + '<span><strong>Soy dirigente de una asociación</strong><small>Entra al panel con el código de tu asociación</small></span>' + ic('chevR', 18) + '</button>' +
      '<h4 class="vg-h4">Datos locales</h4>' +
      '<div class="vg-danger"><strong>Borrar datos locales</strong><p>Elimina tu zona, preferencias e historial de este celular.</p>' +
      '<button type="button" class="vg-btn vg-btn-yellow" data-act="askDelete">' + ic('trash', 16) + 'Borrar datos locales</button></div>' };
  };

  S.zonepick = function () {
    return { body: header('Zona de interés', 'Cámbiala cuando quieras') +
      infoBox('Solo guardamos tu distrito en este dispositivo.') + districtPicker('onb'),
      actions: btn('Guardar zona', 'zoneSave', 'primary') };
  };

  /* --- Panel para dirigentes (E05) --- */
  function panelTop() {
    return header('Panel para dirigentes', 'Solo para dirigentes') + '<div class="vg-hero-ic">' + ic('key', 26) + '</div>' +
      '<h3 class="vg-title-lg vg-center">Ingresa el código de tu asociación</h3>';
  }
  function locked() { return state.lockUntil > Date.now(); }
  S.panelLogin = function () {
    var lock = locked()
      ? '<div class="vg-info is-yellow">' + ic('alertTri', 16) + '<p>Por seguridad el acceso está bloqueado hasta las ' + clock(state.lockUntil) + ', tras ' + MAX_TRIES + ' intentos fallidos.</p></div>'
      : '';
    return { body: panelTop() +
      '<p class="vg-text vg-center">Tu asociación de comerciantes te da un código. Así verificamos que eres dirigente sin pedirte nombre ni DNI.</p>' +
      '<label class="vg-label" for="vg-code">Código de acceso</label>' +
      '<input id="vg-code" class="vg-input vg-code" data-input="code" value="' + esc(state.code) + '" placeholder="Ej.: SJL-4K7P" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false">' +
      (state.codeMsg ? '<p class="vg-error" role="alert">' + ic('info', 14) + esc(state.codeMsg) + '</p>' : '') + lock +
      infoBox('El código vence cada 90 días y solo muestra datos agregados de tu zona, nunca reportes individuales.'),
      actions: btn('Verificar código', 'verify', 'primary') + '<p class="vg-foot-note">¿No tienes código? Pídelo a la directiva de tu asociación.</p>' };
  };
  S.panelError = function () {
    var left = MAX_TRIES - state.tries;
    var msg = locked()
      ? 'Código no válido. Fallaste ' + MAX_TRIES + ' intentos y el acceso quedó bloqueado ' + LOCK_MIN + ' minutos, hasta las ' + clock(state.lockUntil)
      : 'Código no válido o vencido. Revisa las letras o pide uno nuevo a tu asociación. Te ' + (left === 1 ? 'queda 1 intento.' : 'quedan ' + left + ' intentos.');
    return { body: panelTop() +
      '<p class="vg-label">Código de acceso</p><div class="vg-input vg-code is-error" aria-label="Código ingresado">' + esc(state.code) + ic('alertTri', 18) + '</div>' +
      '<div class="vg-info is-yellow" role="alert">' + ic('alertTri', 16) + '<p>' + msg + '</p></div>' +
      '<p class="vg-small">Por seguridad, tras ' + MAX_TRIES + ' intentos fallidos el acceso se bloquea ' + LOCK_MIN + ' minutos.</p>',
      actions: (locked() ? btn('Entendido', 'tab', 'primary', 'home') : btn('Volver a intentar', 'retryCode', 'primary')) + btn('Cancelar', 'cancelPanel', 'outline') };
  };
  S.panel = function () {
    var d = state.panelZone;
    var days = state.panelPeriod;
    var x = panelData(d, days);
    var full = DATA[d];
    var maxW = Math.max.apply(null, full.weeks.concat([1]));
    var cols = full.weeks.map(function (v, i) {
      var label = i === 3 ? 'Esta sem.' : dShort(monday(3 - i));
      return '<div class="vg-col"><strong>' + v + '</strong><span class="' + (i === 3 ? 'is-yellow' : '') + '" style="height:' + Math.max(8, Math.round(v / maxW * 100)) + '%"></span><small>' + label + '</small></div>';
    }).join('');
    var tt = topTypes(x.types, 3);
    var max = tt.length ? tt[0][1] : 1;
    return { cls: 'vg-panel', body:
      '<div class="vg-panel-head"><div class="vg-panel-top"><button type="button" class="vg-back is-light" data-act="back" aria-label="Volver">' + ic('back', 18) + '</button>' +
      '<span class="vg-pill vg-pill-yellow">Dirigente verificado</span></div>' +
      '<h3 class="vg-title-xl" tabindex="-1">Panel de tu zona</h3><p>' + ASSOC + '</p><div class="vg-chips">' +
      chipSelect(d, 'is-white', 'panelZone', REGIONS['Lima Este'].map(function (q) { return [q, q]; }), d, 'Distrito del panel') +
      chipSelect('Últimos ' + days + ' días', 'is-white', 'panelPeriod', [['30', 'Últimos 30 días'], ['7', 'Últimos 7 días']], String(days), 'Periodo del panel') + '</div></div>' +
      '<div class="vg-panel-body"><div class="vg-stats vg-stats-3"><div><strong>' + x.total + '</strong><small>Reportes en ' + days + ' días</small></div>' +
      '<div><strong>+' + full.weeks[3] + '</strong><small>Esta semana</small></div><div><strong>' + level(d).short + '</strong><small>Nivel de riesgo</small></div></div>' +
      '<h4 class="vg-h4">Reportes por semana</h4><div class="vg-cols">' + cols + '</div>' +
      '<h4 class="vg-h4">Tipos más frecuentes</h4>' + tt.map(function (r, i) { return bar(r[0], r[1], 'reportes', max, tone(i)); }).join('') +
      infoBox('Datos agregados (mín. 5 reportes por zona). Nunca se muestran nombres ni direcciones.') + '</div>',
      actions: btn('Ver detalle y exportar', 'go', 'primary', 'panelDetail') };
  };
  S.panelDetail = function () {
    var d = state.panelZone;
    var x = panelData(d, state.panelPeriod);
    var hmax = Math.max.apply(null, x.hours.concat([1]));
    var sec = sectorsOf(x);
    return { body: header('Detalle de zona', d + ' · últimos ' + state.panelPeriod + ' días') +
      '<h4 class="vg-h4">Horario con más reportes</h4>' +
      HOURS.map(function (h, i) { return bar(h, x.hours[i], 'reportes', hmax, tone(i)); }).join('') +
      '<h4 class="vg-h4">Sectores (zona aproximada)</h4><dl class="vg-table vg-table-soft">' +
      sec.named.map(function (s) { return '<dt>' + esc(s[0]) + '</dt><dd>' + s[1] + ' reportes</dd>'; }).join('') +
      '<dt>Otros sectores</dt><dd>' + (sec.rest ? 'Menos de 5, agrupados' : 'Sin reportes') + '</dd></dl>' +
      '<button type="button" class="vg-set-row" data-act="go" data-arg="panelCompare">' + ic('chart', 18, 'vg-row-ic') + '<span><strong>Comparar con zonas vecinas</strong><small>' + regionOf(d) + '</small></span>' + ic('chevR', 18) + '</button>' +
      '<button type="button" class="vg-set-row" data-act="go" data-arg="panelWeekly">' + ic('calendar', 18, 'vg-row-ic') + '<span><strong>Resumen semanal</strong><small>Llega cada lunes</small></span>' + ic('chevR', 18) + '</button>' +
      '<div class="vg-outline-card"><strong>Informe para autoridades</strong><p>PDF con estos datos agregados, listo para la municipalidad o la comisaría.</p></div>',
      actions: btn('Descargar informe PDF', 'pdfReport', 'primary') + btn('Compartir con la comisaría', 'share', 'outline') };
  };
  function neighborsRanked(d) {
    return REGIONS[regionOf(d)].filter(function (q) { return DATA[q].total >= MIN_REPORTS; })
      .sort(function (a, b) { return DATA[b].total - DATA[a].total; });
  }
  S.panelCompare = function () {
    var d = state.panelZone;
    var list = neighborsRanked(d);
    var max = list.length ? DATA[list[0]].total : 1;
    var allTypes = [0, 0, 0, 0, 0];
    list.forEach(function (q) { DATA[q].types.forEach(function (v, i) { allTypes[i] += v; }); });
    var topAll = topTypes(allTypes, 1)[0];
    var first = list[0] === d;
    return { body: header('Comparar zonas', 'Últimos 30 días · ' + regionOf(d)) +
      '<h4 class="vg-h4">Reportes por distrito</h4>' +
      list.map(function (q) { return bar(q + (q === d ? ' (tu zona)' : ''), DATA[q].total, 'reportes', max, q === d ? 'is-yellow' : (q === list[list.length - 1] ? 'is-soft' : '')); }).join('') +
      '<div class="vg-insight"><strong>' + (first ? 'Tu zona tiene más reportes que sus vecinas' : 'Tu zona está por debajo de ' + esc(list[0])) + '</strong>' +
      '<p>El tipo más frecuente en todas es ' + (topAll ? topAll[0].toLowerCase() : 'sin datos') + '.</p></div>' +
      infoBox('Solo se comparan distritos con 5 reportes o más. Nunca se muestran negocios.'),
      actions: btn('Volver al panel', 'back', 'outline') };
  };
  S.panelWeekly = function () {
    var d = state.panelZone;
    var x = DATA[d];
    var now = x.weeks[3];
    var prev = x.weeks[2];
    var diff = now - prev;
    var cmp = diff === 0 ? 'Igual que la semana anterior (' + prev + ').' : Math.abs(diff) + (diff < 0 ? ' menos' : ' más') + ' que la semana anterior (' + prev + ').';
    var hi = x.hours.indexOf(Math.max.apply(null, x.hours));
    var tt = topTypes(x.types, 1)[0];
    var sec = sectorsOf(x);
    return { body: header('Resumen semanal', weekRange()) +
      '<div class="vg-week-card"><strong>' + plural(now, 'reporte', 'reportes') + ' esta semana</strong><p>' + cmp + '</p></div>' +
      '<dl class="vg-table vg-table-soft"><dt>Tipo más reportado</dt><dd>' + (tt ? esc(tt[0].replace('Llamada de cobro de cupo', 'Cobro de cupo')) : 'Sin datos') + '</dd>' +
      '<dt>Horario con más reportes</dt><dd>' + HOURS[hi].split(' (')[0] + '</dd>' +
      '<dt>Nivel de riesgo</dt><dd>' + level(d).short + ' (sin cambio)</dd>' +
      '<dt>Sectores con más actividad</dt><dd>' + (sec.named.length ? esc(sec.named[0][0]) : 'Agrupados') + '</dd></dl>' +
      '<div class="vg-set-row">' + ic('calendar', 18, 'vg-row-ic') + '<span><strong>Recibir este resumen cada lunes</strong><small>Notificación en este celular</small></span>' + toggle(state.weekly, 'weekly', undefined, 'Recibir este resumen cada lunes') + '</div>',
      actions: btn('Descargar resumen PDF', 'pdfWeekly', 'primary') + btn('Volver al panel', 'back', 'outline') };
  };

  /* ================= Render ================= */
  var NAV = [['home', 'home', 'Inicio'], ['map', 'pin', 'Mapa'], ['alerts', 'bell', 'Alertas'], ['community', 'users', 'Comunidad']];
  function navHTML(active) {
    return '<nav class="vg-nav" aria-label="Navegación de la app">' + NAV.map(function (n) {
      return '<button type="button" data-act="tab" data-arg="' + n[0] + '"' + (n[0] === active ? ' aria-current="page"' : '') + '>' + ic(n[1], 20) + '<span>' + n[2] + '</span></button>';
    }).join('') + '</nav>';
  }
  function sheetHTML() {
    return '<div class="vg-overlay"><div class="vg-sheet" role="dialog" aria-modal="true" aria-labelledby="vg-sheet-title"><span class="vg-handle" aria-hidden="true"></span>' +
      '<div class="vg-hero-ic">' + ic('trash', 24) + '</div><h3 id="vg-sheet-title" class="vg-title-lg vg-center" tabindex="-1">¿Borrar datos locales?</h3>' +
      '<p class="vg-text vg-center">Se eliminarán tu zona de interés, tus preferencias y el historial de este celular. Esta acción no se puede deshacer.</p>' +
      btn('Sí, borrar datos', 'doDelete', 'primary') + btn('Cancelar', 'closeSheet', 'outline') + '</div></div>';
  }

  function render(focus) {
    var body = app.querySelector('.vg-body');
    var keep = app.getAttribute('data-screen') === state.screen && body ? body.scrollTop : 0;
    var v = S[state.screen]();
    var offline = state.offline && state.screen !== 'splash'
      ? '<p class="vg-offline">Sin conexión · Los reportes se guardan en cola</p>' : '';
    if (app.getAttribute('data-screen') !== state.screen || state.sheet) { hideToast(); }
    app.setAttribute('data-screen', state.screen);
    app.innerHTML = '<section class="vg-screen ' + (v.cls || '') + '">' + offline +
      '<div class="vg-body">' + v.body + '</div>' +
      (v.actions ? '<div class="vg-actions">' + v.actions + '</div>' : '') +
      (v.nav ? navHTML(v.nav) : '') + '</section>' +
      (state.sheet ? sheetHTML() : '');
    if (state.screen === 'splash') { maybeSplash(); }
    var nb = app.querySelector('.vg-body');
    if (nb) { nb.scrollTop = keep; }
    if (focus) {
      var target = app.querySelector(state.sheet ? '#vg-sheet-title' : '[tabindex="-1"]');
      if (target) { target.focus({ preventScroll: true }); }
    }
  }

  var splashTimer = null;
  function maybeSplash() {
    var r = app.getBoundingClientRect();
    if (splashTimer || r.bottom < 0 || r.top > window.innerHeight || !r.height) { return; }
    splashTimer = setTimeout(function () {
      splashTimer = null;
      if (state.screen === 'splash') { ACT.splash(); }
    }, 1500);
  }

  function go(screen) {
    if (screen !== state.screen) { state.history.push(state.screen); }
    state.screen = screen;
    render(true);
  }
  function replace(screen) { state.screen = screen; render(true); }
  function back() { state.screen = state.history.pop() || 'home'; render(true); }
  function tab(t) { state.history = []; state.screen = t; render(true); }

  /* Avisos breves: duran poco, tienen X para cerrarlos y se van solos
     apenas el usuario toca otra cosa o cambia de pantalla */
  var toastTimer = null;
  function hideToast() {
    var t = document.getElementById('vg-toast');
    clearTimeout(toastTimer);
    if (t) { t.hidden = true; }
  }
  function toast(msg) {
    var t = document.getElementById('vg-toast');
    if (!t) { return; }
    t.innerHTML = '<span>' + esc(msg) + '</span>' +
      '<button type="button" class="vg-toast-x" aria-label="Cerrar aviso">&times;</button>';
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 2500);
  }
  var pushTimer = null;
  function hidePush() {
    var p = document.getElementById('vg-push');
    clearTimeout(pushTimer);
    if (p) { p.hidden = true; }
  }
  function pushBanner(title, text) {
    var p = document.getElementById('vg-push');
    if (!p) { return; }
    p.innerHTML = '<span class="vg-push-app">' + LOGO + ' VIGÍA · ALERTA EN TU ZONA</span><strong>' + esc(title) + '</strong><span>' + esc(text) + '</span>' +
      '<button type="button" class="vg-toast-x" aria-label="Cerrar notificación">&times;</button>';
    p.hidden = false;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(hidePush, 3500);
  }
  /* Cualquier toque fuera del aviso lo cierra antes de que la acción siga;
     si esa acción muestra un aviso nuevo, aparece después */
  document.addEventListener('pointerdown', function (e) {
    var t = document.getElementById('vg-toast');
    var p = document.getElementById('vg-push');
    if (t && !t.hidden && !t.contains(e.target)) { hideToast(); }
    if (p && !p.hidden && !p.contains(e.target)) { hidePush(); }
  }, true);
  document.addEventListener('click', function (e) {
    var x = e.target.closest && e.target.closest('.vg-toast-x');
    if (!x) { return; }
    if (x.parentNode.id === 'vg-push') { hidePush(); } else { hideToast(); }
  });
  var LOG = [];
  function log(msg) {
    LOG.unshift({ t: Date.now(), m: msg });
    LOG = LOG.slice(0, 50);
    renderLog();
  }
  /* El registro muestra solo los 2 últimos eventos para no estirar la tarjeta;
     el historial completo se abre encima, sin mover nada */
  function logItem(l, short) {
    return '<li' + (short ? ' title="' + esc(l.m) + '"' : '') + '><time>' + clock(l.t) + '</time><span>' + esc(l.m) + '</span></li>';
  }
  function renderLog() {
    var ul = document.getElementById('vg-log');
    var all = document.getElementById('vg-log-list');
    var more = document.getElementById('vg-log-more');
    if (ul) { ul.innerHTML = LOG.slice(0, 2).map(function (l) { return logItem(l, true); }).join(''); }
    if (all) { all.innerHTML = LOG.map(function (l) { return logItem(l, false); }).join(''); }
    if (more) {
      more.hidden = LOG.length <= 2;
      more.querySelector('span').textContent = 'Ver todo (' + LOG.length + ')';
    }
  }
  function toggleLog(open) {
    var pop = document.getElementById('vg-log-all');
    var more = document.getElementById('vg-log-more');
    if (!pop || !more) { return; }
    pop.hidden = !open;
    more.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { pop.querySelector('button').focus(); } else { more.focus({ preventScroll: true }); }
  }

  /* ================= Lógica ================= */
  function addReport(r) {
    var x = DATA[r.d];
    var h = new Date().getHours();
    x.total += 1;
    x.weeks[3] += 1;
    x.types[typeIndex(r.t)] += 1;
    x.hours[h >= 6 && h < 12 ? 0 : (h >= 12 && h < 18 ? 1 : 2)] += 1;
    x.sectors[2][1] += 1;
  }
  function setZone(z) {
    var old = state.zone;
    if (old !== z && state.alertOn[old]) { delete state.alertOn[old]; }
    state.zone = z;
    state.alertOn[z] = true;
    state.mapZone = z;
    state.feedZone = z;
    persist();
  }
  function flush() {
    var n = state.queue.length;
    if (!n) { return; }
    state.queue.forEach(addReport);
    state.queue = [];
    state.alerts.unshift({ id: Date.now(), kind: 'mine', d: state.zone, t: '', title: 'Tu reporte fue registrado y sumado a tu distrito', when: 'Hace un momento', icon: 'check' });
    toast(n === 1 ? 'Volvió la conexión: tu reporte pendiente se envió.' : 'Volvió la conexión: se enviaron ' + n + ' reportes pendientes.');
    log('Conexión recuperada: ' + plural(n, 'reporte enviado', 'reportes enviados') + ' desde la cola (US08).');
    render(false);
  }

  var neighborTurn = 0;
  function neighborReport() {
    var pool = Object.keys(state.alertOn).filter(function (d) { return state.alertOn[d]; });
    if (!pool.length) { pool = [state.zone]; }
    var d = pool[neighborTurn % pool.length];
    var t = TYPES[neighborTurn % 3].id;
    neighborTurn += 1;
    addReport({ d: d, t: t });
    var title = d === state.zone ? 'Nuevo incidente reportado en tu zona' : 'Nuevo incidente en ' + d;
    state.alerts.unshift({ id: Date.now(), kind: 'incident', d: d, t: t, title: title, when: 'Hace un momento', icon: 'alertCircle' });
    if (!allowed(d)) {
      log('Un vecino reportó en ' + d + ', fuera del alcance de tus alertas.');
    } else if (!state.push) {
      log('Nueva alerta en ' + d + ' guardada sin aviso emergente: las notificaciones push están apagadas (US50).');
    } else if (silencedNow()) {
      log('Nueva alerta en ' + d + ' guardada en silencio. ' + silenceText() + '.');
    } else {
      pushBanner(title, 'Se registró una ' + typeLabel(t).toLowerCase() + ' en ' + d + '. Toma precauciones.');
      log('Notificación push: ' + typeLabel(t).toLowerCase() + ' en ' + d + ' (US19).');
    }
    if (state.screen !== 'splash' && state.screen.indexOf('onb') !== 0) { render(false); }
  }

  function cleanPhoto(file) {
    var img = new Image();
    var url = URL.createObjectURL(file);
    img.onload = function () {
      var c = document.createElement('canvas');
      c.width = 160; c.height = 160;
      var side = Math.min(img.width, img.height);
      c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 160, 160);
      URL.revokeObjectURL(url);
      state.report.photo = c.toDataURL('image/jpeg', 0.85);
      log('Foto redibujada en el celular: se quitaron GPS, fecha y modelo del teléfono (US54).');
      render(false);
    };
    img.onerror = function () { URL.revokeObjectURL(url); toast('No pudimos leer esa imagen. Prueba con otra.'); };
    img.src = url;
  }

  /* PDF mínimo (una página, Helvetica) sin librerías externas */
  function pdfText(s) {
    var out = '';
    s = String(s).replace(/[–—]/g, '-').replace(/[“”]/g, '"');
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      var ch = s.charAt(i);
      if (ch === '(' || ch === ')' || ch === '\\') { out += '\\' + ch; } else if (c < 128) { out += ch; } else if (c < 256) { out += '\\' + ('00' + c.toString(8)).slice(-3); } else { out += '?'; }
    }
    return out;
  }
  function wrap(text, size) {
    var max = Math.floor(495 / (size * 0.5));
    var words = String(text).split(' ');
    var lines = [];
    var cur = '';
    words.forEach(function (w) {
      if ((cur + ' ' + w).trim().length > max) { lines.push(cur); cur = w; } else { cur = (cur + ' ' + w).trim(); }
    });
    if (cur) { lines.push(cur); }
    return lines;
  }
  function downloadPdf(name, rows) {
    var y = 800;
    var stream = 'BT\n';
    rows.forEach(function (r) {
      var size = r.s || 10;
      y -= r.g || 0;
      wrap(r.t, size).forEach(function (line) {
        y -= size * 1.45;
        stream += '/F' + (r.b ? 2 : 1) + ' ' + size + ' Tf 1 0 0 1 50 ' + Math.round(y) + ' Tm (' + pdfText(line) + ') Tj\n';
      });
    });
    stream += 'ET';
    var objs = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
      '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream'
    ];
    var pdf = '%PDF-1.4\n';
    var offs = [];
    objs.forEach(function (o, i) { offs.push(pdf.length); pdf += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var xref = pdf.length;
    pdf += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
    offs.forEach(function (o) { pdf += ('000000000' + o).slice(-10) + ' 00000 n \n'; });
    pdf += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
    var bytes = new Uint8Array(pdf.length);
    for (var i = 0; i < pdf.length; i++) { bytes[i] = pdf.charCodeAt(i) & 255; }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }
  function slug(d) { return norm(d).replace(/\s+/g, '-'); }
  function pdfReport() {
    var d = state.panelZone;
    var x = panelData(d, state.panelPeriod);
    var sec = sectorsOf(x);
    var rows = [
      { t: 'Vigía · Informe para autoridades', s: 18, b: true },
      { t: ASSOC, s: 11, g: 4 },
      { t: d + ' · últimos ' + state.panelPeriod + ' días · generado el ' + dLong(new Date()) + ' de ' + new Date().getFullYear(), s: 10 },
      { t: 'Resumen', s: 13, b: true, g: 14 },
      { t: 'Reportes: ' + x.total + '   ·   Esta semana: ' + DATA[d].weeks[3] + '   ·   Nivel de riesgo: ' + level(d).short },
      { t: 'Horario con más reportes', s: 13, b: true, g: 12 }
    ];
    HOURS.forEach(function (h, i) { rows.push({ t: h + ': ' + x.hours[i] + ' reportes' }); });
    rows.push({ t: 'Tipos de incidente', s: 13, b: true, g: 12 });
    topTypes(x.types, 5).forEach(function (r) { rows.push({ t: r[0] + ': ' + r[1] + ' reportes' }); });
    rows.push({ t: 'Sectores (zona aproximada)', s: 13, b: true, g: 12 });
    sec.named.forEach(function (s) { rows.push({ t: s[0] + ': ' + s[1] + ' reportes' }); });
    rows.push({ t: 'Otros sectores: menos de 5 reportes, agrupados' });
    rows.push({ t: 'Comparación con zonas vecinas (30 días)', s: 13, b: true, g: 12 });
    neighborsRanked(d).forEach(function (q) { rows.push({ t: q + ': ' + DATA[q].total + ' reportes (' + level(q).short + ')' }); });
    rows.push({ t: 'Datos agregados con un mínimo de 5 reportes por zona. Este informe no incluye nombres, direcciones, teléfonos ni reportes individuales. Documento generado por la demo de Vigía con datos de ejemplo.', s: 9, g: 16 });
    downloadPdf('vigia-informe-' + slug(d) + '.pdf', rows);
    log('Se descargó el informe PDF de ' + d + ' con datos agregados (US32).');
  }
  function pdfWeekly() {
    var d = state.panelZone;
    var x = DATA[d];
    var tt = topTypes(x.types, 1)[0];
    downloadPdf('vigia-resumen-semanal-' + slug(d) + '.pdf', [
      { t: 'Vigía · Resumen semanal', s: 18, b: true },
      { t: d + ' · ' + weekRange(), s: 11, g: 4 },
      { t: plural(x.weeks[3], 'reporte', 'reportes') + ' esta semana (semana anterior: ' + x.weeks[2] + ')', s: 13, b: true, g: 14 },
      { t: 'Tipo más reportado: ' + (tt ? tt[0] : 'Sin datos'), g: 8 },
      { t: 'Nivel de riesgo: ' + level(d).short },
      { t: 'Reportes por semana: ' + x.weeks.map(function (v, i) { return (i === 3 ? 'esta semana' : 'sem. del ' + dShort(monday(3 - i))) + ' ' + v; }).join(' · ') },
      { t: 'Datos agregados. No incluye nombres, direcciones ni reportes individuales. Datos de ejemplo de la demo.', s: 9, g: 16 }
    ]);
    log('Se descargó el resumen semanal en PDF (US36).');
  }

  var ACT = {
    splash: function () { state.screen = 'onb1'; render(true); },
    skip: function () { if (state.screen === 'onb3') { ACT.onbSave(); } else { replace('onb3'); } },
    onbNext: function (n) { replace('onb' + n); },
    pick: function (d) { if (state.screen === 'rep2') { state.report.d = d; } else { state.onbPick = d; } render(false); },
    onbSave: function () {
      setZone(state.onbPick);
      saved.onboarded = true;
      persist();
      log('Zona de interés guardada en este dispositivo: ' + state.zone + ' (US48).');
      state.search = '';
      tab('home');
    },
    go: function (s) { state.search = ''; go(s); },
    back: back,
    tab: tab,
    startReport: function () {
      state.report = { t: '', d: state.zone, desc: '', photo: '', err: false };
      state.reportStart = Date.now();
      state.search = '';
      go('notice');
    },
    pickType: function (t) { state.report.t = t; state.report.err = false; render(false); },
    repNext: function (n) {
      if (Number(n) === 2 && !state.report.t) { state.report.err = true; render(false); return; }
      state.search = '';
      go('rep' + n);
    },
    removePhoto: function () { state.report.photo = ''; render(false); },
    send: function () {
      if (remainingSends() <= 0) {
        log('Envío bloqueado: ya enviaste ' + MAX_SENDS + ' reportes en 24 horas desde este celular (US56).');
        go('limit');
        return;
      }
      var t = Date.now();
      state.sends.push(t);
      var secs = Math.max(1, Math.round((t - state.reportStart) / 1000));
      var r = { t: state.report.t, d: state.report.d };
      state.history = ['home'];
      if (state.offline) {
        state.queue.push(r);
        state.lastQueued = r;
        log('Sin conexión: el reporte quedó en cola en este celular (US08).');
        replace('queued');
        return;
      }
      addReport(r);
      state.alerts.unshift({ id: t, kind: 'mine', d: r.d, t: '', title: 'Tu reporte fue registrado y sumado a tu distrito', when: 'Hace un momento', icon: 'check' });
      log('Reporte anónimo enviado en ' + secs + ' s' + (secs <= 30 ? ', menos de 30 s (US06).' : '.') + ' Sin nombre, DNI ni ubicación exacta.');
      replace('sent');
    },
    retry: function () {
      if (state.offline) { toast('Sigues sin conexión. Lo enviaremos solo cuando vuelva la señal.'); return; }
      flush();
      replace('sent');
    },
    mapPick: function (d) { state.mapZone = d; render(false); },
    mapMine: function () { state.mapZone = state.zone; render(false); },
    openZone: function (d) { state.zoneView = d; go('zone'); },
    alertsOn: function (d) { state.alertOn[d] = true; persist(); toast('Recibirás alertas de ' + d + '.'); log('Alertas activadas para ' + d + ' (US22).'); render(false); },
    alertsOff: function (d) {
      if (d === state.zone) { toast('Es tu zona principal. Puedes pausar sus alertas en Configuración de alertas.'); return; }
      delete state.alertOn[d]; persist(); toast('Ya no recibirás alertas de ' + d + '.'); render(false);
    },
    openAlert: function (id) { state.alertView = Number(id); go('alert'); },
    mapOf: function (d) { state.mapZone = d; tab('map'); },
    silence2: function () {
      state.silence = { on: true, hours: 2, until: Date.now() + 2 * 3600000 };
      persist(); toast(silenceText()); log('Alertas silenciadas 2 horas; se siguen guardando en el historial (US21).'); render(false);
    },
    scope: function (s) { state.scope = s; persist(); render(false); },
    alertToggle: function (d) { state.alertOn[d] = !state.alertOn[d]; persist(); render(false); },
    silence: function () {
      var s = state.silence;
      s.on = !s.on;
      s.until = s.on ? Date.now() + s.hours * 3600000 : 0;
      persist(); render(false);
    },
    silHours: function (h) { var s = state.silence; s.hours = Number(h); s.until = Date.now() + s.hours * 3600000; persist(); render(false); },
    saveAlerts: function () {
      persist();
      toast('Preferencias guardadas en este celular.');
      log('Alertas: ' + { mine: 'mi distrito', near: 'distritos vecinos', all: 'toda Lima' }[state.scope] + (state.silence.on ? ', silenciadas ' + state.silence.hours + ' h' : '') + ' (US20, US21).');
      back();
    },
    react: function (i) { state.reacted[i] = !state.reacted[i]; render(false); },
    feedOther: function () { state.feedZone = 'all'; render(false); },
    changeZone: function () { state.onbPick = state.zone; state.search = ''; go('zonepick'); },
    zoneSave: function () {
      setZone(state.onbPick);
      toast('Zona de interés actualizada: ' + state.zone + '.');
      log('Zona de interés cambiada a ' + state.zone + '; el inicio, el mapa y las alertas la usan (US49).');
      back();
    },
    dark: function () { state.dark = !state.dark; applyA11y(); log('Modo oscuro ' + (state.dark ? 'activado' : 'desactivado') + ' (US57).'); render(false); },
    cvd: function (v) {
      state.cvd = v; applyA11y();
      var name = CVD.filter(function (o) { return o[0] === v; })[0][1];
      log(v === 'none' ? 'Modo para daltonismo desactivado (US58).' : 'Modo para daltonismo: ' + name.toLowerCase() + ' (US58).');
      render(false);
    },
    push: function () { state.push = !state.push; persist(); log('Notificaciones push ' + (state.push ? 'activadas' : 'desactivadas') + ' (US50).'); render(false); },
    askDelete: function () { state.sheet = true; render(true); },
    closeSheet: function () { state.sheet = false; render(true); },
    doDelete: function () {
      saved = {};
      state = freshState();
      applyA11y();
      log('Se borraron la zona, las preferencias y el historial de este celular (US51).');
      render(true);
    },
    panel: function () {
      if (state.panelOk) { go('panel'); return; }
      state.code = ''; state.codeMsg = '';
      go('panelLogin');
    },
    verify: function () {
      var code = state.code.trim().toUpperCase();
      state.codeMsg = '';
      if (state.lockUntil && !locked()) { state.lockUntil = 0; state.tries = 0; }
      if (locked()) { render(false); return; }
      if (!code) { state.codeMsg = 'Escribe el código para continuar.'; render(false); return; }
      if (code === PANEL_CODE) {
        state.tries = 0; state.panelOk = true;
        log('Código verificado. Acceso al panel sin nombre ni DNI (US53).');
        replace('panel');
        return;
      }
      state.tries += 1;
      if (state.tries >= MAX_TRIES) {
        state.lockUntil = Date.now() + LOCK_MIN * 60000;
        log('Tercer código fallido: acceso al panel bloqueado ' + LOCK_MIN + ' minutos (US53).');
      }
      replace('panelError');
    },
    retryCode: function () { state.code = ''; replace('panelLogin'); },
    cancelPanel: function () { state.code = ''; back(); },
    pdfReport: pdfReport,
    pdfWeekly: pdfWeekly,
    share: function () {
      toast('En el celular se abre el menú para compartir el PDF. En esta demo no se envía nada.');
      log('Compartir con la comisaría: en la app real abre el menú del sistema (US32).');
    },
    weekly: function () {
      state.weekly = !state.weekly; persist();
      log(state.weekly ? 'Resumen semanal activado: llegará cada lunes (US36).' : 'Resumen semanal desactivado.');
      render(false);
    }
  };

  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el || !app.contains(el)) { return; }
    var fn = ACT[el.getAttribute('data-act')];
    if (fn) { fn(el.getAttribute('data-arg')); }
  });
  app.addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-input');
    if (k === 'search') {
      state.search = e.target.value;
      var list = app.querySelector('[data-list]');
      if (list) { list.innerHTML = listItems(list.getAttribute('data-list')); }
    } else if (k === 'desc') {
      state.report.desc = e.target.value;
    } else if (k === 'code') {
      state.code = e.target.value.toUpperCase();
    }
  });
  app.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.getAttribute('data-input') === 'code') { e.preventDefault(); ACT.verify(); }
    if (e.key === 'Escape' && state.sheet) { ACT.closeSheet(); }
  });
  app.addEventListener('change', function (e) {
    var k = e.target.getAttribute('data-change');
    var v = e.target.value;
    if (!k) { return; }
    if (k === 'photo') { if (e.target.files && e.target.files[0]) { cleanPhoto(e.target.files[0]); } return; }
    if (k === 'mapZone') { state.mapZone = v; }
    if (k === 'mapPeriod') { state.mapPeriod = Number(v); }
    if (k === 'feedZone') { state.feedZone = v; }
    if (k === 'feedType') { state.feedType = v; }
    if (k === 'panelZone') { state.panelZone = v; }
    if (k === 'panelPeriod') { state.panelPeriod = Number(v); }
    if (k === 'addAlert' && v) { state.alertOn[v] = true; persist(); toast('Recibirás alertas de ' + v + '.'); }
    render(false);
  });

  /* ================= Controles laterales ================= */
  var phone = document.getElementById('vg-phone');
  function showPhone() {
    var r = phone.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) { phone.scrollIntoView({ block: 'center' }); }
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-jump]'), function (b) {
    b.addEventListener('click', function () {
      var to = b.getAttribute('data-jump');
      state.sheet = false;
      if (!saved.onboarded) { saved.onboarded = true; persist(); }
      state.history = [];
      if (to === 'startReport') { state.screen = 'home'; ACT.startReport(); } else if (to === 'panel') { state.screen = 'home'; ACT.panel(); } else if (to === 'settings') { state.screen = 'home'; go('settings'); } else { tab(to); }
      showPhone();
    });
  });
  var offline = document.getElementById('vg-offline');
  if (offline) {
    offline.addEventListener('change', function () {
      state.offline = offline.checked;
      log(state.offline ? 'Simulación: el celular se quedó sin conexión.' : 'Simulación: volvió la conexión.');
      if (!state.offline && state.queue.length) { flush(); } else { render(false); }
    });
  }
  var neighbor = document.getElementById('vg-neighbor');
  if (neighbor) { neighbor.addEventListener('click', neighborReport); }
  var reset = document.getElementById('vg-reset');
  if (reset) {
    reset.addEventListener('click', function () {
      saved = {};
      buildData();
      state = freshState();
      applyA11y();
      if (offline) { offline.checked = false; }
      LOG = [];
      log('Demo reiniciada desde cero.');
      render(false);
      showPhone();
    });
  }

  var logMore = document.getElementById('vg-log-more');
  if (logMore) {
    logMore.addEventListener('click', function () { toggleLog(document.getElementById('vg-log-all').hidden); });
    document.getElementById('vg-log-close').addEventListener('click', function () { toggleLog(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !document.getElementById('vg-log-all').hidden) { toggleLog(false); }
    });
    document.addEventListener('click', function (e) {
      var pop = document.getElementById('vg-log-all');
      if (!pop.hidden && !pop.contains(e.target) && !logMore.contains(e.target)) { toggleLog(false); }
    });
  }

  /* El splash avanza solo cuando la demo es visible (o al tocarlo) */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { maybeSplash(); }
    }, { threshold: 0.3 }).observe(app);
  }

  render(false);
  log('Demo lista. Todo ocurre en tu navegador: nada se envía a un servidor.');
}());
