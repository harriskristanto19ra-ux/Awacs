# Puts the 3D view into the 2D game and writes index.html.  Run: npm install, then python build.py
import re,subprocess,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,'.')
src=open('src/game-2d.html',encoding='utf-8').read(); ov=open('src/overlay.js',encoding='utf-8').read()
subprocess.run(['npx.cmd' if os.name=='nt' else 'npx','esbuild','src/view.js','--bundle','--minify','--format=iife','--global-name=VIEW3D','--outfile=view.min.js','--log-level=warning','--legal-comments=none'],check=True)
lib=open('view.min.js',encoding='utf-8').read().replace('</script','<\\/script')
s=src
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
def cut(a,b,new,inc=False):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
rep('<title>Last Light: AWACS commander prototype</title>','<title>Last Light: AWACS commander, 3D prototype</title>')
rep('<canvas id="c"></canvas>','<canvas id="gl"></canvas><canvas id="c"></canvas>')
rep('html, body { margin: 0; height: 100%; overflow: hidden; background: #0f2129;','#gl { cursor: default; } html, body { margin: 0; height: 100%; overflow: hidden; background: #0f2129;')
rep('.over { position: fixed; inset: 0; background: rgba(7, 16, 21, .78);','.over { position: fixed; inset: 0; background: linear-gradient(90deg, rgba(7,16,21,.72), rgba(7,16,21,.35));')
rep('  .card.lk {','  body.menu #left, body.menu #top, body.menu #tr, body.menu #right, body.menu #radio, body.menu #orders { display: none; } body.menu .over { justify-content: flex-start; padding-left: max(14px, 4vw); } body.menu .sheet { width: 560px; padding: 18px 26px; background: rgba(14,29,36,.93); } .sheet .k { gap: 4px 14px; margin: 10px 0; font-size: 13.5px; } .sheet label { margin: 10px 0; }\n  .card.lk {')
rep('  .card.lk {','  body.cine #orders, body.cine #first { display: none; }\n  .card.lk {')
rep('<body>','<body class="menu">')
rep('<script id="ui">','<script id="view">window.VIEW3D = (function(){'+lib+';return VIEW3D;})();</script>\n\n<script id="ui">')
# helpers + drawing
head,rest=ov.split('/*DRAW*/'); drawpart,tail=rest.split('/*EDGE*/')
cut("  function sx(x) {","  function mmss(t)",head)
i=s.index("  /* ---------- map shapes (invented) ---------- */"); j=s.index("  function lockFrame(x, y, r, col, w)",i); s=s[:i]+"  /* ---------- drawing: labels, rings and icons on top of the 3D world ---------- */\n"+drawpart+s[j:]
i=s.index("  function edge(p, col, label) {"); j=s.index("  /* ---------- giving orders ---------- */",i); s=s[:i]+tail.lstrip('\n')+"\n"+s[j:]
# orders on the ground
rep("give({ type: 'move', x: wx(x), y: wy(y) });","var q = V.ground(x, y); give({ type: 'move', x: q.x, y: q.y });")
rep("function focusOn(p, zoom) { cam.x += (p.x - cam.x); cam.y += (p.y - cam.y); if (zoom) { cam.ts = Math.max(cam.ts, split() * 1.35); cam.ax = W / 2; cam.ay = H / 2; } }",
"""function focusOn(p, zoom) { cam.cine = null; cam.fly = { x: p.x, y: p.y, t: 0 }; cam.follow = p.id || null; if (zoom) { cam.ts = Math.max(cam.ts, H * 1.1); cam.ax = null; } }
  function cinema() { // fly along behind one jet
    if (cam.cine) { cam.cine = null; return; } var F = ours(); if (!F.length) return; var one = sel.length === 1 && sel[0] !== 'awacs' ? S.find(g, sel[0]) : null, j = one && one.state === 'fly' ? one : F.filter(function (f) { return g.t - (f.dfT || -9) < 1 || f.evade; })[0] || F.filter(function (f) { return f.tgt; })[0] || F[0];
    cam.cine = { id: j.id, on: 0 }; cam.follow = null; }""")
rep("cam.ts = clamp(cam.ts * f, cam.fit * 0.85, cam.fit * 9); cam.ax = x == null ? W / 2 : x; cam.ay = y == null ? H / 2 : y;","if (cam.cine) { cam.cine.far = clamp((cam.cine.far || 1) / f, 0.6, 9); return; } cam.ts = clamp(cam.ts * f, cam.fit * 0.8, H * 9); cam.ax = x == null || cam.follow ? null : x; cam.ay = y;")
rep("function view() { cam.fit = Math.min(W / 114, H / 92); cam.x = 4; cam.y = 0; cam.s = cam.ts = cam.fit * 1.02; cam.ax = W / 2; cam.ay = H / 2; }","function view() { cam.fit = Math.min(W / 128, H / 88); cam.x = 4; cam.y = 3; cam.s = cam.ts = cam.fit * 1.02; cam.ax = null; cam.yaw = 0; cam.tilt = 0; cam.follow = cam.cine = cam.fly = null; }")
# mouse
rep("drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false, b: e.button };","drag = { x: e.clientX, y: e.clientY, g: V.ground(e.clientX, e.clientY), yaw: cam.yaw || 0, tilt: cam.tilt || 0, moved: false, b: e.button };")
rep("else { cam.x = drag.cx - dx / cam.s; cam.y = drag.cy - dy / cam.s; keepOnMap(); cv.classList.add('drag'); }","""else if (drag.b === 1) { cam.yaw = drag.yaw - dx * 0.005; cam.tilt = clamp(drag.tilt + dy * 0.004, -0.9, 0.7); }
    else { cam.follow = cam.fly = cam.cine = null; var q = V.ground(e.clientX, e.clientY); cam.x += clamp(drag.g.x - q.x, -20, 20); cam.y += clamp(drag.g.y - q.y, -20, 20); keepOnMap(); V.setCam(cam); cv.classList.add('drag'); }""")
rep("function inside(o) { var x = sx(o.x), y = sy(o.y); return","function inside(o) { var p = at(o), x = p.x, y = p.y; return")
rep("* 0.0022), e.clientX","* 0.0034), e.clientX")
rep("  function press(e) {","  cv.addEventListener('dblclick', function (e) { if (!running) return; var u = under(e.clientX, e.clientY); if (u && u.kind !== 'part') focusOn(u.o, true); else if (u) focusOn(u.o.jets[0], true); });\n  function press(e) {")
rep("else if (k === 'escape') { arm = null; refresh(); }","else if (k === 'escape') { arm = null; cam.cine = cam.follow = null; refresh(); } else if (k === 'v') cinema();")
rep("""if (PAN[k]) { held[k] = true; e.preventDefault(); return; }""","""if (PAN[k]) { held[k] = true; cam.follow = cam.fly = null; e.preventDefault(); return; }""")
# buttons
rep('<button id="snd">Sound on</button>','<button id="cine" title="Fly along behind a jet (V)">Follow<kbd>V</kbd></button><button id="snd">Sound on</button><button id="gfx" title="Lower this if the game is slow">Graphics: high</button>')
rep("$('help').onclick = helpScreen;","""$('help').onclick = helpScreen; $('cine').onclick = function () { if (running) cinema(); };
  function gfx(q) { V.setQuality(q); $('gfx').textContent = 'Graphics: ' + q; } $('gfx').onclick = function () { gfx(V.getQuality() === 'high' ? 'low' : 'high'); slowN = -1e9; };
  /* Your own F-22: pick the .glb once, the browser remembers it */
  function db(fn) { try { var r = indexedDB.open('lastlight', 1); r.onupgradeneeded = function () { r.result.createObjectStore('f'); }; r.onsuccess = function () { try { fn(r.result.transaction('f', 'readwrite').objectStore('f')); } catch (e) { } }; } catch (e) { } }
  var modelNote = '';
  function useModel(buf, save) { return V.loadModel(buf).then(function (i) { modelNote = 'Your own F-22 is in the game (' + i.clips + ' animations found).'; if (save) db(function (o) { o.put(buf, 'f22'); }); note(); }).catch(function (e) { modelNote = 'That file could not be read: ' + e.message; note(); }); }
  function note() { var n = $('mnote'); if (n) n.textContent = modelNote || 'The game uses its own simple jets. You can load your F-22 .glb instead.'; }
  function modelRow() { return '<div class="mrow"><button id="mload">Load my F-22 (.glb)</button><button id="mdrop">Use the built-in jet</button><span id="mnote"></span></div>'; }
  function modelWire() { note(); $('mload').onclick = function () { $('mfile').click(); }; $('mdrop').onclick = function () { V.dropModel(); modelNote = ''; db(function (o) { o.delete('f22'); }); note(); }; }
  $('mfile').onchange = function () { var f = this.files[0]; this.value = ''; if (!f) return; modelNote = 'Loading ' + f.name + '...'; note(); f.arrayBuffer().then(function (b) { useModel(b, true); }); };
  window.addEventListener('dragover', function (e) { e.preventDefault(); }); window.addEventListener('drop', function (e) { e.preventDefault(); var f = e.dataTransfer.files[0]; if (f && /\\.glb$/i.test(f.name)) f.arrayBuffer().then(function (b) { useModel(b, true); }); });
  db(function (o) { var r = o.get('f22'); r.onsuccess = function () { if (r.result) useModel(r.result, false); }; });""")
rep("$('over').classList.add('hide'); running = true;","$('over').classList.add('hide'); document.body.classList.remove('menu'); running = true;")
rep("window.game = g; }","window.game = g; window.gameCam = cam; }")
rep('<div id="over" class="over"></div>','<div id="over" class="over"></div><input type="file" id="mfile" accept=".glb" hidden>')
rep('  .card.lk {','  .mrow { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin: 10px 0 14px; font-size: 13px; color: var(--dim); } .mrow button { padding: 5px 10px; font-size: 13px; }\n  .card.lk {')
rep("+ KEYS + toggle() + '<button class=\"go hot\" id=\"go\">Start</button></div>'; $('over').classList.remove('hide'); $('go').focus();","+ KEYS + toggle() + modelRow() + '<button class=\"go hot\" id=\"go\">Start</button></div>'; $('over').classList.remove('hide'); $('go').focus(); modelWire();")
rep("<b>Mouse wheel</b><span>Zoom</span>","<b>Mouse wheel</b><span>Zoom, all the way in to one jet</span><b>Middle button, drag</b><span>Turn and tilt the camera</span><b>Double-click a jet</b><span>Zoom in and follow it</span><b>V</b><span>Fly along behind a jet at real size. V again to go back</span>")
# size and loop
rep("cv.width = W * DPR; cv.height = H * DPR; var f = Math.min(W / 114, H / 92), k = f / cam.fit;","cv.width = W * DPR; cv.height = H * DPR; V.resize(W, H); var f = Math.min(W / 128, H / 88), k = f / cam.fit;")
cut("    if (Math.abs(cam.ts - cam.s) > 0.001) {","    shake *= Math.pow","""    // slow computer: go down to simple graphics by itself
    if (running && document.hasFocus()) { slowN = real > 0.045 ? slowN + 1 : Math.max(0, slowN - 0.5); if (slowN > 90 && V.getQuality() === 'high') { gfx('low'); hint('The game was slow, so graphics are now on low.'); } }
    if (Math.abs(cam.ts - cam.s) > 0.001) { var q0 = cam.ax != null && V.ground(cam.ax, cam.ay); cam.s += (cam.ts - cam.s) * Math.min(1, real * 9); if (q0) { V.setCam(cam); var q1 = V.ground(cam.ax, cam.ay); cam.x += clamp(q0.x - q1.x, -15, 15); cam.y += clamp(q0.y - q1.y, -15, 15); keepOnMap(); } }
    var yw = cam.yaw || 0; for (var k in held) if (PAN[k]) { var px = PAN[k][0], py = PAN[k][1], ps = real * 750 / cam.s; cam.x += (px * Math.cos(yw) + py * Math.sin(yw)) * ps; cam.y += (-px * Math.sin(yw) + py * Math.cos(yw)) * ps * 1.3; keepOnMap(); }
    if (cam.follow) { var fo = S.chuteOf(g, cam.follow) || S.find(g, cam.follow); if (fo && (fo.state === 'fly' || fo.state === 'air') && (fo.side !== 'E' || S.visible(g, fo))) { cam.fly = null; var fk = Math.min(1, real * 6); cam.x += (fo.x - cam.x) * fk; cam.y += (fo.y - cam.y) * fk; } else cam.follow = null; }
    var wa = 3.2; if (cam.follow) { var fa = S.chuteOf(g, cam.follow) || S.find(g, cam.follow); if (fa) wa = V.altOf(fa); } cam.alt = (cam.alt == null ? 3.2 : cam.alt) + (wa - (cam.alt == null ? 3.2 : cam.alt)) * Math.min(1, real * 6);
    if (g.over) cam.cine = null;
    if (cam.fly) { var ff = Math.min(1, real * 7); cam.x += (cam.fly.x - cam.x) * ff; cam.y += (cam.fly.y - cam.y) * ff; cam.fly.t += real; if (cam.fly.t > 0.8) cam.fly = null; }
    if (cam.cine) { var cj = S.find(g, cam.cine.id), a0 = V.actor(cam.cine.id), ce = cam.cine, ac0 = running && speed && !g.over ? acc : 0, ca = a0 && cj && { x: cj.x + cj.f[0] * cj.v * ac0, z: cj.y + cj.f[1] * cj.v * ac0, alt: cj.alt + cj.f[2] * cj.v * ac0 }; if (cj && cj.state === 'fly' && ca) { var tg = cj.tgt && cj.tgt !== 'awacs' && V.actor(cj.tgt), VX = V.vec, wa1 = cj.h, up1 = clamp(Math.asin(cj.f[2]) * 0.6, -0.8, 0.8), tl = 9, hz = 1; if (tg && tg.kind === 'jet') { hz = Math.hypot(tg.x - ca.x, tg.z - ca.z); tl = Math.hypot(hz, tg.alt - ca.alt); if (tl < 5 && tl > 0.03) { wa1 = Math.atan2(tg.z - ca.z, tg.x - ca.x); up1 = clamp(Math.atan2(tg.alt - ca.alt, hz), -1.05, 1.05); hz /= tl; } else hz = 1; }
        // the camera swings around our jet so that the enemy stays in the picture behind it, above and below too
        if (ce.a == null) { ce.a = cj.h; ce.u = 0; } var da = wa1 - ce.a; da = Math.atan2(Math.sin(da), Math.cos(da)); var rs = running ? real * Math.max(speed, 0.4) : 0; ce.a += clamp(da * 2.4, -1.7, 1.7) * rs * clamp(hz * 1.6, 0.15, 1); ce.u += clamp((up1 - ce.u) * 2.2, -1.2, 1.2) * rs;
        var cf = (ce.far || 1) * 0.082, cu = Math.cos(ce.u), su = Math.sin(ce.u), cf1 = Math.cos(ce.a) * cu, sf1 = Math.sin(ce.a) * cu, rx = -Math.sin(ce.a), rz = Math.cos(ce.a), ux = -Math.cos(ce.a) * su, uz = -Math.sin(ce.a) * su;
        ce.p = VX(ca.x - cf1 * cf + rx * cf * 0.13 + ux * cf * 0.24, ca.alt - su * cf + cu * cf * 0.24, ca.z - sf1 * cf + rz * cf * 0.13 + uz * cf * 0.24); ce.l = VX(ca.x + cf1 * 0.09, ca.alt + su * 0.09 + 0.003 * cu, ca.z + sf1 * 0.09);
        ce.q = ca; ce.on = Math.min(1, ce.on + real * 1.2); cam.x = ca.x; cam.y = ca.z; ce.end = 0; } else { ce.end = (ce.end || 0) + real; if (ce.end > 2.5) cam.cine = null; } }
    document.body.classList.toggle('cine', !!cam.cine);
    if (!running) { cam.yaw = Math.sin(now / 9000) * 0.25; }
    V.setCam(cam);
""")
rep("hits = []; draw(now);","hits = []; V.frame(g, S, running && speed && !g.over ? acc : 0, real, cam, sel); draw(now);")
rep("  var overAt0 = false;\n","  var overAt0 = false, slowN = 0;\n")
rep("resize(); g = S.create({ seed: 7 }); sel = []; view(); refresh();","V.init($('gl')); resize(); g = S.create({ seed: 7 }); sel = []; view(); cam.s = cam.ts = H * 0.075; cam.x = -7; cam.y = 1; refresh();")
for bad in ['sx(','sy(','wx(','wy(']:
    m=[l for l in s[s.index('<script id="ui">'):].split('\n') if re.search(r'(?<![A-Za-z.])'+re.escape(bad),l)]
    assert not m,(bad,m[0][:200])
out='index.html'; open(out,'w',encoding='utf-8').write(s); print('built',len(s)//1024,'KB')
