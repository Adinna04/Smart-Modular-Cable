// ============================================
// SMART MODULAR CABLE
// ============================================


// ============================================
// HOME PAGE — COMPONENT HOVER
// ============================================

const components =
  document.querySelectorAll(".component");


components.forEach(component => {

  component.addEventListener(
    "mouseenter",
    () => {

      components.forEach(item => {

        item.classList.remove("active");

      });


      component.classList.add("active");

    }
  );

});


// ============================================
// CONFIGURATION PAGE ELEMENTS
// ============================================

const lengthSlider =
  document.getElementById("lengthSlider");

const thicknessSlider =
  document.getElementById("thicknessSlider");

const lengthValue =
  document.getElementById("lengthValue");

const thicknessValue =
  document.getElementById("thicknessValue");

const analyzeBtn =
  document.getElementById("analyzeBtn");

const agentOutput =
  document.getElementById("agentOutput");

const resultSection =
  document.getElementById("resultSection");

const resultLength =
  document.getElementById("resultLength");

const resultThickness =
  document.getElementById("resultThickness");

const resultWinding =
  document.getElementById("resultWinding");

const previewDiameter =
  document.getElementById("previewDiameter");

const generateBtn =
  document.getElementById("generateBtn");

const downloadStatus =
  document.getElementById("downloadStatus");


// ============================================
// CHECK CONFIGURATION PAGE
// ============================================

if (
  lengthSlider &&
  thicknessSlider
) {


  // ========================================
  // LIVE LENGTH
  // ========================================

  lengthSlider.addEventListener(
    "input",
    () => {

      const value =
        Number(
          lengthSlider.value
        );


      lengthValue.textContent =
        value.toFixed(1);

    }
  );


  // ========================================
  // LIVE THICKNESS
  // ========================================

  thicknessSlider.addEventListener(
    "input",
    () => {

      const value =
        Number(
          thicknessSlider.value
        );


      thicknessValue.textContent =
        value.toFixed(1);

    }
  );


  // ========================================
  // CABLE TYPE
  // ========================================

  const typeButtons =
    document.querySelectorAll(
      ".type-btn"
    );


  typeButtons.forEach(button => {

    button.addEventListener(
      "click",
      () => {

        typeButtons.forEach(
          item => {

            item.classList.remove(
              "active"
            );

          }
        );


        button.classList.add(
          "active"
        );

      }
    );

  });


  // ========================================
  // ENGINEERING CALCULATION
  // ========================================

  function calculateConfiguration(
    length,
    thickness
  ) {

    /*
     * CURRENT PROTOTYPE FORMULA
     *
     * This is NOT the final mechanical
     * equation.
     *
     * Later this will be replaced with
     * equations derived from your actual
     * Coil / Cover / Spring design.
     */


    let windingDiameter =
      30 +
      (
        length *
        thickness *
        2.2
      );


    windingDiameter =
      Math.max(
        35,
        Math.min(
          windingDiameter,
          75
        )
      );


    let compatible = true;


    if (thickness > 12) {

      compatible = false;

    }


    return {

      windingDiameter:
        windingDiameter.toFixed(1),

      compatible

    };

  }


  // ========================================
  // ANALYZE BUTTON
  // ========================================

  analyzeBtn.addEventListener(
    "click",
    () => {

      const length =
        Number(
          lengthSlider.value
        );


      const thickness =
        Number(
          thicknessSlider.value
        );


      // Reset generated status

      if (downloadStatus) {

        downloadStatus.classList.add(
          "hidden"
        );

      }


      // =================================
      // ANALYZING SCREEN
      // =================================

      agentOutput.innerHTML = `

                <div class="waiting">

                    <div class="waiting-circle">
                        ◇
                    </div>

                    <strong>
                        Analyzing cable...
                    </strong>

                    <span>
                        Processing mechanical parameters.
                    </span>

                </div>

            `;


      analyzeBtn.disabled = true;

      analyzeBtn.style.opacity = "0.5";


      // =================================
      // SIMULATED ENGINE PROCESS
      // =================================

      setTimeout(
        () => {

          const configuration =
            calculateConfiguration(
              length,
              thickness
            );


          // =========================
          // AGENT RESULT
          // =========================

          agentOutput.innerHTML = `

                        <div
                            style="
                                display:grid;
                                gap:12px;
                            "
                        >

                            <div
                                style="
                                    color:#35e7ff;
                                    font-size:9px;
                                    letter-spacing:2px;
                                    margin-bottom:10px;
                                "
                            >
                                ANALYSIS COMPLETE
                            </div>


                            <div
                                style="
                                    display:grid;
                                    grid-template-columns:1fr 1fr;
                                    gap:1px;
                                    background:#20314a;
                                "
                            >


                                <div
                                    style="
                                        background:#0b1220;
                                        padding:22px;
                                    "
                                >

                                    <small
                                        style="
                                            color:#526078;
                                            font-size:8px;
                                        "
                                    >
                                        CABLE LENGTH
                                    </small>


                                    <strong
                                        style="
                                            display:block;
                                            margin-top:8px;
                                            font-size:20px;
                                        "
                                    >
                                        ${length.toFixed(1)} m
                                    </strong>

                                </div>


                                <div
                                    style="
                                        background:#0b1220;
                                        padding:22px;
                                    "
                                >

                                    <small
                                        style="
                                            color:#526078;
                                            font-size:8px;
                                        "
                                    >
                                        THICKNESS
                                    </small>


                                    <strong
                                        style="
                                            display:block;
                                            margin-top:8px;
                                            font-size:20px;
                                        "
                                    >
                                        ${thickness.toFixed(1)} mm
                                    </strong>

                                </div>


                                <div
                                    style="
                                        background:#0b1220;
                                        padding:22px;
                                    "
                                >

                                    <small
                                        style="
                                            color:#526078;
                                            font-size:8px;
                                        "
                                    >
                                        WINDING DIAMETER
                                    </small>


                                    <strong
                                        style="
                                            display:block;
                                            margin-top:8px;
                                            font-size:20px;
                                            color:#9b6cff;
                                        "
                                    >
                                        ${configuration.windingDiameter} mm
                                    </strong>

                                </div>


                                <div
                                    style="
                                        background:#0b1220;
                                        padding:22px;
                                    "
                                >

                                    <small
                                        style="
                                            color:#526078;
                                            font-size:8px;
                                        "
                                    >
                                        COMPATIBILITY
                                    </small>


                                    <strong
                                        style="
                                            display:block;
                                            margin-top:8px;
                                            font-size:20px;
                                            color:#35e7ff;
                                        "
                                    >
                                        ${configuration.compatible
              ? "PASS"
              : "CHECK"
            }
                                    </strong>

                                </div>

                            </div>


                            <div
                                style="
                                    padding:20px;
                                    border-left:2px solid #35e7ff;
                                    background:#0d1726;
                                    margin-top:8px;
                                "
                            >

                                <p
                                    style="
                                        color:#7c899d;
                                        font-size:11px;
                                        line-height:1.7;
                                    "
                                >

                                    Cable parameters analyzed.
                                    Mechanical configuration
                                    prepared for STL generation.

                                </p>

                            </div>

                        </div>

                    `;


          // =========================
          // UPDATE RESULT
          // =========================

          resultLength.textContent =
            length.toFixed(1) +
            " m";


          resultThickness.textContent =
            thickness.toFixed(1) +
            " mm";


          resultWinding.textContent =
            configuration.windingDiameter +
            " mm";


          previewDiameter.textContent =
            configuration.windingDiameter;


          // Show result

          resultSection.classList.remove(
            "hidden"
          );


          // Restore button

          analyzeBtn.disabled =
            false;

          analyzeBtn.style.opacity =
            "1";


          // Scroll

          setTimeout(
            () => {

              resultSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
              });

            },
            250
          );

        },
        1600
      );

    }
  );


  // ========================================
  // GENERATE STL
  // ========================================

  if (generateBtn) {

    generateBtn.addEventListener(
      "click",
      generateReferenceSTLs
    );

  }

}


// ============================================
// GENERATE THE 3 FINAL REFERENCE STLS
// ============================================

async function generateReferenceSTLs() {


  const length =
    Number(
      document.getElementById(
        "lengthSlider"
      ).value
    );


  const thickness =
    Number(
      document.getElementById(
        "thicknessSlider"
      ).value
    );


  // ========================================
  // UI STATE
  // ========================================

  generateBtn.disabled = true;

  generateBtn.innerHTML =
    "PREPARING STL...";


  if (downloadStatus) {

    downloadStatus.classList.add(
      "hidden"
    );

  }


  // ========================================
  // ONLY YOUR 3 FINAL FILES
  // ========================================

  const referenceFiles = [

    "Coil.stl",

    "Cover.stl",

    "Spring.stl"

  ];


  let generatedFiles = 0;


  try {


    // ====================================
    // PROCESS EACH STL
    // ====================================

    for (
      const filename
      of referenceFiles
    ) {


      generateBtn.innerHTML =
        `LOADING ${filename.toUpperCase()}...`;


      // =================================
      // LOAD FILE FROM REFERENCE FOLDER
      // =================================

      const response =
        await fetch(
          `reference/${encodeURIComponent(filename)}`
        );


      if (!response.ok) {

        throw new Error(
          `${filename} was not found in reference folder.`
        );

      }


      // =================================
      // READ STL BYTES
      // =================================

      const buffer =
        await response.arrayBuffer();


      // =================================
      // KEEP ORIGINAL GEOMETRY
      // =================================

      const blob =
        new Blob(
          [buffer],
          {
            type:
              "application/octet-stream"
          }
        );


      // =================================
      // OUTPUT NAME
      // =================================

      const outputName =
        createConfiguredName(
          filename,
          length,
          thickness
        );


      // =================================
      // DOWNLOAD
      // =================================

      downloadSTL(
        blob,
        outputName
      );


      generatedFiles++;


      // Delay between files

      await wait(500);

    }


    // ====================================
    // SUCCESS
    // ====================================

    generateBtn.innerHTML =
      "STL FILES GENERATED ✓";


    generateBtn.style.background =
      "#35e7ff";


    generateBtn.style.color =
      "#06101b";


    if (downloadStatus) {

      downloadStatus.classList.remove(
        "hidden"
      );

    }


    console.log(
      `${generatedFiles} STL files generated successfully.`
    );


  }

  catch (error) {


    console.error(
      "STL generation error:",
      error
    );


    // =================================
    // ERROR STATE
    // =================================

    generateBtn.innerHTML =
      "STL GENERATION FAILED";


    generateBtn.style.background =
      "#ff5f56";


    generateBtn.style.color =
      "#ffffff";


    alert(
      "Could not load the reference STL files.\n\n" +

      "Make sure your project has:\n\n" +

      "reference/\n" +
      " ├── Coil.stl\n" +
      " ├── Cover.stl\n" +
      " └── Spring.stl\n\n" +

      "Also open the website using Live Server."
    );

  }


  // ========================================
  // RESTORE BUTTON
  // ========================================

  setTimeout(
    () => {

      generateBtn.disabled =
        false;

    },
    1000
  );

}


// ============================================
// CREATE CONFIGURED FILE NAME
// ============================================

function createConfiguredName(
  filename,
  length,
  thickness
) {


  const baseName =
    filename.replace(
      /\.stl$/i,
      ""
    );


  return (

    baseName +

    "_" +

    length.toFixed(1) +

    "m_" +

    thickness.toFixed(1) +

    "mm.stl"

  );

}


// ============================================
// DOWNLOAD STL
// ============================================

function downloadSTL(
  blob,
  filename
) {


  const url =
    URL.createObjectURL(blob);


  const link =
    document.createElement("a");


  link.href =
    url;


  link.download =
    filename;


  link.style.display =
    "none";


  document.body.appendChild(
    link
  );


  link.click();


  document.body.removeChild(
    link
  );


  setTimeout(
    () => {

      URL.revokeObjectURL(
        url
      );

    },
    2000
  );

}


// ============================================
// WAIT
// ============================================

function wait(milliseconds) {

  return new Promise(
    resolve => {

      setTimeout(
        resolve,
        milliseconds
      );

    }
  );

}


// ============================================
// NAVBAR EFFECT
// ============================================

window.addEventListener(
  "scroll",
  () => {

    const navbar =
      document.querySelector(
        ".navbar"
      );


    if (!navbar) return;


    if (window.scrollY > 50) {

      navbar.style.background =
        "rgba(7,11,22,.96)";

    }

    else {

      navbar.style.background =
        "rgba(7,11,22,.82)";

    }

  }
);