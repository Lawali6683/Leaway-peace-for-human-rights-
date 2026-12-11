const MD_IM = "https://i.imgur.com/", MD_SITE = "https://leadwayhumanrights.com.ng";
const mdLoad = u => new Promise(r => { const i = new Image(), t = setTimeout(r, 15000, null); i.crossOrigin = "anonymous"; i.onload = () => { clearTimeout(t); r(i) }; i.onerror = () => { clearTimeout(t); r(null) }; i.src = u });
function mdWrap(x, t, px, py, mw, lh) {
  let l = "", y = py;
  t.split(" ").forEach(w => { const k = l ? l + " " + w : w; if (x.measureText(k).width > mw && l) { x.fillText(l, px, y); l = w; y += lh } else l = k });
  x.fillText(l, px, y); return y;
}
const MD = { g: "#0b4a2e", l: "#8dc63f", r: "#c4161c", k: "#13201a" };
const mdImg = u => u ? Promise.race([mdLoad(u), new Promise(r => setTimeout(r, 10000, null))]) : Promise.resolve(null);
const mdAll = p => Promise.all([MD_IM + "ZezHyKS.png", MD_IM + "cJJDMfq.png", MD_IM + "Ltvciaq.png", MD_IM + "0lSFlSi.png", p].map(mdImg));
const mdDay = t => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }).toUpperCase();
function mdKit(x) {
  const fit = (i, cx, cy, s, a, mo) => { if (!i) return; const r = Math.min(s / i.width, s / i.height); x.save(); x.globalAlpha = a || 1; x.globalCompositeOperation = mo || "source-over"; x.drawImage(i, cx - i.width * r / 2, cy - i.height * r / 2, i.width * r, i.height * r); x.restore() };
  const tx = (t, px, py, size, col, mw, w, fam) => { x.font = `${w || 700} ${size}px ${fam || "Arial,sans-serif"}`; x.fillStyle = col || MD.k; x.textAlign = "center"; x.fillText(t, px, py, mw) };
  const poly = (col, pts) => { x.fillStyle = col; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.fill() };
  const qr = (code, px, py, s) => { if (!window.QRCode) return; const q = document.createElement("div"); new QRCode(q, { text: MD_SITE + "/id?code=" + encodeURIComponent(code), width: 300, height: 300 }); const k = q.querySelector("canvas"); if (k) { x.fillStyle = "#fff"; x.fillRect(px - 8, py - 8, s + 16, s + 16); x.drawImage(k, px, py, s, s) } };
  const line = (a, b, y) => { x.fillStyle = MD.k; x.fillRect(a, y, b - a, 2) };
  return { fit, tx, poly, qr, line };
}
async function drawId(f, b, m) {
  const W = 640, H = 1012;
  f.width = b.width = W; f.height = b.height = H;
  const [logo, un, sign, seal, pic] = await mdAll(m.photo);
  let x = f.getContext("2d"), k = mdKit(x);
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  k.fit(logo, W / 2, 640, 520, .07);
  const head = (col, y) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, y); x.quadraticCurveTo(W / 2, y + 110, 0, y); x.fill() };
  head(MD.l, 224); head(MD.g, 208);
  k.tx("HUMAN RIGHTS", W / 2, 72, 62, "#fff", 600, 900);
  k.tx("LEADWAY PEACE FOUNDATION FOR HUMAN RIGHTS AID", W / 2, 106, 20, "#fff", 600);
  k.tx("Block 9A Dantata House, Katsina Road, Kano State, Nigeria", W / 2, 134, 17, "#e9efe3", 600, 400);
  k.tx("leadwayhumanrights.com.ng", W / 2, 158, 17, "#e9efe3", 600, 400);
  x.fillStyle = "#fff"; x.beginPath(); x.arc(W / 2, 258, 76, 0, 7); x.fill();
  k.fit(logo, W / 2, 258, 142);
  k.fit(un, 560, 316, 74);
  k.tx("UNV 086037", 560, 370, 14, MD.g);
  k.tx("CAC 7373969", 80, 370, 14, MD.g);
  x.fillStyle = MD.g; x.fillRect(188, 346, 264, 324);
  x.fillStyle = "#e9efe3"; x.fillRect(194, 352, 252, 312);
  if (pic) { const r = Math.max(252 / pic.width, 312 / pic.height), sw = 252 / r, sh = 312 / r; x.drawImage(pic, (pic.width - sw) / 2, (pic.height - sh) * .2, sw, sh, 194, 352, 252, 312) }
  k.fit(seal, 456, 636, 110, 1, "multiply");
  k.tx(m.name || "", W / 2, 718, 36, MD.k, 590, 900);
  x.fillStyle = MD.r; x.fillRect(60, 734, 520, 46);
  k.tx(m.position || "MEMBER", W / 2, 766, 26, "#fff", 500);
  k.tx("ID NO", W / 2, 810, 18, MD.r);
  k.tx(m.code, W / 2, 844, 31, MD.g, 590, 900);
  k.tx("VALIDITY", W / 2, 878, 18, MD.r);
  k.tx(m.valid ? "EXPIRES " + mdDay(m.valid) : "PENDING APPROVAL", W / 2, 908, 24, MD.k, 590);
  x.fillStyle = MD.g; x.fillRect(0, 934, W, 78);
  x.fillStyle = MD.l; x.fillRect(0, 934, W, 8);
  k.tx("WORKING TO SERVE HUMANITY", W / 2, 986, 28, "#fff", 600);
  x = b.getContext("2d"); k = mdKit(x);
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  x.fillStyle = MD.l; x.fillRect(0, 0, W, 180);
  k.tx("LPFHRA GLOBAL", W / 2, 74, 50, MD.k, 600, 900);
  k.tx("REG. 7373969", W / 2, 112, 24, MD.k);
  x.fillStyle = "#fff"; x.beginPath(); x.arc(W / 2, 200, 82, 0, 7); x.fill();
  k.fit(logo, W / 2, 200, 154);
  let y = 326;
  x.textAlign = "left"; x.fillStyle = MD.k; x.font = "400 22px Arial";
  ["1. The person whose photograph appears overleaf is a member of LPFHRA.", "2. Please give them assistance in discharging their duties.", "3. Our aim is to promote peace and human rights activities.", "4. We defend fundamental rights and civil liberties under the Universal Declaration of Human Rights.", "5. This card gives no police, judicial or government powers.", "6. If found, return to our office or the nearest police station."].forEach(t => { y = mdWrap(x, t, 46, y, 550, 28) + 38 });
  k.qr(m.code, 250, 650, 140);
  k.tx("Scan to verify", W / 2, 820, 17);
  k.fit(sign, W / 2, 866, 120, 1, "multiply");
  k.line(180, 460, 906);
  k.tx("Authorized Signature", W / 2, 932, 20);
  x.fillStyle = MD.g; x.fillRect(0, 956, W, 56);
  k.tx("leadwayhumanrights@gmail.com", W / 2, 992, 22, "#fff");
}
async function drawMemCert(c, m) {
  const W = c.width = 1400, H = c.height = 990, x = c.getContext("2d"), k = mdKit(x);
  const [logo, un, sign, seal] = await mdAll("");
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  k.fit(logo, W / 2, 540, 620, .07);
  k.poly(MD.g, [[0, 0], [330, 0], [0, 330]]); k.poly(MD.r, [[350, 0], [420, 0], [0, 420], [0, 350]]); k.poly(MD.l, [[440, 0], [490, 0], [0, 490], [0, 440]]);
  k.poly(MD.g, [[W, H], [W - 330, H], [W, H - 330]]); k.poly(MD.r, [[W - 350, H], [W - 420, H], [W, H - 420], [W, H - 350]]); k.poly(MD.l, [[W - 440, H], [W - 490, H], [W, H - 490], [W, H - 440]]);
  x.fillStyle = "#fff"; x.fillRect(44, 44, W - 88, H - 88);
  k.fit(logo, W / 2, 540, 560, .07);
  x.strokeStyle = MD.l; x.lineWidth = 12; x.strokeRect(54, 54, W - 108, H - 108);
  x.strokeStyle = "#b8932f"; x.lineWidth = 3; x.strokeRect(72, 72, W - 144, H - 144);
  const serif = "Georgia,serif";
  k.tx("LEADWAY PEACE FOUNDATION FOR HUMAN RIGHTS AID", W / 2, 142, 42, MD.g, 1200, 900);
  k.tx("(LPFHRA GLOBAL)", W / 2, 182, 28, MD.k);
  k.fit(logo, 210, 290, 180); k.fit(un, W - 210, 280, 150);
  k.tx("REG. 7373969", 210, 408, 18, MD.r); k.tx("UNV 086037", W - 210, 388, 18, MD.g);
  k.tx("Block 9A Dantata House, opp. Tijjani Hashim Underpass, Katsina Road, Kano State", W / 2, 224, 18, MD.r, 760);
  k.tx("leadwayhumanrights@gmail.com  |  leadwayhumanrights.com.ng", W / 2, 250, 18, MD.r, 760);
  k.tx("HUMAN RIGHTS", W / 2, 332, 74, MD.k, 760, 900);
  k.tx(m.position ? "Certificate of Appointment" : "Certificate of Membership", W / 2, 386, 38, MD.r, 760, 700, serif);
  k.tx("This certificate is proudly presented to", W / 2, 430, 24, MD.k, 760, 400, serif);
  k.tx(m.name || "", W / 2, 516, 60, MD.g, 1100, 900);
  k.line(250, W - 250, 534);
  k.tx(m.position || "MEMBER", W / 2, 588, 36, MD.k, 1000, 900);
  ["Having fulfilled the conditions of membership and undertaken to subscribe to the Code of Ethics", "and the Rules and Practices of the Organization, has been recorded as an Affiliated Member."].forEach((t, i) => k.tx(t, W / 2, 636 + i * 32, 23, MD.k, 1150, 400, serif));
  k.tx("ID NO: " + m.code, W / 2, 712, 24, MD.g);
  k.tx(m.valid ? "VALID UNTIL " + mdDay(m.valid) : "PENDING CONFIRMATION BY LPFHRA", W / 2, 746, 20, m.valid ? MD.g : MD.r);
  k.tx("Congratulations", W / 2, 794, 38, MD.r, 500, 700, serif);
  k.qr(m.code, W / 2 - 50, 812, 100);
  k.fit(seal, 520, 850, 130, 1, "multiply");
  k.tx(mdDay(m.date || Date.now()), 290, 860, 24); k.line(150, 430, 874); k.tx("Date", 290, 902, 22);
  k.fit(sign, 1110, 835, 120, 1, "multiply"); k.line(960, 1260, 874);
  k.tx("Authorized Signature", 1110, 902, 22); k.tx("Amb. Lawal Haruna Gusau, National President", 1110, 926, 15, MD.k, 330, 400);
}
async function drawAgreement(c, m) {
  const W = c.width = 1000, H = c.height = 1414, x = c.getContext("2d"), k = mdKit(x);
  const [logo, un, sign, seal, pic] = await mdAll(m.photo);
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  k.fit(logo, W / 2, H / 2, 640, .07);
  x.strokeStyle = MD.g; x.lineWidth = 6; x.strokeRect(24, 24, W - 48, H - 48);
  x.fillStyle = MD.g; x.fillRect(24, 24, W - 48, 210);
  x.fillStyle = MD.l; x.fillRect(24, 234, W - 48, 8);
  x.fillStyle = "#fff"; x.beginPath(); x.arc(150, 130, 78, 0, 7); x.fill();
  k.fit(logo, 150, 130, 144);
  k.tx("LEADWAY PEACE FOUNDATION", 480, 90, 30, "#fff", 480, 900);
  k.tx("FOR HUMAN RIGHTS AID INTERNATIONAL", 480, 128, 24, "#fff", 480, 700);
  k.tx("CAC 7373969 | UNV 086037", 480, 164, 18, "#e9efe3", 480, 400);
  k.tx("leadwayhumanrights@gmail.com", 480, 192, 18, "#e9efe3", 480, 400);
  x.fillStyle = "#fff"; x.fillRect(792, 44, 166, 196);
  x.fillStyle = "#e9efe3"; x.fillRect(798, 50, 154, 184);
  if (pic) { const r = Math.max(154 / pic.width, 184 / pic.height), sw = 154 / r, sh = 184 / r; x.drawImage(pic, (pic.width - sw) / 2, (pic.height - sh) * .2, sw, sh, 798, 50, 154, 184) }
  k.tx("MEMBERSHIP AGREEMENT", W / 2, 300, 38, MD.g, 860, 900);
  x.textAlign = "left"; x.fillStyle = MD.k;
  let y = 352;
  const P = (t, b) => { x.font = (b ? "700 " : "400 ") + "20px Arial,sans-serif"; y = mdWrap(x, t, 70, y, 860, 26) + (b ? 30 : 38) };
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
  const by = Math.max(y + 50, 1230);
  k.line(70, 400, by); k.line(70, 400, by + 76);
  x.textAlign = "left"; x.font = "400 18px Arial"; x.fillStyle = MD.k;
  x.fillText("Member signature: " + m.name, 70, by + 28, 330); x.fillText("Date", 70, by + 104);
  k.fit(seal, 560, by - 10, 150, 1, "multiply");
  k.fit(sign, 760, by - 30, 130, 1, "multiply");
  k.line(620, 930, by + 10);
  k.tx("Authorized Signature", 775, by + 38, 18);
  k.tx("Amb. Lawal Haruna Gusau, National President", 775, by + 62, 14, MD.k, 320, 400);
}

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
<div class="acts"><button id="d1">ID card (PDF)</button><button id="d2">Certificate (PDF)</button><button id="d3">Agreement (PDF)</button><button id="se">Send to my email</button><button id="again">Register another member</button></div><p class="er" id="sr"></p><p><a href="index.html">Back to home</a></p>`;
  $("#en").value = m.name; $("#ep").value = m.phone; $("#ea").value = m.address;
  $("#again").onclick = () => { photo = ""; docs = []; docB64 = ""; scrollTo(0, 0); form() };
  const cv = ["#f1", "#b1", "#c1", "#a1"].map(s => $(s));
  const files = () => [["ID-CARD", [cv[0], cv[1]], 153], ["CERTIFICATE", [cv[2]], 600], ["AGREEMENT", [cv[3]], 420]].map(p => [who + "-" + p[0] + ".pdf", makePdf(p[1], p[2])]);
  const btn = ["#d1", "#d2", "#d3", "#se"].map(s => $(s));
  const jobs = [
    ["ID card", [cv[0], cv[1]], async () => { if (!(await mdImg(m.photo))) throw new Error("The member photo could not be loaded"); await drawId(cv[0], cv[1], m) }],
    ["Certificate", [cv[2]], () => drawMemCert(cv[2], m)],
    ["Agreement", [cv[3]], () => drawAgreement(cv[3], m)]
  ];
  const note = jobs.map(j => { const d = document.createElement("div"); j[1][0].before(d); return d });
  const ready = [false, false, false];
  const run = async i => {
    const [name, list, make] = jobs[i];
    ready[i] = false; btn[i].disabled = btn[3].disabled = true;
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
    btn[3].disabled = !ready.every(Boolean);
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
      sr.textContent = r.ok ? "Sent. Please check your inbox and spam folder." : (d.error || "Could not send.");
    } catch (z) { sr.textContent = "Could not send. Please try again." }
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
