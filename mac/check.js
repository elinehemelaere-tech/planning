// Wordt elke 5 minuten door macOS uitgevoerd: toont meldingen over het huiswerk.
ObjC.import('Foundation');
function readJSON(p) {
  var s = $.NSString.stringWithContentsOfFileEncodingError($(p), $.NSUTF8StringEncoding, null);
  if (!s || s.isNil()) return null;
  try { return JSON.parse(s.js); } catch (e) { return null; }
}
function pad(n) { return ('0' + n).slice(-2); }
function run() {
  var dir = $.NSHomeDirectory().js + '/Library/Application Support/MijnPlanning';
  var data = readJSON(dir + '/planning.json');
  if (!data) return;
  var s = data.settings || {};
  var overview = s.overviewTime || '16:00', late = s.lateTime || '19:00';
  if (s.notify === false) return;
  var now = new Date();
  var t0 = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  var hm = pad(now.getHours()) + ':' + pad(now.getMinutes());
  if (hm >= '21:30') return;
  var tasks = data.tasks || [];
  var open = tasks.filter(function (t) { return t.type !== 'toets' && !t.done && t.planned <= t0; });
  var overdue = open.filter(function (t) { return t.planned < t0; });
  var state = readJSON(dir + '/meldingen.json') || {};
  var app = Application.currentApplication();
  app.includeStandardAdditions = true;
  var msg = null;
  if (hm >= late && state.late !== t0) {
    state.late = t0; state.overview = t0;
    if (open.length) msg = ['⏰ Nog niet klaar!', 'Je hebt nog ' + open.length + (open.length === 1 ? ' taak' : ' taken') + ' niet gedaan. Kijk in je planning.'];
  } else if (hm >= overview && hm < late && state.overview !== t0) {
    state.overview = t0;
    if (open.length) msg = ['📌 Tijd voor je huiswerk', 'Vandaag: ' + open.length + (open.length === 1 ? ' taak' : ' taken') + (overdue.length ? ' (waarvan ' + overdue.length + ' nog van eerder!)' : '') + '.'];
  } else return;
  $(JSON.stringify(state)).writeToFileAtomicallyEncodingError($(dir + '/meldingen.json'), true, $.NSUTF8StringEncoding, null);
  if (msg) {
    app.displayNotification(msg[1], { withTitle: msg[0], soundName: 'Glass' });
    if (s.openApp !== false) app.doShellScript('open -b be.mijnplanning.app');
  }
}
