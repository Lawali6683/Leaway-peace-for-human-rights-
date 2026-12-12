const MD = { g: "#0b4a2e", l: "#8dc63f", r: "#c4161c", k: "#13201a" };
const MD_IM = "https://i.imgur.com/", MD_SITE = "https://leadwayhumanrights.com.ng";
const mdLoad = u => new Promise(r => { const i = new Image(), t = setTimeout(r, 15000, null); i.crossOrigin = "anonymous"; i.onload = () => { clearTimeout(t); r(i) }; i.onerror = () => { clearTimeout(t); r(null) }; i.src = u });
const mdImg = u => u ? Promise.race([mdLoad(u), new Promise(r => setTimeout(r, 10000, null))]) : Promise.resolve(null);
function mdWrap(x, t, px, py, mw, lh) {
  let l = "", y = py;
  t.split(" ").forEach(w => { const k = l ? l + " " + w : w; if (x.measureText(k).width > mw && l) { x.fillText(l, px, y); l = w; y += lh } else l = k });
  x.fillText(l, px, y); return y;
}
const mdPix = (i, f) => { try { const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0); return f(c, x, x.getImageData(0, 0, c.width, c.height)) } catch (z) { return i } };
const mdTrim = i => i && mdPix(i, (c, x, d) => {
  let a = c.width, b = c.height, e = 0, g = 0;
  for (let y = 0; y < c.height; y++) for (let k = 0; k < c.width; k++) { const p = (y * c.width + k) * 4; if (d.data[p + 3] > 40 && Math.min(d.data[p], d.data[p + 1], d.data[p + 2]) < 215) { if (k < a) a = k; if (k > e) e = k; if (y < b) b = y; if (y > g) g = y } }
  if (e <= a || g <= b) return i;
  const o = document.createElement("canvas"); o.width = e - a + 1; o.height = g - b + 1; o.getContext("2d").drawImage(c, a, b, o.width, o.height, 0, 0, o.width, o.height); return o;
});
const mdInk = i => i && mdPix(i, (c, x, d) => {
  for (let p = 0; p < d.data.length; p += 4) { d.data[p + 3] = d.data[p + 3] * Math.min(1, (255 - Math.min(d.data[p], d.data[p + 1], d.data[p + 2])) / 150); d.data[p] = 24; d.data[p + 1] = 54; d.data[p + 2] = 210 }
  x.putImageData(d, 0, 0); return c;
});
const mdAll = async p => {
  const [logo, un, sign, seal, pic] = await Promise.all(["ZezHyKS.png", "cJJDMfq.png", "Ltvciaq.png", "0lSFlSi.png"].map(n => mdImg(MD_IM + n)).concat([mdImg(p)]));
  return [logo, un, mdTrim(sign), mdInk(seal), pic];
};
const MD_C39 = { 0: "nnnwwnwnn", 1: "wnnwnnnnw", 2: "nnwwnnnnw", 3: "wnwwnnnnn", 4: "nnnwwnnnw", 5: "wnnwwnnnn", 6: "nnwwwnnnn", 7: "nnnwnnwnw", 8: "wnnwnnwnn", 9: "nnwwnnwnn", A: "wnnnnwnnw", B: "nnwnnwnnw", C: "wnwnnwnnn", D: "nnnnwwnnw", E: "wnnnwwnnn", F: "nnwnwwnnn", G: "nnnnnwwnw", H: "wnnnnwwnn", I: "nnwnnwwnn", J: "nnnnwwwnn", K: "wnnnnnnww", L: "nnwnnnnww", M: "wnwnnnnwn", N: "nnnnwnnww", O: "wnnnwnnwn", P: "nnwnwnnwn", Q: "nnnnnnwww", R: "wnnnnnwwn", S: "nnwnnnwwn", T: "nnnnwnwwn", U: "wwnnnnnnw", V: "nwwnnnnnw", W: "wwwnnnnnn", X: "nwnnwnnnw", Y: "wwnnwnnnn", Z: "nwwnwnnnn", "-": "nwnnnnwnw", ".": "wwnnnnwnn", " ": "nwwnnnwnn", "*": "nwnnwnwnn", "$": "nwnwnwnnn", "/": "nwnwnnnwn", "+": "nwnnnwnwn", "%": "nnnwnwnwn" };
const mdDay = t => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }).toUpperCase();
function mdKit(x) {
  const fit = (i, cx, cy, s, a, mo) => { if (!i) return; const r = Math.min(s / i.width, s / i.height); x.save(); x.globalAlpha = a || 1; x.globalCompositeOperation = mo || "source-over"; x.drawImage(i, cx - i.width * r / 2, cy - i.height * r / 2, i.width * r, i.height * r); x.restore() };
  const tx = (t, px, py, size, col, mw, w, fam) => { x.font = `${w || 700} ${size}px ${fam || "Arial,sans-serif"}`; x.fillStyle = col || MD.k; x.textAlign = "center"; x.fillText(t, px, py, mw) };
  const poly = (col, pts) => { x.fillStyle = col; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.fill() };
  const rr = (a, b, w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); x.fill() };
  const qr = (code, px, py, s) => { if (!window.QRCode) return; const q = document.createElement("div"); new QRCode(q, { text: MD_SITE + "/id?code=" + encodeURIComponent(code), width: 400, height: 400, correctLevel: QRCode.CorrectLevel.M }); const k = q.querySelector("canvas"); if (k) { x.fillStyle = "#fff"; x.fillRect(px - 8, py - 8, s + 16, s + 16); x.imageSmoothingEnabled = false; x.drawImage(k, px, py, s, s); x.imageSmoothingEnabled = true } };
  const line = (a, b, y) => { x.fillStyle = MD.k; x.fillRect(a, y, b - a, 2) };
  const sig = (i, cx, ly, h) => { if (!i) return; const r = Math.min(h / i.height, 260 / i.width); x.save(); x.globalCompositeOperation = "multiply"; x.drawImage(i, cx - i.width * r / 2, ly - 3 - i.height * r, i.width * r, i.height * r); x.restore() };
  const stamp = (i, cx, cy, s, rot) => { if (!i) return; const r = s / Math.max(i.width, i.height); x.save(); x.translate(cx, cy); x.rotate(rot || 0); x.globalAlpha = .95; x.drawImage(i, -i.width * r / 2, -i.height * r / 2, i.width * r, i.height * r); x.restore() };
  const bar = (t, px, py, w, h) => { const q = "*" + t + "*", n = w / (q.length * 16 - 1); let cx = px; x.fillStyle = MD.k; for (const ch of q) { const p = MD_C39[ch]; if (!p) continue; for (let i = 0; i < 9; i++) { const bw = (p[i] === "w" ? 3 : 1) * n; if (i % 2 === 0) x.fillRect(cx, py, bw, h); cx += bw } cx += n } };
  return { fit, tx, poly, rr, qr, line, sig, stamp, bar };
}
async function drawId(f, b, m) {
  const W = 640, H = 1012, CX = 320;
  f.width = b.width = W; f.height = b.height = H;
  const [logo, un, sign, seal, pic] = await mdAll(m.photo);
  let x = f.getContext("2d"), k = mdKit(x);
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  k.fit(logo, CX, 640, 480, .14);
  const head = (col, y) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, y); x.quadraticCurveTo(W / 2, y + 110, 0, y); x.fill() };
  head(MD.l, 224); head(MD.g, 208);
  k.tx("HUMAN RIGHTS", W / 2, 72, 62, "#fff", 600, 900);
  k.tx("LEADWAY PEACE FOUNDATION FOR HUMAN RIGHTS AID", W / 2, 106, 20, "#fff", 600);
  k.tx("Block 9A Dantata House, Katsina Road, Kano State, Nigeria", W / 2, 134, 17, "#e9efe3", 600, 400);
  k.tx("leadwayhumanrights.com.ng", W / 2, 158, 17, "#e9efe3", 600, 400);
  x.fillStyle = "#fff"; x.beginPath(); x.arc(W / 2, 258, 76, 0, 7); x.fill();
  k.fit(logo, W / 2, 258, 142);
  k.tx("RC 7373969", W / 2, 354, 17, MD.g, 300);
  k.fit(un, 548, 296, 76); k.tx("UNV 086037", 548, 352, 15, MD.g, 110);
  k.rr(14, 372, 56, 548, 14, "#0b7a1b"); k.rr(17, 375, 50, 542, 12, "#fff");
  const gr = x.createLinearGradient(20, 0, 64, 0); gr.addColorStop(0, "#27c408"); gr.addColorStop(.45, "#7dfa24"); gr.addColorStop(1, "#27c408");
  k.rr(20, 378, 44, 536, 10, gr); k.rr(24, 382, 14, 528, 6, "rgba(255,255,255,.3)");
  x.save(); x.translate(43, 646); x.rotate(-Math.PI / 2); x.font = "900 27px Impact,'Arial Black',Arial,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; x.lineWidth = 6; x.strokeStyle = "#0b5a14";
  x.strokeText("LEADWAY PEACE FOUNDATION FOR HUMAN RIGHTS AID", 0, 0, 515); x.fillStyle = "#fff"; x.fillText("LEADWAY PEACE FOUNDATION FOR HUMAN RIGHTS AID", 0, 0, 515); x.restore();
  x.fillStyle = MD.g; x.fillRect(CX - 124, 366, 248, 308);
  x.fillStyle = "#e9efe3"; x.fillRect(CX - 118, 372, 236, 296);
  if (pic) { const r = Math.max(236 / pic.width, 296 / pic.height), sw = 236 / r, sh = 296 / r; x.drawImage(pic, (pic.width - sw) / 2, (pic.height - sh) * .15, sw, sh, CX - 118, 372, 236, 296) }
  k.stamp(seal, CX + 100, 680, 112, -.2);
  k.tx(m.name || "", CX, 732, 34, MD.k, 470, 900);
  k.rr(CX - 224, 746, 448, 42, 4, MD.r);
  k.tx(m.position || "MEMBER", CX, 776, 24, "#fff", 410);
  k.tx("ID NO", CX, 812, 16, MD.r);
  k.tx(m.code, CX, 842, 28, MD.g, 470, 900);
  k.tx("VALIDITY", CX, 874, 16, MD.r);
  k.tx(m.valid ? "EXPIRES " + mdDay(m.valid) : "PENDING APPROVAL", CX, 902, 24, MD.k, 480);
  x.fillStyle = MD.g; x.fillRect(0, 934, W, 78);
  x.fillStyle = MD.l; x.fillRect(0, 934, W, 8);
  k.tx("WORKING TO SERVE HUMANITY", W / 2, 986, 28, "#fff", 600);
  x = b.getContext("2d"); k = mdKit(x);
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  k.fit(logo, W / 2, 520, 520, .14);
  x.fillStyle = MD.l; x.fillRect(0, 0, W, 180);
  k.tx("LPFHRA GLOBAL", W / 2, 74, 50, MD.k, 600, 900);
  k.tx("REG. 7373969", W / 2, 112, 24, MD.k);
  x.fillStyle = "#fff"; x.beginPath(); x.arc(W / 2, 200, 82, 0, 7); x.fill();
  k.fit(logo, W / 2, 200, 154);
  let y = 322;
  x.textAlign = "left"; x.fillStyle = MD.k; x.font = "400 21px Arial,sans-serif";
  ["1. The person whose photograph appears overleaf is a member of LPFHRA.", "2. Please give them assistance in discharging their duties.", "3. Our aim is to promote peace and human rights activities.", "4. We defend fundamental rights and civil liberties under the Universal Declaration of Human Rights.", "5. This card gives no police, judicial or government powers.", "6. If found, return to our office or the nearest police station."].forEach(t => { y = mdWrap(x, t, 46, y, 550, 27) + 41 });
  const bt = Math.min(y - 14, 650);
  k.bar(m.code, 60, bt, 520, 62); k.tx(m.code, W / 2, bt + 90, 18, MD.k, 520, 700);
  k.rr(46, 744, 548, 3, 1, MD.l);
  k.qr(m.code, 62, 776, 132);
  k.tx("Scan to verify", 128, 934, 17, MD.k, 150);
  k.sig(sign, 450, 880, 76); k.line(320, 580, 880);
  k.tx("Authorized Signature", 450, 908, 19, MD.k, 270);
  k.tx("Amb. Lawal Haruna Gusau", 450, 932, 15, MD.k, 270, 400);
  x.fillStyle = MD.g; x.fillRect(0, 956, W, 56);
  k.tx("leadwayhumanrights@gmail.com", W / 2, 992, 22, "#fff", 580);
}
async function drawMemCert(c, m) {
  const W = c.width = 1400, H = c.height = 1040, x = c.getContext("2d"), k = mdKit(x);
  const [logo, un, sign, seal, pic] = await mdAll("");
  const serif = "Georgia,serif";
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  k.poly(MD.g, [[0, 0], [330, 0], [0, 330]]); k.poly(MD.r, [[350, 0], [420, 0], [0, 420], [0, 350]]); k.poly(MD.l, [[440, 0], [490, 0], [0, 490], [0, 440]]);
  k.poly(MD.g, [[W, H], [W - 330, H], [W, H - 330]]); k.poly(MD.r, [[W - 350, H], [W - 420, H], [W, H - 420], [W, H - 350]]); k.poly(MD.l, [[W - 440, H], [W - 490, H], [W, H - 490], [W, H - 440]]);
  x.fillStyle = "#fff"; x.fillRect(44, 44, W - 88, H - 88);
  k.fit(logo, W / 2, 540, 600, .13);
  x.strokeStyle = MD.l; x.lineWidth = 12; x.strokeRect(54, 54, W - 108, H - 108);
  x.strokeStyle = "#b8932f"; x.lineWidth = 3; x.strokeRect(72, 72, W - 144, H - 144);
  k.tx("LEADWAY PEACE FOUNDATION FOR HUMAN RIGHTS AID", W / 2, 146, 48, MD.g, 1150, 900);
  k.tx("(LPFHRA GLOBAL)", W / 2, 188, 30, MD.k);
  k.tx("Block 9A Dantata House, opp. Tijjani Hashim Underpass, Katsina Road, Kano State", W / 2, 232, 23, MD.r, 800);
  k.tx("leadwayhumanrights@gmail.com  |  leadwayhumanrights.com.ng", W / 2, 262, 23, MD.r, 800);
  k.fit(logo, 220, 292, 170); k.fit(un, 1180, 280, 140);
  k.tx("UNV 086037", 1180, 380, 22, MD.g);
  k.tx("RC 7373969", 220, 404, 24, MD.g, 220);
  k.tx("HUMAN RIGHTS", W / 2, 346, 82, MD.k, 800, 900);
  k.tx(m.position ? "Certificate of Appointment" : "Certificate of Membership", W / 2, 400, 44, MD.r, 800, 700, serif);
  k.tx("This certificate is proudly presented to", W / 2, 444, 28, MD.k, 800, 400, serif);
  k.tx(m.name || "", W / 2, 524, 66, MD.g, 1050, 900);
  k.line(250, W - 250, 544);
  k.tx(m.position || "MEMBER", W / 2, 596, 40, MD.k, 1000, 900);
  ["Having fulfilled the conditions of membership and undertaken to subscribe to the Code of Ethics", "and the Rules and Practices of the Organization, has been recorded as an Affiliated Member."].forEach((t, i) => k.tx(t, W / 2, 646 + i * 36, 26, MD.k, 1150, 400, serif));
  k.tx("ID NO: " + m.code, W / 2, 726, 30, MD.g, 900);
  k.tx(m.valid ? "VALID UNTIL " + mdDay(m.valid) : "PENDING CONFIRMATION BY LPFHRA", W / 2, 762, 24, m.valid ? MD.g : MD.r, 900);
  k.tx("Congratulations", W / 2, 806, 44, MD.r, 600, 700, serif);
  k.qr(m.code, 656, 822, 88);
  k.stamp(seal, 540, 880, 150, -.15);
  k.tx(mdDay(m.date || Date.now()), 290, 896, 28); k.line(150, 430, 905); k.tx("Date", 290, 936, 24);
  k.sig(sign, 1110, 905, 90); k.line(960, 1260, 905);
  k.tx("Authorized Signature", 1110, 936, 24, MD.k, 320);
  k.tx("Amb. Lawal Haruna Gusau, National President", 1110, 960, 18, MD.k, 340, 400);
}
async function drawAgreement(c, m) {
  const W = c.width = 1000, H = c.height = 1414, x = c.getContext("2d"), k = mdKit(x);
  const [logo, un, sign, seal, pic] = await mdAll(m.photo);
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  k.fit(logo, W / 2, H / 2, 640, .13);
  x.strokeStyle = MD.g; x.lineWidth = 6; x.strokeRect(24, 24, W - 48, H - 48);
  x.fillStyle = MD.g; x.fillRect(24, 24, W - 48, 210);
  x.fillStyle = MD.l; x.fillRect(24, 234, W - 48, 8);
  x.fillStyle = "#fff"; x.beginPath(); x.arc(150, 130, 78, 0, 7); x.fill();
  k.fit(logo, 150, 130, 144);
  k.tx("LEADWAY PEACE FOUNDATION", 480, 90, 30, "#fff", 480, 900);
  k.tx("FOR HUMAN RIGHTS AID INTERNATIONAL", 480, 128, 24, "#fff", 480, 700);
  k.tx("RC 7373969 | UNV 086037", 480, 164, 20, "#e9efe3", 480, 400);
  k.tx("leadwayhumanrights@gmail.com", 480, 194, 20, "#e9efe3", 480, 400);
  x.fillStyle = "#fff"; x.fillRect(792, 44, 166, 196);
  x.fillStyle = "#e9efe3"; x.fillRect(798, 50, 154, 184);
  if (pic) { const r = Math.max(154 / pic.width, 184 / pic.height), sw = 154 / r, sh = 184 / r; x.drawImage(pic, (pic.width - sw) / 2, (pic.height - sh) * .15, sw, sh, 798, 50, 154, 184) }
  k.tx("MEMBERSHIP AGREEMENT", W / 2, 304, 40, MD.g, 860, 900);
  x.textAlign = "left"; x.fillStyle = MD.k;
  let y = 356;
  const P = (t, b) => { x.font = (b ? "700 " : "400 ") + "22px Arial,sans-serif"; y = mdWrap(x, t, 70, y, 860, 29) + (b ? 32 : 40) };
  P("This agreement is between Leadway Peace Foundation for Human Rights Aid International (LPFHRA) and " + m.name + " (ID " + m.code + ").");
  P("Rights of the member", 1);
  ["1. Receive an LPFHRA member ID card and certificate.", "2. Take part in training, programmes and meetings of the Foundation.", "3. Receive guidance, referrals and support within the Foundation's lawful mandate."].forEach(t => P(t));
  P("Duties of the member", 1);
  ["4. Obey the laws of the country, the Foundation's Constitution and Code of Conduct.", "5. Promote peace, dignity and human rights without violence, threats or discrimination.", "6. Never claim police, judicial, government or diplomatic powers, and never arrest, detain or punish anyone in the Foundation's name.", "7. Protect the confidential information and personal data of victims, witnesses and families.", "8. Report cases through proper channels and refer serious crimes to the proper authorities.", "9. Never take money for bail, court victories or special treatment. Account for all money received for the Foundation.", "10. Do not use the Foundation's name, logo or ID card for personal gain or political campaigns.", "11. Return the ID card when asked or when membership ends."].forEach(t => P(t));
  P("Duties of the Foundation", 1);
  P("12. Treat every member fairly and keep their data safe. Any ID card can be checked on the Foundation's verification page.");
  P("Suspension", 1);
  P("13. Membership may be suspended or ended if this agreement is broken.");
  P("I have read and understood this agreement and I agree to follow it.", 1);
  const by = Math.max(y + 70, 1220);
  k.line(70, 400, by); k.line(70, 400, by + 80);
  x.textAlign = "left"; x.font = "400 19px Arial"; x.fillStyle = MD.k;
  x.fillText("Member signature: " + m.name, 70, by + 30, 340); x.fillText("Date", 70, by + 110);
  k.sig(sign, 790, by, 84); k.line(590, 950, by);
  k.stamp(seal, 690, by - 20, 140, -.15);
  k.tx("Authorized Signature", 770, by + 32, 20, MD.k, 340);
  k.tx("Amb. Lawal Haruna Gusau, National President", 770, by + 58, 16, MD.k, 340, 400);
}

if (typeof form === "function" && typeof done === "function") {
A.addEventListener("input", e => {
  const t = e.target;
  if (!t.matches("textarea,input:not([type]),input[type=text]") || t.id === "hp" || t.closest("#lf")) return;
  const s = t.selectionStart, n = t.selectionEnd;
  t.value = t.value.toUpperCase();
  t.setSelectionRange(s, n);
});

done = async function (m) {
  m.name = m.name.trim().replace(/\s+/g, " ").toUpperCase();
  m.position = (m.position || "").toUpperCase();
  m.phone = m.phone || ($("#ph") || {}).value || "";
  m.address = (m.address || ($("#ad") || {}).value || "").toUpperCase();
  const who = m.name.replace(/[^A-Z0-9]+/g, "-").slice(0, 60);
  A.innerHTML = `<div class="win y"><h2>\u2705 Registration received</h2><p>Your member code is</p><p class="scr">${esc(m.code)}</p></div><p class="nt">This member is active.</p><p id="ds"></p>
<details class="ed"><summary>Correct a mistake</summary>${L("Full name", IN("en", ""))}${L("Phone", IN("ep", "", "tel"))}${L("Address", IN("ea", ""))}${L("New photo (optional)", `<input id="ef" type="file" accept="image/*">`)}<button type="button" class="go" id="es">Save changes</button><p class="er" id="em2"></p></details>
<p id="ld"><span class="spin"></span>Loading...</p><canvas id="f1" class="idc tall"></canvas><canvas id="b1" class="idc tall"></canvas><canvas id="c1" class="idc"></canvas><canvas id="a1" class="idc"></canvas>
<div class="acts"><button id="d1">ID card (PDF)</button><button id="d2">Certificate (PDF)</button><button id="d3">Agreement (PDF)</button><button id="se">Send to my email</button><button id="sh">Open Gmail / email app</button><button id="again">Register another member</button></div><p class="er" id="sr"></p><p><a href="index.html">Back to home</a></p>`;
  $("#en").value = m.name; $("#ep").value = m.phone; $("#ea").value = m.address;
  $("#again").onclick = () => { photo = ""; docs = []; docB64 = ""; scrollTo(0, 0); form() };
  const cv = ["#f1", "#b1", "#c1", "#a1"].map(s => $(s));
  const files = () => [["ID-CARD", [cv[0], cv[1]], 153], ["CERTIFICATE", [cv[2]], 600], ["AGREEMENT", [cv[3]], 420]].map(p => [who + "-" + p[0] + ".pdf", makePdf(p[1], p[2])]);
  const btn = ["#d1", "#d2", "#d3", "#se", "#sh"].map(s => $(s));
  const jobs = [
    ["ID card", [cv[0], cv[1]], async () => { if (!(await mdImg(m.photo))) throw new Error("The member photo could not be loaded"); await drawId(cv[0], cv[1], m) }],
    ["Certificate", [cv[2]], () => drawMemCert(cv[2], m)],
    ["Agreement", [cv[3]], () => drawAgreement(cv[3], m)]
  ];
  const note = jobs.map(j => { const d = document.createElement("div"); j[1][0].before(d); return d });
  const ready = [false, false, false];
  const run = async i => {
    const [name, list, make] = jobs[i];
    ready[i] = false; btn[i].disabled = btn[3].disabled = btn[4].disabled = true;
    list.forEach(c => c.hidden = true);
    note[i].className = "ls";
    note[i].innerHTML = `<span class="spin"></span>Preparing ${name}...`;
    let timer;
    try {
      await Promise.race([make(), new Promise((r, j) => timer = setTimeout(j, 30000, new Error("It took too long. Check your network")))]);
      list.forEach(c => c.hidden = false);
      note[i].className = ""; note[i].innerHTML = "";
      ready[i] = true; btn[i].disabled = false;
    } catch (z) {
      note[i].className = "er";
      note[i].innerHTML = `<span>${name}: ${esc(z.message || z)}</span> <button type="button">Try again</button>`;
      note[i].querySelector("button").onclick = () => run(i);
    }
    clearTimeout(timer);
    btn[3].disabled = btn[4].disabled = !ready.every(Boolean);
  };
  const draw = () => { $("#ld").textContent = ""; return Promise.all(jobs.map((j, i) => run(i))) };
  btn.slice(0, 3).forEach((b, i) => b.onclick = () => { const p = files()[i]; saveBlob(p[1], p[0]) });
  btn[3].onclick = async () => {
    const sr = $("#sr"); sr.textContent = "Sending...";
    try {
      const out = [];
      for (const p of files()) out.push({ name: p[0], content: await b64(p[1]) });
      const r = await fetch("/api/email", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "docs", code: m.code, email: m.email, files: out }) });
      const d = await r.json();
      sr.textContent = r.ok ? "Sent to " + m.email + ". Please check your inbox and spam folder." : (d.error || "Could not send.") + (d.detail ? " (" + d.detail + ")" : "") + " You can use the Open Gmail button instead.";
    } catch (z) { sr.textContent = "Could not send. Please try again." }
  };
  btn[4].onclick = async () => {
    const sr = $("#sr"), subject = "LPFHRA member documents: " + m.name + " (" + m.code + ")";
    sr.textContent = "Preparing the email...";
    const open = (to, text) => { location.href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text); sr.textContent = "Your email app was opened for " + to + "." };
    try {
      const out = [];
      for (const p of files()) out.push({ name: p[0], content: await b64(p[1]) });
      const r = await fetch("/api/links", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: m.code, files: out }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "failed");
      const label = { "ID-CARD": "ID card", CERTIFICATE: "Certificate", AGREEMENT: "Membership agreement" };
      const list = d.links.map(l => (Object.keys(label).filter(k => l.name.includes(k)).map(k => label[k])[0] || "Document") + ":\n" + l.url).join("\n\n");
      open(d.email || m.email, "Dear " + m.name + ",\n\nYour LPFHRA documents are ready. Open each link to download your PDF. The links work for 7 days.\n\n" + list + "\n\nMember code: " + m.code + "\n\nLPFHRA - Justice, Peace, Human Rights for All");
      return;
    } catch (z) { sr.textContent = "Could not prepare the links (" + (z.message || z) + "). Trying another way..." }
    const body = "Dear " + m.name + ",\n\nYour LPFHRA ID card, certificate and membership agreement are attached.\nMember code: " + m.code + "\n\nLPFHRA - Justice, Peace, Human Rights for All";
    try {
      const fl = files().map(p => new File([p[1]], p[0], { type: "application/pdf" }));
      if (navigator.canShare && navigator.canShare({ files: fl })) { await navigator.share({ files: fl, title: subject, text: body }); sr.textContent = "Choose Gmail and send it to " + m.email + "."; return }
    } catch (z) { if (z && z.name === "AbortError") { sr.textContent = ""; return } }
    open(m.email, body + "\n\n(Please attach the three PDF files you downloaded.)");
  };
  $("#es").onclick = async () => {
    const msg = $("#em2"); msg.textContent = "Saving...";
    try {
      const file = $("#ef").files[0];
      const photo_url = file ? await uploadPhoto(await scale(await readUrl(file), 900, .9)) : "";
      const r = await fetch("/api/member", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: m.code, full_name: $("#en").value, phone: $("#ep").value, address: $("#ea").value, photo_url }) });
      const d = await r.json();
      if (!r.ok) return msg.textContent = d.error || "Could not save.";
      m.name = d.full_name; m.phone = d.phone; m.address = d.address; m.photo = d.photo_url;
      msg.textContent = "Saved.";
      await draw();
    } catch (z) { msg.textContent = "Could not save. Please try again." }
  };
  if (docB64) upDocs(m).then(ok => $("#ds").textContent = ok ? "Your documents were saved privately." : "Your documents could not be saved. Please contact LPFHRA.");
  try { const v = await (await fetch("/api/member?code=" + encodeURIComponent(m.code))).json(); m.valid = v.valid_until || null } catch (z) { }
  await draw();
};
}
