"use strict";
/* Philmography Delivery Studio — pure helpers first (tested in test.js), then UI. */

const PRESETS = [
  { id:"ig-portrait", name:"Instagram portrait", ratio:"4:5", width:1080, height:1350, format:"JPEG", quality:85, color:"sRGB", sharpen:"Screen · Standard", mbPerFile:0.45, note:"Feed portrait — takes up the most screen. Crop 4:5 before export." },
  { id:"ig-square", name:"Instagram square", ratio:"1:1", width:1080, height:1080, format:"JPEG", quality:85, color:"sRGB", sharpen:"Screen · Standard", mbPerFile:0.38, note:"Classic square grid post." },
  { id:"ig-story", name:"Story / Reel cover", ratio:"9:16", width:1080, height:1920, format:"JPEG", quality:85, color:"sRGB", sharpen:"Screen · Low", mbPerFile:0.55, note:"Keep faces in the middle third — UI covers top and bottom." },
  { id:"web", name:"Web gallery", ratio:"Long edge", width:2048, height:2048, format:"JPEG", quality:82, color:"sRGB", sharpen:"Screen · Standard", mbPerFile:0.9, note:"2048px long edge: crisp on retina, still fast to load." },
  { id:"client-full", name:"Client full-res", ratio:"Original", width:0, height:0, format:"JPEG", quality:92, color:"sRGB", sharpen:"Screen · Low", mbPerFile:6.5, note:"Full resolution for the client to keep, print small, and re-crop." },
  { id:"print", name:"Print 8×10″ @300dpi", ratio:"4:5", width:2400, height:3000, format:"TIFF or JPEG", quality:95, color:"Adobe RGB (ask lab)", sharpen:"Matte paper · Standard", mbPerFile:9, note:"Check the lab's profile first; soft-proof before sending." },
];

const CHECKLIST = [
  ["Cull finalised","Keeps only — no maybes sneaking into the delivery."],
  ["Edits consistent","Skin tones and exposure match across the set."],
  ["Straighten & crop","Horizons level; crops suit the export preset."],
  ["Export with preset","Right size, colour space and sharpening (section 2)."],
  ["Rename files","Clean sortable names from section 3 — no DSC_0042."],
  ["Spot-check at 100%","Open 3–4 exports full-size; check eyes, edges, banding."],
  ["Backup originals + exports","Two places minimum before you send anything."],
  ["Upload gallery","Link opens in a private/incognito window without login."],
  ["Send delivery message","Section 5 — include expiry date if the link dies."],
  ["Ask for favourites","Their picks tell you what to post and portfolio."],
];

function slugify(s){
  const clean = String(s||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"")
    .replace(/[^a-zA-Z0-9 ]+/g," ").trim().split(/\s+/).filter(Boolean)
    .map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join("");
  return clean || "Shoot";
}
function yyyymmdd(iso){
  if(!iso) return "";
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? m[1]+m[2]+m[3] : "";
}
function pad(n, width){ return String(n).padStart(width,"0"); }
function fileNames(opts){
  const count = Math.max(1, Math.min(999, Math.floor(opts.count)||1));
  const width = Math.max(3, String(count).length);
  const client = slugify(opts.client), loc = slugify(String(opts.location||"").split(",")[0]);
  const date = yyyymmdd(opts.shootDate) || "Undated";
  const ext = opts.ext || ".jpg";
  const base = {
    "date-client-location": `${date}_${client}_${loc}`,
    "client-location": `${client}_${loc}`,
    "philmography-client": `Philmography_${client}`,
    "location-date": `${loc}_${date}`,
  }[opts.pattern] || `${date}_${client}_${loc}`;
  return Array.from({length:count},(_,i)=>`${base}_${pad(i+1,width)}${ext}`);
}
function presetById(id){ return PRESETS.find(p=>p.id===id) || PRESETS[0]; }
function estimateMB(preset, count){
  const total = preset.mbPerFile * Math.max(1, Math.floor(count)||1);
  return Math.round(total*10)/10;
}
function daysBetween(fromISO, toISO){
  if(!fromISO || !toISO) return null;
  const a = Date.parse(fromISO+"T00:00:00Z"), b = Date.parse(toISO+"T00:00:00Z");
  if(Number.isNaN(a)||Number.isNaN(b)) return null;
  return Math.round((b-a)/86400000);
}
function turnaroundText(shootDate, deadline, todayISO){
  const span = daysBetween(shootDate, deadline);
  const left = daysBetween(todayISO, deadline);
  if(span===null) return {cls:"", text:"Pick a shoot date and a delivery deadline to see your turnaround window."};
  if(left!==null && left<0) return {cls:"overdue", text:`⚠ Deadline passed ${Math.abs(left)} day${Math.abs(left)===1?"":"s"} ago — deliver today and send a quick apology with the gallery.`};
  if(left===0) return {cls:"soon", text:`Due today. Turnaround promised: ${span} day${span===1?"":"s"} from shoot to delivery.`};
  const cls = left!==null && left<=2 ? "soon" : "";
  return {cls, text:`${span}-day turnaround promised · ${left} day${left===1?"":"s"} left until the deadline.`};
}
function prettyDate(iso){
  if(!iso) return "";
  const d = new Date(iso+"T00:00:00");
  if(Number.isNaN(d)) return iso;
  return d.toLocaleDateString("en-SG",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
}
function deliveryMessage(tone, d){
  const client = (d.client||"there").trim() || "there";
  const count = Math.max(1, Math.floor(d.count)||1);
  const where = d.location ? ` at ${d.location}` : "";
  const link = d.gallery ? d.gallery : "[paste gallery link]";
  const expiry = d.expiry ? ` The link stays live until ${prettyDate(d.expiry)}, so please download your favourites before then.` : "";
  if(tone==="short"){
    return `Hi ${client}! Your ${count} edited photos${where} are ready 📸\n${link}\n${d.expiry?`Please download by ${prettyDate(d.expiry)}. `:""}Tell me your favourites — I'd love to feature one (with your OK). Thank you!\n— Phil, Philmography (@philmography.photo)`;
  }
  if(tone==="professional"){
    return `Hi ${client},\n\nThank you for the ${String(d.type||"shoot").toLowerCase()}${where}. Your gallery of ${count} edited images is ready:\n\n${link}\n${expiry ? "\n"+expiry.trim()+"\n" : ""}\nThe files are full-resolution JPEGs, suitable for sharing and small prints. If you'd like a different crop, a black-and-white version, or a print-ready file, just let me know the filename (e.g. 007) and I'll sort it out.\n\nIt was a pleasure working with you. If you enjoyed the shoot, a tag @philmography.photo when you post is always appreciated.\n\nWarm regards,\nPhil\nPhilmography — casual portrait & street photography, Singapore`;
  }
  return `Hi ${client}! ✨\n\nYour photos from our ${String(d.type||"shoot").toLowerCase()}${where} are ready — ${count} edited frames I'm really happy with:\n\n${link}\n${expiry ? "\n"+expiry.trim()+"\n" : ""}\nHave a scroll and tell me your favourites (the numbers in the filenames make it easy). If there's one you'd love in black & white or cropped differently for Instagram, just say the word.\n\nThank you for trusting me with these — I had a great time. And if you post any, a tag @philmography.photo would make my day 📸\n\n— Phil, Philmography`;
}
function checklistProgress(done){
  const total = CHECKLIST.length;
  const n = done.filter(Boolean).length;
  return {done:n, total, pct: total?Math.round(n/total*100):0};
}
function exportRecipe(preset, count){
  const size = preset.width ? `${preset.width}×${preset.height}px (${preset.ratio})` : `Full resolution (${preset.ratio})`;
  return [`Philmography export — ${preset.name}`,
    `Size: ${size}`, `Format: ${preset.format}, quality ${preset.quality}`,
    `Colour space: ${preset.color}`, `Sharpening: ${preset.sharpen}`,
    `Estimated total for ${count} files: ~${estimateMB(preset,count)} MB`,
    `Note: ${preset.note}`].join("\n");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {PRESETS, CHECKLIST, slugify, yyyymmdd, fileNames, presetById,
    estimateMB, daysBetween, turnaroundText, deliveryMessage, checklistProgress, exportRecipe};
}

/* ---------------- UI ---------------- */
if (typeof document !== "undefined") {
  const $ = id => document.getElementById(id);
  const LS_SAVED = "philmography-deliveries-v1", LS_CHECK = "philmography-delivery-checklist-v1";
  let tone = "friendly", presetId = "ig-portrait";
  let done = [];
  try { done = JSON.parse(localStorage.getItem(LS_CHECK)||"[]"); } catch(e){ done = []; }
  if (!Array.isArray(done) || done.length !== CHECKLIST.length) done = CHECKLIST.map(()=>false);

  const todayISO = () => { const d=new Date(); return d.getFullYear()+"-"+pad(d.getMonth()+1,2)+"-"+pad(d.getDate(),2); };
  const plusDays = n => { const d=new Date(); d.setDate(d.getDate()+n);
    return d.getFullYear()+"-"+pad(d.getMonth()+1,2)+"-"+pad(d.getDate(),2); };

  function details(){
    return { client:$("client").value, type:$("type").value, location:$("location").value,
      shootDate:$("shootDate").value, deadline:$("deadline").value,
      count:parseInt($("count").value,10)||1, gallery:$("gallery").value.trim(),
      expiry:$("expiry").value, pattern:$("pattern").value, ext:$("ext").value };
  }
  async function copy(text, el){
    try { await navigator.clipboard.writeText(text); el.textContent = "Copied ✓"; }
    catch(e){ el.textContent = "Copy blocked by browser — select and copy manually."; }
    setTimeout(()=>{ el.textContent=""; }, 3000);
  }
  function download(name, text){
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text],{type:"text/plain"}));
    a.download = name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href), 2000);
  }

  function renderPresets(){
    $("presets").innerHTML = "";
    PRESETS.forEach(p=>{
      const b=document.createElement("button"); b.textContent=p.name;
      b.setAttribute("aria-pressed", String(p.id===presetId));
      b.onclick=()=>{ presetId=p.id; render(); };
      $("presets").appendChild(b);
    });
    const p = presetById(presetId), d = details();
    const cells = [
      ["Size", p.width ? `${p.width}×${p.height}px` : "Full resolution"],
      ["Ratio", p.ratio], ["Format", `${p.format} · Q${p.quality}`],
      ["Colour", p.color], ["Sharpening", p.sharpen],
      ["Est. total", `~${estimateMB(p,d.count)} MB for ${d.count}`],
    ];
    $("presetDetail").innerHTML = cells.map(([k,v])=>`<div><b>${k}</b>${v}</div>`).join("")
      + `<div style="grid-column:1/-1"><b>Note</b>${p.note}</div>`;
  }
  function renderChecklist(){
    const wrap = $("checklist"); wrap.innerHTML = "";
    CHECKLIST.forEach(([title, sub], i)=>{
      const label = document.createElement("label");
      label.className = "check" + (done[i] ? " done" : "");
      const box = document.createElement("input"); box.type="checkbox"; box.checked=!!done[i];
      box.onchange = ()=>{ done[i]=box.checked;
        try{ localStorage.setItem(LS_CHECK, JSON.stringify(done)); }catch(e){}
        renderChecklist(); };
      const span = document.createElement("span");
      span.innerHTML = ""; span.append(document.createTextNode(title));
      const small=document.createElement("small"); small.textContent=sub; span.appendChild(small);
      label.append(box, span); wrap.appendChild(label);
    });
    const prog = checklistProgress(done);
    $("checkBar").style.width = prog.pct + "%";
    $("checkSummary").textContent = prog.done===prog.total
      ? "All done — this delivery is ready to send 🎉"
      : `${prog.done} of ${prog.total} done (${prog.pct}%).`;
  }
  function savedList(){
    try { const v=JSON.parse(localStorage.getItem(LS_SAVED)||"[]"); return Array.isArray(v)?v:[]; }
    catch(e){ return []; }
  }
  function renderSaved(){
    const list = savedList(), wrap = $("saved"); wrap.innerHTML = "";
    if(!list.length) return;
    const h=document.createElement("p"); h.className="hint";
    h.textContent="Saved deliveries (this browser only):"; wrap.appendChild(h);
    list.forEach((item, i)=>{
      const row=document.createElement("div"); row.className="savedItem";
      const label=document.createElement("span");
      label.textContent = `${item.client||"Unnamed"} · ${item.type||""} · ${item.count||"?"} selects · due ${item.deadline?prettyDate(item.deadline):"—"}`;
      const btns=document.createElement("span"); btns.className="row"; btns.style.marginTop="0";
      const load=document.createElement("button"); load.textContent="Load";
      load.onclick=()=>{ apply(item); $("saveMsg").textContent="Loaded ✓"; };
      const del=document.createElement("button"); del.textContent="Delete";
      del.onclick=()=>{ const l=savedList(); l.splice(i,1);
        try{ localStorage.setItem(LS_SAVED, JSON.stringify(l)); }catch(e){} renderSaved(); };
      btns.append(load, del); row.append(label, btns); wrap.appendChild(row);
    });
  }
  function apply(d){
    $("client").value=d.client||""; $("type").value=d.type||"Portrait session";
    $("location").value=d.location||""; $("shootDate").value=d.shootDate||"";
    $("deadline").value=d.deadline||""; $("count").value=d.count||20;
    $("gallery").value=d.gallery||""; $("expiry").value=d.expiry||"";
    if(d.pattern) $("pattern").value=d.pattern; if(d.ext) $("ext").value=d.ext;
    render();
  }
  function render(){
    const d = details();
    const t = turnaroundText(d.shootDate, d.deadline, todayISO());
    const el = $("turnaround"); el.textContent = t.text; el.className = "callout " + t.cls;
    renderPresets();
    const names = fileNames(d);
    $("namesPreview").textContent = names.slice(0,5).join("\n")
      + (names.length>5 ? `\n… and ${names.length-5} more (last: ${names[names.length-1]})` : "");
    $("message").value = deliveryMessage(tone, d);
  }

  ["client","type","location","shootDate","deadline","count","gallery","expiry","pattern","ext"]
    .forEach(id=>{ $(id).addEventListener("input", render); $(id).addEventListener("change", render); });
  document.querySelectorAll(".tone").forEach(b=>b.onclick=()=>{
    tone=b.dataset.tone;
    document.querySelectorAll(".tone").forEach(x=>x.classList.toggle("primary", x===b));
    render();
  });
  $("copyPreset").onclick=()=>copy(exportRecipe(presetById(presetId), details().count), $("presetMsg"));
  $("copyNames").onclick=()=>copy(fileNames(details()).join("\n"), $("namesMsg"));
  $("downloadManifest").onclick=()=>{ const d=details();
    download(`manifest_${slugify(d.client)}.txt`,
      `Philmography delivery manifest\nClient: ${d.client}\nShoot: ${d.type} · ${d.location} · ${prettyDate(d.shootDate)}\nSelects: ${d.count}\nGallery: ${d.gallery||"(not set)"}\n\n`+fileNames(d).join("\n")+"\n");
    $("namesMsg").textContent="Manifest downloaded ✓"; };
  $("copyMsg").onclick=()=>copy($("message").value, $("msgMsg"));
  $("downloadMsg").onclick=()=>download(`delivery-message_${slugify(details().client)}.txt`, $("message").value+"\n");
  $("resetCheck").onclick=()=>{ done=CHECKLIST.map(()=>false);
    try{ localStorage.setItem(LS_CHECK, JSON.stringify(done)); }catch(e){} renderChecklist(); };
  $("printBtn").onclick=()=>window.print();
  $("save").onclick=()=>{ const list=savedList(); list.unshift(details());
    try{ localStorage.setItem(LS_SAVED, JSON.stringify(list.slice(0,20))); $("saveMsg").textContent="Saved ✓"; }
    catch(e){ $("saveMsg").textContent="Could not save in this browser."; }
    renderSaved(); };
  $("demo").onclick=()=>apply({client:"Aisha",type:"Portrait session",
    location:"Haji Lane, Kampong Glam",shootDate:todayISO(),deadline:plusDays(5),
    count:20,gallery:"https://example.com/philmography/aisha-haji-lane",
    expiry:plusDays(30),pattern:"date-client-location",ext:".jpg"});

  if(!$("shootDate").value) $("shootDate").value = todayISO();
  if(!$("deadline").value) $("deadline").value = plusDays(7);
  render(); renderChecklist(); renderSaved();
}
