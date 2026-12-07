const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function shrink(file, max) {
  return new Promise(res => {
    const r = new FileReader();
    r.onload = () => { const i = new Image(); i.onload = () => { const s = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", .85)) }; i.src = r.result };
    r.readAsDataURL(file);
  });
}

export async function imgur(dataUrl) {
  const r = await fetch("https://api.imgur.com/3/image", { method: "POST", headers: { Authorization: "Client-ID 5acf7eff9c91660" }, body: new URLSearchParams({ image: dataUrl.split(",")[1], type: "base64" }) });
  const d = await r.json();
  if (!d.success) throw new Error("Image upload failed.");
  return d.data.link.replace("http://", "https://");
}

export function imageField(root, opt) {
  const o = Object.assign({ multiple: true, label: "Images" }, opt);
  root.innerHTML = `<label class="fld">${o.label}<span class="mk">Choose from your device, or paste links (one per line)</span></label><label class="btn up">Choose from device<input type="file" accept="image/*" ${o.multiple ? "multiple" : ""} hidden></label><textarea rows="2" placeholder="https://i.imgur.com/..."></textarea><div class="th"></div>`;
  const files = [], fi = root.querySelector("input"), ta = root.querySelector("textarea"), th = root.querySelector(".th");
  const draw = () => { th.innerHTML = files.map((f, i) => `<div class="dr"><span>${esc(f.name)}</span><button type="button" data-i="${i}">Remove</button></div>`).join(""); th.querySelectorAll("button").forEach(b => b.onclick = () => { files.splice(+b.dataset.i, 1); draw() }) };
  fi.onchange = async () => { for (const f of fi.files) { if (!o.multiple) files.length = 0; files.push({ name: f.name, data: await shrink(f, 1600) }) } fi.value = ""; draw() };
  return {
    async get() {
      const out = [];
      for (const f of files) out.push(await imgur(f.data));
      ta.value.split(/\s+/).filter(u => /^https:\/\//.test(u)).forEach(u => out.push(u));
      return o.multiple ? out : out.slice(0, 1);
    },
    clear() { files.length = 0; ta.value = ""; draw() }
  };
}
