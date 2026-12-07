async function drawDonorAgreement(c, d) {
  const x = c.getContext("2d"), W = c.width = 1000, H = c.height = 1414;
  const g = await Promise.all([cdImg(CD_IM + "ZezHyKS.png"), cdImg(CD_IM + "dcCILRQ.jpeg"), cdImg(CD_IM + "Ltvciaq.png"), cdImg(CD_IM + "wILMG3V.png"), cdImg(CD_IM + "0lSFlSi.png")]);
  const fit = (i, cx, cy, s, a, mo) => { if (!i) return; const r = Math.min(s / i.width, s / i.height); x.globalAlpha = a || 1; x.globalCompositeOperation = mo || "source-over"; x.drawImage(i, cx - i.width * r / 2, cy - i.height * r / 2, i.width * r, i.height * r); x.globalAlpha = 1; x.globalCompositeOperation = "source-over" };
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  fit(g[3] || g[0], W / 2, H / 2, 640, .1);
  x.strokeStyle = "#0b4a2e"; x.lineWidth = 5; x.strokeRect(30, 30, W - 60, H - 60);
  fit(g[0] || g[1], 130, 125, 120); fit(g[1], W - 130, 125, 120);
  x.textAlign = "center"; x.fillStyle = "#0b4a2e"; x.font = "700 24px Georgia"; x.fillText("LEADWAY PEACE FOUNDATION FOR", W / 2, 90); x.fillText("HUMAN RIGHTS AID INTERNATIONAL (LPFHRA)", W / 2, 124);
  x.font = "16px Georgia"; x.fillStyle = "#5a665f"; x.fillText("CAC Reg. 7373969 | UNV No. 086037 | leadwayhumanrights@gmail.com", W / 2, 154, 640);
  x.fillStyle = "#13201a"; x.font = "700 36px Georgia"; x.fillText("DONOR AGREEMENT", W / 2, 230);
  x.textAlign = "left";
  let y = 285;
  const P = (t, b) => { x.font = (b ? "700 " : "") + "19px Georgia"; y = idWrap(x, t, 70, y, 860, 25) + (b ? 30 : 34) };
  P("This agreement is between Leadway Peace Foundation for Human Rights Aid International (the Foundation) and " + d.name + " (the donor), registered on " + new Date(d.date || Date.now()).toLocaleDateString("en-GB", { dateStyle: "long" }) + ".");
  P("Terms", 1);
  ["1. The gift is given freely. The Foundation promises to use it honestly and for the good of the people it serves.", "2. Every gift, in cash or in items, is recorded with its date, item and amount.", "3. Gifts are used for the Foundation's work: helping children and families in need, peace and mediation, education support and skills training. If the donor names a purpose, the gift is used for that purpose.", "4. The donor receives a private link. It shows what was given, how much is left and how it was used, with photos or videos where this is safe and respectful.", "5. To protect the people we help, especially children, we do not publish their names or private details and may hide their faces.", "6. Cash gifts must be paid only into the accounts shown on the official website or on the donor's private link. The Foundation never asks for payment into a personal account.", "7. The Foundation may decline a gift that goes against its constitution or the law.", "8. The Foundation keeps the donor's personal information safe and does not sell it.", "9. Questions or concerns can be sent to leadwayhumanrights@gmail.com or +234 806 488 5296."].forEach(t => P(t));
  P("I have read and understood this agreement.", 1);
  const by = Math.max(y + 40, 1180);
  x.strokeStyle = "#13201a"; x.lineWidth = 2;
  x.beginPath(); x.moveTo(70, by); x.lineTo(380, by); x.stroke(); x.beginPath(); x.moveTo(70, by + 70); x.lineTo(380, by + 70); x.stroke();
  x.font = "17px Georgia"; x.fillStyle = "#13201a"; x.fillText("Donor signature: " + d.name, 70, by + 26, 330); x.fillText("Date", 70, by + 96);
  fit(g[4], 740, by - 30, 170, .95, "multiply"); fit(g[2], 740, by - 38, 120, 1, "multiply");
  x.beginPath(); x.moveTo(600, by + 10); x.lineTo(900, by + 10); x.stroke();
  x.textAlign = "center"; x.font = "700 17px Georgia"; x.fillText("Authorized Signature", 750, by + 34); x.font = "14px Georgia"; x.fillText("Amb. Lawal Haruna Gusau, National President", 750, by + 56, 300);
}
