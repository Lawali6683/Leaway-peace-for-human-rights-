const CD_IM = "https://i.imgur.com/", CD_SITE = "https://leadwayhumanrights.com.ng", CD_LG = { en: "English", ha: "Hausa", ig: "Igbo", yo: "Yoruba" };
const cdImg = u => new Promise(r => { const i = new Image(), t = setTimeout(r, 15000, null); i.crossOrigin = "anonymous"; i.onload = () => { clearTimeout(t); r(i) }; i.onerror = () => { clearTimeout(t); r(null) }; i.src = u });
const cdDate = t => new Date(t).toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" });
function idWrap(x, t, px, py, mw, lh) {
  let l = "", y = py;
  t.split(" ").forEach(w => { const k = l ? l + " " + w : w; if (x.measureText(k).width > mw && l) { x.fillText(l, px, y); l = w; y += lh } else l = k });
  x.fillText(l, px, y); return y;
}
async function drawCert(c, d) {
  const x = c.getContext("2d"), W = c.width = 1400, H = c.height = 1080;
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  const g = await Promise.all([cdImg(CD_IM + "ZezHyKS.png"), cdImg(CD_IM + "dcCILRQ.jpeg"), cdImg(CD_IM + "Ltvciaq.png"), cdImg(CD_IM + "wILMG3V.png"), cdImg(CD_IM + "tQJ7QNU.png"), cdImg(CD_IM + "0lSFlSi.png")]);
  const fit = (i, cx, cy, s, a, m) => { if (!i) return; const r = Math.min(s / i.width, s / i.height); x.globalAlpha = a || 1; x.globalCompositeOperation = m || "source-over"; x.drawImage(i, cx - i.width * r / 2, cy - i.height * r / 2, i.width * r, i.height * r); x.globalAlpha = 1; x.globalCompositeOperation = "source-over" };
  const tx = (t, y, f, col) => { x.font = f; x.fillStyle = col || "#13201a"; x.fillText(t, W / 2, y, 1150) };
  fit(g[3] || g[0], W / 2, H / 2, 700, .14);
  x.strokeStyle = "#0b4a2e"; x.lineWidth = 6; x.strokeRect(40, 40, W - 80, H - 80);
  x.strokeStyle = "#b8932f"; x.lineWidth = 2; x.strokeRect(58, 58, W - 116, H - 116);
  x.fillStyle = "#0b4a2e";
  [[40, 40, 1, 1], [W - 40, 40, -1, 1], [40, H - 40, 1, -1], [W - 40, H - 40, -1, -1]].forEach(p => { x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[0] + p[2] * 90, p[1]); x.lineTo(p[0], p[1] + p[3] * 90); x.fill() });
  fit(g[0] || g[1], 210, 175, 150); fit(g[1], W - 210, 175, 150);
  x.textAlign = "center";
  tx("LEADWAY PEACE FOUNDATION", 140, "700 28px Georgia", "#0b4a2e");
  tx("FOR HUMAN RIGHTS AID INTERNATIONAL (LPFHRA)", 178, "700 24px Georgia", "#0b4a2e");
  tx("Justice \u2022 Peace \u2022 Human Rights for All", 212, "italic 20px Georgia", "#b8932f");
  tx("CAC Reg. No. 7373969  |  UNV No. 086037", 243, "17px Georgia", "#5a665f");
  tx("CERTIFICATE OF COMPLETION", 335, "700 60px Georgia");
  tx("This is to certify that", 395, "italic 26px Georgia");
  tx(d.name, 480, "italic 700 68px Georgia", "#0b4a2e");
  x.strokeStyle = "#b8932f"; x.lineWidth = 2; x.beginPath(); x.moveTo(300, 502); x.lineTo(W - 300, 502); x.stroke();
  tx("has successfully completed the free course", 555, "26px Georgia");
  tx("Know Your Rights: Human Rights and Legal Awareness", 600, "700 36px Georgia", "#0b4a2e");
  tx("offered by Leadway Peace Foundation for Human Rights Aid International (LPFHRA)", 645, "22px Georgia");
  tx("Final score: " + d.pct + "%", 705, "700 30px Georgia", "#0b4a2e");
  tx("Date issued: " + cdDate(d.end), 752, "22px Georgia");
  tx("Language of study: " + (CD_LG[d.lang] || "English"), 786, "20px Georgia");
  fit(g[5], 260, 858, 210, .95, "multiply");
  fit(g[2], 260, 850, 130, 1, "multiply");
  x.strokeStyle = "#13201a"; x.lineWidth = 2; x.beginPath(); x.moveTo(130, 935); x.lineTo(390, 935); x.stroke();
  x.fillStyle = "#13201a"; x.font = "700 19px Georgia"; x.fillText("Amb. Lawal Haruna Gusau", 260, 961);
  x.font = "16px Georgia"; x.fillText("National President", 260, 983);
  fit(g[4], W / 2, 870, 130); x.font = "18px Georgia"; x.fillText("IDT Academy", W / 2, 961);
  if (window.QRCode) { try { const q = document.createElement("div"); new QRCode(q, { text: d.online ? CD_SITE + "/cert?code=" + d.code : CD_SITE, width: 140, height: 140 }); const k = q.querySelector("canvas"); if (k) x.drawImage(k, W - 340, 800, 140, 140) } catch (z) { } }
  x.fillText(d.online ? "Scan to verify this certificate" : "Scan to visit our website", W - 270, 961);
  tx("Certificate ID: " + d.code, 1000, "16px Georgia");
  tx("This certificate shows completion of a human rights awareness course. It is not proof of LPFHRA membership and does not grant a legal licence.", 1022, "14px Georgia", "#5a665f");
}

