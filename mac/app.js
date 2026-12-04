ObjC.import('Cocoa');
ObjC.import('WebKit');

var DIR = $.NSHomeDirectory().js + '/Library/Application Support/MijnPlanning';
var FILE = DIR + '/planning.json';

ObjC.registerSubclass({
  name: 'MPDelegate',
  protocols: ['NSWindowDelegate'],
  methods: {
    'windowWillClose:': { types: ['void', ['id']], implementation: function () { $.NSApp.terminate(null); } }
  }
});

// Ontvangt de gegevens van de pagina en schrijft ze naar schijf (+ dagelijkse reservekopie)
ObjC.registerSubclass({
  name: 'MPSaver',
  protocols: ['WKScriptMessageHandler'],
  methods: {
    'userContentController:didReceiveScriptMessage:': {
      types: ['void', ['id', 'id']],
      implementation: function (ucc, msg) {
        var body = msg.body;
        body.writeToFileAtomicallyEncodingError($(FILE), true, $.NSUTF8StringEncoding, null);
        var d = new Date();
        var stamp = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
        body.writeToFileAtomicallyEncodingError($(DIR + '/reservekopie/planning-' + stamp + '.json'), true, $.NSUTF8StringEncoding, null);
      }
    }
  }
});

// Zet de achtergrondcontrole voor meldingen klaar (elke 5 minuten), als de app in Programma's staat.
function installAgent() {
  var a = Application.currentApplication();
  a.includeStandardAdditions = true;
  var bundle = $.NSBundle.mainBundle.bundlePath.js;
  if (bundle.indexOf('/Applications/') === -1) {
    try {
      a.displayAlert('Zet "Mijn Planning" eerst in de map Programma\'s', {
        message: 'Sleep de app naar de map Programma\'s en open hem daarna opnieuw. Anders werken de meldingen niet.' });
    } catch (e) {}
    return;
  }
  var script = $.NSBundle.mainBundle.resourcePath.js + '/controle.txt';
  var agents = $.NSHomeDirectory().js + '/Library/LaunchAgents';
  var plist = agents + '/be.mijnplanning.check.plist';
  var xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n' +
    '<plist version="1.0">\n<dict>\n  <key>Label</key><string>be.mijnplanning.check</string>\n' +
    '  <key>ProgramArguments</key>\n  <array>\n    <string>/usr/bin/osascript</string>\n    <string>-l</string>\n' +
    '    <string>JavaScript</string>\n    <string>' + script.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</string>\n  </array>\n' +
    '  <key>StartInterval</key><integer>300</integer>\n  <key>RunAtLoad</key><true/>\n</dict>\n</plist>\n';
  var cur = $.NSString.stringWithContentsOfFileEncodingError($(plist), $.NSUTF8StringEncoding, null);
  if (cur && !cur.isNil() && cur.js === xml) return;
  $.NSFileManager.defaultManager.createDirectoryAtPathWithIntermediateDirectoriesAttributesError($(agents), true, $(), null);
  $(xml).writeToFileAtomicallyEncodingError($(plist), true, $.NSUTF8StringEncoding, null);
  try {
    a.doShellScript('launchctl bootout gui/$(id -u)/be.mijnplanning.check 2>/dev/null; sleep 1; launchctl bootstrap gui/$(id -u) ' + "'" + plist + "'");
  } catch (e) {}
}

var win, saver;
function run() {
  var fm = $.NSFileManager.defaultManager;
  fm.createDirectoryAtPathWithIntermediateDirectoriesAttributesError($(DIR + '/reservekopie'), true, $(), null);
  installAgent();

  var existing = $.NSString.stringWithContentsOfFileEncodingError($(FILE), $.NSUTF8StringEncoding, null);
  var json = (existing && !existing.isNil()) ? existing.js : 'null';

  var config = $.WKWebViewConfiguration.alloc.init;
  var ucc = config.userContentController;
  saver = $.MPSaver.alloc.init;
  ucc.addScriptMessageHandlerName(saver, $('save'));
  ucc.addUserScript($.WKUserScript.alloc.initWithSourceInjectionTimeForMainFrameOnly(
    $('window.__PLANNER_DATA__ = ' + json + ';'), 0, true));

  var rect = $.NSMakeRect(0, 0, 1200, 860);
  win = $.NSWindow.alloc.initWithContentRectStyleMaskBackingDefer(rect, 1 | 2 | 4 | 8, $.NSBackingStoreBuffered, false);
  win.title = 'Mijn Planning';
  win.releasedWhenClosed = false;
  var web = $.WKWebView.alloc.initWithFrameConfiguration(rect, config);
  web.autoresizingMask = 2 | 16;
  var res = $.NSBundle.mainBundle.resourcePath.js;
  web.loadFileURLAllowingReadAccessToURL($.NSURL.fileURLWithPath(res + '/planning.html'), $.NSURL.fileURLWithPath(res));
  win.contentView = web;
  win.delegate = $.MPDelegate.alloc.init;
  win.center;
  win.makeKeyAndOrderFront(null);
  $.NSApp.activateIgnoringOtherApps(true);
}
