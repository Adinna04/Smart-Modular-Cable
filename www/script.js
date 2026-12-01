// =====================================================
// CONFIGURE PAGE PART CARDS — STATUS + INDIVIDUAL DOWNLOADS
// =====================================================
(function initConfigurePartCards() {
  const cards = [...document.querySelectorAll('.part-card[data-part]')];
  const allBtn = document.getElementById('downloadAllBtn');

  if (!cards.length) return;

  const available = new Map();

  const statusFor = card => card.querySelector('.badge');
  const messageFor = card => card.querySelector('.part-status');

  function setStatus(card, text, cls) {
    const badge = statusFor(card);

    if (badge) {
      badge.textContent = text;
      badge.className = 'badge ' + (cls || '');
    }

    const msg = messageFor(card);
    if (msg && !msg.dataset.userMessage) {
      msg.textContent = text;
    }
  }

  // Check reference STL files
  async function checkFiles() {
    await Promise.all(cards.map(async card => {
      const name = card.dataset.part;

      setStatus(card, 'CHECKING', 'checking');

      try {
        const response = await fetch(
          `reference/${encodeURIComponent(name)}.stl`,
          { cache: 'no-store' }
        );

        if (!response.ok) {
          throw new Error('File not found');
        }

        const buffer = await response.arrayBuffer();

        if (buffer.byteLength < 84) {
          throw new Error('Invalid STL');
        }

        parseSTL(buffer);

        available.set(name, true);
        setStatus(card, 'AVAILABLE', 'available');

      } catch (error) {
        available.set(name, false);
        setStatus(card, 'NOT FOUND', 'unavailable');
      }

      const btn = card.querySelector('.dl-btn');

      if (btn) {
        btn.disabled = !available.get(name);
      }
    }));

    if (allBtn) {
      allBtn.disabled = !cards.some(
        card => available.get(card.dataset.part)
      );
    }
  }

  // Generate a configured STL
  async function buildPart(name) {
    const length = Number(lengthSlider?.value || 2);
    const thickness = Number(thicknessSlider?.value || 5);

    const config = calculateConfiguration(
      length,
      thickness,
      getCableType()
    );

    async function loadSTL(filename) {
      const response = await fetch(
        `reference/${encodeURIComponent(filename)}`,
        { cache: 'no-store' }
      );

      if (!response.ok) {
        throw new Error(`${filename} unavailable`);
      }

      return parseSTL(await response.arrayBuffer());
    }

    const mesh = await loadSTL(`${name}.stl`);

    let vertices = mesh;

    // Stand remains the original reference mesh
    if (name !== 'Stand') {
      const coil = await loadSTL('Coil.stl');
      const coilInfo = analyzeSTL(coil);

      const ref = {
        coilRadiusSrc: coilInfo.radius,
        coilAxialSrc: coilInfo.axial,
        coilAxialNew: config.coilAxial
      };

      vertices = configurePart(
        `${name}.stl`,
        mesh,
        config,
        ref
      ).verts;
    }

    return {
      blob: new Blob(
        [writeBinarySTL(vertices)],
        { type: 'application/octet-stream' }
      ),
      filename: createConfiguredName(
        `${name}.stl`,
        length,
        thickness
      )
    };
  }

  // Individual download buttons
  cards.forEach(card => {
    const name = card.dataset.part;
    const btn = card.querySelector('.dl-btn');

    if (!btn) return;

    btn.addEventListener('click', async () => {
      if (!available.get(name)) return;

      const original = btn.textContent;

      btn.disabled = true;
      btn.textContent = 'GENERATING...';

      try {
        const file = await buildPart(name);

        await downloadSTL(file.blob, file.filename);

        btn.textContent = 'DOWNLOADED ✓';

      } catch (error) {
        console.error(error);

        btn.textContent = 'FAILED';

        const msg = messageFor(card);

        if (msg) {
          msg.dataset.userMessage = '1';
          msg.textContent = error.message;
        }

      } finally {
        setTimeout(() => {
          btn.textContent = original;
          btn.disabled = !available.get(name);
        }, 1800);
      }
    });
  });

  // Download all available files
  if (allBtn) {
    allBtn.addEventListener('click', async () => {
      const eligible = cards.filter(
        card => available.get(card.dataset.part)
      );

      if (!eligible.length) return;

      const original = allBtn.textContent;

      allBtn.disabled = true;
      allBtn.textContent = 'PREPARING FILES...';

      try {
        for (const card of eligible) {
          const name = card.dataset.part;

          allBtn.textContent =
            `GENERATING ${name.toUpperCase()}...`;

          const file = await buildPart(name);

          await downloadSTL(file.blob, file.filename);

          await new Promise(resolve => setTimeout(resolve, 350));
        }

        allBtn.textContent = 'DOWNLOADS REQUESTED ✓';

      } catch (error) {
        console.error(error);
        allBtn.textContent = 'DOWNLOAD FAILED';

      } finally {
        setTimeout(() => {
          allBtn.textContent = original;

          allBtn.disabled = !cards.some(
            card => available.get(card.dataset.part)
          );
        }, 2200);
      }
    });
  }

  checkFiles();
})();