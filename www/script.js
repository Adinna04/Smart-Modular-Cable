// =====================================================
// SMART MODULAR CABLE - SCRIPT
// Parts: Coil, Cover, Spring, Stand (each downloaded separately)
// To enable the Stand: put Stand.stl inside reference/
// =====================================================

const CFG = {
  bendFactor: { usb: 5, power: 6, other: 8 },
  minCoreRadius: 5,
  packing: 0.7,
  channelSlack: 1,
  targetWindingDia: 110,
  maxLayers: 10,
  flangeMargin: 1.5,
  flangeThickness: 2,
  coverGap: 0.5,
  coverWall: 3,
  printBed: 220,
  // The reference STLs are the design for this BASELINE cable.
  // Every part changes only by the DIFFERENCE from the baseline, and all
  // parts use the same difference, so parts that fit in the reference
  // (coil inside cover, spring on the cover) still fit at any size.
  baseline: { length: 2, thickness: 5, type: "usb" },
  minScale: 0.6,   // coil never shrinks below 60% of its reference radius
  stl: {
    coil: { rimBand: 2.5, axialBand: 2, hubPad: 2.5 },
    cover: { boreFrac: 0.1, axialBand: 2.5 },
    spring: { boreFrac: 0.2, hookBand: 6 },
    stand: { scaleWithCover: true }
  }
};

const PARTS = ["Coil", "Cover", "Spring", "Stand"];
const $ = id => document.getElementById(id);
const lengthSlider = $("lengthSlider"), thicknessSlider = $("thicknessSlider");
const typeButtons = document.querySelectorAll(".type-btn");
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---------------- NAVBAR ----------------
window.addEventListener("scroll", () => {
  const nav = document.querySelector(".navbar");
  if (nav) nav.classList.toggle("scrolled", window.scrollY > 50);
});

// ---------------- CALCULATION ----------------
function getCableType() {
  let i = 0;
  typeButtons.forEach((b, k) => { if (b.classList.contains("active")) i = k; });
  return ["usb", "power", "other"][i] || "usb";
}

function calculateConfiguration(lengthM, d, type) {
  const L = lengthM * 1000;
  const coreRadius = Math.max(CFG.minCoreRadius, (CFG.bendFactor[type] || 5) * d);
  let layers, windingRadius = 0;
  for (layers = 1; layers <= CFG.maxLayers; layers++) {
    windingRadius = Math.sqrt(coreRadius ** 2 + (L * d) / (4 * CFG.packing * layers));
    if (windingRadius * 2 <= CFG.targetWindingDia) break;
  }
  layers = Math.min(layers, CFG.maxLayers);
  const channelWidth = layers * d + CFG.channelSlack;
  const turns = L / (Math.PI * (coreRadius + windingRadius));
  const coilRadius = windingRadius + CFG.flangeMargin;
  const coilAxial = channelWidth + 2 * CFG.flangeThickness;
  const coverRadius = coilRadius + CFG.coverGap + CFG.coverWall;
  const reasons = [];
  if (d > 12) reasons.push("Cable thickness exceeds 12 mm");
  if (coverRadius * 2 > CFG.printBed) reasons.push("Cover diameter exceeds the " + CFG.printBed + " mm print bed");
  return {
    coreDiameter: coreRadius * 2, windingDiameter: windingRadius * 2,
    coilDiameter: coilRadius * 2, coverDiameter: coverRadius * 2,
    channelWidth, coilAxial, layers, turns, d,
    coreRadius, coilRadius, coverRadius,
    compatible: reasons.length === 0, reasons
  };
}

function currentConfig() {
  return calculateConfiguration(Number(lengthSlider.value), Number(thicknessSlider.value), getCableType());
}

// ---------------- PREVIEW (live SVG: top view + side section) ----------------
function buildPreview() {
  const host = $("cadSvg");
  if (!host) return false;
  if (host.dataset.built) return true;
  host.dataset.built = "1";
  host.innerHTML = `
  <svg class="top" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="gCoil"><stop offset="55%" stop-color="#35e7ff" stop-opacity="0"/><stop offset="100%" stop-color="#35e7ff" stop-opacity=".2"/></radialGradient>
      <linearGradient id="gSp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#35e7ff"/><stop offset="1" stop-color="#9b6cff"/></linearGradient>
    </defs>
    <circle id="pvTicks" cx="200" cy="200" fill="none" stroke="#4a5d78" stroke-dasharray="1.2 5.8"/>
    <circle id="pvCover" cx="200" cy="200" fill="rgba(64,82,106,.10)" stroke="#5b7090" stroke-width="2"/>
    <circle id="pvWall" cx="200" cy="200" fill="none" stroke="#2f4058" stroke-dasharray="3 4"/>
    <circle id="pvCoil" cx="200" cy="200" fill="url(#gCoil)" stroke="#35e7ff" stroke-width="1.6"/>
    <g class="pv-spin"><path id="pvSpiral" fill="none" stroke="url(#gSp)" stroke-linecap="round" opacity=".9"/></g>
    <circle id="pvCore" cx="200" cy="200" fill="#0b1220" stroke="#9b6cff" stroke-width="1.6"/>
    <line x1="14" y1="200" x2="386" y2="200" stroke="rgba(53,231,255,.18)"/><line x1="200" y1="14" x2="200" y2="386" stroke="rgba(53,231,255,.18)"/>
    <circle class="pv-pulse" cx="200" cy="200" r="12" fill="#172235" stroke="#ff9d45" stroke-width="2"/>
    <circle cx="200" cy="200" r="4" fill="#ff9d45"/>
  </svg>
  <svg viewBox="0 0 400 110" xmlns="http://www.w3.org/2000/svg">
    <rect id="sdCover" fill="rgba(64,82,106,.12)" stroke="#5b7090" stroke-width="1.6" rx="5"/>
    <rect id="sdCoil" fill="rgba(53,231,255,.14)" stroke="#35e7ff" stroke-width="1.4" rx="2"/>
    <rect id="sdCore" fill="rgba(155,108,255,.25)" stroke="#9b6cff" stroke-width="1.4"/>
    <text x="200" y="105" fill="#526078" font-size="8" text-anchor="middle" letter-spacing="1.5">SIDE SECTION (own scale)</text>
  </svg>`;
  return true;
}

function updatePreview(c) {
  if (!buildPreview()) return;
  const set = (id, o) => { const e = $(id); if (e) for (const k in o) e.setAttribute(k, o[k]); };
  const s = 166 / c.coverRadius;
  set("pvCover", { r: c.coverRadius * s });
  set("pvTicks", { r: c.coverRadius * s + 7, "stroke-width": 5 });
  set("pvWall", { r: Math.max(1, (c.coverRadius - CFG.coverWall) * s) });
  set("pvCoil", { r: c.coilRadius * s });
  set("pvCore", { r: c.coreRadius * s });

  // cable winding spiral from the core to the winding radius
  const r0 = c.coreRadius * s, r1 = Math.max(r0 + 1, (c.windingDiameter / 2) * s);
  const turns = Math.min(Math.max(c.turns, 1), 45), N = Math.round(turns * 28);
  let d = "";
  for (let i = 0; i <= N; i++) {
    const t = i / N, r = r0 + (r1 - r0) * t, a = Math.PI * 2 * turns * t;
    d += (i ? "L" : "M") + (200 + r * Math.cos(a)).toFixed(1) + " " + (200 + r * Math.sin(a)).toFixed(1);
  }
  set("pvSpiral", { d, "stroke-width": Math.max(0.8, Math.min(3, c.d * s * 0.6)).toFixed(1) });

  // side section
  const depth = c.coilAxial + 2 * (CFG.coverGap + CFG.coverWall), w = c.coverRadius * 2;
  const k = Math.min(330 / w, 84 / depth), cx = 200, cy = 46;
  set("sdCover", { x: cx - w * k / 2, y: cy - depth * k / 2, width: w * k, height: depth * k });
  set("sdCoil", { x: cx - c.coilRadius * k, y: cy - c.coilAxial * k / 2, width: c.coilRadius * 2 * k, height: c.coilAxial * k });
  set("sdCore", { x: cx - c.coreRadius * k, y: cy - c.coilAxial * k / 2, width: c.coreRadius * 2 * k, height: c.coilAxial * k });

  const txt = (id, v) => { const e = $(id); if (e) e.textContent = v; };
  txt("previewDiameter", c.coverDiameter.toFixed(1));
  txt("chipCover", c.coverDiameter.toFixed(1) + " mm");
  txt("chipCoil", c.coilDiameter.toFixed(1) + " mm");
  txt("chipCore", c.coreDiameter.toFixed(1) + " mm");
  txt("chipWidth", c.coilAxial.toFixed(1) + " mm");
  txt("chipTurns", c.turns.toFixed(0));
}

// ---------------- CONFIGURATOR PAGE ----------------
if (lengthSlider && thicknessSlider) {
  lengthSlider.addEventListener("input", () => {
    $("lengthValue").textContent = Number(lengthSlider.value).toFixed(1);
    updatePreview(currentConfig());
  });
  thicknessSlider.addEventListener("input", () => {
    $("thicknessValue").textContent = Number(thicknessSlider.value).toFixed(1);
    updatePreview(currentConfig());
  });
  typeButtons.forEach(b => b.addEventListener("click", () => {
    typeButtons.forEach(x => x.classList.remove("active"));
    b.classList.add("active");
    updatePreview(currentConfig());
  }));
  updatePreview(currentConfig());

  const cell = (label, value, color) =>
    `<div class="res-cell"><small>${label}</small><strong${color ? ` style="color:${color}"` : ""}>${value}</strong></div>`;

  $("analyzeBtn").addEventListener("click", () => {
    const length = Number(lengthSlider.value), thickness = Number(thicknessSlider.value);
    const out = $("agentOutput"), btn = $("analyzeBtn");
    out.innerHTML = `<div class="waiting"><div class="waiting-circle">◇</div><strong>Analyzing cable...</strong><span>Processing mechanical parameters.</span></div>`;
    btn.disabled = true;
    setTimeout(() => {
      try {
        const c = currentConfig();
        out.innerHTML = `
          <div class="done">ANALYSIS COMPLETE</div>
          <div class="res-grid">
            ${cell("CABLE LENGTH", length.toFixed(1) + " m")}
            ${cell("THICKNESS", thickness.toFixed(1) + " mm")}
            ${cell("CORE DIAMETER", c.coreDiameter.toFixed(1) + " mm", "#ff9d45")}
            ${cell("WINDING DIAMETER", c.windingDiameter.toFixed(1) + " mm", "#9b6cff")}
            ${cell("COIL DIAMETER", c.coilDiameter.toFixed(1) + " mm")}
            ${cell("COVER DIAMETER", c.coverDiameter.toFixed(1) + " mm")}
            ${cell("CHANNEL WIDTH", c.channelWidth.toFixed(1) + " mm")}
            ${cell("LAYERS · TURNS", c.layers + " · " + c.turns.toFixed(1))}
            ${cell("COMPATIBILITY", c.compatible ? "PASS" : "CHECK", "#35e7ff")}
          </div>
          <div class="msg">${c.compatible
            ? "All values are within limits. STL parts change by the difference from the reference design (" + CFG.baseline.length + " m, " + CFG.baseline.thickness + " mm), so they keep fitting together."
            : "Please review: " + c.reasons.join("; ")}</div>`;
        $("resultLength").textContent = length.toFixed(1) + " m";
        $("resultThickness").textContent = thickness.toFixed(1) + " mm";
        $("resultWinding").textContent = c.windingDiameter.toFixed(1) + " mm";
        $("resultCompat").textContent = c.compatible ? "PASS" : "CHECK";
        updatePreview(c);
        const rs = $("resultSection");
        rs.classList.remove("hidden");
        probeReferences();
        setTimeout(() => rs.scrollIntoView({ behavior: "smooth", block: "start" }), 200);
      } catch (e) {
        out.textContent = "Analysis failed: " + e.message;
      } finally { btn.disabled = false; }
    }, 600);
  });

  document.querySelectorAll(".part-card").forEach(card => {
    card.querySelector(".dl-btn").addEventListener("click", () => downloadPart(card));
  });
  $("downloadAllBtn").addEventListener("click", async () => {
    for (const card of document.querySelectorAll(".part-card")) {
      if (card.dataset.ready === "1") { await downloadPart(card); await wait(500); }
    }
  });
}

// ---------------- REFERENCE CHECK ----------------
async function probeReferences() {
  for (const card of document.querySelectorAll(".part-card")) {
    const badge = card.querySelector(".badge");
    try {
      const r = await fetch(`reference/${card.dataset.part}.stl`);
      if (!r.ok) throw new Error();
      card.dataset.ready = "1";
      badge.textContent = "READY"; badge.className = "badge ok";
    } catch {
      card.dataset.ready = "0";
      badge.textContent = "AWAITING FILE"; badge.className = "badge miss";
    }
  }
}

// ---------------- STL READ / WRITE ----------------
function parseSTL(buffer) {
  if (buffer.byteLength >= 84) {
    const dv = new DataView(buffer);
    const n = dv.getUint32(80, true);
    if (84 + n * 50 === buffer.byteLength) {
      const v = new Float32Array(n * 9);
      let o = 84;
      for (let t = 0; t < n; t++) {
        o += 12;
        for (let k = 0; k < 9; k++) { v[t * 9 + k] = dv.getFloat32(o, true); o += 4; }
        o += 2;
      }
      return v;
    }
  }
  const text = new TextDecoder().decode(buffer);
  const nums = [];
  const re = /vertex\s+([-+0-9.eE]+)\s+([-+0-9.eE]+)\s+([-+0-9.eE]+)/g;
  let m;
  while ((m = re.exec(text)) !== null) nums.push(+m[1], +m[2], +m[3]);
  if (!nums.length || nums.length % 9) throw new Error("The STL file is empty or invalid.");
  return Float32Array.from(nums);
}

function writeBinarySTL(v) {
  const n = v.length / 9;
  const buf = new ArrayBuffer(84 + n * 50);
  const dv = new DataView(buf);
  const head = "Smart Modular Cable - configured";
  for (let i = 0; i < head.length; i++) dv.setUint8(i, head.charCodeAt(i));
  dv.setUint32(80, n, true);
  let o = 84;
  for (let t = 0; t < n; t++) {
    const i = t * 9;
    const ux = v[i + 3] - v[i], uy = v[i + 4] - v[i + 1], uz = v[i + 5] - v[i + 2];
    const vx = v[i + 6] - v[i], vy = v[i + 7] - v[i + 1], vz = v[i + 8] - v[i + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    dv.setFloat32(o, nx / len, true); dv.setFloat32(o + 4, ny / len, true); dv.setFloat32(o + 8, nz / len, true);
    o += 12;
    for (let k = 0; k < 9; k++) { dv.setFloat32(o, v[i + k], true); o += 4; }
    dv.setUint16(o, 0, true); o += 2;
  }
  return buf;
}

// ---------------- GEOMETRY ANALYSIS ----------------
// Axis = thinnest direction. Radial centre = CAD origin when it lies inside the
// bounding box (side tabs then cannot shift the axis), else the box centre.
function analyzeSTL(v) {
  if (!v || v.length < 9) throw new Error("STL has no triangles.");
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < v.length; i += 3)
    for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], v[i + a]); mx[a] = Math.max(mx[a], v[i + a]); }
  const size = [0, 1, 2].map(a => mx[a] - mn[a]);
  let axis = 0;
  if (size[1] < size[axis]) axis = 1;
  if (size[2] < size[axis]) axis = 2;
  const radial = [0, 1, 2].filter(a => a !== axis);
  const center = [0, 1, 2].map(a => (mn[a] + mx[a]) / 2);
  radial.forEach(a => { if (mn[a] <= 0 && mx[a] >= 0) center[a] = 0; });
  const n = v.length / 3, rho = new Float32Array(n);
  let maxR = 0;
  for (let k = 0; k < n; k++) {
    rho[k] = Math.hypot(v[k * 3 + radial[0]] - center[radial[0]], v[k * 3 + radial[1]] - center[radial[1]]);
    if (rho[k] > maxR) maxR = rho[k];
  }
  return { axis, radial, center, radius: maxR, maxR, axial: size[axis], rho };
}

function radialHist(info) {
  const bin = 0.25, h = new Uint32Array(Math.ceil(info.maxR / bin) + 1);
  for (const r of info.rho) h[Math.floor(r / bin)]++;
  return { bin, h };
}

// Hub radius = the busiest ring of vertices (the hub wall)
function peakRadius(info) {
  const { bin, h } = radialHist(info);
  let b = 0;
  for (let i = 1; i < h.length; i++) if (h[i] > h[b]) b = i;
  return (b + 0.5) * bin;
}

// Cover wall = the dense outer rings. Ears and side tabs have far fewer
// vertices, so they are not mistaken for the wall.
function wallRadii(info) {
  const { bin, h } = radialHist(info);
  let max = 0;
  for (const c of h) if (c > max) max = c;
  let hi = h.length - 1;
  while (hi > 0 && h[hi] < 0.4 * max) hi--;
  let lo = hi;
  for (let i = Math.max(0, hi - Math.round(8 / bin)); i <= hi; i++)
    if (h[i] >= 0.4 * max) { lo = i; break; }
  return { outer: (hi + 0.5) * bin, inner: (lo + 0.5) * bin };
}

function warpMap(x, a, b, srcMax, tgtMax) {
  if (srcMax <= 0) return x;
  const shift = tgtMax - srcMax, tb = b + shift;
  if (b <= a || tb <= a + 0.5) return x * (tgtMax / srcMax);
  if (x <= a) return x;
  if (x >= b) return x + shift;
  return a + (x - a) * (tb - a) / (b - a);
}

function warpSTL(v, info, opt) {
  const out = new Float32Array(v.length);
  const [r0, r1] = info.radial, ax = info.axis;
  for (let i = 0; i < v.length; i += 3) {
    let u = v[i + r0] - info.center[r0], w = v[i + r1] - info.center[r1], z = v[i + ax] - info.center[ax];
    if (opt.radial) {
      const rho = Math.hypot(u, w);
      if (rho > 1e-9) {
        const o = opt.radial, k = warpMap(rho, o.a, o.b, o.srcMax, o.tgtMax) / rho;
        u *= k; w *= k;
      }
    }
    if (opt.axial) {
      const o = opt.axial;
      z = (z < 0 ? -1 : 1) * warpMap(Math.abs(z), 0, o.b, o.srcMax, o.tgtMax);
    }
    if (opt.radialScale) { u *= opt.radialScale; w *= opt.radialScale; }
    out[i + r0] = u + info.center[r0];
    out[i + r1] = w + info.center[r1];
    out[i + ax] = z + info.center[ax];
  }
  return out;
}

// ---------------- CONFIGURE ONE PART ----------------
// ref.dR = radial change, ref.dA = width change (same for every part)
function configurePart(name, v, ref) {
  const info = analyzeSTL(v), key = name.toLowerCase(), S = CFG.stl;
  const { dR, dA } = ref;
  let out, text = "";
  if (key === "coil") {
    const R = info.maxR, half = info.axial / 2;
    const a = Math.min(peakRadius(info) + S.coil.hubPad, R - S.coil.rimBand - 1); // hub stays rigid
    out = warpSTL(v, info, {
      radial: { a, b: R - S.coil.rimBand, srcMax: R, tgtMax: R + dR },
      axial: { b: Math.max(0.5, half - S.coil.axialBand), srcMax: half, tgtMax: Math.max(S.coil.axialBand + 1, half + dA / 2) }
    });
    text = `Ø${(R * 2).toFixed(1)} → Ø${((R + dR) * 2).toFixed(1)} mm, width ${info.axial.toFixed(1)} → ${(info.axial + dA).toFixed(1)} mm`;
  } else if (key === "cover") {
    const w = wallRadii(info), half = info.axial / 2;
    out = warpSTL(v, info, {
      // wall, ears and tabs move together by dR; coil seat stays at the coil size + reference gap
      radial: { a: S.cover.boreFrac * w.outer, b: w.inner - 0.5, srcMax: w.outer, tgtMax: w.outer + dR },
      axial: { b: Math.max(0.5, half - S.cover.axialBand), srcMax: half, tgtMax: Math.max(S.cover.axialBand + 1, half + dA / 2) }
    });
    text = `outer Ø${(w.outer * 2).toFixed(1)} → Ø${((w.outer + dR) * 2).toFixed(1)} mm, coil seat Ø${((w.inner + dR) * 2).toFixed(1)} mm vs coil Ø${((ref.coilOuter + dR) * 2).toFixed(1)} mm`;
  } else if (key === "spring") {
    const R = info.maxR;
    // centre (axle) stays the same, outer hook moves with the cover
    out = warpSTL(v, info, {
      radial: { a: S.spring.boreFrac * R, b: R - S.spring.hookBand, srcMax: R, tgtMax: R + dR }
    });
    text = `Ø${(R * 2).toFixed(1)} → Ø${((R + dR) * 2).toFixed(1)} mm (hook moves with cover)`;
  } else if (key === "stand") {
    const k = S.stand.scaleWithCover && ref.coverOuter ? (ref.coverOuter + dR) / ref.coverOuter : 1;
    const c = info.center.slice();
    for (let a = 0; a < 3; a++) {
      let lo = Infinity, hi = -Infinity;
      for (let i = a; i < v.length; i += 3) { lo = Math.min(lo, v[i]); hi = Math.max(hi, v[i]); }
      c[a] = (lo + hi) / 2;
    }
    out = new Float32Array(v.length);
    for (let i = 0; i < v.length; i += 3)
      for (let a = 0; a < 3; a++) out[i + a] = c[a] + (v[i + a] - c[a]) * k;
    text = `scaled ×${k.toFixed(2)} to match the cover`;
  } else throw new Error("Unsupported part: " + name);
  return { verts: out, log: { part: key, text } };
}

async function loadRef(name) {
  const r = await fetch(`reference/${name}.stl`);
  if (!r.ok) throw new Error(`${name}.stl not found in the reference/ folder.`);
  return parseSTL(await r.arrayBuffer());
}

async function buildPart(name, length, thickness) {
  const cfg = calculateConfiguration(length, thickness, getCableType());
  const base = calculateConfiguration(CFG.baseline.length, CFG.baseline.thickness, CFG.baseline.type);
  const coilSrc = await loadRef("Coil");
  const coilInfo = analyzeSTL(coilSrc);
  const dR = Math.max((CFG.minScale - 1) * coilInfo.maxR, cfg.coilRadius - base.coilRadius);
  const dA = Math.max(cfg.coilAxial - base.coilAxial, -(coilInfo.axial - 4 * CFG.stl.coil.axialBand - 2));
  const ref = { dR, dA, coilOuter: coilInfo.maxR };
  if (name === "Stand") ref.coverOuter = wallRadii(analyzeSTL(await loadRef("Cover"))).outer;
  const src = name === "Coil" ? coilSrc : await loadRef(name);
  return configurePart(name, src, ref);
}

// ---------------- DOWNLOAD ----------------
function configuredName(name, length, thickness) {
  return `${name}_${length.toFixed(1)}m_${thickness.toFixed(1)}mm.stl`;
}

async function saveSTL(blob, filename) {
  const cap = window.Capacitor, fs = cap?.Plugins?.Filesystem;
  const native = Boolean(cap?.isNativePlatform?.());
  if (native) {
    if (!fs?.writeFile) throw new Error("Filesystem plugin missing. Run: npx cap sync android");
    const base64 = await new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(String(fr.result).split(",")[1]);
      fr.onerror = () => rej(new Error("Could not read generated STL."));
      fr.readAsDataURL(blob);
    });
    await fs.writeFile({ path: `SmartModularCable/${filename}`, data: base64, directory: "DOCUMENTS", recursive: true });
    return "Saved in Documents/SmartModularCable";
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.style.display = "none";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  return "Download started";
}

async function downloadPart(card) {
  const name = card.dataset.part;
  const btn = card.querySelector(".dl-btn"), status = card.querySelector(".part-status");
  const length = Number(lengthSlider.value), thickness = Number(thicknessSlider.value);
  btn.disabled = true;
  status.className = "part-status";
  status.textContent = "Building " + name + "...";
  try {
    const r = await buildPart(name, length, thickness);
    const blob = new Blob([writeBinarySTL(r.verts)], { type: "application/octet-stream" });
    const where = await saveSTL(blob, configuredName(name, length, thickness));
    status.className = "part-status good";
    status.textContent = `✓ ${where} · ${r.log.text}`;
  } catch (e) {
    console.error(e);
    status.className = "part-status bad";
    status.textContent = e.message;
  } finally { btn.disabled = false; }
}

// Optional test export
if (typeof module !== "undefined" && module.exports)
  module.exports = { calculateConfiguration, parseSTL, writeBinarySTL, analyzeSTL, configurePart };