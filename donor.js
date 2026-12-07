const A = document.querySelector("#app"), $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const L = (t, h) => `<label class="fld">${t}${h}</label>`;

function form(msg) {
  A.innerHTML = `<h1>Give support</h1><p>Thank you for wanting to help. Register as a donor. You will get an agreement to download and a private link. On that link you can see what you gave, how much is left, and how it was used, with photos or videos.</p>
<p class="nt">Pay cash only into the accounts shown on this website or on your private link. We never ask for payment into a personal account.</p>
<form id="f"><input id="hp" class="hp" tabindex="-1" autocomplete="off">
${L("I am", `<select id="ty"><option value="individual">An individual</option><option value="organisation">An organisation</option></select>`)}
${L("Name", `<input id="nm" required maxlength="100">`)}
${L("Email", `<input id="em" type="email" required>`)}
${L("Phone or WhatsApp (optional)", `<input id="ph" type="tel" placeholder="+234...">`)}
${L("Country (optional)", `<input id="co">`)}
${L("What would you like to give? (optional)", `<textarea id="ms" rows="4" placeholder="Food, clothes, shoes, cash, a vehicle, training..."></textarea>`)}
<label class="ck"><input id="dc" type="checkbox"> I want to register as a donor and I have read how my gift will be recorded and used.</label>
<button class="go" type="submit" id="sb">Register</button><p class="er" id="er">${msg || ""}</p></form>`;
  $("#f").onsubmit = submit;
}

async function submit(ev) {
  ev.preventDefault();
  const er = $("#er"), sb = $("#sb");
  if (!$("#dc").checked) return er.textContent = "Please tick the box.";
  sb.disabled = true; er.textContent = "Please wait...";
  try {
    const body = { hp: $("#hp").value, type: $("#ty").value, name: $("#nm").value, email: $("#em").value, phone: $("#ph").value, country: $("#co").value, message: $("#ms").value };
    const r = await fetch("/api/donor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json();
    if (!r.ok) { sb.disabled = false; return er.textContent = d.error || "Could not register." }
    done(body.name, d.token);
  } catch (z) { sb.disabled = false; er.textContent = "Something went wrong. Check your connection and try again." }
}

async function done(name, token) {
  const link = location.origin + "/donor-view?t=" + token;
  A.innerHTML = `<div class="win y"><h2>\u2705 Thank you, ${esc(name)}</h2><p>You are registered as a donor.</p></div><h3>Your private link</h3><p class="nt">Keep it private. Anyone with this link can see your gifts. We also sent it to your email.</p><label class="fld">Link<input id="lk" readonly value="${esc(link)}"></label><div class="bt"><button id="cp">Copy link</button><a class="btn" href="${esc(link)}">Open my page</a></div><h3>Agreement</h3><canvas id="ag" class="idc"></canvas><button class="go" id="dl">Download agreement (PDF)</button><p><a href="index.html">Back to home</a></p>`;
  $("#cp").onclick = () => { const i = $("#lk"); i.select(); try { navigator.clipboard.writeText(link) } catch (z) { document.execCommand("copy") } $("#cp").textContent = "Copied" };
  const c = $("#ag");
  await drawDonorAgreement(c, { name, date: Date.now() });
  $("#dl").onclick = () => saveBlob(makePdf([c], 420), "LPFHRA-donor-agreement.pdf");
}
form();
