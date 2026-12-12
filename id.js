const A = document.querySelector("#app"), $ = s => document.querySelector(s);
const raw = (new URLSearchParams(location.search).get("code") || "").trim().toUpperCase();
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const dmy = t => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

function ask(msg) {
  A.innerHTML = `<h1>Verify an ID card</h1><p>Enter the ID number printed on the card.</p><label class="fld">ID number<input id="cd" value="${esc(raw)}" placeholder="LPFHRA/0001/KN/NIG"></label><button class="go" id="go">Verify</button><p class="er">${msg || ""}</p>`;
  $("#go").onclick = () => { const v = $("#cd").value.trim().toUpperCase(); if (v) location.search = "?code=" + encodeURIComponent(v) };
}

async function paint(d, live) {
  const ld = $("#ld");
  ld.innerHTML = '<span class="spin"></span> Preparing the card...';
  ["#f1", "#b1", "#c1"].forEach(s => $(s).hidden = true);
  try {
    if (d.photo_url && !(await mdImg(d.photo_url))) throw new Error("The member photo could not be loaded.");
    if (!(await mdImg(MD_IM + "ZezHyKS.png"))) throw new Error("The logo could not be loaded. Check your internet.");
    await drawId($("#f1"), $("#b1"), { name: d.full_name, code: d.code, position: d.position, photo: d.photo_url, valid: d.status === "active" ? d.valid_until : null });
    $("#f1").hidden = $("#b1").hidden = false;
    if (live) {
      const issued = d.approved_at || (d.valid_until ? new Date(new Date(d.valid_until).setFullYear(new Date(d.valid_until).getFullYear() - 2)).toISOString() : Date.now());
      await drawMemCert($("#c1"), { name: d.full_name, code: d.code, position: d.position, valid: d.valid_until, date: issued });
      $("#c1").hidden = false;
    }
    ld.textContent = "";
  } catch (z) {
    ld.innerHTML = `<span class="er">${esc(z.message || z)}</span> <button type="button" id="rt">Try again</button>`;
    $("#rt").onclick = () => paint(d, live);
  }
}

async function run() {
  if (!raw) return ask();
  A.innerHTML = '<p><span class="spin"></span> Checking the ID card...</p>';
  let r, d;
  try { r = await fetch("/api/member?code=" + encodeURIComponent(raw)); d = await r.json() } catch (z) { return ask("Could not reach the server. Please try again.") }
  if (!r.ok) return ask(r.status === 404 ? "No member was found for this ID number. This card may be fake." : "This ID number could not be checked.");
  const exp = !!d.valid_until && new Date(d.valid_until) < new Date();
  const live = d.status === "active" && !exp;
  const st = d.status === "deceased" ? ["n", "\u{1F54A}\uFE0F In memory", "This member has passed away. This card is no longer valid."]
    : live ? ["y", "\u2705 Valid member", d.valid_until ? "Valid until " + dmy(d.valid_until) : "Active member"]
    : d.status === "pending" ? ["n", "\u23F3 Not yet confirmed", "This registration has not been confirmed by LPFHRA."]
    : ["n", "\u274C Not valid", exp ? "This card has expired." : "This membership is suspended."];
  A.innerHTML = `<div class="win ${st[0]}"><h2>${st[1]}</h2><p><b>${esc(d.full_name)}</b></p><p>${esc(d.position || "Member")} | ${esc(d.state)}, ${esc(d.country)}</p><p>${st[2]}</p></div><p class="nt">Check that the photo and name on the card match the person in front of you.</p><div id="ld" class="st8"></div><canvas id="f1" class="idc tall" hidden></canvas><canvas id="b1" class="idc tall" hidden></canvas><canvas id="c1" class="idc" hidden></canvas>`;
  paint(d, live);
}
run();
