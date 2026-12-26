  /* ---------- where things are on the screen ---------- */
  var V = window.VIEW3D, ALT = 3.2, FAR = { x: -9999, y: -9999, z: 1e9 };
  function at(o) { var a = V.actor(o.id && o.left != null ? 'c' + o.id : o.id), x = o.x, y = o.y; if (a && a.x != null && a.kind === 'jet') { x = a.x; y = a.z; } return V.P(x, y, V.altOf(o)) || FAR; }
  function spot(x, y) { return V.P(x, y, ALT) || FAR; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function split() { return cam.fit * 2.1; }                                   // zoom level where icons become jets
  function jetness() { return cam.cine ? 1 : clamp((cam.s / split() - 0.94) / 0.12, 0, 1); } // 0 = squad icons, 1 = single jets
  function jetView() { return cam.s >= split(); }
  function hidden(e) { var L = S.merged(g, e); return L && S.visible(g, L) && S.visible(g, e); }
  function groupName(e) { return jetView() ? e.call : [e].concat(S.flying(g, 'E').filter(function (f) { return S.merged(g, f) === e && S.visible(g, f); })).map(function (f, i) { return i ? f.call.replace('Bandit ', '') : f.call; }).join(' + '); }
/*DRAW*/
  function text(s, x, y, col, size, al, bold) { cx.font = (bold ? '600 ' : '') + (size || 12) + 'px Bahnschrift, "Segoe UI", sans-serif'; cx.textAlign = al || 'left'; cx.lineWidth = 3; cx.strokeStyle = 'rgba(8,18,24,.8)'; cx.lineJoin = 'round'; cx.strokeText(s, x, y); cx.fillStyle = col; cx.fillText(s, x, y); }
  function ring(x, y, r, col, w, dash) { cx.strokeStyle = col; cx.lineWidth = w || 1; cx.setLineDash(dash || []); cx.beginPath(); cx.arc(x, y, Math.max(0, r), 0, 7); cx.stroke(); cx.setLineDash([]); }
  function dart(x, y, h, r, fill) { cx.save(); cx.translate(x, y); cx.rotate(h); cx.beginPath(); cx.moveTo(r * 1.25, 0); cx.lineTo(-r * 0.85, r * 0.8); cx.lineTo(-r * 0.4, 0); cx.lineTo(-r * 0.85, -r * 0.8); cx.closePath(); cx.fillStyle = fill; cx.fill(); cx.lineWidth = 1.5; cx.strokeStyle = 'rgba(11,23,29,.9)'; cx.stroke(); cx.restore(); }
  function line(a, b, col, w, dash) { var s = V.seg(a, b); if (!s) return; cx.strokeStyle = col; cx.lineWidth = w || 1; cx.setLineDash(dash || []); cx.beginPath(); cx.moveTo(s[0][0], s[0][1]); cx.lineTo(s[1][0], s[1][1]); cx.stroke(); cx.setLineDash([]); }
  function w3(o) { var a = V.actor(o.id); return a && a.kind === 'jet' ? [a.x, a.z, a.alt] : [o.x, o.y, V.altOf(o)]; }

  function draw(now) {
    var jn = jetness(), M = T.map, a = g.awacs, near = clamp(Math.log(cam.s / cam.fit) / Math.log(60), 0, 1), big = Math.max(0, cam.s * 0.0189 - 26) * 0.6;
    cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.clearRect(0, 0, W, H); if (shake > 0.3 && !CALM) cx.translate(Math.sin(now / 17) * shake, Math.cos(now / 13) * shake);
    if (!running) return; // nothing but the view behind the start screen
    var R0 = cam.cine ? 15 : 13 + near * 8 + big; // how big a jet looks, for rings and labels
    if (jn < 1) { var bc = 'rgba(244,234,214,' + 0.22 * (1 - jn) + ')', B = [[M.x0, M.y0, ALT], [M.x1, M.y0, ALT], [M.x1, M.y1, ALT], [M.x0, M.y1, ALT]]; for (var bi = 0; bi < 4; bi++) line(B[bi], B[(bi + 1) % 4], bc, 1, [8, 7]);
      cx.globalAlpha = 1 - jn; if (a.state === 'fly' && window.RANGES) { var p1 = spot(a.x + T.awacsRadar * 0.8, a.y - T.awacsRadar * 0.6), p2 = spot(a.x + T.awacsRadarLow * 0.8, a.y + T.awacsRadarLow * 0.6); text('Our radar', p1.x + 8, p1.y, 'rgba(236,182,81,.85)', 12); text('Low-flying jets show only inside here', p2.x + 8, p2.y, 'rgba(236,182,81,.75)', 12); var f0 = ours()[0]; if (f0) { var p3 = spot(f0.x + Math.cos(f0.h) * S.jetEyes(f0) * 0.78, f0.y + Math.sin(f0.h) * S.jetEyes(f0) * 0.78); text("Your jets' radar", p3.x, p3.y - 6, 'rgba(150,228,208,.9)', 12, 'center'); } } cx.globalAlpha = 1; }
    // a thin line from each jet down to the sea shows its height
    if (!cam.cine) { S.flying(g, 'F').concat(S.flying(g, 'E').filter(function (e) { return S.visible(g, e); })).forEach(function (j) { var p = w3(j), c = j.side === 'F' ? 'rgba(236,182,81,' : 'rgba(240,86,95,'; line(p, [p[0], p[1], 0], c + (0.28 - 0.12 * near) + ')', 1); var q = V.P(p[0], p[1], 0); if (q) { cx.fillStyle = c + '.5)'; cx.beginPath(); cx.ellipse(q.x, q.y, 3 + near * 3, 1.6 + near, 0, 0, 7); cx.fill(); } }); if (a.state === 'fly') line([a.x, a.y, V.altOf(a)], [a.x, a.y, 0], 'rgba(143,211,164,.3)', 1); }

    // Order lines
    var drawn = {}, E = S.flying(g, 'E');
    if (!cam.cine) ours().forEach(function (j) {
      var o = j.order, p = null, col = 'rgba(236,182,81,.65)', id = null; if (o.type === 'move' && !o.done) p = [o.x, o.y, ALT]; else if (o.type === 'attack') { id = S.find(g, o.target); p = id && (S.visible(g, id) ? w3(id) : id.last ? [id.last.x, id.last.y, ALT] : null); col = 'rgba(240,86,95,.7)'; } else if (o.type === 'cover') { id = S.chuteOf(g, o.target) || S.find(g, o.target); p = id && [id.x, id.y, V.altOf(id)]; col = 'rgba(255,131,71,.8)'; }
      if (!p) return; var on = sel.indexOf(j.id) >= 0; cx.globalAlpha = on ? 1 : 0.35; line(w3(j), p, col, 1.3, [5, 6]); var k = o.type + (o.target || Math.round(o.x) + ',' + Math.round(o.y)); if (!drawn[k]) { drawn[k] = 1; var q = V.P(p[0], p[1], p[2]); if (q) ring(q.x, q.y, o.type === 'move' ? 6 : R0 + 6, col, 1.6); } cx.globalAlpha = 1;
    });
    if (a.order.type === 'move') { line([a.x, a.y, V.altOf(a)], [a.order.x, a.order.y, V.altOf(a)], 'rgba(143,211,164,.7)', 1.3, [5, 6]); var ao = V.P(a.order.x, a.order.y, V.altOf(a)); if (ao) ring(ao.x, ao.y, 7, 'rgba(143,211,164,.85)', 1.6); }

    // A dotted line from every missile to the jet it is chasing
    g.missiles.forEach(function (m) { var t = S.find(g, m.to), ma = V.actor('m' + m.id); if (t && t.state === 'fly' && ma && ma.x != null) line([ma.x, ma.z, ma.alt], w3(t), m.side === 'F' ? 'rgba(236,182,81,.3)' : 'rgba(255,96,100,.5)', 1, [2, 5]); });

    // The AWACS
    if (a.state === 'fly') { var A = at(a); if (sel[0] === 'awacs') ring(A.x, A.y, R0 * 1.5 + 6, C.text, 2); if (g.missiles.some(function (m) { return m.to === 'awacs'; })) ring(A.x, A.y, R0 * 1.5 + 10 + 4 * Math.sin(now / 90), C.red, 2.5); if (!cam.cine) text('AWACS (you)', A.x, A.y + R0 * 1.3 + 16, C.text, 13, 'center', true); }

    // Enemies we see, and ghosts of the ones we lost
    g.jets.forEach(function (e) {
      if (e.side !== 'E' || !e.last || e.state === 'down') return; var vis = S.visible(g, e) && e.state === 'fly';
      if (vis && !cam.cine && !jetView() && hidden(e)) return;
      if (vis) { var p = at(e); if (cam.cine && p.x > -999) { var cq = S.find(g, cam.cine.id); if (cq && cq.tgt === e.id) { lockFrame(p.x, p.y, Math.max(12, 9.5 * H / 0.77 / 1000 / p.z), 'rgba(240,86,95,.9)', 1.4); text((S.dist(cq, e) * 1000 / 10 | 0) * 10 + ' m', p.x + 20, p.y + 4, '#ff9aa0', 12); } } cx.globalAlpha = e.gone ? 0.6 : 1; text(near > 0.25 || cam.cine ? e.call + ', level ' + e.skill : groupName(e), p.x, p.y - R0 * 0.8 - 8, '#ff9aa0', 12, 'center', true); var yy = p.y + R0 * 0.8 + 16;
        if (e.gone) text('leaving', p.x, yy, C.dim, 11, 'center'); else if (e.hunt && e.tgt) text('fighting ' + ((S.find(g, e.tgt) || {}).call || ''), p.x, yy, '#ff9aa0', 12, 'center'); else if (e.hunt) text('hunting the parachute', p.x, yy, '#ffb0a6', 12, 'center', true); else if (e.evade && jn > 0.4) text('Defending', p.x, yy, '#ffb0a6', 12, 'center'); else if (jn > 0.4 && g.t - (e.dfT || -9) < 0.4) text(e.df, p.x, yy, '#ff9aa0', 12, 'center'); cx.globalAlpha = 1; }
      else { var age = g.t - e.last.t; if (age > 28 || cam.cine) return; var l = spot(e.last.x, e.last.y); cx.globalAlpha = 0.65 * (1 - age / 28); ring(l.x, l.y, 9 + age * 0.8, C.red, 1.2, [3, 4]); text('last seen ' + Math.round(age) + ' s ago', l.x, l.y + 24, '#ff9aa0', 11, 'center'); cx.globalAlpha = 1; }
    });

    // Our jets
    S.flying(g, 'F').forEach(function (j) {
      var p = at(j), x = p.x, y = p.y, on = sel.indexOf(j.id) >= 0; if (jn > 0.3 && on && !cam.cine) ring(x, y, R0 + 5, 'rgba(244,234,214,.75)', 1.6); if ((j.evade || g.t - (j.threatT || -9) < 0.4) && !cam.cine) ring(x, y, R0 + 3 + 3 * Math.sin(now / 80), C.red, 2);
      if (jn > 0 && !(cam.cine && cam.cine.id === j.id)) { cx.globalAlpha = jn; text(j.call, x, y - R0 * 0.9 - 8, on ? C.text : C.gold, 14, 'center', true); if ((near > 0.3 || on || g.t - (j.dfT || -9) < 0.4) && (near > 0.62 || !/^In formation/.test(j.act || '') || (on && sel.length === 1))) text(S.seen(g, j) ? j.act : j.act + ' (unseen)', x, y + R0 * 0.9 + 17, C.dim, 12, 'center'); var q = quotes[j.id]; if (q && now - q.t < 4200) bubble(q.s, x, y - R0 * 0.9 - 28); cx.globalAlpha = 1; }
    });

    // Squad icons when zoomed out
    var placed = [];
    if (jn < 1) parts().forEach(function (p) {
      var Q = p.jets.map(at), mx = 0, my = 0, top = 1e9; Q.forEach(function (q) { mx += q.x / Q.length; my += q.y / Q.length; top = Math.min(top, q.y); }); var X = mx, Y = Math.max(my - 80, top) - 36, on = p.jets.some(function (j) { return sel.indexOf(j.id) >= 0; });
      placed.forEach(function (q) { if (Math.abs(q.x - X) < 135 && Math.abs(q.y - Y) < 44) Y = q.y - 44; }); placed.push({ x: X, y: Y });
      cx.globalAlpha = (1 - jn) * 0.5; cx.strokeStyle = C.gold; cx.lineWidth = 1; Q.forEach(function (q) { cx.beginPath(); cx.moveTo(X, Y + 12); cx.lineTo(q.x, q.y - 8); cx.stroke(); });
      cx.globalAlpha = 1 - jn; var many = parts().length > 1, solo = many && p.jets.length === 1, s = solo ? GREEK[p.n] : 'LAST LIGHT' + (many ? ' ' + GREEK[p.n] : ''), n = solo ? p.jets[0].call : many ? p.jets.length + ' jets' : p.jets.length + '/4'; cx.font = '600 13px Bahnschrift, "Segoe UI", sans-serif'; var w = cx.measureText(s + '  ' + n).width + 20;
      cx.fillStyle = on ? C.gold : '#1b323b'; cx.strokeStyle = on ? C.text : C.gold; cx.lineWidth = 1.5; cx.beginPath(); cx.rect(X - w / 2, Y - 12, w, 23); cx.fill(); cx.stroke(); cx.fillStyle = on ? '#1c1405' : C.text; cx.textAlign = 'center'; cx.fillText(s + '  ' + n, X, Y + 4);
      var seen = S.partSeen(g, p.n); text(seen ? 'SEEN BY ENEMY' : 'UNSEEN', X, Y - 18, seen ? '#ff9aa0' : '#8fd3a4', 11, 'center', true); p.hx = X; p.hy = Y; p.hw = w; cx.globalAlpha = 1; hits.push(p);
    });

    // Lock frames: gold on enemies we have locked, red on our jets
    var lockT = []; E.forEach(function (e) {
      if (!S.visible(g, e)) return; var n = 0, p = 0; S.flying(g, 'F').forEach(function (j) { if (j.locks[e.id] == null) return; p = Math.max(p, Math.min(1, (g.t - j.locks[e.id]) / T.lockTime)); if (S.locked(g, j, e)) n++; }); if (p <= 0) return; var q = at(e);
      lockFrame(q.x, q.y, R0 + 5 + (1 - p) * 16, n ? C.gold : 'rgba(236,182,81,.5)', n ? 2 : 1.2); if (n && !lockT.some(function (k) { return Math.abs(k[0] - q.x) < 60 && Math.abs(k[1] - q.y) < 14; })) { lockT.push([q.x, q.y]); if (!cam.cine) text(n > 1 ? 'LOCK x' + n : 'LOCK', q.x + R0 + 10, q.y + 4, C.gold, 11, 'left', true); }
    });
    S.flying(g, 'F').forEach(function (j) { if (j.lockedBy && !(cam.cine && cam.cine.id === j.id)) { var q = at(j); lockFrame(q.x, q.y, R0 + 4, C.red, 1.6); } });

    // Parachutes
    g.chutes.forEach(function (c) {
      var q = at(c), x = q.x, y = q.y, mine = c.side === 'F', r = R0 * 0.9 + 4; if (!mine) return; if (c.state !== 'air') { text(c.state === 'safe' ? c.call + ' rescued' : c.call + ' lost', x, y, c.state === 'safe' ? '#8fd3a4' : C.red, 14, 'center', true); return; }
      if (c.hunter) ring(x, y, r + 8 + 4 * Math.sin(now / 110), C.red, 2.5); cx.strokeStyle = C.ember; cx.lineWidth = 3; cx.beginPath(); cx.arc(x, y, r + 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * c.left / T.chuteTime); cx.stroke(); text(c.call + ', ' + Math.ceil(c.left) + ' s', x, y + r + 20, C.ember, 14, 'center', true);
    });
    pops = pops.filter(function (p) { return now - p.t < p.d; }); pops.forEach(function (p) { var k = (now - p.t) / p.d, q = spot(p.x, p.y); cx.globalAlpha = Math.min(1, 2.5 * (1 - k)); text(p.s, q.x, q.y - 30 - 20 * k, p.c, p.z, 'center', true); cx.globalAlpha = 1; });
    marks = marks.filter(function (m) { return now - m.t < 700; }); marks.forEach(function (m) { var k = (now - m.t) / 700, q = spot(m.x, m.y); cx.globalAlpha = 1 - k; ring(q.x, q.y, 22 - 16 * k, m.c, 2.5); cx.globalAlpha = 1; });
    g.chutes.forEach(function (c) { if (c.side === 'F' && c.state === 'air') edge(c, c.hunter ? C.red : C.ember, c.call); }); if (jn > 0.5 && !cam.cine && a.state === 'fly') edge(a, '#8fd3a4', 'AWACS');
    if (cam.cine) { var cj = S.find(g, cam.cine.id); if (cj) { text(cj.call + '   ' + Math.round(cj.v * 3600 / 10) * 10 + ' km/h   ' + cj.n.toFixed(1) + ' g   ' + Math.round(cj.alt * 100) * 10 + ' m high', W / 2, H - 62, C.gold, 16, 'center', true); text((cj.lockedBy && !cj.evade ? 'An enemy has a lock! ' : '') + cj.act, W / 2, H - 41, cj.lockedBy || cj.evade || g.t - (cj.threatT || -9) < 0.4 ? '#ff9aa0' : C.text, 14, 'center'); var cq2 = quotes[cj.id]; if (cq2 && now - cq2.t < 4200) bubble(cq2.s, W / 2, H - 86); } text('Mouse wheel: distance.  V: back to the map', W / 2, H - 20, C.dim, 12, 'center'); }
    if (box) { cx.fillStyle = 'rgba(236,182,81,.12)'; cx.strokeStyle = C.gold; cx.lineWidth = 1.5; cx.fillRect(box.x, box.y, box.w, box.h); cx.strokeRect(box.x, box.y, box.w, box.h); }
    if (g.t - a.hitT < 0.7) { cx.fillStyle = 'rgba(240,86,95,' + 0.35 * (1 - (g.t - a.hitT) / 0.7) + ')'; cx.fillRect(0, 0, W, H); }
  }
  var radioLines = 8;
/*EDGE*/
  function edge(p, col, label) {
    var q = V.P(p.x, p.y, V.altOf(p)), L = 265, Rr = W - 40, Tt = 70, B = H - 130, a; if (q && q.x > L - 30 && q.x < Rr && q.y > Tt - 20 && q.y < B + 20) return;
    if (q) a = Math.atan2(q.y - H / 2, q.x - W / 2); else { var y = cam.yaw || 0, dx = p.x - cam.x, dy = p.y - cam.y; a = Math.atan2(dx * -Math.sin(-y) + dy * Math.cos(y), dx * Math.cos(y) + dy * Math.sin(-y)); }
    var k = Math.min(Math.abs((W / 2 - 60) / (Math.cos(a) || 1e-6)), Math.abs((H / 2 - 100) / (Math.sin(a) || 1e-6))), ex = clamp(W / 2 + Math.cos(a) * k, L, Rr), ey = clamp(H / 2 + Math.sin(a) * k, Tt, B); dart(ex, ey, a, 11, col); text(label, ex, ey + 25, col, 12, 'center', true);
  }

  /* ---------- finding what is under the mouse ---------- */
  var hits = [];
  function under(x, y) {
    var best = null, bd = 1e9, near = clamp(Math.log(cam.s / cam.fit) / Math.log(60), 0, 1), R0 = 13 + near * 8 + Math.max(0, cam.s * 0.0189 - 26) * 0.6; function tryIt(kind, o, r) { var p = at(o), d = Math.hypot(p.x - x, p.y - y); if (d < r && d < bd) { bd = d; best = { kind: kind, o: o }; } }
    g.chutes.forEach(function (c) { if (c.side === 'F' && c.state === 'air') tryIt('chute', c, R0 + 18); });
    S.flying(g, 'E').forEach(function (e) { if (S.visible(g, e)) tryIt('enemy', e, R0 + 14); });
    ours().forEach(function (j) { tryIt('jet', j, jetView() ? R0 + 16 : 15); });
    if (g.awacs.state === 'fly') tryIt('awacs', g.awacs, R0 + 16);
    if (!best && !jetView()) hits.forEach(function (p) { if (Math.abs(x - p.hx) < p.hw / 2 + 4 && Math.abs(y - p.hy) < 18) best = { kind: 'part', o: p }; });
    return best;
  }
