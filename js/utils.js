// =========================================================================
// js/utils.js — Validators, API Helpers & Edited-Field Badge Tracker
// =========================================================================

const OTHER_VAL = "__OTHER__";
const MINOR_WORDS = new Set([
  "a", "an", "the", "and", "but", "for", "nor", "or", "so", "yet",
  "as", "at", "by", "in", "of", "off", "on", "per", "to", "up", "via", "with"
]);
const DUMMY_PENS = new Set(["000000", "111111", "222222", "123456", "654321", "0000000", "1111111", "1234567", "7654321"]);

const cleanSpaces = s => (s || "").replace(/\s+/g, " ").trim();
const escapeHtml = s => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function extractCourseName(c) {
  if (!c) return "";
  if (typeof c === "object" && c.name) return String(c.name).trim();
  const s = String(c).trim();
  const m = s.match(/name=([^,}]+)/);
  return m ? m[1].trim() : s;
}

function toSmartTitleCase(str, isPersonName = false) {
  const cleaned = cleanSpaces(str);
  if (!cleaned) return "";
  const words = cleaned.split(" ");
  return words.map((word, idx) => {
    if (/^[A-Z0-9&().,/-]{2,}$/.test(word) && /[A-Z]{2,}/.test(word)) return word;
    const prev = idx > 0 ? words[idx - 1] : "";
    const isEdge = idx === 0 || idx === words.length - 1 || /[:/(\[]$/.test(prev);
    return word.split("-").map((seg, sIdx) => {
      const lower = seg.toLowerCase();
      if (!isPersonName && !isEdge && sIdx === 0 && MINOR_WORDS.has(lower)) return lower;
      return seg.split(".").map(p => p ? p.charAt(0).toUpperCase() + p.slice(1).toLowerCase() : "").join(".");
    }).join("-");
  }).join(" ");
}

function sanitizeMobile(val) {
  let d = (val || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
}

// Strict Format Validators
const isValidMobile = v => /^[6-9]\d{9}$/.test(sanitizeMobile(v));
const isValidPhone = v => isValidMobile(v) || /^0\d{2,4}-?\d{6,8}$/.test(cleanSpaces(v));
const isValidName = v => /^[A-Za-z.\s]{2,}$/.test(cleanSpaces(v));
const isValidEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanSpaces(v));
const isValidPen = v => /^\d{6,7}$/.test(v) && !DUMMY_PENS.has(v) && !/^(\d)\1+$/.test(v);
const isValidKeralaCoord = (lat, lng) => !isNaN(lat) && !isNaN(lng) && lat >= 8.0 && lat <= 13.0 && lng >= 74.5 && lng <= 77.8;

const isValidKeralaPin = v => /^(67|68|69)\d{4}$/.test(cleanSpaces(v));
const isValidSchoolCode = v => /^9\d{5}$/.test(cleanSpaces(v));
const isValidUdiseCode = v => /^32\d{9}$/.test(cleanSpaces(v));
const isValidDdoCode = v => /^\d{10}$/.test(cleanSpaces(v));
const isValidMalayalam = v => /[\u0D00-\u0D7F]/.test(cleanSpaces(v)) && !/[A-Za-z]/.test(cleanSpaces(v));

const getTodayISO = () => new Date().toISOString().split("T")[0];
const getMaxRetISO = () => { const d = new Date(); d.setFullYear(d.getFullYear() + 40); return d.toISOString().split("T")[0]; };

function populateSelect(el, items, includeOther = true, placeholder = "-- Select --") {
  const prev = el.value;
  el.innerHTML = `<option value="">${placeholder}</option>`;
  items.forEach(item => {
    const val = typeof item === "string" ? item : (item.label || item.name);
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = val;
    el.appendChild(opt);
  });
  if (includeOther) {
    const opt = document.createElement("option");
    opt.value = OTHER_VAL;
    opt.textContent = "Other (Enter Manually)";
    el.appendChild(opt);
  }
  if (prev && [...el.options].some(o => o.value === prev)) el.value = prev;
}

function getSelOrOther(sel, otherInp) {
  return sel.value === OTHER_VAL ? toSmartTitleCase(otherInp.value) : sel.value;
}

function setSelVal(sel, otherInp, wrap, val) {
  if (!val) { sel.value = ""; if (otherInp) otherInp.value = ""; if (wrap) wrap.classList.remove("show"); return; }
  if ([...sel.options].some(o => o.value === val)) {
    sel.value = val; if (otherInp) otherInp.value = ""; if (wrap) wrap.classList.remove("show");
  } else {
    sel.value = OTHER_VAL; if (otherInp) otherInp.value = val; if (wrap) wrap.classList.add("show");
  }
}

function showAlert(boxId, msg, type = "error") {
  const el = document.getElementById(boxId);
  el.textContent = msg;
  el.className = `banner show ${type}`;
  el.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function hideAlert(boxId) { document.getElementById(boxId).className = "banner"; }

// Live India Post API: PIN Code -> Post Office list
async function fetchPostOfficesByPin(pin) {
  if (!isValidKeralaPin(pin)) return [];
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
    const data = await res.json();
    if (Array.isArray(data) && data[0]?.Status === "Success" && Array.isArray(data[0].PostOffice)) {
      return [...new Set(data[0].PostOffice.map(po => po.Name))].sort();
    }
  } catch (e) {
    console.warn("India Post API unreachable, falling back to manual entry.");
  }
  return [];
}

// OpenStreetMap Nominatim: Local Body -> Auto-Zoom Coordinates
async function geocodeLocalBody(localBody, taluk, district) {
  const queries = [
    `${localBody}, ${taluk}, ${district}, Kerala, India`,
    `${taluk}, ${district}, Kerala, India`
  ];
  for (let i = 0; i < queries.length; i++) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(queries[i])}`;
      const res = await fetch(url);
      const hits = await res.json();
      if (hits && hits.length > 0) {
        const lat = parseFloat(hits[0].lat);
        const lng = parseFloat(hits[0].lon);
        if (isValidKeralaCoord(lat, lng)) {
          return { lat, lng, zoom: i === 0 ? 14 : 12 };
        }
      }
    } catch (e) { /* try fallback */ }
  }
  return null;
}

// Edited-Field Badge Tracker for Reverification
const EditTracker = {
  original: null,
  capture(fieldIds) {
    this.original = {};
    fieldIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) this.original[id] = cleanSpaces(el.value);
      this.setBadge(id, false);
    });
  },
  check(id) {
    if (!this.original || !(id in this.original)) return;
    const el = document.getElementById(id);
    if (!el) return;
    const changed = cleanSpaces(el.value) !== this.original[id];
    this.setBadge(id, changed);
  },
  setBadge(id, show) {
    const lbl = document.querySelector(`label[for="${id}"]`);
    if (!lbl) return;
    let badge = lbl.querySelector(".edited-badge");
    if (show && !badge) {
      badge = document.createElement("span");
      badge.className = "edited-badge";
      badge.textContent = "Edited";
      lbl.appendChild(badge);
    } else if (!show && badge) {
      badge.remove();
    }
  },
  clear() {
    if (this.original) Object.keys(this.original).forEach(id => this.setBadge(id, false));
    this.original = null;
  }
};

// Pre-Submission Summary Modal Controller
let modalConfirmHandler = null;
function openSummaryModal(title, html, confirmLabel, onConfirm) {
  document.getElementById("summaryModalTitle").textContent = title;
  document.getElementById("summaryModalBody").innerHTML = html;
  document.getElementById("summaryConfirmBtn").textContent = confirmLabel;
  modalConfirmHandler = onConfirm;
  document.getElementById("summaryModal").classList.add("open");
}
function closeSummaryModal() {
  document.getElementById("summaryModal").classList.remove("open");
  modalConfirmHandler = null;
}

// =========================================================================
// INSTANT INLINE FIELD VALIDATION HELPERS
// =========================================================================
function setFieldFeedback(inputEl, message, type = "error") {
  if (!inputEl) return;
  const field = inputEl.closest(".field") || inputEl.parentElement;
  let fb = field.querySelector(".field-feedback");
  if (!message) {
    inputEl.classList.remove("input-invalid", "input-warn");
    if (fb) fb.remove();
    return;
  }
  inputEl.classList.toggle("input-invalid", type === "error");
  inputEl.classList.toggle("input-warn", type === "warn");
  if (!fb) {
    fb = document.createElement("div");
    fb.className = "field-feedback";
    field.appendChild(fb);
  }
  fb.className = `field-feedback ${type}`;
  fb.textContent = message;
}

function clearFieldFeedback(inputEl) {
  setFieldFeedback(inputEl, "");
}
