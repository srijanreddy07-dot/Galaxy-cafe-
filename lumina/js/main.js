/* =========================================================
   LUMINA — Site interactions
   js/main.js
   ---------------------------------------------------------
   GSAP 3 + ScrollTrigger timelines, parallax, custom cursor,
   preloader, nav, testimonials carousel, reservation form,
   and hooks into the WebGL fluid (window.LuminaFluid).
   ========================================================= */
(function () {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

  /* ------------------------------------------------------
     PRELOADER
  ------------------------------------------------------ */
  const preloader   = document.getElementById("preloader");
  const fill        = document.getElementById("preloaderFill");
  const countEl     = document.getElementById("preloaderCount");

  function runPreloader(done) {
    if (!preloader) { done(); return; }
    const state = { v: 0 };
    gsap.to(state, {
      v: 100,
      duration: 1.6,
      ease: "power2.inOut",
      onUpdate() {
        const val = Math.round(state.v);
        if (countEl) countEl.textContent = val;
        if (fill) fill.style.width = val + "%";
      },
      onComplete() {
        gsap.to(preloader, {
          yPercent: -100,
          duration: 1.0,
          ease: "power4.inOut",
          delay: 0.15,
          onComplete() { preloader.style.display = "none"; done(); }
        });
      }
    });
  }

  /* ------------------------------------------------------
     CUSTOM CURSOR  (lerped follow + state on hover targets)
  ------------------------------------------------------ */
  function initCursor() {
    const cursor = document.getElementById("cursor");
    const dot    = document.getElementById("cursorDot");
    if (!cursor || !dot || window.matchMedia("(hover: none)").matches) return;

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let cx = mx, cy = my;

    window.addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; });

    gsap.ticker.add(() => {
      cx += (mx - cx) * 0.18;
      cy += (my - cy) * 0.18;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      dot.style.transform    = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });

    document.querySelectorAll("[data-cursor]").forEach((el) => {
      const type = el.getAttribute("data-cursor");
      el.addEventListener("mouseenter", () => cursor.classList.add(type === "view" ? "is-view" : "is-hover"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-view", "is-hover"));
    });
    window.addEventListener("mousedown", () => cursor.classList.add("is-down"));
    window.addEventListener("mouseup",   () => cursor.classList.remove("is-down"));
  }

  /* ------------------------------------------------------
     NAVIGATION  (scrolled state, burger, smooth anchor scroll)
  ------------------------------------------------------ */
  function initNav() {
    const nav    = document.getElementById("nav");
    const burger = document.getElementById("navBurger");
    const links  = document.getElementById("navLinks");

    ScrollTrigger.create({
      start: "top -80",
      end: 99999,
      onUpdate: (self) => nav.classList.toggle("is-scrolled", self.scroll() > 80),
    });

    if (burger) {
      burger.addEventListener("click", () => {
        const open = links.classList.toggle("is-open");
        nav.classList.toggle("is-open", open);
        document.body.style.overflow = open ? "hidden" : "";
      });
    }

    // Smooth scroll for in-page anchors
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        if (id.length < 2) return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        links.classList.remove("is-open");
        nav.classList.remove("is-open");
        document.body.style.overflow = "";
        gsap.to(window, { duration: 1.1, ease: "power3.inOut", scrollTo: { y: target, offsetY: 0 } });
      });
    });
  }

  /* ------------------------------------------------------
     HERO INTRO TIMELINE
  ------------------------------------------------------ */
  function heroIntro() {
    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.from(".hero__eyebrow span", { yPercent: 120, duration: 1, delay: 0.1 })
      .from(".hero__title .line > span", { yPercent: 120, duration: 1.2, stagger: 0.12 }, "-=0.7")
      .from(".hero__sub span", { yPercent: 120, duration: 1, }, "-=0.85")
      .from(".hero__actions .btn", { y: 30, opacity: 0, duration: 0.9, stagger: 0.12 }, "-=0.7")
      .from(".hero__scroll, .hero__marquee", { opacity: 0, duration: 1 }, "-=0.6")
      .from(".nav", { yPercent: -100, opacity: 0, duration: 0.9 }, "-=1.0");

    // Hero background parallax + slow scale
    gsap.to(".hero__bg img", {
      yPercent: 14, scale: 1.16, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
    // Content drifts up softly as you scroll away
    gsap.to(".hero__content", {
      yPercent: -16, opacity: 0.0, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "30% top", end: "bottom top", scrub: true }
    });
  }

  /* ------------------------------------------------------
     SCROLL REVEALS
  ------------------------------------------------------ */
  function initReveals() {
    // Simple fade/slide for .reveal
    gsap.utils.toArray(".reveal").forEach((el) => {
      gsap.from(el, {
        y: 46, opacity: 0, duration: 1.1, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 86%" }
      });
    });

    // Eyebrows whose inner <span> slides up
    gsap.utils.toArray(".reveal span").forEach(() => {}); // (kept for clarity; handled above)

    // Section titles: split into words for a staggered rise
    gsap.utils.toArray(".reveal-stagger").forEach((title) => {
      const words = splitWords(title);
      gsap.from(words, {
        yPercent: 115, opacity: 0, duration: 1.1, ease: "power4.out", stagger: 0.05,
        scrollTrigger: { trigger: title, start: "top 85%" }
      });
    });

    // Parallax on any [data-speed] media inner
    gsap.utils.toArray("[data-speed]").forEach((el) => {
      const speed = parseFloat(el.getAttribute("data-speed"));
      if (el.closest(".hero")) return; // hero handled separately
      gsap.fromTo(el, { yPercent: -(speed - 1) * 26 }, {
        yPercent: (speed - 1) * 26, ease: "none",
        scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true }
      });
    });

    // Menu dishes: staggered rise per row
    gsap.from(".dish", {
      y: 70, opacity: 0, duration: 1.1, ease: "power3.out", stagger: 0.12,
      scrollTrigger: { trigger: ".menu__grid", start: "top 80%" }
    });

    // Experience items
    gsap.utils.toArray(".exp__item").forEach((item) => {
      gsap.from(item.querySelector(".exp__info"), {
        y: 50, opacity: 0, duration: 1.1, ease: "power3.out",
        scrollTrigger: { trigger: item, start: "top 78%" }
      });
      gsap.from(item.querySelector(".exp__media"), {
        clipPath: "inset(14% 14% 14% 14%)", opacity: 0.4, duration: 1.3, ease: "power3.out",
        scrollTrigger: { trigger: item, start: "top 80%" }
      });
    });

    // Gallery items: scale/clip in
    gsap.utils.toArray(".gallery__item").forEach((item, i) => {
      gsap.from(item, {
        clipPath: "inset(100% 0 0 0)", duration: 1.2, ease: "power4.out", delay: (i % 3) * 0.08,
        scrollTrigger: { trigger: ".gallery__grid", start: "top 75%" }
      });
    });

    // Footer wordmark drift
    gsap.from(".footer__wordmark", {
      yPercent: 30, opacity: 0, duration: 1.4, ease: "power3.out",
      scrollTrigger: { trigger: ".footer", start: "top 70%" }
    });
  }

  // Split element text into word spans (preserving <em>)
  function splitWords(el) {
    const html = el.innerHTML;
    // Wrap on spaces but keep tags intact by splitting on text nodes
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (part.trim().length === 0) { frag.appendChild(document.createTextNode(part)); return; }
        const outer = document.createElement("span");
        outer.style.display = "inline-block";
        outer.style.overflow = "hidden";
        outer.style.verticalAlign = "top";
        const inner = document.createElement("span");
        inner.style.display = "inline-block";
        inner.textContent = part;
        inner.classList.add("word");
        outer.appendChild(inner);
        frag.appendChild(outer);
      });
      node.parentNode.replaceChild(frag, node);
    });
    return el.querySelectorAll(".word");
  }

  /* ------------------------------------------------------
     ANIMATED STAT COUNTERS
  ------------------------------------------------------ */
  function initCounters() {
    gsap.utils.toArray(".stat__num").forEach((el) => {
      const target = parseFloat(el.getAttribute("data-count")) || 0;
      const obj = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: "top 88%", once: true,
        onEnter() {
          gsap.to(obj, {
            v: target, duration: 1.8, ease: "power2.out",
            onUpdate() { el.textContent = Math.round(obj.v); }
          });
        }
      });
    });
  }

  /* ------------------------------------------------------
     FLUID HOOKS — trigger gold bursts on section enter,
     button hovers, and card hovers for that "flowing" feel
  ------------------------------------------------------ */
  function initFluidHooks() {
    if (!window.LuminaFluid) return;

    // Soft burst as each major section scrolls into view
    gsap.utils.toArray("section").forEach((sec) => {
      ScrollTrigger.create({
        trigger: sec, start: "top 60%",
        onEnter()     { window.LuminaFluid.splatColor(); },
        onEnterBack() { window.LuminaFluid.splatColor(); },
      });
    });

    // Button & card hovers inject a localized splat at the element centre
    document.querySelectorAll(".btn, .dish, .exp__media, .gallery__item").forEach((el) => {
      el.addEventListener("mouseenter", () => {
        const r = el.getBoundingClientRect();
        const xRatio = (r.left + r.width / 2) / window.innerWidth;
        const yRatio = (r.top + r.height / 2) / window.innerHeight;
        window.LuminaFluid.splat(xRatio, yRatio, (Math.random() - 0.5) * 0.004, (Math.random() - 0.5) * 0.004, [0.4, 0.3, 0.14]);
      });
    });
  }

  /* ------------------------------------------------------
     TESTIMONIALS CAROUSEL  (auto + dots)
  ------------------------------------------------------ */
  function initQuotes() {
    const quotes = gsap.utils.toArray(".quote");
    const dotsWrap = document.getElementById("quotesDots");
    if (!quotes.length || !dotsWrap) return;

    let idx = 0;
    quotes.forEach((q, i) => {
      const b = document.createElement("button");
      b.setAttribute("aria-label", "Show testimonial " + (i + 1));
      b.addEventListener("click", () => { show(i); restart(); });
      dotsWrap.appendChild(b);
    });
    const dots = Array.from(dotsWrap.children);

    function show(n) {
      quotes[idx].classList.remove("is-active");
      dots[idx].classList.remove("is-active");
      idx = (n + quotes.length) % quotes.length;
      quotes[idx].classList.add("is-active");
      dots[idx].classList.add("is-active");
    }
    show(0);

    let timer = setInterval(() => show(idx + 1), 6000);
    function restart() { clearInterval(timer); timer = setInterval(() => show(idx + 1), 6000); }
  }

  /* ------------------------------------------------------
     RESERVATION FORM  (graceful Formspree + fallback)
  ------------------------------------------------------ */
  function initForm() {
    const form   = document.getElementById("reserveForm");
    const status = document.getElementById("reserveStatus");
    if (!form) return;

    // Prevent past dates
    const dateInput = document.getElementById("r-date");
    if (dateInput) dateInput.min = new Date().toISOString().split("T")[0];

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const action = form.getAttribute("action") || "";
      const endpointReady = action.includes("formspree.io/f/") && !action.endsWith("/yourid");

      if (window.LuminaFluid) window.LuminaFluid.splatColor([0.5, 0.38, 0.16]);

      if (!endpointReady) {
        // Demo mode — no real endpoint configured yet
        status.textContent = "Thank you. (Demo mode — add your Formspree ID to the form's action to go live.)";
        form.reset();
        return;
      }

      status.textContent = "Sending…";
      try {
        const res = await fetch(action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        if (res.ok) {
          status.textContent = "Reservation requested — we'll be in touch shortly.";
          form.reset();
        } else {
          status.textContent = "Something went wrong. Please call us at +44 20 7946 0123.";
        }
      } catch (err) {
        status.textContent = "Network error. Please call us at +44 20 7946 0123.";
      }
    });
  }

  /* ------------------------------------------------------
     BOOT
  ------------------------------------------------------ */
  function boot() {
    initCursor();
    initNav();
    initReveals();
    initCounters();
    initQuotes();
    initForm();
    initFluidHooks();
    ScrollTrigger.refresh();
  }

  window.addEventListener("load", () => {
    if (reduced) {
      // Reduced motion: skip the preloader timeline, reveal everything immediately
      if (preloader) preloader.style.display = "none";
      gsap.set(".hero__eyebrow span, .hero__title .line > span, .hero__sub span, .hero__actions .btn", { clearProps: "all" });
      boot();
      return;
    }
    runPreloader(() => {
      heroIntro();
      boot();
    });
  });
})();
