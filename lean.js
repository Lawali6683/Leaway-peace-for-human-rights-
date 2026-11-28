const $=s=>document.querySelector(s),A=$("#app"),K="lpfhra_lean_v1",IM="https://i.imgur.com/";
let st={},qs=[],mode="";
try{st=JSON.parse(localStorage.getItem(K))||{}}catch(x){}
const sv=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch(x){}};
const LG=[["en","English"],["ha","Hausa"],["ig","Igbo"],["yo","Yoruba"]];
const C=()=>D[st.lang]&&D[st.lang].m?D[st.lang]:D.en;
const T=k=>((D[st.lang]||{}).ui||{})[k]||D.en.ui[k];
const sh=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(v=>v[1]);
const e=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pbar=()=>`<div class="pb"><i style="width:${Math.round((st.cur||0)/C().m.length*100)}%"></i></div>`;
const warn=()=>st.lang&&!D[st.lang].m?`<p class="nt">${T("note")}</p>`:"";
function route(){window.scrollTo(0,0);const r={nb:nb,learn:learn,quiz:()=>startQ("m"),exam:()=>startQ("x"),done:done};(r[st.step]||welcome)()}
function welcome(){
A.innerHTML=`<h1>${T("t")}</h1><p>${T("sub")}</p><p><b>${T("lang")}</b></p><div class="lg">${LG.map(l=>`<button data-l="${l[0]}" class="${st.lang==l[0]?"on":""}">${l[1]}</button>`).join("")}</div>${warn()}<label class="fld">${T("name")}<input id="nm" value="${e(st.name||"")}" autocomplete="name"></label><button class="go" id="go">${T("go")}</button><p class="er" id="er"></p>`;
A.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{st.name=$("#nm").value;st.lang=b.dataset.l;welcome()});
$("#go").onclick=()=>{const n=$("#nm").value.trim();if(n.length<3||!st.lang){$("#er").textContent=T("need");return}st.name=n;st.start=Date.now();st.step="nb";st.cur=0;st.scores=[];st.notes={};sv();route()}}
function nb(){A.innerHTML=`<h2>${T("nb")}</h2><p>${T("nbt")}</p><button class="go" id="g">${T("nbb")}</button>`;$("#g").onclick=()=>{st.step="learn";sv();route()}}
function learn(){const M=C().m,m=M[st.cur];
A.innerHTML=`${pbar()}${warn()}<p class="mk">${T("mod")} ${st.cur+1} ${T("of")} ${M.length}</p><h2>${e(m.t)}</h2>${m.p.map(x=>`<p class="pt">${e(x)}</p>`).join("")}<h3>${T("notes")}</h3><textarea id="nt" rows="5" placeholder="${e(T("np"))}">${e((st.notes||{})[st.cur]||"")}</textarea><button class="go" id="g">${T("qz")}</button>`;
$("#nt").oninput=ev=>{st.notes[st.cur]=ev.target.value;sv()};
$("#g").onclick=()=>{st.step="quiz";sv();route()}}
function startQ(k){mode=k;const M=C().m,pool=k=="m"?M[st.cur].q:sh(M.flatMap(m=>m.q)).slice(0,12);qs=sh(pool).map(q=>({q:q[0],o:sh(q[1].map((t,i)=>({t:t,ok:i==0})))}));renderQ()}
function renderQ(){const ex=mode=="x";
A.innerHTML=`${ex?"":pbar()}<h2>${ex?T("ex"):e(C().m[st.cur].t)}</h2><p>${ex?T("ext"):T("qh")}</p>${qs.map((q,i)=>`<fieldset><legend>${i+1}. ${e(q.q)}</legend>${q.o.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}"> ${e(o.t)}</label>`).join("")}</fieldset>`).join("")}<p class="er" id="er"></p><button class="go" id="g">${T("sb")}</button>`;
$("#g").onclick=grade}
function ring(p){return `<div class="rg2" style="--p:${p}"><span>${p}%</span></div>`}
function conf(){const b=document.createElement("div");b.className="cf";for(let i=0;i<28;i++){const s=document.createElement("i");s.style.cssText=`left:${Math.random()*100}%;background:hsl(${Math.random()*360},80%,55%);animation-delay:${Math.random()*.8}s;animation-duration:${2+Math.random()*2}s`;b.appendChild(s)}document.body.appendChild(b);setTimeout(()=>b.remove(),4500)}
function revList(){const M=C().m;A.innerHTML=`<h2>${T("rv")}</h2><div class="rl">${M.map((m,i)=>`<button data-i="${i}">${i+1}. ${e(m.t)}</button>`).join("")}</div><button class="go" id="a">${T("re")}</button>`;window.scrollTo(0,0);A.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>lessonView(+b.dataset.i));$("#a").onclick=()=>startQ("x")}
function lessonView(i){const m=C().m[i];A.innerHTML=`<p class="mk">${T("mod")} ${i+1}</p><h2>${e(m.t)}</h2>${m.p.map(x=>`<p class="pt">${e(x)}</p>`).join("")}<div class="rw"><button id="a">←</button><button id="b">${T("re")}</button></div>`;window.scrollTo(0,0);$("#a").onclick=revList;$("#b").onclick=()=>startQ("x")}
function grade(){const pk=[];let n=0;
for(let i=0;i<qs.length;i++){const r=document.querySelector(`input[name=q${i}]:checked`);if(!r){$("#er").textContent=T("all");return}pk[i]=+r.value;if(qs[i].o[pk[i]].ok)n++}
const ex=mode=="x",pct=Math.round(n/qs.length*100),pass=ex?pct>50:n>=3;
if(pass){if(ex){st.pct=pct;st.end=Date.now();st.id="LP-"+st.end.toString(36).toUpperCase()+Math.floor(100+Math.random()*900);st.step="done"}else{st.scores[st.cur]=n;st.cur++;st.step=st.cur>=C().m.length?"exam":"learn"}sv()}
const rvw=qs.map((q,i)=>{const ok=q.o[pk[i]].ok,rt=q.o.find(o=>o.ok).t;return `<div class="rq ${ok?"g":"b"}"><b>${i+1}. ${e(q.q)}</b><p>${ok?"✔️":"❌"} ${e(q.o[pk[i]].t)}</p>${ok?"":`<p>👌 ${e(rt)}</p>`}</div>`}).join("");
A.innerHTML=`<div class="win ${pass?"y":"n"}">${ring(pct)}<h2>${pass?"🎉 "+T("ok"):T(ex?"nox":"no")}</h2><p class="scr">${T("pr")}: ${ex?pct+"%":n+" / "+qs.length}</p></div>${pass?`<button class="go" id="a">${T("nx")}</button>`:`<div class="rw"><button id="a">${T("re")}</button><button id="b">${T("rv")}</button></div>`}<div class="rvw">${rvw}</div>`;
window.scrollTo(0,0);if(pass)conf();
$("#a").onclick=()=>pass?route():startQ(mode);
if($("#b"))$("#b").onclick=()=>{if(ex)revList();else{st.step="learn";sv();route()}}}
const fm=t=>new Date(t).toLocaleString("en-GB",{dateStyle:"long",timeStyle:"short"});
const dur=()=>{const d=st.end-st.start;return Math.floor(d/864e5)+" days, "+Math.floor(d%864e5/36e5)+" hours, "+Math.floor(d%36e5/6e4)+" minutes"};
const img=u=>new Promise(r=>{const i=new Image();i.crossOrigin="anonymous";i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
async function draw(){
const c=$("#cv"),x=c.getContext("2d"),W=c.width=1400,H=c.height=1080;
x.fillStyle="#fff";x.fillRect(0,0,W,H);
const g=await Promise.all([img(IM+"dcCILRQ.jpeg"),img(IM+"7YdHoyT.png"),img(IM+"fj3DWS4.png").then(r=>r||img("sig.png")),img(IM+"wILMG3V.png"),img(IM+"tQJ7QNU.png")]);
const fit=(i,cx,cy,s,a)=>{if(!i)return;const r=Math.min(s/i.width,s/i.height);x.globalAlpha=a||1;x.drawImage(i,cx-i.width*r/2,cy-i.height*r/2,i.width*r,i.height*r);x.globalAlpha=1};
const tx=(t,y,f,col)=>{x.font=f;x.fillStyle=col||"#13201a";x.fillText(t,W/2,y,1150)};
fit(g[3]||g[0],W/2,H/2,640,.07);
x.strokeStyle="#0b4a2e";x.lineWidth=6;x.strokeRect(40,40,W-80,H-80);
x.strokeStyle="#b8932f";x.lineWidth=2;x.strokeRect(58,58,W-116,H-116);
x.fillStyle="#0b4a2e";
[[40,40,1,1],[W-40,40,-1,1],[40,H-40,1,-1],[W-40,H-40,-1,-1]].forEach(p=>{x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]+p[2]*90,p[1]);x.lineTo(p[0],p[1]+p[3]*90);x.fill()});
fit(g[0],210,175,150);fit(g[1],W-210,175,150);
x.textAlign="center";
tx("LEADWAY PEACE FOUNDATION",140,"700 28px Georgia","#0b4a2e");
tx("FOR HUMAN RIGHTS AID INTERNATIONAL (LPFHRA)",178,"700 24px Georgia","#0b4a2e");
tx("Justice • Peace • Human Rights for All",212,"italic 20px Georgia","#b8932f");
tx("CAC Reg. No. 7373969  |  UNV No. 086037",243,"17px Georgia","#5a665f");
tx("CERTIFICATE OF COMPLETION",335,"700 60px Georgia");
tx("This is to certify that",395,"italic 26px Georgia");
tx(st.name,480,"italic 700 68px Georgia","#0b4a2e");
x.strokeStyle="#b8932f";x.lineWidth=2;x.beginPath();x.moveTo(300,502);x.lineTo(W-300,502);x.stroke();
tx("has successfully completed the free course",555,"26px Georgia");
tx("Know Your Rights: Human Rights and Legal Awareness",600,"700 36px Georgia","#0b4a2e");
tx("offered by Leadway Peace Foundation for Human Rights Aid International (LPFHRA)",645,"22px Georgia");
tx("Final score: "+st.pct+"%",705,"700 30px Georgia","#0b4a2e");
tx("Date issued: "+fm(st.end),752,"22px Georgia");
tx("Language of study: "+(LG.filter(l=>l[0]==st.lang)[0]||LG[0])[1],786,"20px Georgia");
fit(g[2],260,870,150);
x.strokeStyle="#13201a";x.lineWidth=2;x.beginPath();x.moveTo(130,935);x.lineTo(390,935);x.stroke();
x.font="700 19px Georgia";x.fillStyle="#13201a";x.fillText("Ambassador Haruna Lawali Gusau",260,961);x.font="16px Georgia";x.fillText("Ambassador Haruna Lawali GUSAU",260,983);
fit(g[4],W/2,870,130);x.font="18px Georgia";x.fillText("IDT Academy",W/2,961);
if(window.QRCode){try{const d=document.createElement("div");new QRCode(d,{text:"https://idtacademy.com.ng",width:140,height:140});const q=d.querySelector("canvas");if(q)x.drawImage(q,W-340,800,140,140)}catch(z){}}
x.font="18px Georgia";x.fillText("Scan to visit IDT Academy",W-270,961);
tx("Certificate ID: "+st.id,990,"16px Georgia");
tx("This certificate confirms completion of human rights awareness training only. It does not make the holder a member of LPFHRA.",1012,"14px Georgia","#5a665f")}
const dl=(b,n)=>{const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)};
function pdf(c){
const d=atob(c.toDataURL("image/jpeg",.92).split(",")[1]),W=842,H=Math.round(W*c.height/c.width),o=[];let s="%PDF-1.4\n";
const ad=t=>{o.push(s.length);s+=t};
const ct="q "+W+" 0 0 "+H+" 0 0 cm /I Do Q";
ad("1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n");
ad("2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n");
ad("3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 "+W+" "+H+"]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>endobj\n");
ad("4 0 obj<</Type/XObject/Subtype/Image/Width "+c.width+"/Height "+c.height+"/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length "+d.length+">>stream\n"+d+"\nendstream endobj\n");
ad("5 0 obj<</Length "+ct.length+">>stream\n"+ct+"\nendstream endobj\n");
const xo=s.length;s+="xref\n0 6\n0000000000 65535 f \n"+o.map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")+"trailer<</Size 6/Root 1 0 R>>\nstartxref\n"+xo+"\n%%EOF";
const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
return new Blob([u],{type:"application/pdf"})}
const PR="I live in Nigeria. Explain in simple language the Nigerian laws that may apply to my situation. Give exact sections only if you are sure. Do not invent laws or cases. Tell me my rights, who I should contact and what I should avoid. Situation: [write the facts here without names]";
function done(){
A.innerHTML=`<div class="win y">${ring(st.pct)}<h2>🏆 ${T("cg")}, ${e(st.name)}!</h2><p>${T("cgt")}</p></div><canvas id="cv"></canvas><div class="bt"><button id="p1">${T("png")}</button><button id="p2">${T("pdf")}</button></div><p class="nt">${T("ce")}</p><h3>${T("mb")}</h3><p>${T("mbt")}</p><h3>${T("sp")}</h3><p>${T("spt")}</p><div class="bt"><a class="btn wa" href="https://wa.me/2348064885296" target="_blank" rel="noopener">💬 WhatsApp</a><a class="btn cl" href="tel:+2348064885296">📞 ${T("cl")}</a></div><h3>${T("ai")}</h3><p>${T("ait")}</p><textarea id="pm" rows="5" readonly>${e(PR)}</textarea><button class="go" id="cpb">${T("cp")}</button><h3>${T("fr")}</h3><div class="ail"><a href="https://chatgpt.com" target="_blank" rel="noopener">ChatGPT</a><a href="https://gemini.google.com" target="_blank" rel="noopener">Google Gemini</a><a href="https://copilot.microsoft.com" target="_blank" rel="noopener">Microsoft Copilot</a><a href="https://claude.ai" target="_blank" rel="noopener">Claude</a></div><p>${T("lw")}</p><div class="ad"><p>${T("ac")}</p><a class="btn" href="https://idtacademy.com.ng" target="_blank" rel="noopener">${T("acb")}</a></div><p><a href="index.html">${T("back")}</a></p>`;
$("#cpb").onclick=()=>{const t=$("#pm");t.select();try{navigator.clipboard.writeText(PR)}catch(z){document.execCommand("copy")}$("#cpb").textContent=T("cd")};
conf();draw().then(()=>{const c=$("#cv");
$("#p1").onclick=()=>{try{c.toBlob(b=>dl(b,"LPFHRA-certificate.png"))}catch(z){alert("Could not create the image. Please try again.")}};
$("#p2").onclick=()=>{try{dl(pdf(c),"LPFHRA-certificate.pdf")}catch(z){alert("Could not create the PDF. Please try again.")}}})}
route();
