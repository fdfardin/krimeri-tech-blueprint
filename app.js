(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Scroll progress bar
  const progressBar = document.getElementById("scrollProgress");
  const onScroll = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (progressBar) progressBar.style.width = `${pct.toFixed(2)}%`;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 2. Scroll reveal animations
  const reveals = document.querySelectorAll(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("visible"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => io.observe(el));
  }

  // 3. Mouse-tracking specular spotlight & subtle 3D tilt on cards
  document.querySelectorAll(".spot-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
      card.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
    });
  });

  if (!reducedMotion) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      const maxTilt = Number(card.dataset.tilt || 5);
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  // 4. Offers Phase Switcher (Phase 1 vs Full 8 Services)
  const offerTabs = document.querySelectorAll("[data-offer-tab]");
  const panel1 = document.getElementById("panel-phase1");
  const panelFull = document.getElementById("panel-full");
  offerTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.offerTab;
      offerTabs.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      if (tab === "phase1") {
        panel1.classList.remove("hidden");
        panelFull.classList.add("hidden");
      } else {
        panelFull.classList.remove("hidden");
        panel1.classList.add("hidden");
      }
    });
  });

  // 5. Interactive Revenue & Armita 7% / 15% Commission Simulator
  const BDT_RATE = 120;
  const FIXED_BURN = 1500;
  const slRet = document.getElementById("slRetainers");
  const slWeb = document.getElementById("slWeb");
  const slApp = document.getElementById("slApps");
  const valRet = document.getElementById("valRetainers");
  const valWeb = document.getElementById("valWeb");
  const valApp = document.getElementById("valApps");
  const outGross = document.getElementById("outGross");
  const outGrossBdt = document.getElementById("outGrossBdt");
  const outAnnual = document.getElementById("outAnnual");
  const outMrrShare = document.getElementById("outMrrShare");
  const outComm = document.getElementById("outComm");
  const outCommSplit = document.getElementById("outCommSplit");
  const outProfit = document.getElementById("outProfit");
  const outProfitBdt = document.getElementById("outProfitBdt");
  const barRet = document.getElementById("barRet");
  const barWeb = document.getElementById("barWeb");
  const barApp = document.getElementById("barApp");
  const legRet = document.getElementById("legRet");
  const legWeb = document.getElementById("legWeb");
  const legApp = document.getElementById("legApp");

  let commRate = 15; // 7 or 15

  const fmtUsd = (n) =>
    `${n < 0 ? "-" : ""}$${Math.abs(Math.round(n)).toLocaleString("en-US")}`;
  const fmtBdt = (usd) => {
    const bdt = Math.round(Math.abs(usd) * BDT_RATE);
    return `${usd < 0 ? "-" : ""}৳${bdt.toLocaleString("en-US")}`;
  };

  function updateSim() {
    const r = Number(slRet.value);
    const w = Number(slWeb.value);
    const a = Number(slApp.value);
    valRet.textContent = r;
    valWeb.textContent = w;
    valApp.textContent = a;

    const retRev = r * 1250;
    const webRev = w * 2200;
    const appRev = a * 7500;
    const gross = retRev + webRev + appRev;
    const annual = gross * 12;

    const upfront = gross * 0.07;
    const post = commRate === 15 ? gross * 0.08 : 0;
    const commTotal = upfront + post;
    const profit = gross - commTotal - FIXED_BURN;

    outGross.textContent = fmtUsd(gross);
    outGrossBdt.textContent = `≈ ${fmtBdt(gross)} / mo`;
    outAnnual.textContent = fmtUsd(annual);
    const mrrPct = gross > 0 ? Math.round((retRev / gross) * 100) : 0;
    outMrrShare.textContent = `${mrrPct}% Recurring MRR`;

    outComm.textContent = fmtUsd(commTotal);
    outCommSplit.textContent =
      commRate === 15
        ? `${fmtUsd(upfront)} upfront (7%) + ${fmtUsd(post)} post (8%)`
        : `${fmtUsd(upfront)} upfront only (7% Closer)`;

    outProfit.textContent = fmtUsd(profit);
    outProfitBdt.textContent = `≈ ${fmtBdt(profit)} / mo after burn`;

    if (gross > 0) {
      barRet.style.width = `${(retRev / gross) * 100}%`;
      barWeb.style.width = `${(webRev / gross) * 100}%`;
      barApp.style.width = `${(appRev / gross) * 100}%`;
    } else {
      barRet.style.width = "0%";
      barWeb.style.width = "0%";
      barApp.style.width = "0%";
    }
    legRet.textContent = fmtUsd(retRev);
    legWeb.textContent = fmtUsd(webRev);
    legApp.textContent = fmtUsd(appRev);
  }

  [slRet, slWeb, slApp].forEach((el) => el.addEventListener("input", () => {
    document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
    updateSim();
  }));

  const presets = {
    launch: [2, 1, 0],
    traction: [4, 2, 1],
    scale: [7, 3, 2],
  };
  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const [r, w, a] = presets[btn.dataset.preset];
      slRet.value = r;
      slWeb.value = w;
      slApp.value = a;
      updateSim();
    });
  });

  const commBtns = document.querySelectorAll("[data-comm]");
  commBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      commRate = Number(btn.dataset.comm);
      commBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      updateSim();
    });
  });
  updateSim();

  // 6. Interactive 3D Wireframe Icosahedron + Orbital Rings Canvas
  const canvas = document.getElementById("hero3d");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let W = 0;
  let H = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    canvas.width = Math.max(1, Math.floor(W * dpr));
    canvas.height = Math.max(1, Math.floor(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  // Build geodesic icosahedron vertices & edges
  const t = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return { x: x / len, y: y / len, z: z / len };
  });

  const edges = [];
  for (let i = 0; i < rawVerts.length; i++) {
    for (let j = i + 1; j < rawVerts.length; j++) {
      const d = Math.hypot(
        rawVerts[i].x - rawVerts[j].x,
        rawVerts[i].y - rawVerts[j].y,
        rawVerts[i].z - rawVerts[j].z
      );
      if (d < 1.15) edges.push([i, j]);
    }
  }

  // Orbiting satellites & ambient dust particles
  const particles = Array.from({ length: 72 }, (_, idx) => {
    const phi = Math.acos(1 - (2 * (idx + 0.5)) / 72);
    const theta = Math.PI * (1 + Math.sqrt(5)) * idx;
    const rad = 1.42 + (idx % 5) * 0.14;
    return {
      x: rad * Math.sin(phi) * Math.cos(theta),
      y: rad * Math.cos(phi),
      z: rad * Math.sin(phi) * Math.sin(theta),
      size: 1.4 + (idx % 3) * 0.85,
      hue: idx % 3 === 0 ? "#22d3ee" : idx % 3 === 1 ? "#34d399" : "#818cf8",
    };
  });

  let rotX = 0.35;
  let rotY = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener("pointerup", () => { dragging = false; });
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    targetTiltY = ((e.clientX - r.left) / r.width - 0.5) * 0.75;
    targetTiltX = ((e.clientY - r.top) / r.height - 0.5) * 0.65;
    if (dragging) {
      rotY += (e.clientX - lastX) * 0.011;
      rotX += (e.clientY - lastY) * 0.011;
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });

  function rotatePoint(p, rx, ry) {
    // Rotate around Y
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const x1 = p.x * cy + p.z * sy;
    const z1 = -p.x * sy + p.z * cy;
    // Rotate around X
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const y2 = p.y * cx - z1 * sx;
    const z2 = p.y * sx + z1 * cx;
    return { x: x1, y: y2, z: z2 };
  }

  function project(p, scale, cx, cy) {
    const fov = 4.2;
    const persp = fov / (fov - p.z);
    return {
      x: cx + p.x * scale * persp,
      y: cy + p.y * scale * persp,
      z: p.z,
      s: persp,
    };
  }

  function drawRing(radius, tiltX, tiltZ, rotAngle, color, scale, cx, cy) {
    ctx.beginPath();
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2 + rotAngle;
      let px = Math.cos(a) * radius;
      let py = Math.sin(a) * radius * Math.cos(tiltX);
      let pz = Math.sin(a) * radius * Math.sin(tiltX);
      // Tilt Z
      const cz = Math.cos(tiltZ), sz = Math.sin(tiltZ);
      const rx = px * cz - py * sz;
      const ry = px * sz + py * cz;
      const pr = project({ x: rx, y: ry, z: pz }, scale, cx, cy);
      if (i === 0) ctx.moveTo(pr.x, pr.y);
      else ctx.lineTo(pr.x, pr.y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function frame(ts) {
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2;
    const cy = H / 2 - 4;
    const scale = Math.min(W, H) * 0.255;

    if (!reducedMotion && !dragging) {
      rotY += 0.0055;
    }
    const rx = rotX + (targetTiltX - rotX * 0.2) * 0.35;
    const ry = rotY + targetTiltY * 0.65;

    // Core ambient radial glow
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, scale * 1.45);
    grad.addColorStop(0, "rgba(34, 211, 238, 0.34)");
    grad.addColorStop(0.45, "rgba(99, 102, 241, 0.16)");
    grad.addColorStop(1, "rgba(4, 7, 17, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, scale * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Tilted 3D orbital rings
    const tSec = reducedMotion ? 0 : ts * 0.0005;
    drawRing(1.38, 1.18, 0.35, tSec, "rgba(34, 211, 238, 0.35)", scale, cx, cy);
    drawRing(1.56, 1.24, -0.52, -tSec * 0.7, "rgba(52, 211, 153, 0.28)", scale, cx, cy);

    // Ambient depth particles behind
    const pProj = particles.map((p) => {
      const rp = rotatePoint(p, rx * 0.55, ry * 0.45);
      return { ...project(rp, scale, cx, cy), size: p.size, hue: p.hue };
    });
    pProj
      .filter((p) => p.z < 0)
      .forEach((p) => {
        ctx.globalAlpha = 0.25 + (p.z + 2) * 0.1;
        ctx.fillStyle = p.hue;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.s, 0, Math.PI * 2);
        ctx.fill();
      });
    ctx.globalAlpha = 1;

    // Project icosahedron vertices
    const verts = rawVerts.map((v) => project(rotatePoint(v, rx, ry), scale, cx, cy));

    // Draw edges depth-sorted
    edges.forEach(([i, j]) => {
      const a = verts[i];
      const b = verts[j];
      const depth = (a.z + b.z) * 0.5;
      const alpha = Math.max(0.14, Math.min(0.88, 0.48 + depth * 0.38));
      const eg = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
      eg.addColorStop(0, `rgba(99, 102, 241, ${alpha})`);
      eg.addColorStop(0.5, `rgba(34, 211, 238, ${alpha})`);
      eg.addColorStop(1, `rgba(52, 211, 153, ${alpha})`);
      ctx.strokeStyle = eg;
      ctx.lineWidth = 1.2 + Math.max(0, depth) * 1.1;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    });

    // Draw glowing vertices
    verts
      .slice()
      .sort((a, b) => a.z - b.z)
      .forEach((v, idx) => {
        const alpha = Math.max(0.3, Math.min(1, 0.6 + v.z * 0.42));
        ctx.fillStyle = idx % 2 === 0 ? `rgba(34, 211, 238, ${alpha})` : `rgba(52, 211, 153, ${alpha})`;
        ctx.beginPath();
        ctx.arc(v.x, v.y, 2.8 * v.s, 0, Math.PI * 2);
        ctx.fill();
      });

    // Inner glowing energy core dot
    const coreGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, 24);
    coreGrad.addColorStop(0, "#ffffff");
    coreGrad.addColorStop(0.35, "rgba(34, 211, 238, 0.9)");
    coreGrad.addColorStop(1, "rgba(99, 102, 241, 0)");
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();

    // Front depth particles
    pProj
      .filter((p) => p.z >= 0)
      .forEach((p) => {
        ctx.globalAlpha = 0.55 + Math.min(0.45, p.z * 0.25);
        ctx.fillStyle = p.hue;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.s, 0, Math.PI * 2);
        ctx.fill();
      });
    ctx.globalAlpha = 1;

    if (!reducedMotion) {
      requestAnimationFrame(frame);
    }
  }
  requestAnimationFrame(frame);
})();
