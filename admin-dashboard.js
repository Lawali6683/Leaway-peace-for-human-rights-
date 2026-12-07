import { supabase } from "./supabase.js";
import { gate, logout } from "./auth.js";
const $ = s => document.querySelector(s), A = $("#app");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const num = v => Number(v).toLocaleString("en-NG", { maximumFractionDigits: 2 });
const naira = v => "\u20A6" + num(v);
const cnt = async t => (await supabase.from(t).select("*", { count: "exact", head: true })).count || 0;
const pad = n => String(n).padStart(2, "0");
const kDay = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const MN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
let members = [], mode = "day", year = new Date().getFullYear();

const VIEWS = {
  members: ["Members", "admin-members.html", async () => (await supabase.from("members").select("full_name,code,status,created_at").order("created_at", { ascending: false }).limit(50)).data.map(x => [x.full_name, x.code + " | " + x.status, x.created_at])],
  posts: ["Posts", "admin-posts.html", async () => (await supabase.from("posts").select("title,kind,created_at").order("created_at", { ascending: false }).limit(50)).data.map(x => [x.title, x.kind, x.created_at])],
  reports: ["Reports", "admin-reports.html", async () => (await supabase.from("reports").select("title,member_name,status,created_at").order("created_at", { ascending: false }).limit(50)).data.map(x => [x.title, x.member_name + " | " + x.status, x.created_at])],
  people: ["People supported", "admin-posts.html", async () => { const a = (await supabase.from("posts").select("title,people,created_at").eq("kind", "support").gt("people", 0).order("created_at", { ascending: false }).limit(50)).data; const b = (await supabase.from("distributions").select("note,people,created_at").gt("people", 0).order("created_at", { ascending: false }).limit(50)).data; return [...a.map(x => [x.title, x.people + " people (post)", x.created_at]), ...b.map(x => [x.note || "Donor gift", x.people + " people (donor record)", x.created_at])] }],
  money: ["Money records", "admin-finance.html", async () => (await supabase.from("finance").select("title,type,amount,created_at").order("created_at", { ascending: false }).limit(50)).data.map(x => [x.title, (x.type === "income" ? "Received " : "Spent ") + naira(x.amount), x.created_at])],
  donors: ["Donors", "admin-donors.html", async () => (await supabase.from("donors").select("name,email,created_at").order("created_at", { ascending: false }).limit(50)).data.map(x => [x.name, x.email, x.created_at])],
  certs: ["Course certificates", "admin.html", async () => (await supabase.from("certificates").select("name,code,completed_at").order("completed_at", { ascending: false }).limit(50)).data.map(x => [x.name, x.code, x.completed_at])]
};

async function panel() {
  A.innerHTML = "<h1>Dashboard</h1><p>Loading...</p>";
  const [mc, pc, rc, dc, cc] = await Promise.all([cnt("members"), cnt("posts"), cnt("reports"), cnt("donors"), cnt("certificates")]);
  const fin = (await supabase.from("finance").select("type,amount").limit(5000)).data || [];
  const pp = (await supabase.from("posts").select("people").eq("kind", "support").gt("people", 0)).data || [];
  const dp = (await supabase.from("distributions").select("people").gt("people", 0)).data || [];
  const people = [...pp, ...dp].reduce((a, x) => a + (x.people || 0), 0);
  const inc = fin.filter(x => x.type === "income").reduce((a, x) => a + Number(x.amount), 0), out = fin.filter(x => x.type === "spending").reduce((a, x) => a + Number(x.amount), 0);
  members = (await supabase.from("members").select("full_name,code,status,created_at,country,state").order("created_at", { ascending: false }).range(0, 4999)).data || [];
  const C = (k, label, val, sub) => `<button class="dc" data-v="${k}"><span>${label}</span><b>${val}</b><small>${sub || "Tap to view"}</small></button>`;
  A.innerHTML = `<h1>Dashboard</h1><p>All the main numbers in one place. Tap a card to see the list.</p>
<div class="dg">${C("members", "All members", num(mc))}${C("posts", "All posts", num(pc))}${C("reports", "All reports", num(rc))}${C("people", "People supported", num(people), "From support posts and donor records")}${C("money", "Money recorded", naira(inc - out), "Received " + naira(inc) + " | Spent " + naira(out))}${C("donors", "Donors", num(dc))}${C("certs", "Course certificates", num(cc))}</div>
<div id="vw"></div>
<h2>Member registrations</h2><div id="sm"></div>
<div class="tabs"><button data-m="day">Days</button><button data-m="month">Months</button><button data-m="year">Years</button><button data-m="country">Countries</button></div>
<label class="fld">Open a date<input id="pd" type="date"></label>
<div id="sx"></div><div id="sv"></div>
<h2>Members by country</h2><div id="bc"></div><button id="lo">Log out</button>`;
  document.querySelectorAll("[data-v]").forEach(b => b.onclick = () => view(b.dataset.v));
  document.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { mode = b.dataset.m; stats() });
  $("#pd").onchange = e => { if (e.target.value) list("Registered on " + e.target.value, members.filter(m => kDay(new Date(m.created_at)) === e.target.value)) };
  $("#lo").onclick = logout;
  stats(); byCountry();
}

async function view(k) {
  const v = VIEWS[k], box = $("#vw");
  box.innerHTML = "<p>Loading...</p>";
  const rows = await v[2]();
  box.innerHTML = `<div class="rq g"><h3>${v[0]}</h3>${rows.map(r => `<div class="dr"><span><b>${esc(r[0])}</b><br>${esc(r[1])}</span><small>${new Date(r[2]).toLocaleDateString("en-GB")}</small></div>`).join("") || "<p>Nothing yet.</p>"}<a class="btn" href="${v[1]}">Open full page</a></div>`;
  box.scrollIntoView({ behavior: "smooth" });
}

function list(title, arr) {
  $("#sv").innerHTML = `<div class="rq g"><h3>${esc(title)} (${arr.length})</h3>${arr.map(m => `<div class="dr"><span><b>${esc(m.full_name)}</b><br>${esc(m.code)} | ${esc(m.status)}</span><small>${new Date(m.created_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</small></div>`).join("") || "<p>No members.</p>"}</div>`;
  $("#sv").scrollIntoView({ behavior: "smooth" });
}

function stats() {
  document.querySelectorAll("[data-m]").forEach(b => b.classList.toggle("on", b.dataset.m === mode));
  const now = new Date(), today = kDay(now), tm = today.slice(0, 7), ty = String(now.getFullYear());
  const by = f => members.reduce((o, m) => { const k = f(new Date(m.created_at)); o[k] = (o[k] || 0) + 1; return o }, {});
  const by0 = f => members.reduce((o, m) => { const k = f(m); o[k] = (o[k] || 0) + 1; return o }, {});
  const d = by(kDay), mo = by(x => x.getFullYear() + "-" + pad(x.getMonth() + 1)), yr = by(x => String(x.getFullYear()));
  $("#sm").innerHTML = `<div class="sumr"><div class="i">Today<b>${d[today] || 0}</b></div><div class="b">This month<b>${mo[tm] || 0}</b></div><div class="o">This year<b>${yr[ty] || 0}</b></div></div>`;
  let rows = [];
  if (mode === "day") for (let i = 0; i < 30; i++) { const x = new Date(); x.setDate(x.getDate() - i); const k = kDay(x); rows.push([x.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }), d[k] || 0, m => kDay(new Date(m.created_at)) === k, k]) }
  if (mode === "month") { for (let i = 0; i < 12; i++) { const k = year + "-" + pad(i + 1); rows.push([MN[i] + " " + year, mo[k] || 0, m => { const x = new Date(m.created_at); return x.getFullYear() === year && x.getMonth() === i }, k]) } }
  if (mode === "year") { const ys = Object.keys(yr).sort().reverse(); if (!ys.includes(ty)) ys.unshift(ty); ys.forEach(y => rows.push([y, yr[y] || 0, m => new Date(m.created_at).getFullYear() === +y, y])) }
  if (mode === "country") { const cc = by0(x => x.country || "Unknown"); Object.entries(cc).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => rows.push([k, v, m => (m.country || "Unknown") === k, k])) }
  const mx = Math.max(1, ...rows.map(r => r[1]));
  const sel = mode === "month" ? `<label class="fld">Year<select id="ys">${[...new Set([...Object.keys(yr), ty])].sort().reverse().map(y => `<option${+y === year ? " selected" : ""}>${y}</option>`).join("")}</select></label>` : "";
  $("#sx").innerHTML = sel + rows.map((r, i) => `<div class="sr"><span>${esc(r[0])}</span><i class="bar" style="width:${Math.round(r[1] / mx * 100)}%"></i><b>${r[1]}</b><button data-r="${i}">View</button></div>`).join("");
  $("#sx").querySelectorAll("[data-r]").forEach(b => b.onclick = () => { const r = rows[+b.dataset.r]; list(r[0], members.filter(r[2])) });
  const ys = $("#ys"); if (ys) ys.onchange = () => { year = +ys.value; stats() };
}
gate(A, panel);

function byCountry() {
  const o = {};
  members.forEach(m => { const k = m.country || "Unknown"; o[k] = (o[k] || 0) + 1 });
  const rows = Object.entries(o).sort((a, b) => b[1] - a[1]), mx = Math.max(1, ...rows.map(r => r[1]));
  $("#bc").innerHTML = rows.map(r => `<div class="sr"><span>${esc(r[0])}</span><i class="bar" style="width:${Math.round(r[1] / mx * 100)}%"></i><b>${r[1]}</b><button data-c="${esc(r[0])}">View</button></div>`).join("") || "<p>No members yet.</p>";
  $("#bc").querySelectorAll("[data-c]").forEach(b => b.onclick = () => list(b.dataset.c, members.filter(m => (m.country || "Unknown") === b.dataset.c)));
}
