/**
 * Personal Digital CV — Interactive Behavior
 * Handles navigation, scrollspy, scroll reveal animations,
 * experience filtering, certification category switching,
 * CV download feedback, email copy, and back-to-top.
 */

document.addEventListener("DOMContentLoaded", () => {
  const siteHeader = document.getElementById("siteHeader");
  const scrollProgress = document.getElementById("scrollProgress");
  const navToggle = document.getElementById("navToggle");
  const primaryNav = document.getElementById("primaryNav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const backToTopBtn = document.getElementById("backToTop");
  const currentYearEl = document.getElementById("currentYear");
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab"));
  const experienceCards = Array.from(document.querySelectorAll(".experience-card"));
  const certTabs = Array.from(document.querySelectorAll(".cert-segment-btn"));
  const certPanels = Array.from(document.querySelectorAll(".cert-panel"));
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const toastEl = document.getElementById("toast");
  const cvButtons = Array.from(document.querySelectorAll("a[download]"));

  let toastTimer = null;

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Toast Helper
     ------------------------------------------------------------------------ */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");

    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }

    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function setMenuOpen(isOpen) {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute("aria-expanded", String(isOpen));
    primaryNav.classList.toggle("is-open", isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const currentlyOpen = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!currentlyOpen);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1100 && primaryNav.classList.contains("is-open")) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Smooth Scrolling for Anchor Links
     ------------------------------------------------------------------------ */
  const anchorLinks = Array.from(document.querySelectorAll('a[href^="#"]'));
  anchorLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();

      if (primaryNav && primaryNav.classList.contains("is-open")) {
        setMenuOpen(false);
      }

      const headerHeight = siteHeader ? siteHeader.offsetHeight : 0;
      const targetTop = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight - 12;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: "smooth",
      });
    });
  });

  /* ------------------------------------------------------------------------
     5. Scroll Effects: Header State, Progress Bar, Back to Top & Scrollspy
     ------------------------------------------------------------------------ */
  function updateActiveNav() {
    const scrollPos = window.scrollY + (siteHeader ? siteHeader.offsetHeight : 72) + 80;
    let activeId = sections[0] ? sections[0].id : "";

    for (const section of sections) {
      if (section.offsetTop <= scrollPos) {
        activeId = section.id;
      }
    }

    if (
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24 &&
      sections.length > 0
    ) {
      activeId = sections[sections.length - 1].id;
    }

    navLinks.forEach((link) => {
      const isMatch = link.dataset.section === activeId;
      link.classList.toggle("active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function handleScroll() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${progress.toFixed(2)}%`;
    }

    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollY > 12);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle("is-visible", scrollY > 420);
    }

    updateActiveNav();
  }

  let isTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!isTicking) {
        window.requestAnimationFrame(() => {
          handleScroll();
          isTicking = false;
        });
        isTicking = true;
      }
    },
    { passive: true }
  );

  handleScroll();

  /* ------------------------------------------------------------------------
     6. Back to Top Action
     ------------------------------------------------------------------------ */
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     7. Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealElements = Array.from(document.querySelectorAll(".reveal"));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.dataset.delay || 0);
          if (delay > 0) {
            entry.target.style.transitionDelay = `${delay}ms`;
          }
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -32px 0px",
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     8. Experience Category Filter Tabs
     ------------------------------------------------------------------------ */
  if (filterTabs.length > 0 && experienceCards.length > 0) {
    filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const filter = tab.dataset.filter || "all";

        filterTabs.forEach((item) => {
          const isSelected = item === tab;
          item.classList.toggle("active", isSelected);
          item.setAttribute("aria-selected", String(isSelected));
        });

        experienceCards.forEach((card) => {
          const category = card.dataset.category || "";
          const shouldShow = filter === "all" || category === filter;
          card.classList.toggle("is-hidden", !shouldShow);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. Certifications & Training Segmented Category Switcher
     ------------------------------------------------------------------------ */
  function switchCertCategory(targetCategory) {
    certTabs.forEach((tab) => {
      const isMatch = tab.dataset.certCategory === targetCategory;
      tab.classList.toggle("active", isMatch);
      tab.setAttribute("aria-selected", String(isMatch));
    });

    certPanels.forEach((panel) => {
      const isMatch = panel.dataset.certPanel === targetCategory;
      if (isMatch) {
        panel.hidden = false;
        panel.classList.remove("is-active");
        panel.classList.add("is-entering");
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            panel.classList.remove("is-entering");
            panel.classList.add("is-active");
          });
        });
      } else {
        panel.hidden = true;
        panel.classList.remove("is-active", "is-entering");
      }
    });
  }

  if (certTabs.length > 0 && certPanels.length > 0) {
    certTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const category = tab.dataset.certCategory;
        if (!category || tab.classList.contains("active")) return;
        switchCertCategory(category);
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. Copy Email & CV Download Feedback
     ------------------------------------------------------------------------ */
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.copy || "";
      if (!email) return;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const helper = document.createElement("textarea");
          helper.value = email;
          helper.setAttribute("readonly", "");
          helper.style.position = "absolute";
          helper.style.left = "-9999px";
          document.body.appendChild(helper);
          helper.select();
          document.execCommand("copy");
          document.body.removeChild(helper);
        }
        showToast("Email address copied to clipboard.");
      } catch {
        showToast("Unable to copy email automatically.");
      }
    });
  }

  cvButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      showToast("Downloading Salwa_Anindya_Wahono_CV.pdf");
    });
  });
});


/* --------------------------------------------------------------------------
   11. Interactive Hexagonal & Living Fiber Optic Node Background + Section Light
   -------------------------------------------------------------------------- */
(function () {
  // Interactive section light-up on click or nav jump
  const lightSections = Array.from(document.querySelectorAll("main section:not(.section-dark)"));
  function setLitSection(targetSection) {
    lightSections.forEach((sec) => sec.classList.toggle("is-lit", sec === targetSection));
  }

  lightSections.forEach((sec) => {
    sec.addEventListener("click", () => {
      setLitSection(sec);
    });
  });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => {
      const id = link.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (target && !target.classList.contains("section-dark")) {
        setLitSection(target);
      }
    });
  });

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.getElementById("fiberOpticBg");
  if (!canvas || !canvas.getContext) return;

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let hexCells = [];
  let nodes = [];
  let traces = [];
  let hudBars = [];
  let clickWaves = [];
  let burstPackets = [];
  let pointer = { x: -9999, y: -9999, active: false };
  let animFrame = null;
  let time = 0;

  function makeHexVertices(cx, cy, r) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
    }
    return pts;
  }

  function buildScene() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    hexCells = [];
    nodes = [];
    traces = [];
    hudBars = [];

    const R = width < 640 ? 34 : 46;
    const dx = Math.sqrt(3) * R;
    const dy = 1.5 * R;
    const cols = Math.ceil(width / dx) + 2;
    const rows = Math.ceil(height / dy) + 2;

    for (let row = -1; row < rows; row++) {
      for (let col = -1; col < cols; col++) {
        const cx = col * dx + (row % 2 === 0 ? 0 : dx * 0.5);
        const cy = row * dy;

        const nx = cx / Math.max(1, width);
        const ny = cy / Math.max(1, height);
        const minCorner = Math.min(
          Math.hypot(nx - 0.06, ny - 0.08),
          Math.hypot(nx - 0.92, ny - 0.90),
          Math.hypot(nx - 0.92, ny - 0.08),
          Math.hypot(nx - 0.08, ny - 0.92)
        );

        const hash = Math.abs(Math.sin(col * 12.9898 + row * 78.233) * 43758.5453) % 1;
        const keep = minCorner < 0.36 ? hash > 0.25 : minCorner < 0.55 ? hash > 0.68 : hash > 0.88;
        if (!keep) continue;

        hexCells.push({
          cx,
          cy,
          r: R,
          pts: makeHexVertices(cx, cy, R),
          innerPts: hash > 0.65 && hash <= 0.82 ? makeHexVertices(cx, cy, R * 0.55) : null,
          isCube: hash > 0.82,
          isBold: minCorner < 0.3 && hash > 0.45,
          baseAlpha: minCorner < 0.32 ? 0.2 : 0.11,
          phase: (col * 0.7 + row * 1.1) % (Math.PI * 2),
          glow: 0,
        });
      }
    }

    // Living, gently drifting fiber-optic nodes (calm speed, connected softly)
    const nodeCount = width < 640 ? 18 : 30;
    nodes = Array.from({ length: nodeCount }, (_, i) => {
      const angle = (i * 2.39996) % (Math.PI * 2);
      const speed = 0.12 + (i % 4) * 0.03; // Slow, smooth drift
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: i % 4 === 0 ? 3 : 2,
        hub: i % 4 === 0,
        glow: 0,
      };
    });

    // Circuit trace lines with slow optical light glints
    const traceCount = width < 640 ? 6 : 10;
    for (let i = 0; i < traceCount; i++) {
      const fromRight = i % 2 === 1;
      const y = (0.12 + (i / traceCount) * 0.76) * height;
      const len = (0.14 + (i % 3) * 0.07) * width;
      const x1 = fromRight ? width - 20 : 20;
      const x2 = fromRight ? width - len : len;
      const stepY = y + (i % 2 === 0 ? 22 : -22);
      const xMid = (x1 + x2) * 0.5;
      traces.push({
        pts: [
          { x: x1, y },
          { x: xMid, y },
          { x: xMid + (fromRight ? -18 : 18), y: stepY },
          { x: x2, y: stepY },
        ],
        progress: (i * 0.17) % 1,
        speed: 0.002 + (i % 3) * 0.0005,
      });
    }

    hudBars = [
      { x: width * 0.54, y: Math.max(88, height * 0.11), w: Math.min(260, width * 0.24), align: 1 },
      { x: width * 0.14, y: height - 56, w: Math.min(240, width * 0.22), align: -1 },
    ];
  }

  function triggerClickAnimation(cx, cy) {
    clickWaves.push({ x: cx, y: cy, r: 8, maxR: 240, alpha: 0.85 });

    // Light up nearby hexagons
    for (const cell of hexCells) {
      const d = Math.hypot(cell.cx - cx, cell.cy - cy);
      if (d < 220) {
        cell.glow = Math.max(cell.glow, (1 - d / 220) * 1.0);
      }
    }

    // Light up nearby nodes and spawn calm optical packets toward neighbors
    const nearby = [];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const d = Math.hypot(n.x - cx, n.y - cy);
      if (d < 240) {
        n.glow = 1.0;
        nearby.push(n);
      }
    }
    for (let i = 0; i < nearby.length; i++) {
      const a = nearby[i];
      const b = nodes[(i * 7 + 3) % nodes.length];
      if (a && b && a !== b) {
        burstPackets.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, t: 0, speed: 0.018 });
      }
    }
  }

  function drawFrame(animate) {
    ctx.clearRect(0, 0, width, height);
    if (animate) time += 0.015;

    // 1. Hexagonal & isometric cube grid (hover + click reactive)
    for (const cell of hexCells) {
      let hoverBoost = 0;
      if (pointer.active) {
        const pd = Math.hypot(cell.cx - pointer.x, cell.cy - pointer.y);
        if (pd < 150) hoverBoost = (1 - pd / 150) * 0.45;
      }

      if (animate && cell.glow > 0) {
        cell.glow = Math.max(0, cell.glow - 0.014);
      }

      const breathe = animate ? Math.sin(time + cell.phase) * 0.04 : 0;
      const boost = Math.max(hoverBoost, cell.glow * 0.65);
      const alpha = Math.min(0.9, Math.max(0.05, cell.baseAlpha + breathe + boost));

      if (boost > 0.08) {
        ctx.fillStyle = `rgba(244, 114, 182, ${(boost * 0.14).toFixed(3)})`;
        ctx.beginPath();
        cell.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.closePath();
        ctx.fill();
      }

      ctx.strokeStyle = (cell.isBold || boost > 0.08)
        ? `rgba(232, 121, 249, ${Math.min(0.95, alpha * 1.45).toFixed(3)})`
        : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.lineWidth = (cell.isBold || boost > 0.15) ? 1.55 : 0.9;

      ctx.beginPath();
      cell.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.stroke();

      if (cell.isCube) {
        ctx.strokeStyle = `rgba(255, 228, 242, ${Math.min(0.9, alpha * 1.25).toFixed(3)})`;
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        [0, 2, 4].forEach((vi) => {
          ctx.moveTo(cell.cx, cell.cy);
          ctx.lineTo(cell.pts[vi].x, cell.pts[vi].y);
        });
        ctx.stroke();
      }

      if (cell.innerPts) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${(alpha * 0.8).toFixed(3)})`;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        cell.innerPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.closePath();
        ctx.stroke();
      }
    }

    // 2. Living drifting fiber-optic nodes & connecting links
    const maxDist = width < 640 ? 150 : 195;
    if (animate) {
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -15) n.x = width + 15;
        if (n.x > width + 15) n.x = -15;
        if (n.y < -15) n.y = height + 15;
        if (n.y > height + 15) n.y = -15;
        if (n.glow > 0) n.glow = Math.max(0, n.glow - 0.015);
      }
    }

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < maxDist) {
          const base = (1 - dist / maxDist) * 0.22;
          const extra = (a.glow + b.glow) * 0.18;
          ctx.strokeStyle = `rgba(244, 114, 182, ${Math.min(0.65, base + extra).toFixed(3)})`;
          ctx.lineWidth = (a.hub || b.hub) ? 1.05 : 0.75;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      if (pointer.active) {
        const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
        if (pd < 165) {
          ctx.strokeStyle = `rgba(255, 228, 242, ${((1 - pd / 165) * 0.35).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }
    }

    for (const n of nodes) {
      const r = n.r + n.glow * 2.2;
      if (n.hub || n.glow > 0.1) {
        ctx.strokeStyle = `rgba(255, 228, 242, ${(0.25 + n.glow * 0.5).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r + 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = n.hub
        ? `rgba(232, 121, 249, ${(0.65 + n.glow * 0.35).toFixed(3)})`
        : `rgba(255, 228, 242, ${(0.45 + n.glow * 0.5).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Calm circuit traces & slow optical glints
    for (const tr of traces) {
      ctx.strokeStyle = "rgba(232, 121, 249, 0.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      tr.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      if (animate) {
        tr.progress = (tr.progress + tr.speed) % 1;
        const segCount = tr.pts.length - 1;
        const scaled = tr.progress * segCount;
        const segIdx = Math.min(segCount - 1, Math.floor(scaled));
        const localT = scaled - segIdx;
        const a = tr.pts[segIdx];
        const b = tr.pts[segIdx + 1];
        const gx = a.x + (b.x - a.x) * localT;
        const gy = a.y + (b.y - a.y) * localT;

        const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, 7);
        glow.addColorStop(0, "rgba(255, 228, 242, 0.82)");
        glow.addColorStop(1, "rgba(244, 114, 182, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(gx, gy, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Click-triggered optical shockwaves & burst packets
    if (animate) {
      for (let wIdx = clickWaves.length - 1; wIdx >= 0; wIdx--) {
        const w = clickWaves[wIdx];
        w.r += 4.2;
        w.alpha *= 0.94;
        if (w.r >= w.maxR || w.alpha < 0.03) {
          clickWaves.splice(wIdx, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(255, 228, 242, ${w.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (let bIdx = burstPackets.length - 1; bIdx >= 0; bIdx--) {
        const bp = burstPackets[bIdx];
        bp.t += bp.speed;
        if (bp.t >= 1) {
          burstPackets.splice(bIdx, 1);
          continue;
        }
        const px = bp.ax + (bp.bx - bp.ax) * bp.t;
        const py = bp.ay + (bp.by - bp.ay) * bp.t;
        ctx.fillStyle = "rgba(255, 241, 248, 0.92)";
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. Sleek horizontal HUD bars
    for (const bar of hudBars) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(bar.x, bar.y);
      ctx.lineTo(bar.x + bar.w, bar.y);
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
      const bx = bar.align === 1 ? bar.x + bar.w - 48 : bar.x;
      ctx.beginPath();
      ctx.moveTo(bx, bar.y);
      ctx.lineTo(bx + 44, bar.y);
      ctx.lineTo(bx + 36, bar.y + 7);
      ctx.lineTo(bx - 8, bar.y + 7);
      ctx.closePath();
      ctx.fill();
    }

    if (animate) {
      animFrame = window.requestAnimationFrame(() => drawFrame(true));
    }
  }

  window.addEventListener("mousemove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  }, { passive: true });

  window.addEventListener("mouseleave", () => {
    pointer.active = false;
  });

  window.addEventListener("click", (e) => {
    if (!prefersReduced) {
      triggerClickAnimation(e.clientX, e.clientY);
    }
  });

  buildScene();
  drawFrame(!prefersReduced);

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (animFrame) window.cancelAnimationFrame(animFrame);
      buildScene();
      drawFrame(!prefersReduced);
    }, 140);
  });
})();


/* --------------------------------------------------------------------------
   12. Experience Documentation Feed & Lightbox Gallery
   -------------------------------------------------------------------------- */
(function () {
  const modal = document.getElementById("galleryModal");
  const titleEl = document.getElementById("galleryModalTitle");
  const counterEl = document.getElementById("galleryCounter");
  const captionEl = document.getElementById("galleryCaption");
  const mainImgEl = document.getElementById("galleryMainImg");
  const stripEl = document.getElementById("galleryStrip");
  const prevBtn = document.getElementById("galleryPrev");
  const nextBtn = document.getElementById("galleryNext");
  if (!modal || !mainImgEl || !stripEl) return;

  const galleries = {
    internship: {
      title: "Network Operations Intern — Documentation",
      items: [],
    },
    organization: {
      title: "Staff of Public Relations (PECC) — Documentation",
      items: [],
    },
    cyberflare: {
      title: "Cyber Flare — Project Documentation",
      items: [],
    },
    antenna: {
      title: "900 MHz Microstrip Patch Antenna for LoRa — Documentation",
      items: [],
    },
    networkdesign: {
      title: "Building Network Design & Cost Estimation — Documentation",
      items: [],
    },
    cert_academic: {
      title: "Academic Certifications (Cisco CCNA)",
      items: [],
    },
    cert_internship: {
      title: "Internship Certificate (WEAVE)",
      items: [],
    },
    cert_organization: {
      title: "Organization Certificate (PECC)",
      items: [],
    },
  };

  // Collect images from DOM so base64-inlined or file-linked images both work seamlessly
  const internGroup = document.querySelector('[data-gallery-group="internship"]');
  if (internGroup) {
    const captions = [
      "MikroTik CRS326 Cloud Router Switch configuration via WinBox",
      "FTTH network asset validation and coordinate documentation",
      "CRS device migration at Cikoya Station",
      "Viberlink migration at Jatibarang Station",
      "Core validation for Paledang <> Bogor and Paledang <> Batutulis stations using OPM",
      "Nokia MPLS router activation at Klari and Cikarang <> Cikampek core alignment",
      "Kampung Bandan <> Ancol core alignment and validation at Ancol Station",
      "Group photo with the OAM FTTH division team",
      "Group photo with the Network Development team",
    ];
    const imgs = Array.from(internGroup.querySelectorAll("img"));
    galleries.internship.items = imgs.map((img, idx) => ({
      src: img.src,
      alt: img.alt,
      caption: img.dataset.caption || captions[idx] || img.alt,
    }));
  }

  const orgGroup = document.querySelector('[data-gallery-group="organization"]');
  if (orgGroup) {
    const orgCaptions = [
      "PECC activity documentation",
      "PECC activity documentation",
      "PECC activity documentation",
      "PECC activity documentation",
      "PECC activity documentation",
    ];
    const orgImgs = Array.from(orgGroup.querySelectorAll("img"));
    galleries.organization.items = orgImgs.map((img, idx) => ({
      src: img.src,
      alt: img.alt,
      caption: img.dataset.caption || orgCaptions[idx] || img.alt,
    }));
  }

  const cfGroup = document.querySelector('[data-gallery-group="cyberflare"]');
  if (cfGroup) {
    const cfCaptions = [
      "Group photo with the project team",
      "PCB layout design for Cyber Flare in EasyEDA",
      "Fire System Dashboard with live ESP32-CAM monitoring",
    ];
    const cfImgs = Array.from(cfGroup.querySelectorAll("img"));
    galleries.cyberflare.items = cfImgs.map((img, idx) => ({
      src: img.src,
      alt: img.alt,
      caption: img.dataset.caption || cfCaptions[idx] || img.alt,
    }));
  }

  const antennaGroup = document.querySelector('[data-gallery-group="antenna"]');
  if (antennaGroup) {
    const antennaCaptions = [
      "Fabricated 900 MHz rectangular microstrip patch antenna with SMA connector",
      "Vector Network Analyzer (VNA) S11 & SWR measurement centered at 900 MHz",
      "PCB copper substrate & continuity verification",
      "Pair of fabricated 900 MHz microstrip patch antennas during RF testing",
      "PCB etching process",
      "Soldering process",
    ];
    const antennaImgs = Array.from(antennaGroup.querySelectorAll("img"));
    galleries.antenna.items = antennaImgs.map((img, idx) => ({
      src: img.src,
      alt: img.alt,
      caption: img.dataset.caption || antennaCaptions[idx] || img.alt,
    }));
  }

  const ndGroup = document.querySelector('[data-gallery-group="networkdesign"]');
  if (ndGroup) {
    const ndCaptions = [
      "Extended Star network topology across Office Building, Library Floor 1, and Library Floor 2 in Cisco Packet Tracer",
      "Site documentation of Dinas Arsip dan Perpustakaan Kota Semarang rooms and Access Point placement",
    ];
    const ndImgs = Array.from(ndGroup.querySelectorAll("img"));
    galleries.networkdesign.items = ndImgs.map((img, idx) => ({
      src: img.src,
      alt: img.alt,
      caption: img.dataset.caption || ndCaptions[idx] || img.alt,
    }));
  }

  const certAcademicPanel = document.getElementById("certPanelAcademic");
  if (certAcademicPanel) {
    const academicCaptions = [
      "CCNA: Enterprise Networking, Security, and Automation — Cisco Networking Academy (February 2026)",
      "CCNA: Switching, Routing, and Wireless Essentials — Cisco Networking Academy (June 2025)",
      "CCNA: Introduction to Networks — Cisco Networking Academy (December 2024)",
    ];
    const imgs = Array.from(certAcademicPanel.querySelectorAll(".certificate-media img"));
    galleries.cert_academic.items = imgs.map((img, idx) => ({
      src: img.src,
      alt: img.alt,
      caption: academicCaptions[idx] || img.alt,
    }));
  }

  const certInternPanel = document.getElementById("certPanelInternship");
  if (certInternPanel) {
    const imgs = Array.from(certInternPanel.querySelectorAll(".certificate-media img"));
    galleries.cert_internship.items = imgs.map((img) => ({
      src: img.src,
      alt: img.alt,
      caption: "Certificate of Internship — PT. Integrasi Jaringan Ekosistem (WEAVE), Inventory Management Support (2 Feb – 31 Jul 2026)",
    }));
  }

  const certOrgPanel = document.getElementById("certPanelOrganization");
  if (certOrgPanel) {
    const orgCertCaptions = [
      "Certificate of Organization — Staff of Public Relation Department, PECC Politeknik Negeri Semarang (2024/2025 Term)",
      "Organizational Score Transcript — Staff of Public Relation Department, PECC Politeknik Negeri Semarang",
    ];
    const imgs = Array.from(certOrgPanel.querySelectorAll(".certificate-media img"));
    galleries.cert_organization.items = imgs.map((img, idx) => ({
      src: img.src,
      alt: img.alt,
      caption: orgCertCaptions[idx] || img.alt,
    }));
  }

  let activeGroup = "internship";
  let activeIndex = 0;

  function renderGallery() {
    const group = galleries[activeGroup];
    if (!group || group.items.length === 0) return;
    const item = group.items[activeIndex];
    titleEl.textContent = group.title;
    counterEl.textContent = `${activeIndex + 1} / ${group.items.length}`;
    captionEl.textContent = item.caption;
    mainImgEl.src = item.src;
    mainImgEl.alt = item.alt;

    const hasMultiple = group.items.length > 1;
    if (prevBtn) prevBtn.hidden = !hasMultiple;
    if (nextBtn) nextBtn.hidden = !hasMultiple;

    stripEl.innerHTML = "";
    stripEl.hidden = !hasMultiple;
    if (hasMultiple) {
      group.items.forEach((entry, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `gallery-strip-item${idx === activeIndex ? " active" : ""}`;
        btn.setAttribute("aria-label", `Show photo ${idx + 1}`);
        const thumb = document.createElement("img");
        thumb.src = entry.src;
        thumb.alt = entry.alt;
        btn.appendChild(thumb);
        btn.addEventListener("click", () => {
          activeIndex = idx;
          renderGallery();
        });
        stripEl.appendChild(btn);
      });
    }
  }

  function openGallery(groupKey, index) {
    if (!galleries[groupKey] || galleries[groupKey].items.length === 0) return;
    activeGroup = groupKey;
    activeIndex = Math.max(0, Math.min(index, galleries[groupKey].items.length - 1));
    renderGallery();
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeGallery() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  function stepGallery(delta) {
    const group = galleries[activeGroup];
    if (!group || group.items.length === 0) return;
    activeIndex = (activeIndex + delta + group.items.length) % group.items.length;
    renderGallery();
  }

  document.querySelectorAll("[data-gallery-open]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const groupKey = trigger.dataset.galleryOpen || "internship";
      const idx = Number(trigger.dataset.galleryIndex || 0);
      openGallery(groupKey, idx);
    });
  });

  if (prevBtn) prevBtn.addEventListener("click", () => stepGallery(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => stepGallery(1));

  modal.querySelectorAll("[data-gallery-close]").forEach((el) => {
    el.addEventListener("click", closeGallery);
  });

  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") closeGallery();
    if (e.key === "ArrowLeft") stepGallery(-1);
    if (e.key === "ArrowRight") stepGallery(1);
  });
})();
