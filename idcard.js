function idWrap(x, t, px, py, mw, lh) {
  let l = "", y = py;
  t.split(" ").forEach(w => { const k = l ? l + " " + w : w; if (x.measureText(k).width > mw && l) { x.fillText(l, px, y); l = w; y += lh } else l = k });
  x.fillText(l, px, y); return y;
}
async function drawId(f, b, m) {
  const W = f.width = b.width = 1012, H = f.height = b.height = 640;
  const g = await Promise.all([cdImg(CD_IM + "ZezHyKS.png"), cdImg(CD_IM + "dcCILRQ.jpeg"), cdImg(CD_IM + "Ltvciaq.png"), cdImg(CD_IM + "wILMG3V.png"), cdImg(CD_IM + "0lSFlSi.png"), m.photo ? cdImg(m.photo) : Promise.resolve(null), cdImg(CD_IM + "cJJDMfq.png")]);
  const logo = g[0] || g[1];
  const fit = (x, i, cx, cy, s, a, mo) => { if (!i) return; const r = Math.min(s / i.width, s / i.height); x.globalAlpha = a || 1; x.globalCompositeOperation = mo || "source-over"; x.drawImage(i, cx - i.width * r / 2, cy - i.height * r / 2, i.width * r, i.height * r); x.globalAlpha = 1; x.globalCompositeOperation = "source-over" };
  const valid = m.valid ? new Date(m.valid).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "Pending approval";
  const url = CD_SITE + "/id?code=" + encodeURIComponent(m.code);
  let x = f.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  x.strokeStyle = "#e3eedb"; x.lineWidth = 6;
  for (let i = 70; i < W; i += 22) { x.beginPath(); x.moveTo(i, 200); x.lineTo(i, 590); x.stroke() }
  fit(x, g[3] || logo, W / 2, 400, 520, .09);
  x.fillStyle = "#0b4a2e"; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, 150); x.quadraticCurveTo(W / 2, 270, 0, 150); x.fill();
  x.fillRect(0, 150, 60, 440);
  x.save(); x.translate(38, 580); x.rotate(-Math.PI / 2); x.fillStyle = "#fff"; x.font = "700 20px Georgia"; x.fillText("LEADWAY PEACE FOUNDATION FOR HUMAN RIGHTS AID", 0, 0); x.restore();
  x.textAlign = "center"; x.fillStyle = "#fff";
  x.font = "800 58px system-ui,sans-serif"; x.fillText("HUMAN RIGHTS", W / 2, 66, 800);
  x.font = "700 19px Georgia"; x.fillText("LEADWAY PEACE FOUNDATION FOR HUMAN RIGHTS AID INTERNATIONAL", W / 2, 100, 900);
  x.font = "14px Georgia"; x.fillText("Global HQ: Block 9A Dantata House, opp. Tijjani Hashim Underpass, Katsina Road, Kano State, Nigeria", W / 2, 124, 900);
  x.fillText("leadwayhumanrights@gmail.com  |  leadwayhumanrights.com.ng", W / 2, 144, 900);
  x.fillStyle = "#fff"; x.beginPath(); x.arc(W / 2, 232, 78, 0, 7); x.fill();
  fit(x, logo, W / 2, 232, 140);
  fit(x, g[6], 890, 208, 72);
  x.fillStyle = "#0b4a2e"; x.font = "700 16px Georgia"; x.fillText("UNV No. 086037", 890, 258); x.font = "14px Georgia"; x.fillText("CAC Reg. 7373969", 890, 278);
  x.fillStyle = "#c4161c"; x.fillRect(110, 292, 330, 42);
  x.fillStyle = "#fff"; x.font = "700 24px system-ui,sans-serif"; x.fillText((m.position || "MEMBER").toUpperCase(), 275, 322, 310);
  x.fillStyle = "#e9efe3"; x.fillRect(110, 344, 330 - 100, 240); x.strokeStyle = "#0b4a2e"; x.lineWidth = 6; x.strokeRect(110, 344, 230, 240);
  if (g[5]) { const r = Math.max(224 / g[5].width, 234 / g[5].height); x.save(); x.beginPath(); x.rect(113, 347, 224, 234); x.clip(); x.drawImage(g[5], 225 - g[5].width * r / 2, 464 - g[5].height * r / 2, g[5].width * r, g[5].height * r); x.restore() }
  x.textAlign = "left"; x.fillStyle = "#13201a";
  x.font = "700 30px Georgia"; x.fillText((m.name || "").toUpperCase(), 370, 395, 420);
  x.fillStyle = "#0b4a2e"; x.fillRect(370, 410, 400, 3);
  x.fillStyle = "#c4161c"; x.font = "800 28px system-ui,sans-serif"; x.fillText("ID NO:", 370, 458);
  x.fillStyle = "#13201a"; x.font = "700 26px Georgia"; x.fillText(m.code, 370, 498, 430);
  x.fillStyle = "#c4161c"; x.font = "800 28px system-ui,sans-serif"; x.fillText("VALIDITY:", 370, 548);
  x.fillStyle = "#13201a"; x.font = "700 24px Georgia"; x.fillText(valid, 370, 580, 300);
  if (window.QRCode) { try { const q = document.createElement("div"); new QRCode(q, { text: url, width: 150, height: 150 }); const k = q.querySelector("canvas"); if (k) x.drawImage(k, 820, 300, 150, 150) } catch (z) { } }
  fit(x, g[4], 890, 520, 150, .95, "multiply"); fit(x, g[2], 890, 515, 110, 1, "multiply");
  x.fillStyle = "#0b4a2e"; x.fillRect(0, 592, W, 48);
  x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "700 24px Georgia"; x.fillText("WORKING TO SERVE HUMANITY", W / 2, 625);
  x = b.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  fit(x, g[3] || logo, W / 2, 360, 520, .09);
  x.fillStyle = "#8dc63f"; x.fillRect(0, 0, W, 120);
  x.fillStyle = "#13201a"; x.textAlign = "center"; x.font = "800 44px system-ui,sans-serif"; x.fillText("LPFHRA GLOBAL", W / 2, 66);
  x.font = "700 22px Georgia"; x.fillText("Reg. 7373969  |  UNV No. 086037", W / 2, 102);
  x.fillStyle = "#fff"; x.beginPath(); x.arc(110, 60, 62, 0, 7); x.fill(); fit(x, logo, 110, 60, 112);
  x.textAlign = "left"; x.fillStyle = "#13201a"; x.font = "21px Georgia";
  let y = 170;
  ["1. The person whose photograph appears overleaf is a member of LPFHRA.", "2. Please give them assistance in carrying out their duties.", "3. Our aim is to promote peace and human rights activities.", "4. We defend fundamental rights and civil liberties under the Universal Declaration of Human Rights.", "5. This card gives no police, judicial or government powers.", "6. If lost and found, return to the address below or the nearest police station."].forEach(t => { y = idWrap(x, t, 60, y, 890, 28) + 36 });
  x.font = "700 20px Georgia"; x.fillText("leadwayhumanrights@gmail.com", 60, 440);
  x.font = "17px Georgia"; idWrap(x, "Global HQ: Block 9A Dantata House, opp. Tijjani Hashim Underpass, Katsina Road, Kano State, Nigeria", 60, 480, 520, 24);
  fit(x, g[4], 780, 520, 190, .95, "multiply"); fit(x, g[2], 780, 515, 130, 1, "multiply");
  x.strokeStyle = "#13201a"; x.lineWidth = 2; x.beginPath(); x.moveTo(600, 580); x.lineTo(960, 580); x.stroke();
  x.textAlign = "center"; x.font = "700 20px Georgia"; x.fillText("Authorized Sign", 780, 606);
  x.font = "16px Georgia"; x.fillText("Amb. Lawal Haruna Gusau, National President", 780, 629, 380);
}
