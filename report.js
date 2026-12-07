const A = document.querySelector("#app"), $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const KINDS = { case: "A case or legal matter", health: "Health or disease problem", safety: "Safety or security problem", other: "Something else" };
let me = null, offices = [], photos = [], pdf = "";

const api = async body => { const r = await fetch("/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return [r, await r.json()] };

function login(msg) {
  A.innerHTML = `<h1>Member reports</h1><p>Members use this page to send reports to the Foundation: a case, a disease outbreak, a safety problem, or anything that needs attention.</p><form id="f"><label class="fld">Your ID code<input id="cd" required placeholder="LPFHRA/0001/KANO/NIG"></label><label class="fld">Your registered email<input id="em" type="email" required></label><button class="go" type="submit">Continue</button></form><p class="er">${esc(msg || "")}</p><p class="nt">Only confirmed members can send reports. For an emergency, call the number for your area below the form after you sign in, or call the police or emergency services first.</p>`;
  $("#f").onsubmit = ev => { ev.preventDefault(); enter($("#cd").value.trim().toUpperCase(), $("#em").value.trim().toLowerCase()) };
}

async function enter(code, email) {
  A.innerHTML = "<p>Please wait...</p>";
  try {
    const [r, d] = await api({ action: "login", code, email });
    if (!r.ok) { sessionStorage.removeItem("lp_rep"); return login(d.error) }
    me = { code, email, ...d };
    sessionStorage.setItem("lp_rep", JSON.stringify({ code, email }));
    try { const o = await fetch("/api/public?type=offices"); offices = o.ok ? await o.json() : [] } catch (z) { offices = [] }
    home("send");
  } catch (z) { login("Could not reach the server. Please try again.") }
}

function home(tab) {
  A.innerHTML = `<h1>Hello, ${esc(me.name)}</h1><div class="tabs"><button data-t="send" class="${tab === "send" ? "on" : ""}">Send a report</button><button data-t="mine" class="${tab === "mine" ? "on" : ""}">My reports</button><button data-t="call" class="${tab === "call" ? "on" : ""}">Call us</button><button id="out">Sign out</button></div><div id="bd"></div>`;
  A.querySelectorAll("[data-t]").forEach(b => b.onclick = () => home(b.dataset.t));
  $("#out").onclick = () => { sessionStorage.removeItem("lp_rep"); me = null; login() };
  if (tab === "send") sendView(); else if (tab === "mine") mineView(); else callView();
}

const countries = () => { const m = new Map(); m.set(me.country_code, me.country); offices.forEach(o => m.set(o.country_code, o.country)); return [...m] };
const cards = list => list.map(o => `<div class="rq g"><b>${esc(o.title)}${o.name ? ": " + esc(o.name) : ""}</b><p>${esc(o.country)}${o.state ? ", " + esc(o.state) : ""}${o.address ? "<br>" + esc(o.address) : ""}</p><div class="rw">${o.phone ? `<a class="btn cl" href="tel:${esc(o.phone.replace(/[^+0-9]/g, ""))}">\u{1F4DE} Call</a>` : ""}${o.whatsapp ? `<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${esc(o.whatsapp.replace(/[^0-9]/g, ""))}">\u{1F4AC} WhatsApp</a>` : ""}</div></div>`).join("");

function callView() {
  const cs = countries();
  $("#bd").innerHTML = `<p>Choose a country to see who to call or message.</p><label class="fld">Country<select id="cc">${cs.map(c => `<option value="${esc(c[0])}"${c[0] === me.country_code ? " selected" : ""}>${esc(c[1])}</option>`).join("")}</select></label><div id="cl"></div>`;
  const show = () => { const l = offices.filter(o => o.country_code === $("#cc").value); $("#cl").innerHTML = l.length ? cards(l) : `<p>No office numbers have been added for this country yet. Please call <a href="tel:+2348064885296">+234 806 488 5296</a>.</p>` };
  $("#cc").onchange = show; show();
}

function shrink(file) {
  return new Promise(res => { const r = new FileReader(); r.onload = () => { const i = new Image(); i.onload = () => { const s = Math.min(1, 1400 / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", .8).split(",")[1]) }; i.src = r.result }; r.readAsDataURL(file) });
}

function sendView() {
  photos = []; pdf = "";
  const cs = countries();
  $("#bd").innerHTML = `<form id="rf"><label class="fld">Send to which country office<select id="co">${cs.map(c => `<option value="${esc(c[0])}"${c[0] === me.country_code ? " selected" : ""}>${esc(c[1])}</option>`).join("")}</select></label>
<label class="fld">Type<select id="ki">${Object.entries(KINDS).map(k => `<option value="${k[0]}">${k[1]}</option>`).join("")}</select></label>
<label class="fld">Title<input id="ti" required maxlength="150"></label>
<label class="fld">What happened (where, when, who is affected)<textarea id="bo" rows="6" maxlength="4000"></textarea></label>
<h3>Photos (up to 6)</h3><div class="bt"><label class="btn up">Take photo<input id="pc" type="file" accept="image/*" capture="environment" hidden></label><label class="btn up">Choose photos<input id="pf" type="file" accept="image/*" multiple hidden></label></div><div id="pl"></div>
<label class="fld">PDF document (optional)<input id="pd" type="file" accept="application/pdf"></label>
<label class="fld">Video link (optional, https://...)<input id="vu" type="url"></label>
<p class="nt">Do not send names or photos of children or victims unless it is really needed. Your report is private. Only LPFHRA admins can see it. Reports are deleted after 2 weeks.</p>
<button class="go" type="submit" id="sb">Send report</button><p class="er" id="er"></p></form>`;
  const draw = () => { $("#pl").innerHTML = photos.map((p, i) => `<div class="dr"><span>Photo ${i + 1}</span><button type="button" data-r="${i}">Remove</button></div>`).join(""); document.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { photos.splice(+b.dataset.r, 1); draw() }) };
  const add = async ev => { for (const f of ev.target.files) { if (photos.length < 6) photos.push(await shrink(f)) } ev.target.value = ""; draw() };
  $("#pc").onchange = add; $("#pf").onchange = add;
  $("#pd").onchange = ev => { const f = ev.target.files[0]; pdf = ""; if (!f) return; if (f.size > 2800000) { $("#er").textContent = "The PDF is too large (limit about 2.8 MB)."; ev.target.value = ""; return } const r = new FileReader(); r.onload = () => { pdf = r.result.split(",")[1] }; r.readAsDataURL(f) };
  $("#rf").onsubmit = async ev => {
    ev.preventDefault();
    const er = $("#er"), sb = $("#sb");
    sb.disabled = true; er.textContent = "Sending...";
    try {
      const [r, d] = await api({ action: "send", code: me.code, email: me.email, country_code: $("#co").value, kind: $("#ki").value, title: $("#ti").value, body: $("#bo").value, video_url: $("#vu").value, images: photos, pdf });
      if (!r.ok) { sb.disabled = false; return er.textContent = d.error || "Could not send." }
      A.querySelector("#bd").innerHTML = `<div class="win y"><h2>\u2705 Report sent</h2><p>Thank you. An admin will look at it.</p></div><button class="go" id="mr">See my reports</button>`;
      $("#mr").onclick = () => home("mine");
    } catch (z) { sb.disabled = false; er.textContent = "Could not send. Check your connection and try again." }
  };
}

async function mineView() {
  $("#bd").innerHTML = "<p>Loading...</p>";
  const [r, d] = await api({ action: "list", code: me.code, email: me.email });
  if (!r.ok) return $("#bd").innerHTML = `<p class="er">${esc(d.error)}</p>`;
  $("#bd").innerHTML = d.reports.map(x => `<div class="rq ${x.status === "seen" ? "g" : "b"}"><b>${esc(x.title)}</b><p>${esc(KINDS[x.kind])} | ${esc(x.country_code)}<br>${new Date(x.created_at).toLocaleString("en-GB")}<br>${x.status === "seen" ? "\u2705 Seen by an admin" : "\u23F3 Waiting to be seen"}</p></div>`).join("") || "<p>You have not sent any reports yet. Reports are deleted after 2 weeks.</p>";
}

const saved = (() => { try { return JSON.parse(sessionStorage.getItem("lp_rep")) } catch (z) { return null } })();
if (saved && saved.code) enter(saved.code, saved.email); else login();
