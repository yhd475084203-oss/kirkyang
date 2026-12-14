(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* -----------------------------------------------------------------------
     1. THEME SWITCH (Obsidian Dark default / Anodized Silver Daylight)
     ----------------------------------------------------------------------- */
  const savedTheme = (() => { try { return localStorage.getItem('ky-theme'); } catch { return null; } })();
  if (savedTheme === 'light') root.dataset.theme = 'light';

  const updateThemeButtons = () => {
    const isLight = root.dataset.theme === 'light';
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(isLight));
      const lbl = btn.querySelector('.t-lbl');
      if (lbl) lbl.textContent = isLight ? 'SILVER' : 'OBSIDIAN';
    });
  };
  updateThemeButtons();
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-theme-toggle]');
    if (!btn) return;
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    if (next === 'light') root.dataset.theme = 'light';
    else delete root.dataset.theme;
    try { localStorage.setItem('ky-theme', next); } catch {}
    updateThemeButtons();
  });

  /* -----------------------------------------------------------------------
     2. HERO 3D TOPOGRAPHIC ELEVATION MESH & ORBITAL TELEMETRY ENGINE
     ----------------------------------------------------------------------- */
  const heroCanvas = document.getElementById('hero-field');
  let heroMorphTarget = 0;
  let heroMorph = 0;

  if (heroCanvas) {
    const ctx = heroCanvas.getContext('2d');
    let W = 0, H = 0, dpr = 1;
    let mx = 0, my = 0, tx = 0, ty = 0;
    let t = 0;
    let rafId = 0;
    let visible = true;

    const resize = () => {
      const rect = heroCanvas.getBoundingClientRect();
      W = rect.width; H = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      heroCanvas.width = Math.max(1, Math.floor(W * dpr));
      heroCanvas.height = Math.max(1, Math.floor(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener('resize', resize, { passive: true });

    const heroEl = heroCanvas.closest('.hero');
    if (heroEl && matchMedia('(pointer: fine)').matches) {
      heroEl.addEventListener('pointermove', e => {
        const r = heroEl.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      }, { passive: true });
      heroEl.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
    }

    // Generate deterministic orbital telemetry particles
    const stars = Array.from({ length: 42 }, (_, i) => ({
      angle: (i / 42) * Math.PI * 2,
      radius: 0.24 + ((i * 37) % 100) / 170,
      speed: 0.0014 + ((i * 19) % 10) * 0.00028,
      yOff: (((i * 53) % 100) - 50) * 0.006,
      hot: i % 9 === 0,
      size: i % 9 === 0 ? 2.1 : 1.25
    }));

    // Elevation height function combining Himalayan ridge + Southern Alps harmonics
    const elev = (x, z, phase, morph) => {
      const m = morph * 0.7;
      const ridge1 = Math.exp(-((x - 0.25 + m * 0.15) ** 2) * 2.2 - ((z - 0.1) ** 2) * 1.4) * 1.15;
      const ridge2 = Math.exp(-((x + 0.55 - m * 0.2) ** 2) * 2.8 - ((z + 0.25) ** 2) * 1.8) * 0.78;
      const wave =
        Math.sin(x * 3.1 + phase * 0.65) * Math.cos(z * 2.6 - phase * 0.4) * 0.22 +
        Math.sin((x + z) * 4.4 - phase * 0.85) * 0.08;
      return ridge1 + ridge2 + wave;
    };

    const draw = () => {
      rafId = 0;
      if (!visible) return;
      if (!reduce.matches) t += 0.014;
      mx += (tx - mx) * 0.055;
      my += (ty - my) * 0.055;
      heroMorph += (heroMorphTarget - heroMorph) * 0.05;

      const isLight = root.dataset.theme === 'light';
      ctx.clearRect(0, 0, W, H);

      const cols = W < 640 ? 24 : 38;
      const rows = W < 640 ? 15 : 22;
      const fov = Math.min(W, H) * 0.98;
      const camY = 1.12 + my * 0.16;
      const camZ = 2.65;
      const yaw = mx * 0.22;
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      const cx = W * (W < 640 ? 0.5 : 0.6);
      const cy = H * (W < 640 ? 0.58 : 0.62);

      const project = (x, y, z) => {
        const rx = x * cosY - z * sinY;
        const rz = x * sinY + z * cosY + camZ;
        if (rz <= 0.2) return null;
        const s = fov / rz;
        return { x: cx + rx * s, y: cy - (y - camY) * s, z: rz, h: y };
      };

      const pts = [];
      for (let r = 0; r < rows; r++) {
        const row = [];
        const nz = (r / (rows - 1)) * 2.3 - 1.15;
        for (let c = 0; c < cols; c++) {
          const nx = (c / (cols - 1)) * 3.2 - 1.6;
          const h = elev(nx, nz, t, heroMorph);
          row.push(project(nx, h, nz));
        }
        pts.push(row);
      }

      // Draw latitude contour ribbons (back to front)
      for (let r = 0; r < rows; r++) {
        const depthAlpha = 0.06 + (r / rows) * (isLight ? 0.2 : 0.28);
        ctx.beginPath();
        let started = false;
        for (let c = 0; c < cols; c++) {
          const p = pts[r][c];
          if (!p) continue;
          if (!started) { ctx.moveTo(p.x, p.y); started = true; }
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = isLight
          ? `rgba(15, 23, 42, ${depthAlpha.toFixed(3)})`
          : `rgba(180, 200, 230, ${depthAlpha.toFixed(3)})`;
        ctx.lineWidth = r % 4 === 0 ? 1.05 : 0.65;
        ctx.stroke();
      }

      // Subtle meridian cross-lines every 4 columns
      for (let c = 0; c < cols; c += 4) {
        ctx.beginPath();
        let started = false;
        for (let r = 0; r < rows; r++) {
          const p = pts[r][c];
          if (!p) continue;
          if (!started) { ctx.moveTo(p.x, p.y); started = true; }
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.06)' : 'rgba(148, 163, 184, 0.08)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }

      // Signal Orange Peak Telemetry Nodes along highest ridge points
      for (let r = 2; r < rows - 2; r += 2) {
        for (let c = 2; c < cols - 2; c += 3) {
          const p = pts[r][c];
          if (!p || p.h < 0.78) continue;
          const glow = Math.min(1, (p.h - 0.74) * 2.2);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.5 + glow * 1.4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 77, 0, ${(0.35 + glow * 0.55).toFixed(2)})`;
          ctx.fill();
        }
      }

      // Subtle Orbital Compute Particles floating above the ridge
      for (const s of stars) {
        const a = s.angle + t * s.speed * 18;
        const px = Math.cos(a) * s.radius * 2.2;
        const pz = Math.sin(a) * s.radius * 1.4;
        const py = 0.95 + s.yOff * 2.2 + Math.sin(t + s.angle * 2) * 0.08;
        const p = project(px, py, pz);
        if (!p) continue;
        ctx.beginPath();
        ctx.arc(p.x, p.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.hot
          ? 'rgba(255, 77, 0, 0.75)'
          : (isLight ? 'rgba(15, 23, 42, 0.28)' : 'rgba(148, 200, 255, 0.35)');
        ctx.fill();
      }

      if (!reduce.matches) rafId = requestAnimationFrame(draw);
    };

    const obs = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible && !rafId) draw();
    }, { threshold: 0.02 });
    obs.observe(heroCanvas);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      else if (!document.hidden && visible && !rafId) draw();
    });
    draw();
  }

  /* -----------------------------------------------------------------------
     3. HERO OPTICAL VIEWFINDER STAGE (4 Real Photos + Auto-Progress + Dial)
     ----------------------------------------------------------------------- */
  const aperture = document.querySelector('[data-aperture]');
  if (aperture) {
    const slides = [...aperture.querySelectorAll('.aperture-slide')];
    const dots = [...aperture.querySelectorAll('.aperture-dot')];
    const coordEl = aperture.querySelector('[data-ap-coord]');
    const chEl = aperture.querySelector('[data-ap-ch]');
    const placeEl = aperture.querySelector('[data-ap-place]');
    const tagEl = aperture.querySelector('[data-ap-tag]');
    const fillEl = aperture.querySelector('.aperture-progress-fill');
    let idx = 0, paused = false, elapsed = 0;
    const DURATION = 5600;

    const show = next => {
      idx = (next + slides.length) % slides.length;
      elapsed = 0;
      heroMorphTarget = idx * 0.45;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === idx));
      dots.forEach((d, i) => {
        d.classList.toggle('is-active', i === idx);
        d.setAttribute('aria-pressed', String(i === idx));
      });
      const cur = slides[idx];
      if (coordEl) coordEl.textContent = cur.dataset.coord || '';
      if (chEl) chEl.textContent = `CH ${String(idx + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      if (placeEl) placeEl.textContent = cur.dataset.place || '';
      if (tagEl) tagEl.textContent = cur.dataset.tag || '';
      if (fillEl) fillEl.style.width = '0%';
    };

    dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
    aperture.querySelector('[data-ap-prev]')?.addEventListener('click', () => show(idx - 1));
    aperture.querySelector('[data-ap-next]')?.addEventListener('click', () => show(idx + 1));
    aperture.addEventListener('mouseenter', () => { paused = true; });
    aperture.addEventListener('mouseleave', () => { paused = false; });

    if (!reduce.matches) {
      let last = performance.now();
      const tick = now => {
        const dt = Math.min(100, now - last);
        last = now;
        if (!paused && !document.hidden) {
          elapsed += dt;
          if (fillEl) fillEl.style.width = `${Math.min(100, (elapsed / DURATION) * 100)}%`;
          if (elapsed >= DURATION) show(idx + 1);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  /* -----------------------------------------------------------------------
     4. ANIMATED TELEMETRY COUNTERS
     ----------------------------------------------------------------------- */
  const counters = [...document.querySelectorAll('[data-count]')];
  if (counters.length) {
    const animateCount = el => {
      const target = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.dec || '0', 10);
      const suffix = el.dataset.suffix || '';
      const comma = el.dataset.comma === 'true';
      const fmt = v => {
        let s = dec > 0 ? v.toFixed(dec) : String(Math.round(v));
        if (comma) s = Number(s).toLocaleString('en-US');
        return `${s}${suffix ? `<em>${suffix}</em>` : ''}`;
      };
      if (reduce.matches) { el.innerHTML = fmt(target); return; }
      const start = performance.now();
      const dur = 1150;
      const step = now => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 4);
        el.innerHTML = fmt(target * eased);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const cObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { animateCount(e.target); cObs.unobserve(e.target); }
      });
    }, { threshold: 0.25 });
    counters.forEach(c => cObs.observe(c));
  }

  /* -----------------------------------------------------------------------
     5. SPECULAR CURSOR-TRACKING BORDER GLOW (Desktop)
     ----------------------------------------------------------------------- */
  if (matchMedia('(pointer: fine)').matches && !reduce.matches) {
    document.querySelectorAll('.glow-card').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      }, { passive: true });
    });
  }

  /* -----------------------------------------------------------------------
     6. ESSAY OPTICAL MONITOR (Hover essays 02–06 to preview real artwork)
     ----------------------------------------------------------------------- */
  const monitor = document.querySelector('[data-essay-monitor]');
  if (monitor) {
    const screen = monitor.querySelector('.essay-monitor-screen');
    const img = screen?.querySelector('img');
    const titleEl = monitor.querySelector('.essay-monitor-title');
    const codeEl = monitor.querySelector('.essay-monitor-code');
    const rows = [...document.querySelectorAll('.essay-row[data-art]')];
    let currentArt = img?.getAttribute('src');

    const preview = row => {
      rows.forEach(r => r.classList.toggle('is-focused', r === row));
      const nextSrc = row.dataset.art;
      if (titleEl) titleEl.textContent = row.dataset.label || '';
      if (codeEl) codeEl.textContent = row.dataset.code || '';
      if (!img || !nextSrc || nextSrc === currentArt) return;
      currentArt = nextSrc;
      screen.classList.add('is-switching');
      setTimeout(() => {
        img.src = nextSrc;
        img.alt = row.dataset.label || '';
        screen.classList.remove('is-switching');
      }, 110);
    };
    rows.forEach(r => {
      r.addEventListener('mouseenter', () => preview(r));
      r.addEventListener('focus', () => preview(r));
    });
  }

  /* -----------------------------------------------------------------------
     7. LIVE INTERACTIVE A-B-A HARDWARE CONSOLE (Exact Paper Numbers!)
     ----------------------------------------------------------------------- */
  const abaConsole = document.querySelector('[data-aba-console]');
  if (abaConsole) {
    const PHASES = {
      A: {
        pill: 'PHASE A · 闸前基线（10/11–11/08）',
        activeCols: [0, 1],
        hotCols: [],
        dispatchNote: '闸开前，重活派单率稳定在 9.1%–9.5% 低位；主对话习惯亲自硬扛。',
        meters: {
          friction: { val: '68.9%', pct: 68.9, trend: '日均 82.8 条' },
          maint:    { val: '35.7%', pct: 35.7, trend: '日均 42.9 条' },
          core:     { val: '28.8%', pct: 28.8, trend: '日均 34.6 条' },
          status:   { val: '6.6%',  pct: 6.6 * 3.5, trend: '日均 8.0 条' }
        },
        insight: '<strong>A 阶段（闸前）：</strong>1,011 条已编码消息里，六类协调摩擦占 <strong>68.9%</strong>，其中超过三分之一花在系统维护本身。'
      },
      B: {
        pill: 'PHASE B · 派单闸真拦（11/09–11/22）',
        activeCols: [2, 3],
        hotCols: [2, 3],
        dispatchNote: '强拦上线后，重活派单率立刻跃升 3 倍至 30.6% 与 25.1%——系统完全听开关的。',
        meters: {
          friction: { val: '65.4%', pct: 65.4, trend: '↓ -3.5pp · 日均 61.1' },
          maint:    { val: '28.4%', pct: 28.4, trend: '↓ -7.3pp · 日均 26.6' },
          core:     { val: '33.5%', pct: 33.5, trend: '↑ +4.7pp · 日均 31.3' },
          status:   { val: '9.1%',  pct: 9.1 * 3.5, trend: '↑ +2.5pp · 日均 8.5' }
        },
        insight: '<strong>B 阶段（开闸真拦）：</strong>系统派单率翻了三倍，但人仍在持续维护与追进度；非维护摩擦反升至 <strong>36.9%</strong>。'
      },
      A2: {
        pill: 'PHASE A′ · 关闸反转（11/23–11/30）',
        activeCols: [4, 5],
        hotCols: [],
        dispatchNote: '11 月 22 日晨关闸后，派单率迅速跌回 9.6% 与 4.5%——而人的负担曲线拒绝回摆。',
        meters: {
          friction: { val: '60.1%', pct: 60.1, trend: '继续下降 · 未随关闸回弹' },
          maint:    { val: '25.8%', pct: 25.8, trend: '继续下降 · 随系统成熟' },
          core:     { val: '38.2%', pct: 38.2, trend: '持续升至最高 · 48.3/天' },
          status:   { val: '10.6%', pct: 10.6 * 3.5, trend: '三段持续上升' }
        },
        insight: '<strong>A′ 阶段（关闸反转）：</strong>核心分离成立——<strong>委托拨得动（9%→31%→10%→4%），人的操心拨不动（三段单向演进）</strong>。'
      }
    };

    const swBtns = [...abaConsole.querySelectorAll('.sw-btn')];
    const barCols = [...abaConsole.querySelectorAll('.bar-col')];
    const phasePill = abaConsole.querySelector('[data-aba-pill]');
    const dispatchNote = abaConsole.querySelector('[data-aba-dispatch-note]');
    const insightEl = abaConsole.querySelector('[data-aba-insight]');
    const demoBtn = abaConsole.querySelector('[data-aba-demo]');
    let demoTimer = null;

    const setPhase = key => {
      const d = PHASES[key];
      if (!d) return;
      swBtns.forEach(b => {
        const on = b.dataset.phase === key;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      barCols.forEach((col, i) => {
        col.classList.toggle('is-dim', !d.activeCols.includes(i));
        col.classList.toggle('is-hot', d.hotCols.includes(i));
      });
      if (phasePill) phasePill.textContent = d.pill;
      if (dispatchNote) dispatchNote.textContent = d.dispatchNote;
      if (insightEl) insightEl.innerHTML = d.insight;
      Object.entries(d.meters).forEach(([k, m]) => {
        const row = abaConsole.querySelector(`[data-meter="${k}"]`);
        if (!row) return;
        const vEl = row.querySelector('.meter-val');
        const tEl = row.querySelector('.meter-trend');
        const fEl = row.querySelector('.meter-fill');
        if (vEl) vEl.textContent = m.val;
        if (tEl) tEl.textContent = m.trend;
        if (fEl) fEl.style.width = `${Math.min(100, m.pct)}%`;
      });
    };

    const stopDemo = () => {
      if (demoTimer) { clearInterval(demoTimer); demoTimer = null; }
      if (demoBtn) { demoBtn.classList.remove('is-running'); demoBtn.textContent = '演示开关反转 ↻'; }
    };

    swBtns.forEach(b => b.addEventListener('click', () => { stopDemo(); setPhase(b.dataset.phase); }));

    if (demoBtn) {
      demoBtn.addEventListener('click', () => {
        if (demoTimer) { stopDemo(); return; }
        const seq = ['A', 'B', 'A2'];
        let step = 0;
        demoBtn.classList.add('is-running');
        demoBtn.textContent = '演示中 · 点击停止';
        setPhase(seq[0]);
        demoTimer = setInterval(() => {
          step++;
          if (step >= seq.length) { stopDemo(); return; }
          setPhase(seq[step]);
        }, 1750);
      });
    }

    // Default to Phase B (peak contrast so visitors immediately see the Braun-orange spike!)
    setPhase('B');
  }

  /* -----------------------------------------------------------------------
     8. FIELD GALLERY INTERACTIVE FILMSTRIP CHIPS
     ----------------------------------------------------------------------- */
  document.querySelectorAll('[data-gallery-card]').forEach(card => {
    const stage = card.querySelector('.field-stage');
    const img = stage?.querySelector('img');
    const chips = [...card.querySelectorAll('.f-chip')];
    chips.forEach(chip => {
      chip.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        if (!img || !chip.dataset.src) return;
        chips.forEach(c => c.classList.toggle('is-active', c === chip));
        stage.classList.add('is-swapping');
        setTimeout(() => {
          img.src = chip.dataset.src;
          if (chip.dataset.alt) img.alt = chip.dataset.alt;
          stage.classList.remove('is-swapping');
        }, 120);
      });
    });
  });

  /* -----------------------------------------------------------------------
     9. VENICE ARCHITECTURAL MERIDIAN & CANAL-WAVE CANVAS
     ----------------------------------------------------------------------- */
  const veniceCanvas = document.getElementById('venice-canvas');
  if (veniceCanvas) {
    const ctx = veniceCanvas.getContext('2d');
    let W = 0, H = 0, dpr = 1, t = 0, raf = 0, vis = false;
    const resize = () => {
      const r = veniceCanvas.getBoundingClientRect();
      W = r.width; H = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      veniceCanvas.width = Math.max(1, Math.floor(W * dpr));
      veniceCanvas.height = Math.max(1, Math.floor(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener('resize', resize, { passive: true });

    const render = () => {
      raf = 0;
      if (!vis) return;
      if (!reduce.matches) t += 0.012;
      ctx.clearRect(0, 0, W, H);
      const cx = W * 0.5, cy = H * 0.5;
      const maxR = Math.min(W, H) * 0.43;

      // Precision horology meridian rings
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, (maxR / 4) * i, 0, Math.PI * 2);
        ctx.strokeStyle = i === 4 ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.065)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      // Subtle degree ticks around outer bezel
      for (let k = 0; k < 36; k++) {
        const a = (k / 36) * Math.PI * 2 + t * 0.05;
        const inner = maxR - (k % 3 === 0 ? 7 : 3.5);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
        ctx.strokeStyle = k % 9 === 0 ? 'rgba(255, 77, 0, 0.65)' : 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = k % 9 === 0 ? 1.4 : 0.8;
        ctx.stroke();
      }
      // Gentle harmonic Venetian canal ripples across the horizon
      for (let w = 0; w < 3; w++) {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 6) {
          const y = cy + 28 + w * 14 + Math.sin(x * 0.025 + t * 1.6 + w * 1.4) * (4.5 - w);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(94, 194, 255, ${(0.14 - w * 0.03).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      // Orbiting signal dot
      const oa = t * 0.65;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(oa) * maxR, cy + Math.sin(oa) * maxR, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = '#ff4d00';
      ctx.fill();

      if (!reduce.matches) raf = requestAnimationFrame(render);
    };
    const vObs = new IntersectionObserver(e => {
      vis = e[0].isIntersecting;
      if (vis && !raf) render();
    }, { threshold: 0.05 });
    vObs.observe(veniceCanvas);
  }

  /* -----------------------------------------------------------------------
     10. SCROLL REVEALS + ACTIVE NAV + COPY EMAIL + READING BAR + LIGHTBOX
     ----------------------------------------------------------------------- */
  const reveals = [...document.querySelectorAll('[data-reveal]')];
  if (reveals.length) {
    if (reduce.matches) {
      reveals.forEach(el => el.classList.add('is-in'));
    } else {
      const rObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) { e.target.classList.add('is-in'); rObs.unobserve(e.target); }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
      reveals.forEach(el => rObs.observe(el));
    }
  }

  // Active nav highlight on scroll
  const navLinks = [...document.querySelectorAll('.mast nav a[href*="#"]')];
  const sections = navLinks.map(a => document.getElementById(a.getAttribute('href').split('#')[1])).filter(Boolean);
  if (sections.length) {
    const sObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href').endsWith('#' + e.target.id)));
      });
    }, { rootMargin: '-32% 0px -55% 0px' });
    sections.forEach(s => sObs.observe(s));
  }

  // Copy email tactile feedback
  const copyBtn = document.querySelector('[data-copy-email]');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText('kirk@kirkyang.cn'); } catch {}
      copyBtn.classList.add('is-copied');
      copyBtn.textContent = '已复制 ✓';
      setTimeout(() => { copyBtn.classList.remove('is-copied'); copyBtn.textContent = '复制邮箱'; }, 1800);
    });
  }

  // Reading progress hairline
  const bar = document.querySelector('.reading-bar');
  if (bar && !reduce.matches) {
    let tick = 0;
    const drawBar = () => {
      tick = 0;
      const el = document.scrollingElement;
      const ratio = el.scrollTop / Math.max(1, el.scrollHeight - innerHeight);
      bar.style.transform = `scaleX(${Math.max(0, Math.min(1, ratio))})`;
    };
    addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(drawBar); }, { passive: true });
    drawBar();
  }

  // Lightbox Zoom (all inner pages)
  const dlg = document.querySelector('dialog');
  const big = dlg?.querySelector('img');
  if (dlg?.showModal && big) {
    let focusEl;
    const real = dlg.querySelector('[data-view]');
    const stage = dlg.querySelector('.zoom-stage');
    const mark = on => {
      dlg.classList.toggle('full-pixels', on);
      if (real) {
        real.setAttribute('aria-pressed', String(on));
        real.textContent = on ? '适合屏幕' : '原尺寸';
      }
      if (!on && stage) { stage.scrollTop = 0; stage.scrollLeft = 0; }
    };
    real?.addEventListener('click', () => mark(!dlg.classList.contains('full-pixels')));
    for (const a of document.querySelectorAll('.zoom')) {
      a.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        focusEl = a;
        big.src = a.href;
        big.alt = a.querySelector('img')?.alt || '原图';
        dlg.showModal();
      });
    }
    dlg.querySelector('[data-close]')?.addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { big.removeAttribute('src'); mark(false); focusEl?.focus({ preventScroll: true }); });
  }

  // Local offline download fallback for file:// preview
  if (location.protocol === 'file:') {
    for (const src of document.querySelectorAll('[data-local-download]')) {
      src.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        const a = document.createElement('a');
        a.download = src.href.split('/').pop();
        a.href = 'data:text/markdown;base64,' + src.dataset.localDownload;
        document.body.append(a); a.click(); a.remove();
      });
    }
  }

  // Auto-open TOC on desktop inner pages
  const toc = document.querySelector('.contents');
  if (toc && matchMedia('(min-width: 981px)').matches) toc.open = true;
})();
