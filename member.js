const A = document.querySelector("#app");
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const STATES = ["Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT Abuja", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"];
let CT = [["Nigeria", "NIG"], ["Afghanistan", "AFG"], ["Albania", "ALB"], ["Algeria", "DZA"], ["Andorra", "AND"], ["Angola", "AGO"], ["Antigua and Barbuda", "ATG"], ["Argentina", "ARG"], ["Armenia", "ARM"], ["Australia", "AUS"], ["Austria", "AUT"], ["Azerbaijan", "AZE"], ["Bahamas", "BHS"], ["Bahrain", "BHR"], ["Bangladesh", "BGD"], ["Barbados", "BRB"], ["Belarus", "BLR"], ["Belgium", "BEL"], ["Belize", "BLZ"], ["Benin", "BEN"], ["Bhutan", "BTN"], ["Bolivia", "BOL"], ["Bosnia and Herzegovina", "BIH"], ["Botswana", "BWA"], ["Brazil", "BRA"], ["Brunei", "BRN"], ["Bulgaria", "BGR"], ["Burkina Faso", "BFA"], ["Burundi", "BDI"], ["Cabo Verde", "CPV"], ["Cambodia", "KHM"], ["Cameroon", "CMR"], ["Canada", "CAN"], ["Central African Republic", "CAF"], ["Chad", "TCD"], ["Chile", "CHL"], ["China", "CHN"], ["Colombia", "COL"], ["Comoros", "COM"], ["Congo", "COG"], ["DR Congo", "COD"], ["Costa Rica", "CRI"], ["Ivory Coast", "CIV"], ["Croatia", "HRV"], ["Cuba", "CUB"], ["Cyprus", "CYP"], ["Czechia", "CZE"], ["Denmark", "DNK"], ["Djibouti", "DJI"], ["Dominica", "DMA"], ["Dominican Republic", "DOM"], ["Ecuador", "ECU"], ["Egypt", "EGY"], ["El Salvador", "SLV"], ["Equatorial Guinea", "GNQ"], ["Eritrea", "ERI"], ["Estonia", "EST"], ["Eswatini", "SWZ"], ["Ethiopia", "ETH"], ["Fiji", "FJI"], ["Finland", "FIN"], ["France", "FRA"], ["Gabon", "GAB"], ["Gambia", "GMB"], ["Georgia", "GEO"], ["Germany", "DEU"], ["Ghana", "GHA"], ["Greece", "GRC"], ["Grenada", "GRD"], ["Guatemala", "GTM"], ["Guinea", "GIN"], ["Guinea-Bissau", "GNB"], ["Guyana", "GUY"], ["Haiti", "HTI"], ["Honduras", "HND"], ["Hong Kong", "HKG"], ["Hungary", "HUN"], ["Iceland", "ISL"], ["India", "IND"], ["Indonesia", "IDN"], ["Iran", "IRN"], ["Iraq", "IRQ"], ["Ireland", "IRL"], ["Israel", "ISR"], ["Italy", "ITA"], ["Jamaica", "JAM"], ["Japan", "JPN"], ["Jordan", "JOR"], ["Kazakhstan", "KAZ"], ["Kenya", "KEN"], ["Kiribati", "KIR"], ["Kosovo", "XKX"], ["Kuwait", "KWT"], ["Kyrgyzstan", "KGZ"], ["Laos", "LAO"], ["Latvia", "LVA"], ["Lebanon", "LBN"], ["Lesotho", "LSO"], ["Liberia", "LBR"], ["Libya", "LBY"], ["Liechtenstein", "LIE"], ["Lithuania", "LTU"], ["Luxembourg", "LUX"], ["Macau", "MAC"], ["Madagascar", "MDG"], ["Malawi", "MWI"], ["Malaysia", "MYS"], ["Maldives", "MDV"], ["Mali", "MLI"], ["Malta", "MLT"], ["Marshall Islands", "MHL"], ["Mauritania", "MRT"], ["Mauritius", "MUS"], ["Mexico", "MEX"], ["Micronesia", "FSM"], ["Moldova", "MDA"], ["Monaco", "MCO"], ["Mongolia", "MNG"], ["Montenegro", "MNE"], ["Morocco", "MAR"], ["Mozambique", "MOZ"], ["Myanmar", "MMR"], ["Namibia", "NAM"], ["Nauru", "NRU"], ["Nepal", "NPL"], ["Netherlands", "NLD"], ["New Zealand", "NZL"], ["Nicaragua", "NIC"], ["Niger", "NER"], ["North Korea", "PRK"], ["North Macedonia", "MKD"], ["Norway", "NOR"], ["Oman", "OMN"], ["Pakistan", "PAK"], ["Palau", "PLW"], ["Palestine", "PSE"], ["Panama", "PAN"], ["Papua New Guinea", "PNG"], ["Paraguay", "PRY"], ["Peru", "PER"], ["Philippines", "PHL"], ["Poland", "POL"], ["Portugal", "PRT"], ["Qatar", "QAT"], ["Romania", "ROU"], ["Russia", "RUS"], ["Rwanda", "RWA"], ["Saint Kitts and Nevis", "KNA"], ["Saint Lucia", "LCA"], ["Saint Vincent and the Grenadines", "VCT"], ["Samoa", "WSM"], ["San Marino", "SMR"], ["Sao Tome and Principe", "STP"], ["Saudi Arabia", "SAU"], ["Senegal", "SEN"], ["Serbia", "SRB"], ["Seychelles", "SYC"], ["Sierra Leone", "SLE"], ["Singapore", "SGP"], ["Slovakia", "SVK"], ["Slovenia", "SVN"], ["Solomon Islands", "SLB"], ["Somalia", "SOM"], ["South Africa", "ZAF"], ["South Korea", "KOR"], ["South Sudan", "SSD"], ["Spain", "ESP"], ["Sri Lanka", "LKA"], ["Sudan", "SDN"], ["Suriname", "SUR"], ["Sweden", "SWE"], ["Switzerland", "CHE"], ["Syria", "SYR"], ["Taiwan", "TWN"], ["Tajikistan", "TJK"], ["Tanzania", "TZA"], ["Thailand", "THA"], ["Timor-Leste", "TLS"], ["Togo", "TGO"], ["Tonga", "TON"], ["Trinidad and Tobago", "TTO"], ["Tunisia", "TUN"], ["Turkey", "TUR"], ["Turkmenistan", "TKM"], ["Tuvalu", "TUV"], ["Uganda", "UGA"], ["Ukraine", "UKR"], ["United Arab Emirates", "ARE"], ["United Kingdom", "GBR"], ["United States", "USA"], ["Uruguay", "URY"], ["Uzbekistan", "UZB"], ["Vanuatu", "VUT"], ["Vatican City", "VAT"], ["Venezuela", "VEN"], ["Vietnam", "VNM"], ["Yemen", "YEM"], ["Zambia", "ZMB"], ["Zimbabwe", "ZWE"], ["Other country", ""]];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const L = (t, h) => `<label class="fld">${t}${h}</label>`;
const IN = (id, ph, ty, req) => `<input id="${id}" placeholder="${ph || ""}" type="${ty || "text"}"${req ? " required" : ""}>`;
let photo = "", docs = [], docB64 = "";

const loadImg = u => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = u });
const readUrl = f => new Promise(r => { const x = new FileReader(); x.onload = () => r(x.result); x.readAsDataURL(f) });
async function scale(url, max, q) {
  const i = await loadImg(url), s = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement("canvas");
  c.width = Math.round(i.width * s); c.height = Math.round(i.height * s);
  c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", q || .85);
}

function camera(face) {
  return new Promise(res => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return res(null);
    const o = document.createElement("div");
    o.className = "cam";
    o.innerHTML = `<video playsinline autoplay muted></video><div class="rw"><button type="button" id="cc">Capture</button><button type="button" id="cx">Cancel</button></div>`;
    document.body.appendChild(o);
    const v = o.querySelector("video");
    let stream;
    const close = r => { if (stream) stream.getTracks().forEach(t => t.stop()); o.remove(); res(r) };
    navigator.mediaDevices.getUserMedia({ video: { facingMode: face, width: { ideal: 1280 } } }).then(s => { stream = s; v.srcObject = s; v.play() }).catch(() => close(null));
    o.querySelector("#cx").onclick = () => close("cancel");
    o.querySelector("#cc").onclick = () => { if (!v.videoWidth) return; const c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext("2d").drawImage(v, 0, 0); close(c.toDataURL("image/jpeg", .9)) };
  });
}

function form(msg) {
  const yr = new Date().getFullYear();
  A.innerHTML = `<h1>Become a member</h1><p>Fill in your details. Your ID card is made when you submit. It becomes valid after LPFHRA confirms your registration.</p><p class="nt">Membership is separate from the free course certificate.</p>
<form id="f"><input id="hp" class="hp" tabindex="-1" autocomplete="off">
${L("Full name", IN("fn", "As on your ID", "text", 1))}
${L("Gender", `<select id="gd"><option value="">Select</option><option>Male</option><option>Female</option></select>`)}
${L("Date of birth", `<div class="dob"><select id="dd"><option value="">Day</option>${Array.from({ length: 31 }, (_, i) => `<option>${i + 1}</option>`).join("")}</select><select id="dm"><option value="">Month</option>${MONTHS.map((m, i) => `<option value="${i + 1}">${m}</option>`).join("")}</select><select id="dy"><option value="">Year</option>${Array.from({ length: 90 }, (_, i) => `<option>${yr - 15 - i}</option>`).join("")}</select></div>`)}
${L("Phone number", IN("ph", "+234...", "tel", 1))}
${L("Email", IN("em", "", "email", 1))}
${L("Country", `<select id="ct">${CT.map((c, i) => `<option value="${i}"${c[0] === "Nigeria" ? " selected" : ""}>${c[0]}</option>`).join("")}</select>`)}
<div id="oc"></div>
<div id="st"></div>
${L("Local government area, district or city", `<input id="lg" list="lgl" autocomplete="off"><datalist id="lgl"></datalist>`)}
${L("Address", `<textarea id="ad" rows="2" required></textarea>`)}
${L("Position (optional, one person per position in a state)", IN("po", "e.g. Secretary"))}
${L("NIN (optional)", IN("ni", ""))}
${L("Voter's card number (optional)", IN("vc", ""))}
${L("Short biography", `<textarea id="bi" rows="4"></textarea>`)}
<h3>Passport photo</h3>
<div class="bt"><button type="button" id="pcam">Take photo</button><label class="btn up">Choose photo<input id="pf" type="file" accept="image/*" hidden></label></div>
<input id="pc" type="file" accept="image/*" capture="user" hidden>
${L("Or paste an image link (https://i.imgur.com/...)", IN("pl", "", "url"))}
<img id="pv" class="pv" alt="" hidden>
<h3>CV and documents (optional)</h3>
<p class="sub">Add your CV and any documents you have, as photos or scans. We join them into one PDF and keep it private. You can also add one PDF file on its own.</p>
<div class="bt"><button type="button" id="dcam">Scan with camera</button><label class="btn up">Choose files<input id="dfi" type="file" accept="image/*,application/pdf" multiple hidden></label></div>
<div id="dl"></div>
<label class="ck"><input id="sc" type="checkbox"> Optional: I agree that LPFHRA may show my name, photo, position, phone and email to partner organisations (such as NGOs and UN agencies) so they can check that I am a real member and contact me.</label>
<label class="ck"><input id="sd" type="checkbox"> Optional: I also agree that those partner organisations may open the CV and documents I upload. My NIN and voter card number are never shown.</label>
<label class="ck"><input id="sd" type="checkbox"> (Optional) I agree that those partner organisations may open the documents and CV I upload.</label>
<label class="ck"><input id="dc" type="checkbox"> I confirm my details are true and I will follow the LPFHRA constitution and code of conduct.</label>
<button class="go" type="submit" id="sb">Submit</button><p class="er" id="er">${msg || ""}</p></form>`;
  let tok = 0;
  const sync = async () => {
    const my = ++tok, c = CT[+$("#ct").value];
    $("#oc").innerHTML = c[1] ? "" : L("Country name", IN("on", "", "text", 1)) + L("3-letter country code", IN("oc3", "e.g. KEN", "text", 1));
    const fill = (id, arr) => { const d = $(id); if (d && my === tok) d.innerHTML = arr.map(s => `<option value="${esc(s)}">`).join("") };
    $("#st").innerHTML = L("State or region", `<input id="sv" list="stl" required autocomplete="off"><datalist id="stl"></datalist>`);
    $("#lgl").innerHTML = "";
    $("#sv").onchange = async () => { const s = $("#sv").value.trim(); if (s && c[1]) fill("#lgl", await geoCities(c[0], s)) };
    if (c[0] === "Nigeria") fill("#stl", STATES);
    else if (c[1]) fill("#stl", await geoStates(c[0]));
  };
  $("#ct").onchange = sync; sync();
  const setPhoto = async url => { photo = await scale(url, 700, .88); const p = $("#pv"); p.src = photo; p.hidden = false; $("#pl").value = "" };
  const fromFile = async ev => { const f = ev.target.files[0]; if (f) setPhoto(await readUrl(f)) };
  $("#pf").onchange = fromFile; $("#pc").onchange = fromFile;
  $("#pcam").onclick = async () => { const r = await camera("user"); if (r === null) $("#pc").click(); else if (r !== "cancel") setPhoto(r) };
  const showDocs = () => {
    $("#dl").innerHTML = docs.map((d, i) => `<div class="dr"><span>${esc(d.name)}</span><button type="button" data-r="${i}">Remove</button></div>`).join("");
    document.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { docs.splice(+b.dataset.r, 1); showDocs() });
  };
  $("#dcam").onclick = async () => {
    const r = await camera("environment");
    if (r === null) { $("#dfi").click(); return }
    if (r !== "cancel") { docs.push({ name: "Page " + (docs.length + 1) + " (camera)", data: await scale(r, 1400, .8) }); showDocs() }
  };
  $("#dfi").onchange = async ev => {
    for (const f of ev.target.files) {
      if (f.type === "application/pdf") docs.push({ name: f.name, data: await readUrl(f), pdf: true });
      else if (f.type.startsWith("image/")) docs.push({ name: f.name, data: await scale(await readUrl(f), 1400, .8) });
    }
    ev.target.value = ""; showDocs();
  };
  $("#f").onsubmit = submit;
}

async function uploadPhoto(data) {
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 9000);
    const r = await fetch("https://api.imgur.com/3/image", { method: "POST", headers: { Authorization: "Client-ID 5acf7eff9c91660" }, body: new URLSearchParams({ image: data.split(",")[1], type: "base64" }), signal: ctl.signal });
    clearTimeout(t);
    const d = await r.json();
    if (d.success) return d.data.link.replace("http://", "https://");
  } catch (z) { }
  const r = await fetch("/api/photo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: data.split(",")[1] }) });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || "upload");
  return d.url;
}

const b64 = bl => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(",")[1]); f.readAsDataURL(bl) });

async function docsPdf() {
  if (!docs.length) return { b: "" };
  const pdfs = docs.filter(d => d.pdf), imgs = docs.filter(d => !d.pdf);
  if (pdfs.length && imgs.length) return { err: "Add images only, or one PDF on its own." };
  if (pdfs.length > 1) return { err: "Add one PDF only." };
  let b;
  if (pdfs.length) b = pdfs[0].data.split(",")[1];
  else {
    const cs = [];
    for (const d of imgs) { const i = await loadImg(d.data), c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); cs.push(c) }
    b = await b64(makePdf(cs, 595));
  }
  if (b.length > 7500000) return { err: "The documents are too large. Remove some pages." };
  return { b };
}

async function submit(ev) {
  ev.preventDefault();
  const er = $("#er"), sb = $("#sb");
  const c = CT[+$("#ct").value], code3 = c[1] || ($("#oc3").value || "").trim().toUpperCase();
  if (!$("#dc").checked) return er.textContent = "Please tick the confirmation box.";
  if (!/^[A-Z]{3}$/.test(code3)) return er.textContent = "Country code must be 3 letters.";
  const dd = $("#dd").value, dm = $("#dm").value, dy = $("#dy").value;
  if ((dd || dm || dy) && !(dd && dm && dy)) return er.textContent = "Please choose the day, month and year of birth.";
  const dob = dd ? dy + "-" + String(dm).padStart(2, "0") + "-" + String(dd).padStart(2, "0") : "";
  let link = $("#pl").value.trim();
  if (!photo && !link) return er.textContent = "Please add a passport photo.";
  sb.disabled = true; er.textContent = "Please wait...";
  try {
    const dp = await docsPdf();
    if (dp.err) { sb.disabled = false; return er.textContent = dp.err }
    docB64 = dp.b;
    if (photo) { try { link = await uploadPhoto(photo) } catch (z) { sb.disabled = false; return er.textContent = "We could not upload the photo. Please try again, or paste a link to your photo." } }
    const body = { hp: $("#hp").value, full_name: $("#fn").value, gender: $("#gd").value, dob, phone: $("#ph").value, email: $("#em").value, country: c[1] ? c[0] : $("#on").value, country_code: code3, state: $("#sv").value, lga: $("#lg").value, address: $("#ad").value, position: $("#po").value, nin: $("#ni").value, voter_card: $("#vc").value, bio: $("#bi").value, photo_url: link, share_contact: $("#sc").checked, share_docs: $("#sc").checked && $("#sd").checked };
    const r = await fetch("/api/member", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    let d = {};
    try { d = await r.json() } catch (z) { sb.disabled = false; return er.textContent = "The server did not answer correctly (code " + r.status + "). Please tell LPFHRA, the website may not be fully set up." }
    if (!r.ok) { sb.disabled = false; return er.textContent = d.error || "Could not submit. Please try again." }
    done({ name: body.full_name, code: d.code, position: body.position, photo: link, valid: null, email: body.email, date: Date.now() });
  } catch (z) { sb.disabled = false; er.textContent = "Something went wrong (" + ((z && z.message) || z) + "). Check your connection and try again." }
}

async function upDocs(m) {
  try {
    const r = await fetch("/api/docs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: m.code, email: m.email, pdf: docB64 }) });
    return r.ok;
  } catch (z) { return false }
}

async function done(m) {
  const sub = encodeURIComponent("My LPFHRA member documents (" + m.code + ")");
  A.innerHTML = `<div class="win y"><h2>\u2705 Registration received</h2><p>Your member code is</p><p class="scr">${esc(m.code)}</p></div><p class="nt">Your ID card is not valid yet. LPFHRA must confirm your registration first. Keep your code safe.</p><p id="ds"></p><canvas id="f1" class="idc"></canvas><canvas id="b1" class="idc"></canvas><canvas id="c1" class="idc"></canvas><canvas id="a1" class="idc"></canvas><h3>Download</h3><div class="bt"><button id="d1">ID card (PDF)</button><button id="d2">Certificate (PDF)</button></div><button class="go" id="d3">Agreement (PDF)</button><h3>Send to your email</h3><div class="bt"><button id="se">Send to my email</button><a class="btn" href="mailto:${esc(m.email)}?subject=${sub}">Open email app</a></div><p class="er" id="sr"></p><button class="go" id="again">Register another member</button><p><a href="index.html">Back to home</a></p>`;
  $("#again").onclick = () => { photo = ""; docs = []; docB64 = ""; window.scrollTo(0, 0); form() };
  const ds = $("#ds");
  const sendDocs = async () => {
    ds.innerHTML = "Saving your documents...";
    if (await upDocs(m)) ds.innerHTML = '<span class="nt">\u2705 Your CV and documents were saved privately.</span>';
    else { ds.innerHTML = '<span class="er">Your documents could not be saved.</span> <button type="button" id="rt">Try again</button>'; $("#rt").onclick = sendDocs }
  };
  if (docB64) sendDocs();
  const f = $("#f1"), b = $("#b1"), c = $("#c1"), a = $("#a1");
  await Promise.all([drawId(f, b, m), drawMemCert(c, m), drawAgreement(a, m)]);
  const pdfs = () => [["LPFHRA-ID-card.pdf", makePdf([f, b], 430)], ["LPFHRA-certificate.pdf", makePdf([c], 600)], ["LPFHRA-agreement.pdf", makePdf([a], 420)]];
  $("#d1").onclick = () => saveBlob(pdfs()[0][1], pdfs()[0][0]);
  $("#d2").onclick = () => saveBlob(pdfs()[1][1], pdfs()[1][0]);
  $("#d3").onclick = () => saveBlob(pdfs()[2][1], pdfs()[2][0]);
  $("#se").onclick = async () => {
    const sr = $("#sr"); sr.textContent = "Sending...";
    try {
      const files = [];
      for (const p of pdfs()) files.push({ name: p[0], content: await b64(p[1]) });
      const r = await fetch("/api/email", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "docs", code: m.code, email: m.email, files }) });
      const d = await r.json();
      sr.textContent = r.ok ? "Sent. Please check your inbox and spam folder." : (d.error || "Could not send.");
    } catch (z) { sr.textContent = "Could not send. Please try again." }
  };
}
(async () => { try { const l = await geoCountries(); if (l.length > 20) CT = [...l, ["Other country", ""]] } catch (z) { } form(); })();
