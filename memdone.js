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
    ["ID card", [cv[0], cv[1]], async () => { if (!(await cdImg(m.photo))) throw new Error("The member photo could not be loaded"); await drawId(cv[0], cv[1], m) }],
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
