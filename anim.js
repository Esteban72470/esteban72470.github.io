"use strict";
// Motion layer: everything here is decoration and degrades to the static page.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js");

  // Top bar shadow once the page scrolls.
  const bar = document.querySelector(".topbar");
  const onScroll = () => bar && bar.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, {passive: true}); onScroll();

  // Scroll reveal, staggered among siblings.
  const items = [...document.querySelectorAll(".reveal")];
  items.forEach(el => {
    const siblings = [...el.parentElement.children].filter(c => c.classList.contains("reveal"));
    el.style.setProperty("--delay", (Math.min(siblings.indexOf(el), 6) * 0.07) + "s");
  });
  if (reduce || !("IntersectionObserver" in window)) items.forEach(el => el.classList.add("in"));
  else {
    const seen = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
    }), {rootMargin: "0px 0px -8% 0px", threshold: 0.12});
    items.forEach(el => seen.observe(el));
  }

  // Cursor spotlight on feature tiles.
  document.querySelectorAll(".tile").forEach(tile => tile.addEventListener("pointermove", e => {
    const r = tile.getBoundingClientRect();
    tile.style.setProperty("--mx", (e.clientX - r.left) + "px");
    tile.style.setProperty("--my", (e.clientY - r.top) + "px");
  }));

  // Showcase videos only play while visible (saves battery and bandwidth).
  const videos = [...document.querySelectorAll(".clip-video")];
  if ("IntersectionObserver" in window) {
    const watch = new IntersectionObserver(entries => entries.forEach(e => {
      const v = e.target;
      if (e.isIntersecting && !reduce) v.play().catch(() => {}); else v.pause();
    }), {threshold: 0.25});
    videos.forEach(v => { if (reduce) { v.removeAttribute("autoplay"); v.pause(); v.controls = true; } watch.observe(v); });
  }

  // Hero sparks: small additive embers rising, like a VFX preview.
  const canvas = document.querySelector(".hero-sparks");
  if (!canvas || reduce) return;
  const ctx = canvas.getContext("2d");
  const hues = [[120, 150, 255], [190, 140, 255], [255, 190, 110], [120, 220, 255]];
  let w = 0, h = 0, dpr = 1, sparks = [], running = true, last = performance.now();
  const spawn = (anywhere) => ({
    x: Math.random() * w, y: anywhere ? Math.random() * h : h + 10,
    vy: 12 + Math.random() * 30, vx: (Math.random() - 0.5) * 8, r: 0.6 + Math.random() * 1.8,
    life: 0, max: 5 + Math.random() * 7, c: hues[(Math.random() * hues.length) | 0], tw: Math.random() * 6.28
  });
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(90, w * h / 14000));
    sparks = Array.from({length: count}, () => spawn(true));
  }
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i];
      s.life += dt; s.y -= s.vy * dt; s.x += (s.vx + Math.sin(now / 900 + s.tw) * 6) * dt;
      if (s.life > s.max || s.y < -10) { sparks[i] = spawn(false); continue; }
      const fade = Math.min(1, s.life / 1.2) * Math.min(1, (s.max - s.life) / 1.5);
      const a = fade * (0.55 + 0.45 * Math.sin(now / 300 + s.tw));
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 6);
      g.addColorStop(0, `rgba(${s.c[0]},${s.c[1]},${s.c[2]},${a})`);
      g.addColorStop(1, `rgba(${s.c[0]},${s.c[1]},${s.c[2]},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 6, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  size(); addEventListener("resize", size);
  // Stop drawing when the hero is off screen or the tab is hidden.
  const hero = canvas.parentElement;
  const toggle = on => { if (on && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); } else if (!on) running = false; };
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => toggle(e.isIntersecting && !document.hidden)).observe(hero);
  document.addEventListener("visibilitychange", () => toggle(!document.hidden && hero.getBoundingClientRect().bottom > 0));
  requestAnimationFrame(frame);
})();
