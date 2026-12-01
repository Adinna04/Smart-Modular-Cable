// =====================================================
// SMART MODULAR CABLE — COMPLETE UPDATED SCRIPT
// =====================================================

// ---------------- ENGINEERING CONFIGURATION ----------------
const CFG = {
  bendFactor: {
    usb: 5,
    power: 6,
    other: 8
  },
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

  stl: {
    coil: {
      boreFrac: 0.15,
      rimBand: 2.5,
      axialBand: 2
    },
    cover: {
      boreFrac: 0.1,
      rimBand: 3,
      axialBand: 2.5
    },
    springHubFrac: 0.35
  }
};

// ---------------- DOM ELEMENTS ----------------
const components = document.querySelectorAll(".component");

const lengthSlider = document.getElementById("lengthSlider");
const thicknessSlider = document.getElementById("thicknessSlider");
const lengthValue = document.getElementById("lengthValue");
const thicknessValue = document.getElementById("thicknessValue");

const analyzeBtn = document.getElementById("analyzeBtn");
const agentOutput = document.getElementById("agentOutput");
const resultSection = document.getElementById("resultSection");

const resultLength = document.getElementById("resultLength");
const resultThickness = document.getElementById("resultThickness");
const resultWinding = document.getElementById("resultWinding");
const previewDiameter = document.getElementById("previewDiameter");

const generateBtn = document.getElementById("generateBtn");
const downloadStatus = document.getElementById("downloadStatus");

const typeButtons = document.querySelectorAll(".type-btn");

// ---------------- HOME PAGE COMPONENT HOVER ----------------
components.forEach(component => {
  component.addEventListener("mouseenter", () => {
    components.forEach(item => item.classList.remove("active"));
    component.classList.add("active");
  });
});

// ---------------- GET SELECTED CABLE TYPE ----------------
function getCableType() {
  let selectedIndex = 0;

  typeButtons.forEach((button, index) => {
    if (button.classList.contains("active")) {
      selectedIndex = index;
    }
  });

  return ["usb", "power", "other"][selectedIndex] || "usb";
}

// ---------------- ENGINEERING CALCULATIONS ----------------
function calculateConfiguration(lengthM, thickness, type) {
  const lengthMM = lengthM * 1000;
  const diameter = thickness;

  const coreRadius = Math.max(
    CFG.minCoreRadius,
    (CFG.bendFactor[type] || 5) * diameter
  );

  let layers = 1;
  let windingRadius = 0;

  for (layers = 1; layers <= CFG.maxLayers; layers++) {
    windingRadius = Math.sqrt(
      coreRadius * coreRadius +
      (lengthMM * diameter) / (4 * CFG.packing * layers)
    );

    if (windingRadius * 2 <= CFG.targetWindingDia) {
      break;
    }
  }

  layers = Math.min(layers, CFG.maxLayers);

  const channelWidth =
    layers * diameter + CFG.channelSlack;

  const turns =
    lengthMM / (Math.PI * (coreRadius + windingRadius));

  const coilRadius =
    windingRadius + CFG.flangeMargin;

  const coilAxial =
    channelWidth + 2 * CFG.flangeThickness;

  const coverRadius =
    coilRadius + CFG.coverGap + CFG.coverWall;

  const reasons = [];

  if (diameter > 12) {
    reasons.push("Cable thickness exceeds 12 mm");
  }

  if (coverRadius * 2 > CFG.printBed) {
    reasons.push("Cover diameter exceeds the configured print bed");
  }

  return {
    coreDiameter: coreRadius * 2,
    windingDiameter: windingRadius * 2,
    coilDiameter: coilRadius * 2,
    coverDiameter: coverRadius * 2,
    channelWidth,
    coilAxial,
    layers,
    turns,
    coreRadius,
    coilRadius,
    coverRadius,
    cableThickness: diameter,
    compatible: reasons.length === 0,
    reasons
  };
}

// ---------------- CURRENT CONFIGURATION ----------------
function currentConfig() {
  if (!lengthSlider || !thicknessSlider) {
    throw new Error("Configuration sliders were not found.");
  }

  return calculateConfiguration(
    Number(lengthSlider.value),
    Number(thicknessSlider.value),
    getCableType()
  );
}

// ---------------- UPDATE VISUAL PREVIEW ----------------
function updatePreview(config) {
  const outer = document.querySelector(".cad-ring.outer");
  const middle = document.querySelector(".cad-ring.middle");
  const inner = document.querySelector(".cad-ring.inner");

  if (outer && middle && inner) {
    const fullSize = 300;

    const middleSize =
      fullSize * config.coilDiameter / config.coverDiameter;

    const innerSize =
      fullSize * config.coreDiameter / config.coverDiameter;

    outer.style.width = outer.style.height = `${fullSize}px`;
    middle.style.width = middle.style.height = `${middleSize}px`;
    inner.style.width = inner.style.height = `${innerSize}px`;
  }

  if (previewDiameter) {
    previewDiameter.textContent =
      config.coverDiameter.toFixed(1);
  }
}

// ---------------- RESULT CELL ----------------
function resultCell(label, value, color = "") {
  const colorStyle = color ? `color:${color};` : "color:#e2e8f0;";

  return `
    <div style="
      background:#0b1220;
      padding:16px;
      color:#e2e8f0;
      border:1px solid #20314a;
    ">
      <small style="
        color:#94a3b8;
        font-size:9px;
        letter-spacing:1px;
      ">
        ${label}
      </small>

      <strong style="
        display:block;
        margin-top:8px;
        font-size:18px;
        font-weight:700;
        ${colorStyle}
      ">
        ${value}
      </strong>
    </div>
  `;
}

// ---------------- LIVE SLIDER UPDATES ----------------
if (lengthSlider && thicknessSlider) {
  lengthSlider.addEventListener("input", () => {
    if (lengthValue) {
      lengthValue.textContent =
        Number(lengthSlider.value).toFixed(1);
    }

    updatePreview(currentConfig());
  });

  thicknessSlider.addEventListener("input", () => {
    if (thicknessValue) {
      thicknessValue.textContent =
        Number(thicknessSlider.value).toFixed(1);
    }

    updatePreview(currentConfig());
  });

  typeButtons.forEach(button => {
    button.addEventListener("click", () => {
      typeButtons.forEach(item => item.classList.remove("active"));
      button.classList.add("active");

      updatePreview(currentConfig());
    });
  });

  updatePreview(currentConfig());
}// ---------------- ANALYZE BUTTON ----------------
if (analyzeBtn) {
  analyzeBtn.addEventListener("click", () => {
    if (!lengthSlider || !thicknessSlider || !agentOutput) {
      return;
    }

    const length = Number(lengthSlider.value);
    const thickness = Number(thicknessSlider.value);
    const type = getCableType();

    if (downloadStatus) {
      downloadStatus.classList.add("hidden");
    }

    agentOutput.innerHTML = `
      <div class="waiting">
        <div class="waiting-circle">◇</div>
        <strong>Analyzing cable...</strong>
        <span>Processing mechanical parameters.</span>
      </div>
    `;

    analyzeBtn.disabled = true;

    setTimeout(() => {
      try {
        const config = calculateConfiguration(
          length,
          thickness,
          type
        );

        agentOutput.innerHTML = `
          <div style="display:grid;gap:12px;">
            <div style="
              color:#1688ff;
              font-size:10px;
              letter-spacing:2px;
            ">
              ANALYSIS COMPLETE
            </div>

            <div style="
              display:grid;
              grid-template-columns:repeat(3,minmax(0,1fr));
              gap:1px;
              background:#20314a;
            ">
              ${resultCell("CABLE LENGTH", `${length.toFixed(1)} m`)}
              ${resultCell("THICKNESS", `${thickness.toFixed(1)} mm`)}
              ${resultCell("CORE DIAMETER", `${config.coreDiameter.toFixed(1)} mm`, "#ff9f43")}
              ${resultCell("WINDING DIAMETER", `${config.windingDiameter.toFixed(1)} mm`, "#7657e8")}
              ${resultCell("COIL DIAMETER", `${config.coilDiameter.toFixed(1)} mm`)}
              ${resultCell("COVER DIAMETER", `${config.coverDiameter.toFixed(1)} mm`)}
              ${resultCell("CHANNEL WIDTH", `${config.channelWidth.toFixed(1)} mm`)}
              ${resultCell("WINDING TURNS", config.turns.toFixed(1))}
              ${resultCell("COMPATIBILITY", config.compatible ? "PASS" : "CHECK", "#1688ff")}
            </div>

            <div style="
              padding:16px;
              border-left:2px solid #1688ff;
              background:#0d1726;
              color:#cbd5e1;
            ">
              ${
                config.compatible
                  ? "Calculated dimensions are ready. Generate the STL files to reshape the reference meshes."
                  : "Please review: " + config.reasons.join("; ")
              }
            </div>
          </div>
        `;

        if (resultLength) {
          resultLength.textContent = `${length.toFixed(1)} m`;
        }

        if (resultThickness) {
          resultThickness.textContent = `${thickness.toFixed(1)} mm`;
        }

        if (resultWinding) {
          resultWinding.textContent =
            `${config.windingDiameter.toFixed(1)} mm`;
        }

        const compatibilityBadge =
          document.querySelector(".compatible");

        if (compatibilityBadge) {
          compatibilityBadge.textContent =
            config.compatible ? "PASS" : "CHECK";
        }

        updatePreview(config);

        if (resultSection) {
          resultSection.classList.remove("hidden");
          resultSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        }

      } catch (error) {
        console.error("Analysis failed:", error);

        agentOutput.textContent =
          `Analysis failed: ${error.message}`;

      } finally {
        analyzeBtn.disabled = false;
      }
    }, 500);
  });
}

// =====================================================
// STL FILE PARSING
// =====================================================
function parseSTL(buffer) {
  // Binary STL format
  if (buffer.byteLength >= 84) {
    const view = new DataView(buffer);
    const triangleCount = view.getUint32(80, true);

    if (84 + triangleCount * 50 === buffer.byteLength) {
      const vertices = new Float32Array(triangleCount * 9);
      let offset = 84;

      for (let triangle = 0; triangle < triangleCount; triangle++) {
        offset += 12;

        for (let vertex = 0; vertex < 9; vertex++) {
          vertices[triangle * 9 + vertex] =
            view.getFloat32(offset, true);

          offset += 4;
        }

        offset += 2;
      }

      return vertices;
    }
  }

  // ASCII STL format
  const text = new TextDecoder().decode(buffer);
  const values = [];

  const vertexRegex =
    /vertex\s+([-+0-9.eE]+)\s+([-+0-9.eE]+)\s+([-+0-9.eE]+)/g;

  let match;

  while ((match = vertexRegex.exec(text)) !== null) {
    values.push(
      Number(match[1]),
      Number(match[2]),
      Number(match[3])
    );
  }

  if (values.length === 0 || values.length % 9 !== 0) {
    throw new Error("The STL file is empty or invalid.");
  }

  return Float32Array.from(values);
}

// =====================================================
// WRITE BINARY STL
// =====================================================
function writeBinarySTL(vertices) {
  if (!vertices || vertices.length % 9 !== 0) {
    throw new Error("Invalid triangle vertex data.");
  }

  const triangleCount = vertices.length / 9;
  const buffer = new ArrayBuffer(84 + triangleCount * 50);
  const view = new DataView(buffer);

  const header = "Smart Modular Cable - configured";

  for (let i = 0; i < header.length; i++) {
    view.setUint8(i, header.charCodeAt(i));
  }

  view.setUint32(80, triangleCount, true);

  let offset = 84;

  for (let triangle = 0; triangle < triangleCount; triangle++) {
    const index = triangle * 9;

    const ux = vertices[index + 3] - vertices[index];
    const uy = vertices[index + 4] - vertices[index + 1];
    const uz = vertices[index + 5] - vertices[index + 2];

    const vx = vertices[index + 6] - vertices[index];
    const vy = vertices[index + 7] - vertices[index + 1];
    const vz = vertices[index + 8] - vertices[index + 2];

    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;

    const normalLength = Math.hypot(nx, ny, nz) || 1;

    nx /= normalLength;
    ny /= normalLength;
    nz /= normalLength;

    view.setFloat32(offset, nx, true);
    view.setFloat32(offset + 4, ny, true);
    view.setFloat32(offset + 8, nz, true);
    offset += 12;

    for (let vertex = 0; vertex < 9; vertex++) {
      view.setFloat32(
        offset,
        vertices[index + vertex],
        true
      );

      offset += 4;
    }

    view.setUint16(offset, 0, true);
    offset += 2;
  }

  return buffer;
}// =====================================================
// ANALYZE STL GEOMETRY
// =====================================================
function analyzeSTL(vertices) {
  if (!vertices || vertices.length < 9) {
    throw new Error("STL does not contain enough vertices.");
  }

  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];

  for (let i = 0; i < vertices.length; i += 3) {
    for (let axis = 0; axis < 3; axis++) {
      const value = vertices[i + axis];

      min[axis] = Math.min(min[axis], value);
      max[axis] = Math.max(max[axis], value);
    }
  }

  const dimensions = [
    max[0] - min[0],
    max[1] - min[1],
    max[2] - min[2]
  ];

  let axis = 0;

  if (dimensions[1] < dimensions[axis]) axis = 1;
  if (dimensions[2] < dimensions[axis]) axis = 2;

  const radial = [0, 1, 2].filter(value => value !== axis);

  const center = [
    (min[0] + max[0]) / 2,
    (min[1] + max[1]) / 2,
    (min[2] + max[2]) / 2
  ];

  let radius = 0;

  for (let i = 0; i < vertices.length; i += 3) {
    const u = vertices[i + radial[0]] - center[radial[0]];
    const v = vertices[i + radial[1]] - center[radial[1]];

    radius = Math.max(radius, Math.hypot(u, v));
  }

  return {
    axis,
    radial,
    center,
    radius,
    axial: dimensions[axis]
  };
}

// =====================================================
// GEOMETRY WARPING
// =====================================================
function warpMap(x, a, b, sourceMax, targetMax) {
  if (sourceMax <= 0) {
    return x;
  }

  const shift = targetMax - sourceMax;
  const targetB = b + shift;

  if (b <= a || targetB <= a + 0.5) {
    return x * (targetMax / sourceMax);
  }

  if (x <= a) return x;
  if (x >= b) return x + shift;

  return a + (x - a) * (targetB - a) / (b - a);
}

function warpSTL(vertices, info, options) {
  const output = new Float32Array(vertices.length);

  const [radialAxis1, radialAxis2] = info.radial;
  const axialAxis = info.axis;

  for (let i = 0; i < vertices.length; i += 3) {
    let u = vertices[i + radialAxis1] - info.center[radialAxis1];
    let v = vertices[i + radialAxis2] - info.center[radialAxis2];
    let z = vertices[i + axialAxis] - info.center[axialAxis];

    if (options.radial) {
      const radius = Math.hypot(u, v);

      if (radius > 1e-9) {
        const radial = options.radial;

        const newRadius = warpMap(
          radius,
          radial.a,
          radial.b,
          radial.srcMax,
          radial.tgtMax
        );

        const factor = newRadius / radius;

        u *= factor;
        v *= factor;
      }
    }

    if (options.axial) {
      const axial = options.axial;
      const sign = z < 0 ? -1 : 1;

      z = sign * warpMap(
        Math.abs(z),
        0,
        axial.b,
        axial.srcMax,
        axial.tgtMax
      );
    }

    if (options.radialScale) {
      u *= options.radialScale;
      v *= options.radialScale;
    }

    output[i + radialAxis1] =
      u + info.center[radialAxis1];

    output[i + radialAxis2] =
      v + info.center[radialAxis2];

    output[i + axialAxis] =
      z + info.center[axialAxis];
  }

  return output;
}

// =====================================================
// CONFIGURE EACH PART
// =====================================================
function configurePart(name, vertices, config, ref) {
  const info = analyzeSTL(vertices);
  const key = name.replace(/\.stl$/i, "").toLowerCase();

  let output;

  if (key === "coil") {
    const settings = CFG.stl.coil;

    output = warpSTL(vertices, info, {
      radial: {
        a: settings.boreFrac * info.radius,
        b: Math.max(
          settings.boreFrac * info.radius + 0.5,
          info.radius - settings.rimBand
        ),
        srcMax: info.radius,
        tgtMax: config.coilRadius
      },
      axial: {
        b: Math.max(
          0.5,
          info.axial / 2 - settings.axialBand
        ),
        srcMax: info.axial / 2,
        tgtMax: Math.max(0.5, config.coilAxial / 2)
      }
    });

  } else if (key === "cover") {
    const settings = CFG.stl.cover;

    const targetHalf = Math.max(
      0.5,
      info.axial / 2 +
      (config.coilAxial - ref.coilAxialSrc) / 2
    );

    output = warpSTL(vertices, info, {
      radial: {
        a: settings.boreFrac * info.radius,
        b: Math.max(
          settings.boreFrac * info.radius + 0.5,
          info.radius - settings.rimBand
        ),
        srcMax: info.radius,
        tgtMax: config.coverRadius
      },
      axial: {
        b: Math.max(
          0.5,
          info.axial / 2 - settings.axialBand
        ),
        srcMax: info.axial / 2,
        tgtMax: targetHalf
      }
    });

  } else if (key === "spring") {
    const referenceHub =
      CFG.stl.springHubFrac * ref.coilRadiusSrc;

    const scale =
      referenceHub > 0
        ? config.coreRadius / referenceHub
        : 1;

    output = warpSTL(vertices, info, {
      radialScale: scale
    });

  } else if (key === "stand") {
    // Stand footprint adjustment based on cable thickness.
    const baselineCableThickness = 3.0;

    const standScale = Math.max(
      0.75,
      Math.min(
        1.5,
        config.cableThickness / baselineCableThickness
      )
    );

    output = warpSTL(vertices, info, {
      radialScale: standScale
    });

  } else {
    throw new Error(`Unsupported STL part: ${name}`);
  }

  return {
    verts: output,
    log: {
      part: key,
      refDia: info.radius * 2,
      newDia: analyzeSTL(output).radius * 2
    }
  };
}// =====================================================
// STL FILE NAME
// =====================================================
function createConfiguredName(filename, length, thickness) {
  const baseName = filename.replace(/\.stl$/i, "");

  return (
    `${baseName}_` +
    `${length.toFixed(1)}m_` +
    `${thickness.toFixed(1)}mm.stl`
  );
}

// =====================================================
// SAVE STL FILE
// =====================================================
async function downloadSTL(blob, filename) {
  const capacitor = window.Capacitor;
  const filesystem = capacitor?.Plugins?.Filesystem;

  const isNative =
    Boolean(capacitor?.isNativePlatform?.());

  if (isNative && filesystem?.writeFile) {
    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const dataUrl = String(reader.result || "");
        const commaIndex = dataUrl.indexOf(",");

        if (commaIndex < 0) {
          reject(
            new Error("Could not convert STL file to Base64.")
          );
          return;
        }

        resolve(dataUrl.slice(commaIndex + 1));
      };

      reader.onerror = () => {
        reject(
          new Error("Could not read the generated STL file.")
        );
      };

      reader.readAsDataURL(blob);
    });

    const result = await filesystem.writeFile({
      path: `SmartModularCable/${filename}`,
      data: base64,
      directory: "DOCUMENTS",
      recursive: true
    });

    return {
      saved: true,
      uri: result?.uri || "",
      filename
    };
  }

  if (isNative) {
    throw new Error(
      "Capacitor Filesystem plugin is not available."
    );
  }

  // Browser download fallback
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  link.style.display = "none";

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 30000);

  return {
    saved: false,
    uri: "",
    filename
  };
}

// =====================================================
// GENERATE CONFIGURED STL FILES
// =====================================================
async function generateReferenceSTLs() {
  if (!lengthSlider || !thicknessSlider || !generateBtn) {
    alert("Configuration page controls are missing.");
    return;
  }

  const length = Number(lengthSlider.value);
  const thickness = Number(thicknessSlider.value);

  const config = calculateConfiguration(
    length,
    thickness,
    getCableType()
  );

  const filenames = [
    "Coil.stl",
    "Cover.stl",
    "Spring.stl",
    "Stand.stl"
  ];

  const logs = [];
  const saveResults = [];

  generateBtn.disabled = true;
  generateBtn.innerHTML = "PREPARING STL...";

  if (downloadStatus) {
    downloadStatus.classList.add("hidden");
  }

  try {
    const loaded = {};

    for (const filename of filenames) {
      generateBtn.innerHTML =
        `LOADING ${filename.toUpperCase()}...`;

      const response = await fetch(
        `reference/${encodeURIComponent(filename)}`
      );

      if (!response.ok) {
        throw new Error(
          `${filename} could not be loaded.`
        );
      }

      loaded[filename] =
        parseSTL(await response.arrayBuffer());
    }

    const coilInfo = analyzeSTL(loaded["Coil.stl"]);

    const ref = {
      coilRadiusSrc: coilInfo.radius,
      coilAxialSrc: coilInfo.axial,
      coilAxialNew: config.coilAxial
    };

    for (const filename of filenames) {
      generateBtn.innerHTML =
        `BUILDING ${filename.toUpperCase()}...`;

      const result = configurePart(
        filename,
        loaded[filename],
        config,
        ref
      );

      logs.push(result.log);

      const binaryBuffer = writeBinarySTL(result.verts);

      const blob = new Blob(
        [binaryBuffer],
        { type: "application/octet-stream" }
      );

      const outputName = createConfiguredName(
        filename,
        length,
        thickness
      );

      const saveResult = await downloadSTL(
        blob,
        outputName
      );

      saveResults.push(saveResult);
    }

    generateBtn.innerHTML = "STL FILES GENERATED ✓";

    if (downloadStatus) {
      downloadStatus.classList.remove("hidden");

      downloadStatus.innerHTML = `
        <strong>STL generation completed.</strong>

        <p>
          Cable length: ${length.toFixed(1)} m<br>
          Cable thickness: ${thickness.toFixed(1)} mm
        </p>

        <ul>
          ${saveResults.map(file => `
            <li>
              ${file.filename} —
              ${file.saved
                ? "Saved on device"
                : "Browser download requested"}
            </li>
          `).join("")}
        </ul>

        <p>
          ${logs.map(item =>
            `${item.part}: ${item.refDia.toFixed(1)} mm → ${item.newDia.toFixed(1)} mm`
          ).join("<br>")}
        </p>
      `;
    }

    console.table(logs);
    console.table(saveResults);

  } catch (error) {
    console.error("STL generation failed:", error);

    generateBtn.innerHTML = "STL GENERATION FAILED";

    if (downloadStatus) {
      downloadStatus.classList.remove("hidden");

      downloadStatus.innerHTML = `
        <strong>STL generation failed.</strong>
        <p>${error.message}</p>
      `;
    }

  } finally {
    generateBtn.disabled = false;
  }
}

// ---------------- GENERATE BUTTON EVENT ----------------
if (generateBtn) {
  generateBtn.addEventListener(
    "click",
    generateReferenceSTLs
  );
}

// ---------------- NAVBAR SCROLL EFFECT ----------------
window.addEventListener("scroll", () => {
  const navbar = document.querySelector(".navbar");

  if (!navbar) return;

  navbar.style.background =
    window.scrollY > 50
      ? "rgba(7,11,22,.96)"
      : "rgba(7,11,22,.82)";
});// =====================================================
// CONFIGURE PAGE STL CARDS
// =====================================================
(function initConfigureSTLCards() {
  const cards = Array.from(
    document.querySelectorAll('.part-card[data-part]')
  );

  const allButton = document.getElementById('downloadAllBtn');

  if (!cards.length) return;

  const availability = new Map();

  async function fetchReference(part) {
    const response = await fetch(
      `reference/${encodeURIComponent(part)}.stl`,
      { cache: 'no-store' }
    );

    if (!response.ok) {
      throw new Error(`${part}.stl not found`);
    }

    return parseSTL(await response.arrayBuffer());
  }

  async function checkAvailability() {
    await Promise.all(cards.map(async card => {
      const part = card.dataset.part;
      const badge = card.querySelector('.badge');
      const status = card.querySelector('.part-status');
      const button = card.querySelector('.dl-btn');

      try {
        const mesh = await fetchReference(part);

        availability.set(part, Boolean(mesh && mesh.length >= 9));

        if (badge) badge.textContent = 'AVAILABLE';
        if (status) status.textContent = 'Reference STL available.';
        if (button) button.disabled = false;

      } catch (error) {
        availability.set(part, false);

        if (badge) badge.textContent = 'NOT FOUND';
        if (status) status.textContent = 'Place STL in www/reference/.';
        if (button) button.disabled = true;
      }
    }));

    if (allButton) {
      allButton.disabled = !cards.some(
        card => availability.get(card.dataset.part)
      );
    }
  }

  async function createPartFile(part) {
    const length = Number(lengthSlider.value);
    const thickness = Number(thicknessSlider.value);

    const config = calculateConfiguration(
      length,
      thickness,
      getCableType()
    );

    const coilMesh = await fetchReference('Coil');
    const coilInfo = analyzeSTL(coilMesh);

    const reference = {
      coilRadiusSrc: coilInfo.radius,
      coilAxialSrc: coilInfo.axial,
      coilAxialNew: config.coilAxial
    };

    const original = await fetchReference(part);

    const output = configurePart(
      part + '.stl',
      original,
      config,
      reference
    ).verts;

    const blob = new Blob(
      [writeBinarySTL(output)],
      { type: 'application/octet-stream' }
    );

    return {
      blob,
      filename: createConfiguredName(
        part + '.stl',
        length,
        thickness
      )
    };
  }

  cards.forEach(card => {
    const part = card.dataset.part;
    const button = card.querySelector('.dl-btn');

    if (!button) return;

    button.addEventListener('click', async () => {
      if (!availability.get(part)) return;

      button.disabled = true;
      button.textContent = 'GENERATING...';

      try {
        const file = await createPartFile(part);

        await downloadSTL(file.blob, file.filename);

        button.textContent = 'DOWNLOAD STARTED ✓';

      } catch (error) {
        console.error(error);
        button.textContent = 'FAILED';

      } finally {
        setTimeout(() => {
          button.disabled = !availability.get(part);
          button.textContent = 'DOWNLOAD STL';
        }, 2000);
      }
    });
  });

  if (allButton) {
    allButton.addEventListener('click', async () => {
      const readyCards = cards.filter(
        card => availability.get(card.dataset.part)
      );

      allButton.disabled = true;

      try {
        for (const card of readyCards) {
          const part = card.dataset.part;

          allButton.textContent =
            `GENERATING ${part.toUpperCase()}...`;

          const file = await createPartFile(part);

          await downloadSTL(file.blob, file.filename);

          await new Promise(resolve => setTimeout(resolve, 500));
        }

        allButton.textContent = 'DOWNLOADS STARTED ✓';

      } catch (error) {
        console.error(error);
        allButton.textContent = 'FAILED';

      } finally {
        setTimeout(() => {
          allButton.disabled = false;
          allButton.textContent = 'DOWNLOAD ALL';
        }, 2000);
      }
    });
  }

  checkAvailability();
})();

// =====================================================
// LIVE SVG CAD PREVIEW
// =====================================================
(function initLiveCADPreview() {
  const container = document.getElementById("cadSvg");

  if (!container) return;

  function drawCAD(config) {
    const coverD = Math.max(config.coverDiameter, 1);
    const coilD = Math.max(config.coilDiameter, 1);
    const coreD = Math.max(config.coreDiameter, 1);

    const width = 420;
    const height = 320;
    const cx = 115;
    const cy = 150;
    const maxRadius = 115;

    const scale = maxRadius / (coverD / 2);

    const coverR = maxRadius;
    const coilR = (coilD / 2) * scale;
    const coreR = (coreD / 2) * scale;
    const axleR = Math.max(7, coreR * 0.35);

    const channelW = config.channelWidth;
    const turns = Math.max(1, config.turns);

    const sideX = 270;
    const sideY = 105;
    const sideWidth = 115;
    const sideHeight = 160;

    const layerCount = Math.max(
      3,
      Math.min(
        12,
        Math.round(Number(config.layers) || config.turns || 5)
      )
    );

    let winding = "";

    for (let i = 0; i < layerCount; i++) {
      const inset = i * 6;

      winding += `
        <rect
          x="${sideX + inset}"
          y="${sideY + inset}"
          width="${Math.max(5, sideWidth - inset * 2)}"
          height="${Math.max(5, sideHeight - inset * 2)}"
          rx="8"
          fill="none"
          stroke="${i % 2 === 0 ? '#35e7ff' : '#9b6cff'}"
          stroke-width="2"
          opacity="${0.9 - i * 0.04}"
        />
      `;
    }

    container.innerHTML = `
      <svg
        viewBox="0 0 ${width} ${height}"
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        style="max-width:100%;display:block"
      >
        <defs>
          <linearGradient
            id="cableGradient"
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop offset="0%" stop-color="#35e7ff"/>
            <stop offset="100%" stop-color="#9b6cff"/>
          </linearGradient>
        </defs>

        <text
          x="${cx}"
          y="25"
          fill="#94a3b8"
          text-anchor="middle"
          font-size="10"
          letter-spacing="2"
        >TOP VIEW</text>

        <circle
          cx="${cx}"
          cy="${cy}"
          r="${coverR}"
          fill="#40526a"
          fill-opacity="0.20"
          stroke="#40526a"
          stroke-width="3"
        />

        <circle
          cx="${cx}"
          cy="${cy}"
          r="${Math.max(coverR - 8, 1)}"
          fill="none"
          stroke="#40526a"
          stroke-width="1"
          stroke-dasharray="5 5"
        />

        <circle
          cx="${cx}"
          cy="${cy}"
          r="${coilR}"
          fill="#35e7ff"
          fill-opacity="0.12"
          stroke="#35e7ff"
          stroke-width="3"
        />

        <circle
          cx="${cx}"
          cy="${cy}"
          r="${Math.max(coilR - 7, 1)}"
          fill="none"
          stroke="#35e7ff"
          stroke-width="1.5"
          stroke-dasharray="4 3"
        />

        <circle
          cx="${cx}"
          cy="${cy}"
          r="${Math.max(coilR - 14, 1)}"
          fill="none"
          stroke="#35e7ff"
          stroke-width="1"
          opacity=".6"
        />

        <circle
          cx="${cx}"
          cy="${cy}"
          r="${coreR}"
          fill="#9b6cff"
          fill-opacity="0.25"
          stroke="#9b6cff"
          stroke-width="3"
        />

        <circle
          cx="${cx}"
          cy="${cy}"
          r="${axleR}"
          fill="#ff9f43"
          fill-opacity="0.3"
          stroke="#ff9f43"
          stroke-width="2"
        />

        <circle
          cx="${cx}"
          cy="${cy}"
          r="2"
          fill="#ffffff"
        />

        <line
          x1="${cx - coverR}"
          y1="${cy}"
          x2="${cx + coverR}"
          y2="${cy}"
          stroke="#94a3b8"
          stroke-width="1"
          stroke-dasharray="4 4"
          opacity=".5"
        />

        <text
          x="325"
          y="25"
          fill="#94a3b8"
          text-anchor="middle"
          font-size="10"
          letter-spacing="2"
        >SIDE SECTION</text>

        <rect
          x="${sideX - 10}"
          y="${sideY - 10}"
          width="${sideWidth + 20}"
          height="${sideHeight + 20}"
          rx="10"
          fill="#40526a"
          fill-opacity=".15"
          stroke="#40526a"
          stroke-width="2"
        />

        ${winding}

        <path
          d="M ${sideX + 5} ${sideY + sideHeight + 8}
             Q ${sideX + 15} ${sideY + sideHeight + 25}
               ${sideX + 35} ${sideY + sideHeight + 8}
             Q ${sideX + 50} ${sideY + sideHeight - 5}
               ${sideX + 70} ${sideY + sideHeight + 8}"
          fill="none"
          stroke="url(#cableGradient)"
          stroke-width="4"
          stroke-linecap="round"
        />

        <line
          x1="${sideX - 15}"
          y1="${sideY + sideHeight + 35}"
          x2="${sideX + sideWidth + 15}"
          y2="${sideY + sideHeight + 35}"
          stroke="#94a3b8"
          stroke-width="1"
          stroke-dasharray="4 4"
        />

        <text
          x="${sideX + sideWidth / 2}"
          y="${sideY + sideHeight + 50}"
          fill="#94a3b8"
          text-anchor="middle"
          font-size="10"
        >WIDTH</text>

        <text
          x="${cx}"
          y="290"
          fill="#94a3b8"
          text-anchor="middle"
          font-size="10"
        >${turns.toFixed(1)} TURNS</text>

        <text
          x="325"
          y="290"
          fill="#94a3b8"
          text-anchor="middle"
          font-size="10"
        >${channelW.toFixed(1)} MM</text>
      </svg>
    `;
  }

  updatePreview = function(config) {
    drawCAD(config);

    if (previewDiameter) {
      previewDiameter.textContent =
        config.coverDiameter.toFixed(1);
    }

    const chips = {
      chipCover: `${config.coverDiameter.toFixed(1)} mm`,
      chipCoil: `${config.coilDiameter.toFixed(1)} mm`,
      chipCore: `${config.coreDiameter.toFixed(1)} mm`,
      chipWidth: `${config.channelWidth.toFixed(1)} mm`,
      chipTurns: `${config.turns.toFixed(1)}`
    };

    Object.entries(chips).forEach(([id, value]) => {
      const el = document.getElementById(id);

      if (el) el.textContent = value;
    });
  };

  try {
    updatePreview(currentConfig());
  } catch (error) {
    console.error("CAD preview error:", error);
  }
})();