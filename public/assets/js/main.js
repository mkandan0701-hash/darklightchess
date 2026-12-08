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
  // and the ?course= / ?mode= parameters preset the form on arrival.
  function presetLeadForms(course, mode) {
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
      const wanted = /offline/i.test(mode) ? "Offline – Coimbatore" : mode;
      document.querySelectorAll('input[name="mode"]').forEach((r) => {
        if (r.value === wanted) r.checked = true;
      });
    }
  }
  try {
    const q = new URLSearchParams(location.search);
    presetLeadForms(q.get("course"), q.get("mode"));
  } catch (_) { /* ignore */ }

  document.querySelectorAll(".book-btn").forEach((btn) =>
    btn.addEventListener("click", (e) => {
      const contactSection = document.getElementById("contact");
      if (!contactSection) return;
      e.preventDefault();
      presetLeadForms(btn.dataset.course, btn.dataset.mode);
      // Jump straight to the form fields, not just the top of the (long,
      // two-column-on-desktop/stacked-on-mobile) contact section. Routed
      // through the page-loader helper so the jump is instant (under the
      // loader cover) instead of an animated scroll through lazy-loaded images
      // that shift layout mid-flight.
      const scrollTarget = document.getElementById("enquiryForm") || contactSection;
      navigateWithLoader("#contact", btn.textContent.trim(), scrollTarget);
      // Put the keyboard/screen-reader cursor on the first field once there.
      setTimeout(() => {
        const first = scrollTarget.querySelector("input:not([type=hidden]), select");
        if (first) first.focus({ preventScroll: true });
      }, reducedMotion ? 0 : 1200);
    })
  );

  /* ---------- Lead forms: demo (#enquiryForm) and enrolment (#enrollForm) ---------- */
  // Each submission goes, in parallel, to:
  //  1. FormSubmit, which emails it to the academy inbox (the first-ever
  //     submission sends an activation link to that inbox), and
  //  2. this site's server-side relay /api/lead/ (api/lead.js), which holds the
  //     CRM webhook secret and creates the lead in the Darklight CRM.
  // The lead counts as delivered if either one accepts it.
  const FORM_ENDPOINT = "https://formsubmit.co/ajax/darklightchess64@gmail.com";
  const CRM_ENDPOINT = "/api/lead/"; // trailing slash: vercel.json sets trailingSlash, so "/api/lead" would 308
  const WHATSAPP = "918300155259";

  // Best guess at the visitor's country, for the default dial code / country.
  // The time zone is tried first: it's set by the device's location, while
  // the browser language is often "en-US" everywhere (e.g. many Indian phones).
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
    const type = form.dataset.leadForm; // "demo" | "enroll"
    const body = form.querySelector(".lf-body");
    const statusBox = form.querySelector("[data-status]");
    const successBox = form.querySelector("[data-success]");
    const submitBtn = form.querySelector("[data-submit]");
    const dialSel = form.querySelector('select[name="dial_iso"]');
    const dialDisplay = form.querySelector(".lf-dial-display");
    const phoneInput = form.querySelector('input[name="phone"]');
    const countrySel = form.querySelector('select[name="country"]');
    let countryTouched = !!(countrySel && countrySel.value);
    let dialTouched = false;
    let inFlight = false;

    /* Time zone (hidden): helps coaches offer slots in local time. */
    const tzField = form.querySelector("[data-timezone]");
    const fillTimezone = () => {
      try { if (tzField) tzField.value = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (_) {}
    };
    fillTimezone();

    /* Country combobox (searchable). */
    const combo = countrySel ? enhanceCountry(countrySel, () => { countryTouched = true; syncDialFromCountry(); }) : null;
    if (combo) combo.input.addEventListener("blur", () => { if (countrySel.closest(".invalid")) validate(countrySel); });

    /* Dial code: default from the page's preset country, else the browser's. */
    const dialOption = (iso) => dialSel && [...dialSel.options].find((o) => o.value === iso);
    const currentDial = () => (dialSel && dialSel.selectedOptions[0] ? dialSel.selectedOptions[0].dataset.dial : "");
    function renderDial() {
      const o = dialSel && dialSel.selectedOptions[0];
      if (o && dialDisplay) dialDisplay.textContent = `${o.dataset.flag} +${o.dataset.dial}`;
    }
    function syncCountryFromDial() {
      if (countryTouched || !countrySel) return;
      const o = dialSel.selectedOptions[0];
      if (o && combo) combo.set(o.dataset.country);
    }
    function syncDialFromCountry() {
      if (dialTouched || !dialSel || (phoneInput && phoneInput.value.trim())) return;
      const iso = countrySel.selectedOptions[0] && countrySel.selectedOptions[0].dataset.iso;
      if (iso && dialOption(iso)) { dialSel.value = iso; renderDial(); }
    }
    if (dialSel) {
      const preset = dialSel.dataset.default;
      const fromCountry = countrySel && countrySel.selectedOptions[0] && countrySel.selectedOptions[0].dataset.iso;
      const iso = preset || fromCountry || guessCountryIso();
      if (dialOption(iso)) dialSel.value = iso;
      renderDial();
      syncCountryFromDial();
      dialSel.addEventListener("change", () => {
        dialTouched = true;
        renderDial();
        syncCountryFromDial();
        if (phoneInput.value) validate(phoneInput);
      });
    }

    /* ---------- Validation ---------- */
    function fieldError(el) {
      const v = (el.value || "").trim();
      if (el.name === "phone") {
        if (!v) return "Please enter your WhatsApp number.";
        if (!/^[+()\-\s.0-9]+$/.test(v)) return "Please use digits only, e.g. 98765 43210.";
        const digits = v.replace(/\D/g, "");
        if (v.startsWith("+") || v.startsWith("00")) {
          return digits.length >= 8 && digits.length <= 15 ? "" : "This number doesn't look complete. Please check it.";
        }
        const iso = dialSel ? dialSel.value : "";
        const national = digits.replace(/^0+/, "");
        const dial = currentDial();
        const nat = dial && national.startsWith(dial) && national.length > 10 ? national.slice(dial.length) : national;
        const [min, max] = NATIONAL_LEN[iso] || [6, 14];
        if (nat.length < min) return "This number looks too short. Please check it.";
        if (nat.length > max) return "This number looks too long. Please check the country code.";
        return "";
      }
      if (el.type === "email") {
        if (!v) return el.required ? el.dataset.msg || "Please enter your email address." : "";
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Please check your email address, e.g. name@example.com.";
      }
      if (el.required && !v) return el.dataset.msg || "This field is required.";
      if (el.name === "name" || el.name === "child_name") {
        if (v.length < 2) return el.dataset.msg || "Please enter a name.";
      }
      return "";
    }
    function groupError(fs) {
      if (fs.dataset.required !== "true") return "";
      return fs.querySelector("input:checked") ? "" : fs.dataset.msg || "Please choose an option.";
    }
    function show(container, msg, controls) {
      container.classList.toggle("invalid", !!msg);
      const err = container.querySelector(".lf-err");
      if (err) err.textContent = msg;
      controls.forEach((c) => c.setAttribute("aria-invalid", msg ? "true" : "false"));
    }
    function validate(el) {
      if (el.tagName === "FIELDSET") {
        const msg = groupError(el);
        show(el, msg, [...el.querySelectorAll("input")]);
        return !msg;
      }
      const group = el.closest(".lf-group");
      if (!group) return true;
      const msg = fieldError(el);
      const controls = [el];
      if (el === countrySel && combo) controls.push(combo.input);
      show(group, msg, controls);
      return !msg;
    }
    const checkables = () => [
      ...form.querySelectorAll(".lf-body input[name]:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([name=_honey]), .lf-body select[name]:not([name=dial_iso])"),
      ...form.querySelectorAll("fieldset.lf-chips[data-required=true]"),
    ];

    // Validate a field when the parent leaves it; after that, re-check as they
    // type so the message disappears as soon as it's fixed (no nagging before).
    form.querySelectorAll(".lf-body input[name], .lf-body select[name]").forEach((el) => {
      if (el.type === "hidden" || el.name === "_honey" || el.name === "dial_iso" || el.name === "marketing_consent") return;
      const isChip = el.type === "radio" || el.type === "checkbox";
      const target = isChip ? el.closest("fieldset") || el : el;
      el.addEventListener("blur", () => {
        if ((!isChip && el.value.trim()) || el.closest(".invalid")) { target.dataset.touched = "1"; validate(target); }
      });
      el.addEventListener("input", () => { if (target.dataset.touched) validate(target); });
      el.addEventListener("change", () => { target.dataset.touched = "1"; validate(target); });
    });

    /* ---------- Collect ---------- */
    function collect() {
      const fd = new FormData(form);
      const data = {};
      for (const [k, v] of fd.entries()) if (k !== "days") data[k] = typeof v === "string" ? v.trim() : v;
      const days = fd.getAll("days");
      if (days.length) data.days = days.join(", ");
      data.dial = currentDial();
      data.phone_e164 = normalizePhone(data.phone, data.dial);
      data.marketing_consent = data.marketing_consent === "yes" ? "yes" : "no";
      return data;
    }

    function crmNotes(d) {
      return [
        `Type: ${type === "enroll" ? "Enrollment" : "Free demo request"}`,
        d.child_name ? `Child: ${d.child_name}` : "",
        `Course: ${d.course || "Free Demo"}`,
        d.mode ? `Class type: ${d.mode}` : "",
        d.age ? `Age: ${d.age}` : "",
        d.experience ? `Level: ${d.experience}` : "",
        d.country ? `Country: ${d.country}` : "",
        d.preferred_time ? `Preferred time: ${d.preferred_time}` : "",
        d.days ? `Preferred days: ${d.days}` : "",
        d.timezone ? `Time zone: ${d.timezone}` : "",
        d.email ? "" : "Email: not given",
        `Marketing consent: ${d.marketing_consent}`,
        d.page ? `Page: ${d.page}` : "",
        d.landing_url ? `Landing: ${d.landing_url}` : "",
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
      const isEnroll = type === "enroll";
      const payload = {
        _subject: isEnroll ? `New enrollment: ${d.course} — ${d.child_name} (${d.name})` : `New enquiry: Free Demo — ${d.name} (child: ${d.child_name})`,
        _template: "table",
        "Form": isEnroll ? "Student enrollment" : "Free demo request",
        "Parent name": d.name,
        "WhatsApp": d.phone_e164,
        "Email": d.email || "(not given)",
        [isEnroll ? "Student name" : "Child's name"]: d.child_name,
        "Age": d.age,
        "Chess level": d.experience,
        "Country": d.country,
        "Course": d.course || "Free Demo",
        "Class type": d.mode || "",
        "Preferred days": d.days || "",
        "Preferred time": d.preferred_time || "",
        "Time zone": d.timezone || "",
        "Marketing consent": d.marketing_consent,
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
      const text = type === "enroll"
        ? `Hi Darklight Chess Academy! I'm ${who}. I'd like to enrol ${d.child_name} (${d.age}) in "${d.course}".`
        : `Hi Darklight Chess Academy! I'm ${who}. I'd like to book a free chess demo for ${d.child_name} (${d.age}, ${d.experience}${d.mode ? `, ${d.mode}` : ""}).`;
      return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
    }

    function setBusy(busy) {
      inFlight = busy;
      submitBtn.disabled = busy;
      submitBtn.classList.toggle("is-loading", busy);
      form.setAttribute("aria-busy", String(busy));
      const label = submitBtn.querySelector(".lf-submit-label");
      if (busy) { submitBtn.dataset.label = label.textContent; label.textContent = "Sending…"; }
      else if (submitBtn.dataset.label) label.textContent = submitBtn.dataset.label;
    }

    function showSuccess(d, waLink) {
      const isEnroll = type === "enroll";
      successBox.innerHTML =
        `<span class="lf-success-icon" aria-hidden="true">✓</span>` +
        `<p class="lf-title" role="heading" aria-level="2">Thank you, ${escapeHtml(d.name)}!</p>` +
        `<p>${isEnroll
          ? `We've received ${escapeHtml(d.child_name)}'s enrolment request. We'll confirm the batch, schedule and fees on WhatsApp within 24 hours.`
          : `We've received your request for ${escapeHtml(d.child_name)}'s free demo. Our team will contact you on WhatsApp to schedule it, usually within 24 hours.`}</p>` +
        `<a class="lf-wa" href="${waLink}" target="_blank" rel="noopener" data-whatsapp="form-success">Want a faster reply? Message us on WhatsApp</a>` +
        (isEnroll ? "" : `<p class="lf-success-alt">Already decided? <a href="/enrol/">Go straight to enrolment →</a></p>`);
      body.hidden = true;
      successBox.hidden = false;
      successBox.focus({ preventScroll: true });
      successBox.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
    }

    /* ---------- Submit ---------- */
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (inFlight) return; // double-click / double Enter

      const fields = checkables();
      fields.forEach((f) => { f.dataset.touched = "1"; });
      const results = fields.map((f) => [f, validate(f)]);
      const firstBad = results.find(([, ok]) => !ok);
      if (firstBad) {
        const count = results.filter(([, ok]) => !ok).length;
        statusBox.className = "lf-status fail";
        statusBox.textContent = count === 1 ? "Please check the highlighted field." : `Please check the ${count} highlighted fields.`;
        const el = firstBad[0];
        const focusEl = el.tagName === "FIELDSET" ? el.querySelector("input") : el === countrySel && combo ? combo.input : el;
        focusEl.focus();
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
      const sig = [type, data.name, data.phone_e164, data.child_name, data.course].join("|").toLowerCase();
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
        log.push({ ...data, form: type });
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
            lead_type: type,
            lead_course: data.course || "Free Demo",
            lead_mode: data.mode || "",
            lead_country: data.country || "",
            lead_timezone: data.timezone || "",
            lead_age: data.age,
            lead_level: data.experience || "",
            lead_marketing_consent: data.marketing_consent,
            lead_page: data.page,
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

  /* ---------- Searchable country combobox (ARIA 1.2 combobox + listbox) ---------- */
  // Upgrades the native <select data-combobox>. The select stays in the form
  // (hidden) and remains the submitted value.
  let comboSeq = 0;
  function enhanceCountry(select, onPick) {
    const id = select.id;
    const listId = `${id}List`;
    const opts = [...select.options].filter((o) => o.value).map((o) => ({ value: o.value, flag: o.dataset.flag || "", pinned: o.parentElement.label === "Popular" }));
    const wrap = document.createElement("div");
    wrap.className = "lf-combo";
    const input = document.createElement("input");
    input.type = "text";
    input.id = id; // the <label for> now points at the text box
    select.id = `${id}Native`;
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-controls", listId);
    input.setAttribute("aria-required", "true");
    input.setAttribute("aria-describedby", select.getAttribute("aria-describedby") || "");
    input.autocomplete = "off";
    input.placeholder = "Search country";
    const list = document.createElement("ul");
    list.id = listId;
    list.className = "lf-combo-list";
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", "Countries");
    list.hidden = true;
    const caret = document.createElement("span");
    caret.className = "lf-combo-caret";
    caret.setAttribute("aria-hidden", "true");
    wrap.append(input, caret, list);
    select.after(wrap);
    select.hidden = true;
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");

    const seq = ++comboSeq;
    let shown = [];
    let active = -1;

    function render(filter) {
      const q = (filter || "").trim().toLowerCase();
      shown = q
        ? opts.filter((o) => o.value.toLowerCase().startsWith(q)).concat(opts.filter((o) => !o.value.toLowerCase().startsWith(q) && o.value.toLowerCase().includes(q)))
        : opts;
      list.innerHTML = "";
      shown.forEach((o, i) => {
        const li = document.createElement("li");
        li.id = `lfc${seq}-${i}`;
        li.setAttribute("role", "option");
        li.setAttribute("aria-selected", String(o.value === select.value));
        if (!q && i > 0 && opts[i - 1].pinned && !o.pinned) li.className = "lf-combo-sep";
        li.innerHTML = `<span class="lf-flag" aria-hidden="true">${o.flag}</span>${escapeHtml(o.value)}`;
        li.addEventListener("mousedown", (e) => { e.preventDefault(); pick(o.value); close(); });
        list.appendChild(li);
      });
      if (!shown.length) {
        const li = document.createElement("li");
        li.className = "lf-combo-empty";
        li.textContent = "No match. Try another spelling or choose “Other”.";
        list.appendChild(li);
      }
      setActive(q && shown.length ? 0 : shown.findIndex((o) => o.value === select.value));
    }
    function setActive(i) {
      active = i;
      [...list.children].forEach((li, j) => li.classList.toggle("active", j === i));
      if (i >= 0 && list.children[i]) {
        input.setAttribute("aria-activedescendant", list.children[i].id);
        list.children[i].scrollIntoView({ block: "nearest" });
      } else input.removeAttribute("aria-activedescendant");
    }
    function open() {
      if (!list.hidden) return;
      render(input.value === select.value ? "" : input.value);
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
    }
    function close() {
      list.hidden = true;
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
    }
    function set(value) {
      select.value = value || "";
      input.value = select.value;
    }
    function pick(value) {
      set(value);
      select.dispatchEvent(new Event("change", { bubbles: true }));
      onPick();
    }
    // Leaving the field: accept an exact (case-insensitive) match, else restore.
    function commit() {
      const typed = input.value.trim().toLowerCase();
      if (!typed) { if (select.value) pick(""); return; }
      const exact = opts.find((o) => o.value.toLowerCase() === typed);
      if (exact) { if (exact.value !== select.value) pick(exact.value); else input.value = exact.value; }
      else input.value = select.value;
    }

    input.addEventListener("focus", () => { if (!select.value) open(); });
    input.addEventListener("click", open);
    input.addEventListener("input", () => { list.hidden = false; input.setAttribute("aria-expanded", "true"); render(input.value); });
    input.addEventListener("keydown", (e) => {
      const isOpen = !list.hidden;
      if (e.key === "ArrowDown") { e.preventDefault(); if (!isOpen) open(); else setActive(Math.min(active + 1, shown.length - 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (isOpen) setActive(Math.max(active - 1, 0)); }
      else if (e.key === "Enter") { if (isOpen && active >= 0 && shown[active]) { e.preventDefault(); pick(shown[active].value); close(); } }
      else if (e.key === "Escape") { if (isOpen) { e.preventDefault(); close(); input.value = select.value; } }
      else if (e.key === "Tab") { if (isOpen && active >= 0 && shown[active] && input.value && input.value !== select.value) pick(shown[active].value); close(); }
    });
    input.addEventListener("blur", () => { close(); commit(); });
    caret.addEventListener("mousedown", (e) => { e.preventDefault(); input.focus(); list.hidden ? open() : close(); });

    input.value = select.value;
    return { input, set };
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
