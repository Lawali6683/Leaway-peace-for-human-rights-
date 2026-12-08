const A = document.querySelector("#app"), $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const n = v => Number(v).toLocaleString("en-NG", { maximumFractionDigits: 2 });
let token = sessionStorage.getItem("lp_org") || "", name = sessionStorage.getItem("lp_orgn") || "";

function codeView(msg) {
  A.innerHTML = `<h1>Partner access</h1><p>Enter the access code that LPFHRA gave you. Each code works only once. After you enter it, you can use this page for 2 hours. To open it again, ask LPFHRA for a new code.</p><form id="f"><label class="fld">Access code<input id="c" required placeholder="XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters"></label><button class="go" type="submit">Open</button></form><p class="er">${esc(msg || "")}</p>`;
  $("#f").onsubmit = async ev => {
    ev.preventDefault();
    A.querySelector(".er").textContent = "Please wait...";
    try {
      const r = await fetch("/api/org", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: $("#c").value }) });
      const d = await r.json();
      if (!r.ok) return codeView(d.error);
      token = d.token; name = d.name;
      sessionStorage.setItem("lp_org", token); sessionStorage.setItem("lp_orgn", name);
      home();
    } catch (z) { codeView("Could not reach the server. Please try again.") }
  };
}

async function get(q) {
  const r = await fetch("/api/org?" + q, { headers: { Authorization: "Bearer " + token } });
  if (r.status === 401) { sessionStorage.removeItem("lp_org"); token = ""; codeView("Your session has ended. Ask LPFHRA for a new code."); return null }
  return r.ok ? r.json() : null;
}

function home() {
  A.innerHTML = `<h1>Welcome, ${esc(name)}</h1><p>These are the totals of the Foundation, and a directory of confirmed members. Phone numbers, emails and documents are shown only for members who agreed to share them.</p><div class="dg"><button class="dc" id="b1"><span>Members</span><b>\u{1F465}</b><small>How many members, by country and state</small></button><button class="dc" id="b3"><span>Member directory</span><b>\u{1FAAA}</b><small>Confirmed members: name, photo, position and contact (if the member agreed)</small></button><button class="dc" id="b3"><span>Member directory</span><b>\u{1F50E}</b><small>Names, positions and contacts of members</small></button><button class="dc" id="b2"><span>Activities and money</span><b>\u{1F4CA}</b><small>Posts, people supported, money received and spent</small></button></div><div id="bd"></div>`;
  $("#b1").onclick = () => members("", "");
  $("#b2").onclick = () => activity("");
  $("#b3").onclick = () => directory(0, "");
}

async function members(country, q) {
  $("#bd").innerHTML = "<p>Loading...</p>";
  const d = await get("type=members" + (country ? "&country=" + country : "") + (q ? "&q=" + encodeURIComponent(q) : ""));
  if (!d) return;
  const st = d.byStatus || {};
  $("#bd").innerHTML = `${country ? `<button id="bk">\u2190 All countries</button>` : ""}<div class="sumr"><div class="b">All members<b>${n(d.total)}</b></div><div class="i">Confirmed<b>${n(st.active || 0)}</b></div><div class="o">Waiting<b>${n(st.pending || 0)}</b></div></div>
<p><button id="ml">See the list of members</button></p><h2>${country ? "States and regions (" + n(d.shown) + " members)" : "Members by country"}</h2><label class="fld">Search<input id="q" value="${esc(q)}" placeholder="Type a name"></label>
${d.items.map(x => `<div class="sr2"><b>${esc(x.name)}</b><span>${n(x.count)}</span>${x.code ? `<button data-c="${esc(x.code)}">States</button><button data-p="${esc(x.code)}">People</button>` : `<button data-s="${esc(x.name)}">People</button>`}</div>`).join("") || "<p>Nothing found.</p>"}`;
  if (country) $("#bk").onclick = () => members("", "");
  let tm; $("#q").oninput = e => { clearTimeout(tm); tm = setTimeout(() => members(country, e.target.value), 400) };
  document.querySelectorAll("[data-c]").forEach(b => b.onclick = () => members(b.dataset.c, ""));
  $("#ml").onclick = () => list("", "", "", 0);
  document.querySelectorAll("[data-p]").forEach(b => b.onclick = () => list(b.dataset.p, "", "", 0));
  document.querySelectorAll("[data-s]").forEach(b => b.onclick = () => list(country, b.dataset.s, "", 0));
}

async function list(country, state, q, off) {
  $("#bd").innerHTML = "<p>Loading...</p>";
  const d = await get("type=members&list=1&offset=" + off + (country ? "&country=" + country : "") + (state ? "&state=" + encodeURIComponent(state) : "") + (q ? "&q=" + encodeURIComponent(q) : ""));
  if (!d) return;
  $("#bd").innerHTML = `<button id="bk">\u2190 Back</button><h2>Confirmed members</h2><p class="nt">Phone numbers and emails are shown only for members who agreed to share them. For the others, you can check the person with the Verify button, or ask LPFHRA to put you in touch.</p><label class="fld">Search by name or ID code<input id="q" value="${esc(q)}"></label>
${d.items.map(x => `<div class="rq g"><div class="mrow">${x.photo ? `<img src="${esc(x.photo)}" alt="" loading="lazy">` : ""}<div><b>${esc(x.name)}</b><p>${esc(x.position || "Member")}<br>${esc(x.state)}, ${esc(x.country)}<br>${esc(x.code)}<br>Joined ${new Date(x.since).toLocaleDateString("en-GB")}</p></div></div><div class="rw"><a class="btn" href="/id?code=${encodeURIComponent(x.code)}" target="_blank" rel="noopener">Verify</a>${x.contact && x.contact.phone ? `<a class="btn cl" href="tel:${esc(x.contact.phone.replace(/[^+0-9]/g, ""))}">Call</a>` : ""}${x.contact && x.contact.email ? `<a class="btn" href="mailto:${esc(x.contact.email)}">Email</a>` : ""}</div>${x.contact ? `<p>${esc(x.contact.phone || "")} ${esc(x.contact.email || "")}</p>` : ""}</div>`).join("") || "<p>No members found.</p>"}
<div class="rw">${off ? '<button id="pv">Previous</button>' : ""}${d.hasMore ? '<button id="nx">Next</button>' : ""}</div>`;
  $("#bk").onclick = () => members(country, "");
  let tm; $("#q").oninput = e => { clearTimeout(tm); tm = setTimeout(() => list(country, state, e.target.value, 0), 400) };
  if ($("#pv")) $("#pv").onclick = () => list(country, state, q, Math.max(0, off - 30));
  if ($("#nx")) $("#nx").onclick = () => list(country, state, q, off + 30);
}

async function directory(page, q) {
  $("#bd").innerHTML = "<p>Loading...</p>";
  const d = await get("type=directory&page=" + page + (q ? "&q=" + encodeURIComponent(q) : ""));
  if (!d) return;
  const pages = Math.max(1, Math.ceil(d.total / d.size));
  $("#bd").innerHTML = `<h2>Member directory (${n(d.total)})</h2><p class="nt">Only confirmed members are listed. Phone and email are shown only for members who agreed to share them. For others, or to check documents, ask LPFHRA.</p><label class="fld">Search by name, ID code or position<input id="q" value="${esc(q)}"></label>
${d.items.map(x => `<div class="rq g mc">${x.photo ? `<img src="${esc(x.photo)}" alt="" loading="lazy">` : ""}<div><b>${esc(x.name)}</b><p>${esc(x.position || "Member")}<br>${esc(x.state)}, ${esc(x.country)}<br>${esc(x.code)}${x.valid_until ? " | valid until " + esc(x.valid_until) : ""}</p><div class="rw">${x.phone ? `<a class="btn cl" href="tel:${esc(x.phone.replace(/[^+0-9]/g, ""))}">Call ${esc(x.phone)}</a>` : ""}${x.email ? `<a class="btn" href="mailto:${esc(x.email)}">${esc(x.email)}</a>` : ""}</div>${x.shared ? "" : `<p class="mk">Contact not shared by the member.</p>`}<div class="rw">${x.docs ? `<button data-d="${esc(x.code)}">View documents</button>` : ""}<a class="btn" href="id.html?code=${encodeURIComponent(x.code)}" target="_blank" rel="noopener">Check ID card</a><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/2348064885296?text=${encodeURIComponent("Please help me verify LPFHRA member " + x.code)}">Ask LPFHRA</a></div></div></div>`).join("") || "<p>No members found.</p>"}
<div class="rw"><button id="pv"${page <= 0 ? " disabled" : ""}>\u2190 Back</button><button id="nx"${page + 1 >= pages ? " disabled" : ""}>Next \u2192</button></div><p class="mk">Page ${page + 1} of ${pages}</p>`;
  let tm; $("#q").oninput = e => { clearTimeout(tm); tm = setTimeout(() => directory(0, e.target.value), 400) };
  $("#pv").onclick = () => directory(page - 1, q); $("#nx").onclick = () => directory(page + 1, q);
  document.querySelectorAll("[data-d]").forEach(b => b.onclick = async () => { const r = await get("type=doc&code=" + encodeURIComponent(b.dataset.d)); if (r && r.url) window.open(r.url, "_blank", "noopener"); else b.textContent = "Not available" });
}

async function activity(q) {
  $("#bd").innerHTML = "<p>Loading...</p>";
  const d = await get("type=activity" + (q ? "&q=" + encodeURIComponent(q) : ""));
  if (!d) return;
  const K = { support: "Support", event: "Events", award: "Awards" };
  $("#bd").innerHTML = `<div class="sumr"><div class="b">All posts<b>${n(d.posts.total)}</b></div><div class="i">People supported<b>${n(d.people)}</b></div></div>
<p>${Object.entries(d.posts.byKind).map(k => esc(K[k[0]] || k[0]) + ": " + k[1]).join(" | ")}</p>
<div class="sumr"><div class="i">Received<b>\u20A6${n(d.money.income)}</b></div><div class="o">Spent<b>\u20A6${n(d.money.spending)}</b></div><div class="b">Balance<b>\u20A6${n(d.money.balance)}</b></div></div>
<label class="fld">Search<input id="q" value="${esc(q)}" placeholder="Search posts and money records"></label>
<h2>Posts</h2>${d.recentPosts.map(x => `<div class="dr"><span><b>${esc(x.title)}</b><br>${esc(K[x.kind] || x.kind)}</span><small>${new Date(x.created_at).toLocaleDateString("en-GB")}</small></div>`).join("") || "<p>Nothing found.</p>"}
<h2>Money</h2>${d.recentMoney.map(x => `<div class="dr"><span><b>${esc(x.title)}</b><br>${x.type === "income" ? "Received" : "Spent"} \u20A6${n(x.amount)}</span><small>${esc(x.date)}</small></div>`).join("") || "<p>Nothing found.</p>"}`;
  let tm; $("#q").oninput = e => { clearTimeout(tm); tm = setTimeout(() => activity(e.target.value), 400) };
}

if (token) home(); else codeView();
