/* Darklight Chess Academy — interactions
   NOTE: this script is loaded on every page (homepage, service pages, blog
   posts), but several features (testimonial slider, gallery/lightbox,
   enquiry form) only exist in the homepage markup. Each such block is
   guarded on its root element so the script degrades safely elsewhere
   instead of throwing and halting execution for the whole page. */
(function () {
  "use strict";

  /* ---------- Navbar: scroll style + mobile menu ---------- */
  const navbar = document.getElementById("navbar");
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");

  const onScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Chessboard page-transition loader ---------- */
  const pageLoader = document.getElementById("pageLoader");
  const chessLoader = document.getElementById("chessLoader");
  const loaderText = document.getElementById("loaderText");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = document.createElement("div");
      sq.className = "sq " + ((r + c) % 2 === 0 ? "light" : "dark");
      sq.style.animationDelay = `${((r + c) % 8) * 0.09}s`;
      chessLoader.appendChild(sq);
    }
  }

  let loaderTimer;
  function navigateWithLoader(hash, label, scrollTarget) {
    const target = scrollTarget || document.querySelector(hash);
    if (!target) return;
    if (reducedMotion) {
      target.scrollIntoView();
      history.replaceState(null, "", hash);
      return;
    }
    clearTimeout(loaderTimer);
    loaderText.textContent = `Loading ${label}…`;
    pageLoader.classList.add("active");
    pageLoader.setAttribute("aria-hidden", "false");
    // Jump while the board covers the screen, then reveal the new section.
    // "instant" (not "auto") forces a true single-frame jump regardless of
    // the page's global smooth-scroll CSS — otherwise the browser still
    // animates the scroll, and on the homepage that means visibly scrolling
    // past the lazy-loaded gallery images further up the page. Those images
    // load in as they enter view and shift the layout mid-scroll, throwing
    // off the landing position (e.g. the contact form below).
    loaderTimer = setTimeout(() => {
      target.scrollIntoView({ behavior: "instant" });
      history.replaceState(null, "", hash);
      loaderTimer = setTimeout(() => {
        pageLoader.classList.remove("active");
        pageLoader.setAttribute("aria-hidden", "true");
      }, 450);
    }, 650);
  }

  hamburger.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    hamburger.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", String(open));
  });
  navLinks.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", (e) => {
      navLinks.classList.remove("open");
      hamburger.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
      // Nav links are real, crawlable "/#section" URLs. On the homepage we
      // intercept them for the loader + in-page jump; elsewhere the browser
      // simply follows the href to the homepage section.
      const href = a.getAttribute("href") || "";
      const hash = href.startsWith("/#") ? href.slice(1) : href.startsWith("#") ? href : null;
      if (hash) {
        // nav CTA can preselect a course before jumping to the form
        const course = a.dataset.course;
        if (course) {
          const sel = document.getElementById("fCourse");
          if (sel) sel.value = course;
        }
        if (!document.querySelector(hash)) return;
        e.preventDefault();
        // Demo/course CTAs (they carry data-course) should land straight on
        // the form fields, not just the top of the long contact section.
        const scrollTarget =
          course && hash === "#contact" ? document.getElementById("enquiryForm") : null;
        navigateWithLoader(hash, a.textContent.trim(), scrollTarget);
      }
    })
  );

  /* ---------- Active nav link on scroll ---------- */
  const sections = [...document.querySelectorAll("section[id]")];
  const linkFor = (id) => navLinks.querySelector(`a[href="/#${id}"]:not(.btn)`);
  const sectionSpy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        navLinks.querySelectorAll("a:not(.btn)").forEach((a) => a.classList.remove("active"));
        const link = linkFor(e.target.id);
        if (link) link.classList.add("active");
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach((s) => sectionSpy.observe(s));

  /* ---------- Reveal-on-scroll animations ---------- */
  const revealObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          revealObs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

  /* ---------- Attribution capture (first landing URL + UTM/gclid) ---------- */
  try {
    const KEY = "dlca_attrib";
    let attrib = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (!attrib) {
      const q = new URLSearchParams(location.search);
      attrib = { landing_url: location.pathname + location.search };
      ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid"].forEach((k) => {
        if (q.get(k)) attrib[k] = q.get(k).slice(0, 120);
      });
      // Channel of the first landing, so organic and AI-assistant leads can be
      // told apart in the CRM (GA4 alone can't: it is consent-gated).
      let ref = "";
      try { ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; } catch (_) {}
      if (ref === location.hostname.replace(/^www\./, "")) ref = "";
      attrib.referrer_host = ref.slice(0, 80);
      attrib.source_channel = (() => {
        if (attrib.gclid || /^(cpc|ppc|paid)/i.test(attrib.utm_medium || "")) return "paid search";
        if (attrib.utm_source || attrib.utm_medium) return `campaign: ${[attrib.utm_source, attrib.utm_medium].filter(Boolean).join("/")}`.slice(0, 80);
        if (!ref) return "direct";
        if (/(^|\.)(chatgpt\.com|chat\.openai\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai|you\.com|phind\.com)$/.test(ref)) return "AI assistant";
        if (/(^|\.)(google|bing|duckduckgo|yahoo|ecosia|yandex|baidu|naver|qwant|startpage)\.[a-z.]+$/.test(ref) || /search\.brave\.com$/.test(ref)) return "organic search";
        if (/(^|\.)(facebook|instagram|linkedin|youtube|pinterest|reddit|quora|whatsapp)\.com$|(^|\.)(t\.co|x\.com|lnkd\.in|wa\.me)$/.test(ref)) return "social";
        return "referral";
      })();
      sessionStorage.setItem(KEY, JSON.stringify(attrib));
    }
    document.querySelectorAll("[data-attrib]").forEach((el) => {
      el.value = attrib[el.dataset.attrib] || "";
    });
  } catch (_) {}

  /* ---------- Animated stat counters ---------- */
  const animateCount = (el) => {
    const target = +el.dataset.count;
    el.textContent = "0";
    const dur = 1800;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const statObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          animateCount(e.target);
          statObs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  document.querySelectorAll(".stat-num").forEach((el) => statObs.observe(el));

  /* ---------- Testimonial slider (homepage only) ---------- */
  const slides = document.getElementById("slides");
  const dotsWrap = document.getElementById("sliderDots");
  if (slides && dotsWrap) {
    const total = slides.children.length;
    let index = 0;
    let timer;

    for (let i = 0; i < total; i++) {
      const b = document.createElement("button");
      b.setAttribute("aria-label", `Go to testimonial ${i + 1}`);
      b.addEventListener("click", () => goTo(i));
      dotsWrap.appendChild(b);
    }
    const dots = [...dotsWrap.children];

    function goTo(i) {
      index = (i + total) % total;
      slides.style.transform = `translateX(-${index * 100}%)`;
      dots.forEach((d, k) => d.classList.toggle("active", k === index));
      restartAuto();
    }
    function restartAuto() {
      clearInterval(timer);
      timer = setInterval(() => goTo(index + 1), 5500);
    }
    document.getElementById("prevSlide").addEventListener("click", () => goTo(index - 1));
    document.getElementById("nextSlide").addEventListener("click", () => goTo(index + 1));
    goTo(0);
  }

  /* ---------- Gallery filter tabs (homepage only) ---------- */
  const galleryTabs = document.getElementById("galleryTabs");
  if (galleryTabs) {
    let activeFilter = "all";
    function applyGalleryFilter() {
      document.querySelectorAll(".gallery-grid img").forEach((img) => {
        const show = activeFilter === "all" || img.dataset.cat === activeFilter;
        img.classList.toggle("g-hidden", !show);
      });
    }
    galleryTabs.querySelectorAll(".g-tab").forEach((tab) =>
      tab.addEventListener("click", () => {
        galleryTabs.querySelectorAll(".g-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        activeFilter = tab.dataset.filter;
        applyGalleryFilter();
      })
    );
  }

  /* ---------- Gallery lightbox (homepage only) ---------- */
  const lightbox = document.getElementById("lightbox");
  if (lightbox) {
    const lbImg = document.getElementById("lbImg");
    let galleryImgs = [...document.querySelectorAll(".gallery-grid img")];
    let lbIndex = 0;

    // Photos that aren't in assets/images yet simply disappear from the grid
    galleryImgs.forEach((img) =>
      img.addEventListener("error", () => {
        img.remove();
        galleryImgs = [...document.querySelectorAll(".gallery-grid img")];
      })
    );

    // The lightbox pages through the images visible under the current filter
    const visibleImgs = () =>
      [...document.querySelectorAll(".gallery-grid img:not(.g-hidden)")];

    function openLb(i) {
      const imgs = visibleImgs();
      if (!imgs.length) return;
      lbIndex = (i + imgs.length) % imgs.length;
      lbImg.src = imgs[lbIndex].src;
      lbImg.alt = imgs[lbIndex].alt;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }
    function closeLb() {
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }
    galleryImgs.forEach((img) => img.addEventListener("click", () => openLb(visibleImgs().indexOf(img))));
    document.getElementById("lbClose").addEventListener("click", closeLb);
    document.getElementById("lbPrev").addEventListener("click", () => openLb(lbIndex - 1));
    document.getElementById("lbNext").addEventListener("click", () => openLb(lbIndex + 1));
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLb(); });
    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft") openLb(lbIndex - 1);
      if (e.key === "ArrowRight") openLb(lbIndex + 1);
    });
  }

  /* ---------- "Book a Free Demo" / CTA buttons: preset course/mode + jump to form ---------- */
  // These links point to /contact/?course=…#contact (real, crawlable hrefs).
  // On pages that have a #contact section we intercept the click for an
  // in-page jump and preset the form; elsewhere the browser follows the href
  // and the ?course= / ?mode= / ?type=enroll parameters preset the form on arrival.
  const checkRadio = (name, value) => {
    const r = document.querySelector(`form[data-lead-form] input[name="${name}"][value="${value}"]`);
    if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
  };
  function presetLeadForms(course, mode, type) {
    if (type) checkRadio("form_type", /enrol/i.test(type) ? "enroll" : "demo");
    if (course) {
      document.querySelectorAll('[data-course-field], form[data-lead-form] select[name="course"]').forEach((el) => {
        if (el.tagName === "SELECT") {
          if ([...el.options].some((o) => o.value === course)) el.value = course;
        } else {
          el.value = course.slice(0, 80);
        }
      });
    }
    if (mode) {
      checkRadio("mode", /offline/i.test(mode) ? "Offline" : "Online");
    }
  }
  try {
    const q = new URLSearchParams(location.search);
    presetLeadForms(q.get("course"), q.get("mode"), q.get("type"));
  } catch (_) { /* ignore */ }

  document.querySelectorAll(".book-btn").forEach((btn) =>
    btn.addEventListener("click", (e) => {
      const contactSection = document.getElementById("contact");
      if (!contactSection) return;
      e.preventDefault();
      presetLeadForms(btn.dataset.course, btn.dataset.mode, btn.dataset.type);
      // Jump straight to the form fields, not just the top of the (long,
      // two-column-on-desktop/stacked-on-mobile) contact section. Routed
      // through the page-loader helper so the jump is instant (under the
      // loader cover) instead of an animated scroll through lazy-loaded images
      // that shift layout mid-flight.
      const scrollTarget = document.getElementById("enquiryForm") || contactSection;
      navigateWithLoader("#contact", btn.textContent.trim(), scrollTarget);
      // Put the keyboard/screen-reader cursor on the first field once there.
      setTimeout(() => {
        const first = scrollTarget.querySelector('input[name="name"]') || scrollTarget.querySelector("input:not([type=hidden]), select");
        if (first) first.focus({ preventScroll: true });
      }, reducedMotion ? 0 : 1200);
    })
  );

  /* ---------- Lead form: free demo / enrolment (#enquiryForm) ---------- */
  // One form with a "Book a Free Demo" / "Enrol Now" toggle. Each submission
  // goes, in parallel, to:
  //  1. FormSubmit, which emails it to the academy inbox (the first-ever
  //     submission sends an activation link to that inbox), and
  //  2. this site's server-side relay /api/lead/ (api/lead.js), which holds the
  //     CRM webhook secret and creates the lead in the Darklight CRM.
  // The lead counts as delivered if either one accepts it.
  const FORM_ENDPOINT = "https://formsubmit.co/ajax/darklightchess64@gmail.com";
  const CRM_ENDPOINT = "/api/lead/"; // trailing slash: vercel.json sets trailingSlash, so "/api/lead" would 308
  const WHATSAPP = "918300155259";

  // Best guess at the visitor's country, used to read phone numbers typed
  // without a country code. The time zone is tried first: it follows the
  // device's location, while the browser language is often "en-US" everywhere
  // (e.g. many Indian phones).
  const TZ_COUNTRY = {
    "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Asia/Dubai": "AE", "Asia/Singapore": "SG",
    "Asia/Qatar": "QA", "Asia/Riyadh": "SA", "Asia/Kuwait": "KW", "Asia/Bahrain": "BH", "Asia/Muscat": "OM",
    "Asia/Colombo": "LK", "Asia/Kuala_Lumpur": "MY", "Asia/Karachi": "PK", "Asia/Dhaka": "BD", "Asia/Kathmandu": "NP",
    "Europe/London": "GB", "Europe/Dublin": "IE", "Europe/Berlin": "DE", "Europe/Amsterdam": "NL",
    "Europe/Zurich": "CH", "Europe/Brussels": "BE", "Europe/Oslo": "NO", "Europe/Paris": "FR",
    "Pacific/Auckland": "NZ", "Africa/Lagos": "NG", "Africa/Johannesburg": "ZA",
    "America/Toronto": "CA", "America/Vancouver": "CA", "America/Edmonton": "CA", "America/Winnipeg": "CA",
    "America/Halifax": "CA", "America/St_Johns": "CA", "America/Regina": "CA", "America/Montreal": "CA",
  };
  function guessCountryIso() {
    let tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (_) {}
    if (TZ_COUNTRY[tz]) return TZ_COUNTRY[tz];
    if (tz.startsWith("Australia/")) return "AU";
    const langs = navigator.languages || [navigator.language || ""];
    for (const l of langs) {
      const m = /[-_]([A-Za-z]{2})$/.exec(l || "");
      if (m) return m[1].toUpperCase();
    }
    if (tz.startsWith("America/")) return "US";
    return "IN";
  }

  // Turn what the parent typed into E.164 (+<code><number>), which the CRM requires.
  function normalizePhone(raw, dial) {
    let p = String(raw).replace(/[\s().\-]/g, "");
    if (p.startsWith("+")) return p;
    if (p.startsWith("00")) return "+" + p.slice(2);
    p = p.replace(/^0+/, ""); // local trunk prefix, e.g. UK 07…, AU 04…
    if (!dial) return "+" + p;
    // They typed the country code themselves without "+" (e.g. 9198xxxxxxxx).
    if (p.startsWith(dial) && p.length - dial.length >= 8 && p.length > 10) return "+" + p;
    return "+" + dial + p;
  }
  // Expected national-number lengths for our main markets (after dropping a leading 0).
  const NATIONAL_LEN = { IN: [10, 10], US: [10, 10], CA: [10, 10], GB: [10, 10], AU: [9, 9], AE: [8, 9], SG: [8, 8], NZ: [8, 10], IE: [9, 9] };

  const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function initLeadForm(form) {
    let dials = {};
    try { dials = JSON.parse(form.dataset.dials || "{}"); } catch (_) {}
    const pageIso = form.dataset.countryIso || "";
    let homeIso = pageIso || guessCountryIso(); // country assumed for numbers without "+"
    let homeDial = dials[homeIso] ? dials[homeIso][0] : "";
    // Country-code picker: shows "🇮🇳 +91" when closed, full names when open.
    const ccSel = form.querySelector("[data-cc]");
    if (ccSel) {
      if (!dials[homeIso]) homeIso = "IN";
      ccSel.value = homeIso;
      const labels = (full) => [...ccSel.options].forEach((o) => { o.textContent = full ? o.dataset.full : o.dataset.short; });
      const sync = () => { homeIso = ccSel.value; homeDial = dials[homeIso] ? dials[homeIso][0] : ""; };
      ccSel.addEventListener("focus", () => labels(true));
      ccSel.addEventListener("blur", () => labels(false));
      ccSel.addEventListener("change", () => {
        sync(); labels(false);
        const ph = form.querySelector("#fPhone");
        if (ph && (ph.dataset.touched || ph.value.trim())) validate(ph);
      });
      sync();
    }
    const body = form.querySelector(".lf-body");
    const statusBox = form.querySelector("[data-status]");
    const successBox = form.querySelector("[data-success]");
    const submitBtn = form.querySelector("[data-submit]");
    const submitLabel = submitBtn.querySelector(".lf-submit-label");
    let inFlight = false;

    /* Demo / Enrol toggle */
    const LABELS = { demo: "Book My Free Demo", enroll: "Submit Enrolment Request" };
    const currentType = () => {
      const r = form.querySelector('input[name="form_type"]:checked');
      return r && r.value === "enroll" ? "enroll" : "demo";
    };
    function applyType() {
      const t = currentType();
      form.dataset.type = t;
      // Hide the other mode's fields and disable them so they aren't submitted.
      form.querySelectorAll("[data-show]").forEach((el) => {
        const on = el.dataset.show === t;
        el.hidden = !on;
        el.querySelectorAll("input, select").forEach((c) => { c.disabled = !on; });
      });
      if (!inFlight) submitLabel.textContent = LABELS[t];
    }
    form.querySelectorAll('input[name="form_type"]').forEach((r) => r.addEventListener("change", applyType));
    applyType();

    /* Offline-only fields (preferred Coimbatore branch) follow the learning mode. */
    function applyMode() {
      const r = form.querySelector('input[name="mode"]:checked');
      const mode = r ? r.value : "";
      form.querySelectorAll("[data-show-mode]").forEach((el) => {
        const on = el.dataset.showMode === mode;
        el.hidden = !on;
        el.querySelectorAll("input, select").forEach((c) => { c.disabled = !on; });
      });
    }
    form.querySelectorAll('input[name="mode"]').forEach((r) => r.addEventListener("change", applyMode));
    applyMode();

    /* Time zone (hidden): helps coaches offer slots in local time. */
    const tzField = form.querySelector("[data-timezone]");
    try { if (tzField) tzField.value = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (_) {}

    // Country of an E.164 number: longest matching dial code; ties (e.g. +1
    // US/Canada) go to the visitor's own country when it shares the code.
    function countryOf(e164) {
      const digits = e164.replace(/\D/g, "");
      let best = null;
      for (const iso in dials) {
        const [dial, name] = dials[iso];
        if (!digits.startsWith(dial)) continue;
        if (!best || dial.length > best.dial.length || (dial.length === best.dial.length && iso === homeIso)) best = { dial, name };
      }
      return best ? best.name : "";
    }

    /* ---------- Validation ---------- */
    function fieldError(el) {
      const v = (el.value || "").trim();
      if (el.name === "phone") {
        if (!v) return "Please enter your WhatsApp number.";
        if (!/^[+()\-\s.0-9]+$/.test(v)) return "Please use digits only, e.g. +91 98765 43210.";
        const digits = v.replace(/\D/g, "");
        if (v.startsWith("+") || v.startsWith("00")) {
          return digits.length >= 8 && digits.length <= 15 ? "" : "This number doesn't look complete. Please check it.";
        }
        const national = digits.replace(/^0+/, "");
        const nat = homeDial && national.startsWith(homeDial) && national.length > 10 ? national.slice(homeDial.length) : national;
        const [min, max] = NATIONAL_LEN[homeIso] || [6, 14];
        if (nat.length < min || nat.length > max) return "Please check the number, or pick the right country code (" + (dials[homeIso] ? dials[homeIso][1] + " +" + homeDial : "India") + ").";
        return "";
      }
      if (el.type === "email") {
        if (!v) return "";
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Please check your email address, e.g. name@example.com.";
      }
      if (el.required && !v) return el.dataset.msg || "This field is required.";
      if ((el.name === "name" || el.name === "child_name") && v.length < 2) return el.dataset.msg || "Please enter a name.";
      return "";
    }
    function validate(el) {
      const group = el.closest(".lf-group");
      if (!group) return true;
      const msg = fieldError(el);
      group.classList.toggle("invalid", !!msg);
      const err = group.querySelector(".lf-err");
      if (err) err.textContent = msg;
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      return !msg;
    }
    const checkables = () => [...form.querySelectorAll('.lf-grid input[name]:not([type=hidden]), .lf-grid select[required], input[name="email"]')].filter((el) => !el.disabled);

    // Validate a field when the parent leaves it; after that, re-check as they
    // type so the message disappears as soon as it's fixed (no nagging before).
    checkables().forEach((el) => {
      el.addEventListener("blur", () => { if (el.value.trim() || el.closest(".invalid")) { el.dataset.touched = "1"; validate(el); } });
      el.addEventListener("input", () => { if (el.dataset.touched) validate(el); });
      el.addEventListener("change", () => { el.dataset.touched = "1"; validate(el); });
    });

    /* ---------- Collect + send ---------- */
    function collect() {
      const data = {};
      for (const [k, v] of new FormData(form).entries()) data[k] = typeof v === "string" ? v.trim() : v;
      data.form_type = currentType();
      data.phone_e164 = normalizePhone(data.phone, homeDial);
      const typedIntl = /^(\+|00)/.test(data.phone || "");
      data.country = !typedIntl && dials[homeIso] ? dials[homeIso][1] : countryOf(data.phone_e164);
      data.country_source = typedIntl ? "phone number" : "country code";
      return data;
    }

    function crmNotes(d) {
      const enroll = d.form_type === "enroll";
      return [
        `Type: ${enroll ? "Enrollment" : "Free demo request"}`,
        d.child_name ? `Child: ${d.child_name}` : "",
        `Course: ${d.course || "Free Demo"}`,
        d.age ? `Age: ${d.age}` : "",
        d.experience ? `Experience: ${d.experience}` : "",
        d.mode ? `Mode: ${d.mode === "Offline" ? "Offline (Coimbatore)" : "Online"}` : "",
        d.mode === "Offline" && d.branch ? `Branch: ${d.branch}` : "",
        d.class_format ? `Format: ${d.class_format}` : "",
        d.city ? `City: ${d.city}` : "",
        d.preferred_time ? `Preferred time: ${d.preferred_time}` : "",
        d.country ? `Country: ${d.country} (from ${d.country_source})` : "",
        d.timezone ? `Time zone: ${d.timezone}` : "",
        d.email ? "" : "Email: not given",
        d.page ? `Page: ${d.page}` : "",
        d.landing_url ? `Landing: ${d.landing_url}` : "",
        d.source_channel ? `Channel: ${d.source_channel}${d.referrer_host ? ` (${d.referrer_host})` : ""}` : "",
        d.utm_source ? `UTM: ${[d.utm_source, d.utm_medium, d.utm_campaign, d.utm_term, d.utm_content].filter(Boolean).join("/")}` : "",
        d.gclid ? `gclid: ${d.gclid}` : "",
      ].filter(Boolean).join(" | ");
    }

    function sendToCrm(d) {
      const lead = {
        name: d.name,
        email: d.email || "",
        phone: d.phone_e164,
        source: "website",
        // The CRM's coach matcher needs an exact slot string (e.g. "3 PM - 6 PM")
        // unless the time is "Flexible", and its coaches work set days. A
        // non-matching lead gets no welcome email/WhatsApp, so always send the
        // wide-open values here; the parent's real preferences go in the notes.
        available_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        available_time: "Flexible",
        notes: crmNotes(d),
        // Structured fields for server-side lead scoring (api/lead.js strips this before the CRM).
        meta: { form_type: d.form_type, age: d.age, experience: d.experience, class_format: d.class_format, mode: d.mode, preferred_time: d.preferred_time, country: d.country, city: d.city, child_name: d.child_name, page: d.page, branch: d.branch, source_channel: d.source_channel },
      };
      return fetch(CRM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
      }).then((res) => {
        if (!res.ok) {
          res.json().then((b) => console.error("[CRM] lead push failed", res.status, b)).catch(() => console.error("[CRM] lead push failed", res.status));
        }
        return res.ok;
      });
    }

    function sendEmail(d) {
      const enroll = d.form_type === "enroll";
      const payload = {
        _subject: enroll ? `New enrollment: ${d.course} — ${d.child_name} (${d.name})` : `New enquiry: Free Demo — ${d.name} (child: ${d.child_name})`,
        _template: "table",
        "Form": enroll ? "Enrolment request" : "Free demo request",
        "Parent name": d.name,
        "WhatsApp": d.phone_e164,
        "Email": d.email || "(not given)",
        "Child's name": d.child_name,
        "Age group": d.age,
        "Chess experience": d.experience,
        "Course": d.course || "Free Demo",
        "Learning mode": d.mode === "Offline" ? "Offline (Coimbatore)" : d.mode,
        "Preferred branch": d.mode === "Offline" ? d.branch || "" : "",
        "Channel": d.source_channel ? `${d.source_channel}${d.referrer_host ? ` (${d.referrer_host})` : ""}` : "",
        "Preferred time": d.preferred_time || "",
        "Country": d.country ? `${d.country} (from ${d.country_source})` : "",
        "Time zone": d.timezone || "",
        "Page": d.page,
        "Landing URL": d.landing_url || "",
        "UTM": [d.utm_source, d.utm_medium, d.utm_campaign, d.utm_term, d.utm_content].filter(Boolean).join("/"),
        "gclid": d.gclid || "",
        "Submitted at": d.submittedAt,
      };
      if (d.email) payload._replyto = d.email;
      Object.keys(payload).forEach((k) => { if (payload[k] === "") delete payload[k]; });
      return fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      }).then((res) => res.ok);
    }

    function waLinkFor(d) {
      const who = d.country ? `${d.name} from ${d.country}` : d.name;
      const text = d.form_type === "enroll"
        ? `Hi Darklight Chess Academy! I'm ${who}. I'd like to enrol ${d.child_name} (${d.age}) in "${d.course}" (${d.mode}).`
        : `Hi Darklight Chess Academy! I'm ${who}. I'd like to book a free chess demo for ${d.child_name} (${d.age}, ${d.experience}, ${d.mode}).`;
      return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
    }

    function setBusy(busy) {
      inFlight = busy;
      submitBtn.disabled = busy;
      submitBtn.classList.toggle("is-loading", busy);
      form.setAttribute("aria-busy", String(busy));
      submitLabel.textContent = busy ? "Sending…" : LABELS[currentType()];
    }

    function showSuccess(d, waLink) {
      const enroll = d.form_type === "enroll";
      successBox.innerHTML =
        `<span class="lf-success-icon" aria-hidden="true">✓</span>` +
        `<p class="lf-title" role="heading" aria-level="2">Thank you, ${escapeHtml(d.name)}!</p>` +
        `<p>${enroll
          ? `We've received ${escapeHtml(d.child_name)}'s enrolment request. We'll confirm the batch, schedule and fees on WhatsApp within 24 hours.`
          : `We've received your request for ${escapeHtml(d.child_name)}'s free demo. We'll message you on WhatsApp to schedule it, usually within 24 hours.`}</p>` +
        `<a class="lf-wa" href="${waLink}" target="_blank" rel="noopener" data-whatsapp="form-success">Want a faster reply? Message us on WhatsApp</a>`;
      body.hidden = true;
      successBox.hidden = false;
      successBox.focus({ preventScroll: true });
      successBox.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
    }

    /* ---------- Submit ---------- */
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (inFlight) return; // double-click / double Enter

      const results = checkables().map((f) => { f.dataset.touched = "1"; return [f, validate(f)]; });
      const bad = results.filter(([, ok]) => !ok);
      if (bad.length) {
        statusBox.className = "lf-status fail";
        statusBox.textContent = bad.length === 1 ? "Please check the highlighted field." : `Please check the ${bad.length} highlighted fields.`;
        bad[0][0].focus();
        return;
      }
      statusBox.className = "lf-status";
      statusBox.textContent = "";

      const data = collect();
      // Honeypot filled in → almost certainly a bot. Pretend success, send nothing.
      const isBot = !!data._honey;
      delete data._honey;
      if (isBot) { showSuccess(data, waLinkFor(data)); return; }

      // Same details already sent from this browser in the last 10 minutes
      // (e.g. Back button + resubmit): don't create a duplicate lead.
      const sig = [data.form_type, data.name, data.phone_e164, data.child_name, data.course].join("|").toLowerCase();
      try {
        const last = JSON.parse(localStorage.getItem("dlca_last_lead") || "null");
        if (last && last.sig === sig && Date.now() - last.at < 10 * 60 * 1000) {
          showSuccess(data, waLinkFor(data));
          return;
        }
      } catch (_) {}

      data.submittedAt = new Date().toISOString();
      // Keep a local copy of every enquiry (DevTools > Application > Local Storage).
      try {
        const log = JSON.parse(localStorage.getItem("dlca_enquiries") || "[]");
        log.push(data);
        localStorage.setItem("dlca_enquiries", JSON.stringify(log.slice(-20)));
      } catch (_) {}

      setBusy(true);
      const [crmOk, emailOk] = await Promise.all([
        sendToCrm(data).catch((err) => { console.error("[CRM] lead push errored", err); return false; }),
        sendEmail(data).catch(() => false),
      ]);
      const delivered = crmOk || emailOk;
      const waLink = waLinkFor(data);
      setBusy(false);

      if (delivered) {
        try { localStorage.setItem("dlca_last_lead", JSON.stringify({ sig, at: Date.now() })); } catch (_) {}
        // GA4 conversion (key event), only for enquiries that actually reached us.
        // gtag only exists when PUBLIC_GA4_ID is set at build time.
        if (typeof window.gtag === "function") {
          window.gtag("event", "generate_lead", {
            lead_type: data.form_type,
            lead_course: data.course || "Free Demo",
            lead_mode: data.mode || "",
            lead_country: data.country || "",
            lead_timezone: data.timezone || "",
            lead_age: data.age,
            lead_level: data.experience || "",
            lead_page: data.page,
            lead_format: data.class_format || "",
            lead_channel: data.source_channel || "",
          });
        }
        showSuccess(data, waLink);
      } else {
        // Neither the email nor the CRM accepted it: say so, and keep the form
        // filled in so the parent can retry or send the same details on WhatsApp.
        statusBox.className = "lf-status fail";
        statusBox.innerHTML =
          `Sorry, we couldn't send your request just now. Your details are still here. Please try again, ` +
          `<a href="${waLink}" target="_blank" rel="noopener" data-whatsapp="form-error">send them on WhatsApp</a>, ` +
          `or call <a href="tel:+918300155259">+91 83001 55259</a>.`;
      }
    });
  }

  document.querySelectorAll("form[data-lead-form]").forEach(initLeadForm);

  /* ---------- Analytics: WhatsApp clicks (GA4 key event when gtag is loaded) ---------- */
  document.addEventListener("click", (e) => {
    const link = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (!link || typeof window.gtag !== "function") return;
    window.gtag("event", "whatsapp_click", {
      link_placement: link.dataset.whatsapp || (link.classList.contains("whatsapp-fab") ? "floating-button" : "inline"),
      page_path: location.pathname,
    });
  });

  /* ---------- Back to top ---------- */
  const toTop = document.getElementById("toTop");
  window.addEventListener(
    "scroll",
    () => toTop.classList.toggle("show", window.scrollY > 700),
    { passive: true }
  );
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
