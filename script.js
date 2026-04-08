/* CURSOR */
if (window.matchMedia("(pointer:fine)").matches) {
  const cur = document.getElementById("cursor"),
    ring = document.getElementById("cursorRing");
  let mx = 0,
    my = 0,
    rx = 0,
    ry = 0;
  document.addEventListener("mousemove", e => {
    mx = e.clientX;
    my = e.clientY;
    cur.style.cssText = `left:${mx}px;top:${my}px`;
  });
  (function tick() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.cssText = `left:${rx}px;top:${ry}px`;
    requestAnimationFrame(tick);
  })();
}

/* NAV */
window.addEventListener("scroll", () =>
  document.getElementById("nav").classList.toggle("scrolled", scrollY > 50)
);

/* HAMBURGER */
const ham = document.getElementById("hamburger"),
  mob = document.getElementById("mobileNav");
ham.addEventListener("click", () => {
  const o = ham.classList.toggle("open");
  mob.classList.toggle("open", o);
  document.body.style.overflow = o ? "hidden" : "";
});
function closeNav() {
  ham.classList.remove("open");
  mob.classList.remove("open");
  document.body.style.overflow = "";
}

/* SMOOTH SCROLL */
function scrollTo(id) {
  document.getElementById(id).scrollIntoView({ behavior: "smooth" });
}

/* ═══════════════════════════════════════════════════════════
   CANDEUR ETERNIA - CRM INTEGRATION
   Handles: Google Sheets + Salesforce
═══════════════════════════════════════════════════════════ */

const CRM = {
  // ── Salesforce Configuration ──────────────────────────
  SF_OID: "00DdN00000gSniL", // Get from Salesforce Setup
  SF_ENDPOINT: "https://webto.salesforce.com/servlet/servlet.WebToLead?encoding=UTF-8",
  SF_LEAD_SRC: "Website",
  SF_ENABLED: true, // Set to true after configuring

  // ── Google Sheets Configuration ───────────────────────
  GS_URL:
    "https://script.google.com/macros/s/AKfycbwTyklyOaBWDY1P4DFP7XpH0D6IcadNbQoBp6CTnVhWAPkIAXfV6IEtwNWnVDGIlHjL-g/exec", // Deploy URL from Apps Script
  GS_ENABLED: true, // Set to true after deploying Apps Script
};

async function submitLead(data) {
  const promises = [];

  // Generate timestamp
  const now = new Date();
  const timestamp = now.toISOString();
  const dateStr = now.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Kolkata",
  });
  const timeStr = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });

  /* 1. GOOGLE SHEETS ─────────────────────────────── */
  if (CRM.GS_ENABLED && CRM.GS_URL && !CRM.GS_URL.includes("YOUR_")) {
    promises.push(
      fetch(CRM.GS_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timestamp: timestamp,
          source: data.source,
          firstName: data.firstName,
          lastName: data.lastName || "",
          phone: data.phone,
          email: data.email || "",
          config: data.config || "",
          budget: data.budget || "",
          consent: data.consent ? "yes" : "yes",
        }),
      }).catch(err => console.warn("Sheets error:", err))
    );
  }

  /* 2. SALESFORCE WEB-TO-LEAD ────────────────────── */
  if (CRM.SF_ENABLED && CRM.SF_OID && !CRM.SF_OID.includes("YOUR_")) {
    const form = document.createElement("form");
    form.action = CRM.SF_ENDPOINT;
    form.method = "POST";
    form.target = "sf_iframe";
    form.style.display = "none";

    const fields = {
      oid: CRM.SF_OID,
      retURL: window.location.href,

      lead_source: "Candeur Eternia Website",

      first_name: data.firstName,
      last_name: data.lastName || data.firstName || "Website User",

      phone: data.phone,
      email: data.email || "",

      company: "Candeur Eternia Lead",

      // ✅ PROJECT FIELD (FIXED)
      "00DdN00000gSniL": "Eternia",

      description: `Source: ${data.source}
Submitted: ${dateStr} at ${timeStr} IST`,
    };

    // 🧠 Debug (VERY useful)
    console.log("SF Payload:", fields);

    Object.entries(fields).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        const inp = document.createElement("input");
        inp.type = "hidden";
        inp.name = k;
        inp.value = v;
        form.appendChild(inp);
      }
    });

    // iframe
    let sfIframe = document.getElementById("sf_iframe");
    if (!sfIframe) {
      sfIframe = document.createElement("iframe");
      sfIframe.name = "sf_iframe";
      sfIframe.id = "sf_iframe";
      sfIframe.style.display = "none";
      document.body.appendChild(sfIframe);
    }

    document.body.appendChild(form);
    form.submit();

    console.log("✅ Salesforce Lead Submitted");

    setTimeout(() => {
      form.remove();
    }, 3000);
  }

  // Console log if not configured
  if (!CRM.GS_ENABLED && !CRM.SF_ENABLED) {
    console.log("📋 Lead captured:", {
      ...data,
      timestamp,
      date: dateStr,
      time: timeStr,
    });
  }

  await Promise.allSettled(promises);
}
/* ─────────────────────────────────────────────────────
   Loading Helper
───────────────────────────────────────────────────── */
function setLoading(btn, loading) {
  if (!btn) return;
  if (loading) {
    btn.dataset.originalText = btn.textContent;
    btn.textContent = "Submitting...";
    btn.disabled = true;
    btn.style.opacity = "0.6";
  } else {
    btn.textContent = btn.dataset.originalText || "Submit";
    btn.disabled = false;
    btn.style.opacity = "1";
  }
}

// ═══════════════════════════════════════════════════════════
//    FORM 1: BROCHURE DOWNLOAD FORM
// ═══════════════════════════════════════════════════════════
async function submitBrochure(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  if (btn) setLoading(btn, true);

  const data = {
    source: "Brochure Download",
    firstName: document.getElementById("bName").value.trim(),
    lastName: document.getElementById("bLastName")?.value.trim() || "",
    phone: document.getElementById("bPhone").value.trim(),
    email: document.getElementById("bEmail").value.trim(),
    config: document.getElementById("bConfig").value,
    budget: document.getElementById("bBudget").value,
    consent: document.getElementById("bConsent").checked ? "Yes" : "No",
  };

  await submitLead(data);
  if (btn) setLoading(btn, false);

  // Generate and download PDF
  generateBrochurePDF();

  // Show success message
  // alert("✓ Brochure downloaded! Check your downloads folder.");
  setTimeout(() => {
    window.location.href = "thankyou.html";
  }, 500);
  // Re-check the consent box after reset
  document.getElementById("bConsent").checked = true;
  function generateBrochurePDF() {
    const link = document.createElement("a");
    link.href = "images/logo.png";
    link.download = "Candeur-Eternia-Brochure.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
/* ═══════════════════════════════════════════════════════════
   FORM 2: POPUP ENQUIRY FORM
═══════════════════════════════════════════════════════════ */
async function submitPopup(e) {
  e.preventDefault();
  const btn = document.getElementById("popupSubmitBtn");
  if (btn) setLoading(btn, true);

  const data = {
    source: "Enquiry Popup",
    firstName: document.getElementById("p_fname").value.trim(),
    lastName: document.getElementById("p_lname").value.trim(),
    phone: document.getElementById("p_phone").value.trim(),
    email: document.getElementById("p_email").value.trim(),
    config: document.getElementById("p_config").value,
    budget: document.getElementById("p_budget").value,
    consent: document.getElementById("p_consent").checked ? "Yes" : "No",
  };

  await submitLead(data);
  if (btn) setLoading(btn, false);

  // Show success state
  setTimeout(() => {
    window.location.href = "thankyou.html";
  }, 500);
}

/* ═══════════════════════════════════════════════════════════
   FORM 3: FOOTER ENQUIRY FORM
═══════════════════════════════════════════════════════════ */
async function submitFooterEnquiry(e) {
  e.preventDefault();
  const btn = document.getElementById("footerSubmitBtn");
  if (btn) setLoading(btn, true);

  const fullName = document.getElementById("f_name").value.trim();
  const nameParts = fullName.split(" ");
  const firstName = nameParts[0] || "";
  const lastName = nameParts.slice(1).join(" ") || "";

  const data = {
    source: "Footer Enquiry Form",
    firstName: firstName,
    lastName: lastName,
    phone: document.getElementById("f_phone").value.trim(),
    email: document.getElementById("f_email").value.trim(),
    config: document.getElementById("f_config").value,
    budget: document.getElementById("f_budget").value,
    consent: document.getElementById("f_consent").checked ? "Yes" : "No",
  };

  await submitLead(data);
  if (btn) setLoading(btn, false);

  setTimeout(() => {
    window.location.href = "thankyou.html";
  }, 500);
}

/* ─────────────────────────────────────────────────────
   PDF Generation (placeholder - implement your PDF logic)
───────────────────────────────────────────────────── */

/* POPUP */
const ov = document.getElementById("popup");
function openPopup() {
  ov.classList.add("active");
  document.body.style.overflow = "hidden";
  document.getElementById("popupFormWrap").style.display = "";
  document.getElementById("popupSuccess").classList.remove("show");
}
function closePopup() {
  ov.classList.remove("active");
  document.body.style.overflow = "";
}
document.getElementById("popupClose").onclick = closePopup;
ov.addEventListener("click", e => {
  if (e.target === ov) closePopup();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    closePopup();
    closeBrochurePopup();
  }
});

async function submitPopup(e) {
  e.preventDefault();
  const btn = document.getElementById("popupSubmitBtn");
  setLoading(btn, true);

  const data = {
    source: "Enquiry Popup",
    firstName: document.getElementById("p_fname").value.trim(),
    lastName: document.getElementById("p_lname").value.trim(),
    phone: document.getElementById("p_phone").value.trim(),
    email: document.getElementById("p_email").value.trim(),
    config: document.getElementById("p_config").value,
    budget: document.getElementById("p_budget").value,
  };

  await submitLead(data);
  setLoading(btn, false);

  window.location.href = "thankyou.html";
}

/* INLINE ENQUIRY */
async function submitInlineEnquiry(e) {
  e.preventDefault();
  const btn = document.getElementById("inlineSubmitBtn");
  setLoading(btn, true);

  const data = {
    source: "Inline Enquiry Section",
    firstName: document.getElementById("ie_fname").value.trim(),
    lastName: document.getElementById("ie_lname").value.trim(),
    phone: document.getElementById("ie_phone").value.trim(),
    email: document.getElementById("ie_email").value.trim(),
    config: document.getElementById("ie_config").value,
    budget: document.getElementById("ie_budget").value,
  };

  await submitLead(data);
  setLoading(btn, false);

  window.location.href = "thankyou.html";
}

/* FLOOR PLAN TAB SWITCHING */
function switchPlan(e, id) {
  // deactivate all tabs & panels
  document.querySelectorAll(".fp-tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".fp-panel").forEach(p => {
    p.classList.remove("active");
  });
  // activate clicked
  e.target.classList.add("active");
  const panel = document.getElementById(id);
  panel.classList.add("active");
  // reset any zoom on image wraps

  // re-trigger reveal
  setTimeout(() => panel.classList.add("visible"), 50);
}

/* Auto-popup after 7s (once per session) */
/* Auto-popup AFTER user scrolls past hero (once per session) */

const heroSection = document.getElementById("hero");

function checkPopupOnScroll() {
  if (!heroSection || sessionStorage.getItem("pShown")) return;

  const heroBottom = heroSection.getBoundingClientRect().bottom;

  // If hero is out of view (scrolled past)
  if (heroBottom < window.innerHeight * 0.3) {
    setTimeout(() => {
      openPopup();
      sessionStorage.setItem("pShown", "1");
    }, 2000);
  }
}

// Listen for scroll
window.addEventListener("scroll", checkPopupOnScroll);

/* SCROLL REVEAL */
document.querySelectorAll(".reveal").forEach(el => {
  new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) el.classList.add("visible");
    },
    { threshold: 0.1 }
  ).observe(el);
});

/* ════════════════════════════════
   BROCHURE POPUP + PDF GENERATION
════════════════════════════════ */
const bOv = document.getElementById("brochurePopup");

function openBrochurePopup() {
  bOv.classList.add("active");
  document.body.style.overflow = "hidden";
  document.getElementById("brochureFormWrap").style.display = "";
  document.getElementById("brochureSuccess").classList.remove("show");
}
function closeBrochurePopup() {
  bOv.classList.remove("active");
  document.body.style.overflow = "";
}
document.getElementById("brochureClose").onclick = closeBrochurePopup;
bOv.addEventListener("click", e => {
  if (e.target === bOv) closeBrochurePopup();
});

document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll(".spec-card");

  cards.forEach(card => {
    const header = card.querySelector(".spec-header");
    const content = card.querySelector(".spec-content");

    // start closed
    content.style.height = "0px";

    header.addEventListener("click", () => {
      const opened = card.classList.contains("active");

      // close all
      cards.forEach(c => {
        c.classList.remove("active");
        c.querySelector(".spec-content").style.height = "0px";
      });

      // open clicked
      if (!opened) {
        card.classList.add("active");
        content.style.height = content.scrollHeight + "px";
      }
    });
  });
});
// Show specific progress update
function showProgress(monthId) {
  // Hide all updates
  document.querySelectorAll(".progress-update").forEach(update => {
    update.classList.remove("active");
  });

  // Remove active from all nav buttons
  document.querySelectorAll(".timeline-nav-btn").forEach(btn => {
    btn.classList.remove("active");
  });

  // Show selected update
  const selectedUpdate = document.getElementById(monthId);
  if (selectedUpdate) {
    selectedUpdate.classList.add("active");
  }

  // Activate clicked button
  event.target.classList.add("active");

  // Smooth scroll to updates
  document.querySelector(".progress-timeline").scrollIntoView({
    behavior: "smooth",
    block: "nearest",
  });
}

// Open gallery modal (you can implement a lightbox here)
function openGalleryModal(monthId) {
  alert(
    "Gallery modal for " +
      monthId +
      " would open here. You can integrate a lightbox library like Lightbox2 or PhotoSwipe."
  );
}
// Footer enquiry form submission
async function submitFooterEnquiry(e) {
  e.preventDefault();
  const btn = document.getElementById("footerSubmitBtn");
  if (btn) setLoading(btn, true);

  const data = {
    source: "Footer Enquiry Form",
    firstName: document.getElementById("f_name").value.trim(),
    lastName: "",
    phone: document.getElementById("f_phone").value.trim(),
    email: document.getElementById("f_email").value.trim(),
    config: "",
    budget: document.getElementById("f_budget").value,
  };

  await submitLead(data);
  if (btn) setLoading(btn, false);

  window.location.href = "thankyou.html";
}
// Toggle FAQ accordion
function toggleFaq(button) {
  const faqItem = button.closest(".faq-item");
  const wasActive = faqItem.classList.contains("active");

  // Close all FAQs
  document.querySelectorAll(".faq-item").forEach(item => {
    item.classList.remove("active");
  });

  // Open clicked FAQ if it wasn't active
  if (!wasActive) {
    faqItem.classList.add("active");
  }
}

// Auto-open first FAQ in each category on load
document.addEventListener("DOMContentLoaded", () => {
  const firstFaqs = document.querySelectorAll(".faq-category .faq-item:first-child");
  firstFaqs.forEach(faq => {
    faq.classList.add("active");
  });
});
var lbImgs = [],
  lbIdx = 0;

function switchBhk(id, btn) {
  document.querySelectorAll(".fp-bhk-tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".fp-panel").forEach(p => p.classList.remove("active"));
  btn.classList.add("active");
  document.getElementById("panel-" + id).classList.add("active");
}

function switchType(bhk, type, btn) {
  var panel = document.getElementById("panel-" + bhk);
  panel.querySelectorAll(".fp-type-btn").forEach(b => b.classList.remove("active"));
  panel.querySelectorAll(".fp-type-panel").forEach(p => p.classList.remove("active"));
  btn.classList.add("active");
  document.getElementById("tp-" + bhk + "-" + type).classList.add("active");
}

function openLb(card) {
  var grid = card.closest(".fp-type-panel");
  var cards = Array.from(grid.querySelectorAll(".fp-img-card"));
  lbImgs = cards.map(c => ({ src: c.querySelector("img").src, alt: c.querySelector("img").alt }));
  lbIdx = cards.indexOf(card);
  showLb();
  document.getElementById("fpLb").classList.add("open");
}

function showLb() {
  document.getElementById("fpLbImg").src = lbImgs[lbIdx].src;
  document.getElementById("fpLbLabel").textContent = lbImgs[lbIdx].alt;
}

function navLb(dir) {
  lbIdx = (lbIdx + dir + lbImgs.length) % lbImgs.length;
  showLb();
}

function closeLb() {
  document.getElementById("fpLb").classList.remove("open");
}

document.addEventListener("keydown", function (e) {
  var lb = document.getElementById("fpLb");
  if (!lb.classList.contains("open")) return;
  if (e.key === "Escape") closeLb();
  if (e.key === "ArrowLeft") navLb(-1);
  if (e.key === "ArrowRight") navLb(1);
});
(function () {
  const track = document.getElementById("galleryTrack");
  const prevBtn = document.getElementById("galleryPrev");
  const nextBtn = document.getElementById("galleryNext");
  const dotsEl = document.getElementById("carouselDots");
  const items = track.querySelectorAll(".gallery-item");

  const visibleCount = () => (window.innerWidth <= 480 ? 1 : window.innerWidth <= 768 ? 2 : 3);
  const totalItems = items.length;
  let current = 0;

  /* ── Build dots ── */
  function buildDots() {
    dotsEl.innerHTML = "";
    const steps = totalItems - visibleCount() + 1;
    for (let i = 0; i < steps; i++) {
      const dot = document.createElement("span");
      dot.className = "carousel-dot" + (i === current ? " active" : "");
      dot.addEventListener("click", () => goTo(i));
      dotsEl.appendChild(dot);
    }
  }

  /* ── Move to index ── */
  function goTo(index) {
    const maxIndex = totalItems - visibleCount();
    current = Math.max(0, Math.min(index, maxIndex));

    // item width + gap
    const itemEl = items[0];
    const gap = 14;
    const itemW = itemEl.getBoundingClientRect().width;
    const offset = current * (itemW + gap);

    track.style.transform = `translateX(-${offset}px)`;

    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === maxIndex;

    // update dots
    dotsEl.querySelectorAll(".carousel-dot").forEach((d, i) => {
      d.classList.toggle("active", i === current);
    });
  }

  prevBtn.addEventListener("click", () => goTo(current - 1));
  nextBtn.addEventListener("click", () => goTo(current + 1));

  window.addEventListener("resize", () => {
    buildDots();
    goTo(current);
  });

  buildDots();
  goTo(0);
})();

/* ── Lightbox ── */
function openLightbox(src, caption) {
  document.getElementById("lightbox-img").src = src;
  document.getElementById("lightbox-caption").textContent = caption;
  document.getElementById("lightbox").classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  document.getElementById("lightbox").classList.remove("active");
  document.body.style.overflow = "";
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeLightbox();
});

/* ══════════════════════════════════════════════════════════════
   WAVE LINES BACKGROUND SYSTEM
   Paste at the TOP of script.js  OR  add as a separate <script>
   just before </body>
   ══════════════════════════════════════════════════════════════ */

(function initWaveLines() {
  /* ── Config ───────────────────────────────────── */
  const LINES = [
    /* Each line: amplitude, vertical offset from bottom (vh),
       period multiplier, speed (s), opacity, stroke-width, color */
    { amp: 22, yBase: 6, period: 1.0, speed: 28, opacity: 0.2, sw: 0.8, color: "201,169,110" },
    { amp: 18, yBase: 11, period: 1.3, speed: 22, opacity: 0.15, sw: 0.6, color: "201,169,110" },
    { amp: 28, yBase: 16, period: 0.8, speed: 34, opacity: 0.12, sw: 0.5, color: "201,169,110" },
    { amp: 14, yBase: 20, period: 1.6, speed: 20, opacity: 0.1, sw: 0.6, color: "255,255,255" },
    { amp: 32, yBase: 25, period: 0.7, speed: 42, opacity: 0.08, sw: 0.4, color: "201,169,110" },
    { amp: 12, yBase: 29, period: 1.9, speed: 18, opacity: 0.09, sw: 0.5, color: "196,69,105" },
    { amp: 24, yBase: 34, period: 1.1, speed: 36, opacity: 0.07, sw: 0.4, color: "201,169,110" },
    { amp: 16, yBase: 38, period: 1.5, speed: 26, opacity: 0.06, sw: 0.35, color: "255,255,255" },
    { amp: 20, yBase: 43, period: 0.9, speed: 30, opacity: 0.07, sw: 0.4, color: "201,169,110" },
    { amp: 10, yBase: 47, period: 2.1, speed: 16, opacity: 0.05, sw: 0.3, color: "196,69,105" },
  ];

  const NS = "http://www.w3.org/2000/svg";
  const W = 2000; // viewBox width (we double it so we can scroll seamlessly)
  const H = window.innerHeight;

  /* ── Build container ──────────────────────────── */
  const container = document.createElement("div");
  container.className = "wave-bg";
  document.body.appendChild(container);

  /* ── Build SVG ────────────────────────────────── */
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W * 2} ${H}`);
  svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
  svg.setAttribute("xmlns", NS);
  container.appendChild(svg);

  /* ── Generate a sinusoidal path string ─────────── */
  function buildPath(cfg, offsetX) {
    const points = [];
    const steps = W * 2 + 4; // enough points for full width
    const step = 4; // px between control points
    const yBase = H - (cfg.yBase / 100) * H; // convert vh → px from top

    for (let x = offsetX; x <= offsetX + steps; x += step) {
      const y = yBase + Math.sin((x / W) * Math.PI * 2 * cfg.period) * cfg.amp;
      points.push(`${x},${y.toFixed(2)}`);
    }
    return "M" + points.join(" L");
  }

  /* ── Create each wave line ───────────────────── */
  LINES.forEach((cfg, i) => {
    /* We draw the path twice side-by-side (0 → 2W) so
       translateX(-50%) = translateX(-W) creates a seamless loop */
    const g = document.createElementNS(NS, "g");
    g.style.animation = `waveDrift ${cfg.speed}s linear infinite`;
    g.style.animationDelay = `${-(i * (cfg.speed / LINES.length)).toFixed(1)}s`;

    /* First copy (x: 0 → 2W) */
    const p1 = document.createElementNS(NS, "path");
    p1.setAttribute("d", buildPath(cfg, 0));
    p1.setAttribute("fill", "none");
    p1.setAttribute("stroke", `rgba(${cfg.color},${cfg.opacity})`);
    p1.setAttribute("stroke-width", cfg.sw);
    p1.setAttribute("stroke-linecap", "round");

    /* Second copy (x: 2W → 4W) — completes the seamless tile */
    const p2 = document.createElementNS(NS, "path");
    p2.setAttribute("d", buildPath(cfg, W * 2));
    p2.setAttribute("fill", "none");
    p2.setAttribute("stroke", `rgba(${cfg.color},${cfg.opacity})`);
    p2.setAttribute("stroke-width", cfg.sw);
    p2.setAttribute("stroke-linecap", "round");

    g.appendChild(p1);
    g.appendChild(p2);
    svg.appendChild(g);
  });

  /* ── Rebuild on resize so lines hit correct vh positions ── */
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      svg.innerHTML = "";
      svg.setAttribute("viewBox", `0 0 ${W * 2} ${window.innerHeight}`);
      LINES.forEach((cfg, i) => {
        const g = document.createElementNS(NS, "g");
        g.style.animation = `waveDrift ${cfg.speed}s linear infinite`;
        g.style.animationDelay = `${-(i * (cfg.speed / LINES.length)).toFixed(1)}s`;
        const p1 = document.createElementNS(NS, "path");
        p1.setAttribute("d", buildPath(cfg, 0));
        p1.setAttribute("fill", "none");
        p1.setAttribute("stroke", `rgba(${cfg.color},${cfg.opacity})`);
        p1.setAttribute("stroke-width", cfg.sw);
        const p2 = document.createElementNS(NS, "path");
        p2.setAttribute("d", buildPath(cfg, W * 2));
        p2.setAttribute("fill", "none");
        p2.setAttribute("stroke", `rgba(${cfg.color},${cfg.opacity})`);
        p2.setAttribute("stroke-width", cfg.sw);
        g.appendChild(p1);
        g.appendChild(p2);
        svg.appendChild(g);
      });
    }, 250);
  });
})();
let activeBhk = "3bhk";
let activeTower = "all";

function switchBhk(type, btn) {
  activeBhk = type;
  document.querySelectorAll(".fp-bhk-tab").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  document.querySelectorAll(".fp-panel").forEach(p => p.classList.remove("active"));
  document.getElementById("panel-" + type).classList.add("active");
  applyTowerFilter();
}

function switchTower(tower, btn) {
  activeTower = tower;
  document.querySelectorAll(".fp-tower-tab").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  applyTowerFilter();
}

function applyTowerFilter() {
  const activePanel = document.getElementById("panel-" + activeBhk);
  const cards = activePanel.querySelectorAll(".fp-img-card");
  let visibleCount = 0;

  cards.forEach(card => {
    const towers = card.dataset.tower.split(",");

    const towerMatch = activeTower === "all" || towers.includes(activeTower);

    if (towerMatch) {
      card.classList.remove("fp-hidden");
      visibleCount++;
    } else {
      card.classList.add("fp-hidden");
    }
  });

  const noResults = document.getElementById("fp-no-results");
  noResults.style.display = visibleCount === 0 ? "block" : "none";
}
// Lightbox logic — place before </body>
const wrap = document.getElementById("masterplanWrap");
const overlay = document.getElementById("masterplanOverlay");
const closeBtn = document.getElementById("overlayClose");

wrap.addEventListener("click", () => overlay.classList.add("active"));
closeBtn.addEventListener("click", e => {
  e.stopPropagation();
  overlay.classList.remove("active");
});
overlay.addEventListener("click", e => {
  if (e.target === overlay) overlay.classList.remove("active");
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") overlay.classList.remove("active");
});
