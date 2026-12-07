function makePdf(cs, W) {
  W = W || 480;
  const imgs = cs.map(c => atob(c.toDataURL("image/jpeg", .92).split(",")[1]));
  const off = [];
  let s = "%PDF-1.4\n";
  const add = t => { off.push(s.length); s += t };
  const n = cs.length;
  add("1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n");
  add("2 0 obj<</Type/Pages/Kids[" + cs.map((_, i) => (3 + i * 3) + " 0 R").join(" ") + "]/Count " + n + ">>endobj\n");
  cs.forEach((c, i) => {
    const H = Math.round(W * c.height / c.width), p = 3 + i * 3, ct = "q " + W + " 0 0 " + H + " 0 0 cm /I Do Q";
    add(p + " 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 " + W + " " + H + "]/Resources<</XObject<</I " + (p + 1) + " 0 R>>>>/Contents " + (p + 2) + " 0 R>>endobj\n");
    add((p + 1) + " 0 obj<</Type/XObject/Subtype/Image/Width " + c.width + "/Height " + c.height + "/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length " + imgs[i].length + ">>stream\n" + imgs[i] + "\nendstream endobj\n");
    add((p + 2) + " 0 obj<</Length " + ct.length + ">>stream\n" + ct + "\nendstream endobj\n");
  });
  const xo = s.length, total = 3 + n * 3 - 1;
  s += "xref\n0 " + (total + 1) + "\n0000000000 65535 f \n" + off.map(o => String(o).padStart(10, "0") + " 00000 n \n").join("") + "trailer<</Size " + (total + 1) + "/Root 1 0 R>>\nstartxref\n" + xo + "\n%%EOF";
  const u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return new Blob([u], { type: "application/pdf" });
}
function saveBlob(b, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3) }
