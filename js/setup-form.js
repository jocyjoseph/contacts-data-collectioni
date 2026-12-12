// =========================================================================
// js/setup-form.js — Institution Setup, Cascading Dropdowns & Map Picker
// =========================================================================

const TRACKED_SETUP_FIELDS = [
  "district", "regionalOffice", "taluk", "localBodyType", "localBodyName",
  "treasury", "pin", "postOffice", "schoolCategory", "schoolGender",
  "udiseCode", "ddoCode", "instName", "placeNameMl", "address1", "address2",
  "primaryPhone", "alternatePhone", "instEmail", "latInput", "lngInput", "campusNote"
];

let leafletMap = null;
let gateMarker = null;
let LOCAL_BODIES_DATA = CONFIG.URBAN_LOCAL_BODIES;

async function loadLocalBodiesData() {
  try {
    const res = await fetch("data/local-bodies.json");
    if (res.ok) {
      LOCAL_BODIES_DATA = await res.json();
      updateLocalBodyDropdown();
    }
  } catch (e) {
    console.warn("Could not load data/local-bodies.json, using built-in urban list.");
  }
}

function initGateMap() {
  leafletMap = L.map("gateMap").setView([10.35, 76.4], 7);
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19, attribution: "Tiles &copy; Esri"
  }).addTo(leafletMap);
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19
  }).addTo(leafletMap);

  leafletMap.on("click", e => setGateCoordinates(e.latlng.lat, e.latlng.lng, false));
}

function setGateCoordinates(lat, lng, panMap = true) {
  const fLat = Number(lat).toFixed(6);
  const fLng = Number(lng).toFixed(6);
  document.getElementById("latInput").value = fLat;
  document.getElementById("lngInput").value = fLng;
  EditTracker.check("latInput");
  EditTracker.check("lngInput");

  if (gateMarker) {
    gateMarker.setLatLng([fLat, fLng]);
  } else if (leafletMap) {
    gateMarker = L.marker([fLat, fLng], { draggable: true }).addTo(leafletMap);
    gateMarker.on("dragend", () => {
      const p = gateMarker.getLatLng();
      setGateCoordinates(p.lat, p.lng, false);
    });
  }

  if (panMap && leafletMap) leafletMap.setView([fLat, fLng], Math.max(leafletMap.getZoom(), 17));

  const link = document.getElementById("verifyMapsLink");
  link.href = `https://www.google.com/maps?q=${fLat},${fLng}`;
  link.style.pointerEvents = "auto";
  link.style.opacity = "1";
  resetSetupCheckbox();
}

function parsePastedLocation(raw) {
  const text = cleanSpaces(raw);
  if (!text) return;
  const m = text.match(/(@|q=)?(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
  if (m) {
    const lat = parseFloat(m[2]), lng = parseFloat(m[3]);
    if (isValidKeralaCoord(lat, lng)) {
      setGateCoordinates(lat, lng, true);
      hideAlert("adminAlert");
    } else {
      showAlert("adminAlert", "Coordinates are outside Kerala (Lat 8.0–13.0, Lng 74.5–77.8).");
    }
  }
}

function handleDeviceGPS() {
  hideAlert("adminAlert");
  if (!navigator.geolocation) return showAlert("adminAlert", "Geolocation is not supported by this browser.");
  const btn = document.getElementById("gpsBtn");
  btn.disabled = true; btn.textContent = "Locating...";

  navigator.geolocation.getCurrentPosition(
    pos => {
      btn.disabled = false; btn.textContent = "Use Device GPS";
      const { latitude, longitude, accuracy } = pos.coords;
      setGateCoordinates(latitude, longitude, true);
      showAlert("adminAlert", `GPS captured (±${Math.round(accuracy)}m). Confirm the pin is on the Main Entrance Gate.`, accuracy > 100 ? "warn" : "success");
    },
    err => {
      btn.disabled = false; btn.textContent = "Use Device GPS";
      showAlert("adminAlert", "Could not get GPS location (" + err.message + ").");
    },
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
  );
}

// 1. Institution Type -> Contextual District, Regional Office & Dynamic Labels
function updateSetupUIByType() {
  const type = document.getElementById("instType").value;
  const isSchool = type === "School";
  const isDir = type === "Directorate";

  document.getElementById("wrapRO").style.display = isDir ? "none" : "flex";
  document.getElementById("wrapSchoolCode").style.display = isSchool ? "flex" : "none";
  document.getElementById("wrapSchoolCategory").style.display = isSchool ? "flex" : "none";
  document.getElementById("wrapSchoolGender").style.display = isSchool ? "flex" : "none";
  document.getElementById("wrapUdise").style.display = isSchool ? "flex" : "none";
  document.getElementById("setupCoursesBlock").style.display = isSchool ? "block" : "none";

  document.getElementById("lblInstName").innerHTML = `Official ${type} Name <span class="req">*</span>`;
  document.getElementById("lblPrimaryPhone").innerHTML = `${type} Phone (Primary) <span class="req">*</span>`;
  document.getElementById("lblInstEmail").innerHTML = `${type} Email <span class="req">*</span>`;

  populateSelect(document.getElementById("regionalOffice"), CONFIG.REGIONAL_OFFICES, false, "-- Select Regional Office --");

  const distSel = document.getElementById("district");
  let distList = CONFIG.DISTRICTS;
  if (type === "Regional Office") {
    distList = CONFIG.DISTRICTS.filter(d => CONFIG.RO_DISTRICTS.includes(d.name));
  } else if (isDir) {
    distList = CONFIG.DISTRICTS.filter(d => d.name === "Thiruvananthapuram");
  }

  populateSelect(distSel, distList, false, "-- Select District --");
  if (isDir) {
    distSel.value = "Thiruvananthapuram";
    distSel.disabled = true;
  } else {
    distSel.disabled = false;
  }
  handleDistrictChange();
  resetSetupCheckbox();
}

// 2. District -> Auto-populate Regional Office, Taluks, Local Bodies, Treasuries & Map Pan
function handleDistrictChange() {
  const distName = document.getElementById("district").value;
  const distObj = CONFIG.DISTRICTS.find(x => x.name === distName);

  if (distObj) {
    document.getElementById("regionalOffice").value = distObj.ro;
  } else {
    document.getElementById("regionalOffice").value = "";
  }

  const taluks = CONFIG.TALUKS_BY_DISTRICT[distName] || [];
  populateSelect(document.getElementById("taluk"), taluks, false, "-- Select Taluk --");
  updateLocalBodyDropdown();
  updateTreasuryDropdown();

  if (distObj && leafletMap && !gateMarker) leafletMap.setView([distObj.lat, distObj.lng], 11);
}

// 2b. District + Local Body Type -> Strict Contextual Local Body Dropdown
function updateLocalBodyDropdown() {
  const dist = document.getElementById("district").value;
  const lbType = document.getElementById("localBodyType").value;
  const sel = document.getElementById("localBodyName");
  if (!sel) return;

  const items = (LOCAL_BODIES_DATA[dist] && LOCAL_BODIES_DATA[dist][lbType]) || [];
  populateSelect(sel, [...items].sort(), true, items.length ? "-- Select Local Body --" : "-- Select Other to Type --");
}

// 3. District + Taluk -> Contextual Treasury Dropdown (Sub-Treasury + Nearest District Treasuries)
function updateTreasuryDropdown() {
  const distName = document.getElementById("district").value;
  const talukName = document.getElementById("taluk").value;
  const sel = document.getElementById("treasury");
  const prev = sel.value;

  sel.innerHTML = `<option value="">-- Select Treasury --</option>`;

  if (talukName) {
    const grpSub = document.createElement("optgroup");
    grpSub.label = `Sub-Treasury (${talukName} Taluk)`;
    const optSub = document.createElement("option");
    optSub.value = `Sub-Treasury, ${talukName}`;
    optSub.textContent = `Sub-Treasury, ${talukName}`;
    grpSub.appendChild(optSub);
    sel.appendChild(grpSub);
  }

  const distTreasuries = CONFIG.DISTRICT_TREASURIES_BY_DISTRICT[distName] || [];
  if (distTreasuries.length) {
    const grpDist = document.createElement("optgroup");
    grpDist.label = `Nearest District Treasuries (${distName})`;
    distTreasuries.forEach(t => {
      const opt = document.createElement("option");
      opt.value = t;
      opt.textContent = t;
      grpDist.appendChild(opt);
    });
    sel.appendChild(grpDist);
  }

  const optOther = document.createElement("option");
  optOther.value = OTHER_VAL;
  optOther.textContent = "Other Sub-Treasury (Enter Manually)";
  sel.appendChild(optOther);

  if (prev && [...sel.options].some(o => o.value === prev)) sel.value = prev;
}

// 4. Local Body -> Auto-Zoom Map
async function handleLocalBodyZoom() {
  const lb = getSelOrOther(document.getElementById("localBodyName"), document.getElementById("localBodyOther"));
  const taluk = document.getElementById("taluk").value;
  const dist = document.getElementById("district").value;
  if (!lb || !dist || !leafletMap) return;

  const hit = await geocodeLocalBody(lb, taluk, dist);
  if (hit) leafletMap.flyTo([hit.lat, hit.lng], hit.zoom);
}

// 5. PIN Code -> Auto-Populate Post Offices
async function handlePinInput() {
  const pin = cleanSpaces(document.getElementById("pin").value);
  const hint = document.getElementById("pinStatusHint");
  const poSel = document.getElementById("postOffice");

  if (!isValidKeralaPin(pin)) {
    hint.textContent = "Enter 6-digit Kerala PIN (67–69xxxx).";
    return;
  }

  hint.textContent = "Fetching Post Offices...";
  const offices = await fetchPostOfficesByPin(pin);
  if (offices.length) {
    populateSelect(poSel, offices, true, "-- Select Post Office --");
    hint.textContent = `Found ${offices.length} Post Office(s).`;
    if (offices.length === 1) poSel.value = offices[0];
  } else {
    populateSelect(poSel, [], true, "-- Select Other to Type --");
    poSel.value = OTHER_VAL;
    document.getElementById("postOfficeOtherWrap").classList.add("show");
    hint.textContent = "Could not auto-fetch. Type Post Office manually.";
  }
}

// 6. Fetch Existing Official Record for Reverification
async function handleFetchMasterRecord() {
  hideAlert("adminAlert");
  const code = cleanSpaces(document.getElementById("schoolCode").value);
  if (!isValidSchoolCode(code)) {
    return showAlert("adminAlert", "Enter a valid 6-digit School Code starting with 9 (e.g., 901001) to fetch.");
  }

  const btn = document.getElementById("fetchMasterBtn");
  btn.disabled = true; btn.textContent = "...";
  try {
    const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=get_master&code=${encodeURIComponent(code)}`, { redirect: "follow" });
    const json = await res.json();
    if (!json.success) return showAlert("adminAlert", json.message, "warn");

    const d = json.data;
    if (d.district) {
      document.getElementById("district").value = d.district;
      handleDistrictChange();
    }
    if (d.regionalOffice) {
      document.getElementById("regionalOffice").value = d.regionalOffice;
    }
    if (d.taluk) {
      document.getElementById("taluk").value = d.taluk;
      updateTreasuryDropdown();
    }
    if (d.localBodyType) {
      document.getElementById("localBodyType").value = d.localBodyType;
      updateLocalBodyDropdown();
    }
    if (d.localBodyName) {
      setSelVal(document.getElementById("localBodyName"), document.getElementById("localBodyOther"), document.getElementById("localBodyOtherWrap"), d.localBodyName);
    }
    if (d.treasury) setSelVal(document.getElementById("treasury"), document.getElementById("treasuryOther"), document.getElementById("treasuryOtherWrap"), d.treasury);
    if (d.pin) {
      document.getElementById("pin").value = d.pin;
      await handlePinInput();
    }
    if (d.postOffice) setSelVal(document.getElementById("postOffice"), document.getElementById("postOfficeOther"), document.getElementById("postOfficeOtherWrap"), d.postOffice);
    if (d.schoolCategory) setSelVal(document.getElementById("schoolCategory"), document.getElementById("schoolCategoryOther"), document.getElementById("schoolCategoryOtherWrap"), d.schoolCategory);
    if (d.schoolGender) document.getElementById("schoolGender").value = d.schoolGender;
    if (d.udiseCode) document.getElementById("udiseCode").value = d.udiseCode;
    if (d.ddoCode) document.getElementById("ddoCode").value = d.ddoCode;
    if (d.name) document.getElementById("instName").value = d.name;
    if (d.placeNameMl) document.getElementById("placeNameMl").value = d.placeNameMl;
    if (d.address1) document.getElementById("address1").value = d.address1;
    if (d.address2) document.getElementById("address2").value = d.address2;
    if (d.primaryPhone) document.getElementById("primaryPhone").value = d.primaryPhone;
    if (d.alternatePhone) document.getElementById("alternatePhone").value = d.alternatePhone;
    if (d.email) document.getElementById("instEmail").value = d.email;
    if (d.campusNote) document.getElementById("campusNote").value = d.campusNote;
    if (d.latitude && d.longitude) setGateCoordinates(d.latitude, d.longitude, true);

    EditTracker.capture(TRACKED_SETUP_FIELDS);
    showAlert("adminAlert", `Loaded existing record for ${d.name || code}. Verify the details — any field you modify will show an "Edited" badge.`, "success");
  } catch (err) {
    showAlert("adminAlert", "Lookup failed: " + err.message);
  } finally {
    btn.disabled = false; btn.textContent = "Fetch";
  }
}

function resetSetupCheckbox() {
  document.getElementById("chkSetupVerify").checked = false;
  document.getElementById("saveSetupBtn").disabled = true;
}

function renderSetupCourses() {
  const wrap = document.getElementById("setupCourseList");
  if (!state.setupCourses.length) {
    wrap.innerHTML = `<div style="font-size:0.84rem; color:var(--muted);">No courses added yet.</div>`;
    return;
  }
  wrap.innerHTML = state.setupCourses.map((c, i) => `
    <div class="course-chip-row">
      <div><strong>${i + 1}. ${escapeHtml(extractCourseName(c))}</strong> — <span style="color:var(--primary); font-weight:600;">${c.batches} Batch${c.batches > 1 ? "es" : ""}</span></div>
      <button type="button" class="btn btn-sm btn-danger-outline" onclick="removeSetupCourse(${i})">Remove</button>
    </div>
  `).join("");
}

window.removeSetupCourse = function(i) {
  state.setupCourses.splice(i, 1);
  renderSetupCourses();
  resetSetupCheckbox();
};

function collectAndValidateSetup() {
  const type = document.getElementById("instType").value;
  const isSchool = type === "School";
  const district = document.getElementById("district").value;
  const distObj = CONFIG.DISTRICTS.find(d => d.name === district);
  const regionalOffice = type === "Directorate" ? "" : (document.getElementById("regionalOffice").value || (distObj ? distObj.ro : ""));

  let code = "";
  if (isSchool) {
    code = cleanSpaces(document.getElementById("schoolCode").value);
    if (!isValidSchoolCode(code)) return { error: "School Code must be 6 digits starting with 9 (e.g., 901001)." };
  } else if (type === "Directorate") {
    code = "DIR-VHSE";
  } else {
    code = distObj ? distObj.roCode : "RO-VHSE";
  }

  const udiseCode = (document.getElementById("udiseCode").value || "").replace(/\D/g, "");
  if (isSchool && udiseCode && !isValidUdiseCode(udiseCode)) {
    return { error: "UDISE+ Code must be 11 digits starting with 32 (or leave blank)." };
  }

  const ddoCode = (document.getElementById("ddoCode").value || "").replace(/\D/g, "");
  if (ddoCode && !isValidDdoCode(ddoCode)) {
    return { error: "DDO Code must be exactly 10 digits (or leave blank)." };
  }

  const lat = parseFloat(document.getElementById("latInput").value);
  const lng = parseFloat(document.getElementById("lngInput").value);
  if (!isValidKeralaCoord(lat, lng)) {
    return { error: "Valid Entrance Gate Location Coordinates (within Kerala) are mandatory." };
  }

  const inst = {
    code, type, district, regionalOffice,
    taluk: document.getElementById("taluk").value,
    localBodyType: document.getElementById("localBodyType").value,
    localBodyName: getSelOrOther(document.getElementById("localBodyName"), document.getElementById("localBodyOther")),
    treasury: getSelOrOther(document.getElementById("treasury"), document.getElementById("treasuryOther")),
    pin: cleanSpaces(document.getElementById("pin").value),
    postOffice: getSelOrOther(document.getElementById("postOffice"), document.getElementById("postOfficeOther")),
    schoolCategory: isSchool ? getSelOrOther(document.getElementById("schoolCategory"), document.getElementById("schoolCategoryOther")) : "",
    schoolGender: isSchool ? document.getElementById("schoolGender").value : "",
    udiseCode: isSchool ? udiseCode : "",
    ddoCode,
    name: toSmartTitleCase(document.getElementById("instName").value),
    placeNameMl: cleanSpaces(document.getElementById("placeNameMl").value),
    address1: toSmartTitleCase(document.getElementById("address1").value),
    address2: toSmartTitleCase(document.getElementById("address2").value),
    primaryPhone: cleanSpaces(document.getElementById("primaryPhone").value),
    alternatePhone: cleanSpaces(document.getElementById("alternatePhone").value),
    email: cleanSpaces(document.getElementById("instEmail").value).toLowerCase(),
    latitude: lat.toFixed(6),
    longitude: lng.toFixed(6),
    campusNote: cleanSpaces(document.getElementById("campusNote").value),
    reviewPin: cleanSpaces(document.getElementById("reviewPin").value)
  };

  if (!district || !inst.taluk) return { error: "District and Taluk are required." };
  if (type !== "Directorate" && !inst.regionalOffice) return { error: "VHSE Regional Office is required." };
  if (!inst.localBodyType || !inst.localBodyName) return { error: "Local Body Type and Name are required." };
  if (!isValidKeralaPin(inst.pin)) return { error: "Enter a valid 6-digit Kerala PIN (starting with 67, 68, or 69)." };
  if (!inst.postOffice) return { error: "Select or enter Post Office." };
  if (isSchool && (!inst.schoolCategory || !inst.schoolGender)) return { error: "School Category and Gender are required." };
  if (inst.name.length < 3) return { error: `Enter the Official ${type} Name.` };
  if (!isValidMalayalam(inst.placeNameMl)) return { error: "Enter the Place Name in Malayalam Unicode (no English letters)." };
  if (!inst.address1) return { error: "Address Line 1 is required." };
  if (!isValidPhone(inst.primaryPhone)) return { error: "Enter a valid Primary Phone." };
  if (inst.alternatePhone && (!isValidPhone(inst.alternatePhone) || inst.alternatePhone === inst.primaryPhone)) {
    return { error: "Alternate Phone must be valid and differ from Primary Phone." };
  }
  if (!isValidEmail(inst.email)) return { error: "Enter a valid Official Email." };
  if (!/^\d{4}$/.test(inst.reviewPin)) return { error: "Set a 4-digit numeric Review PIN." };
  if (isSchool && state.setupCourses.length === 0) return { error: "Add at least one course." };

  return { inst, courses: isSchool ? state.setupCourses : [] };
}

function handlePreviewSetup() {
  hideAlert("adminAlert");
  const res = collectAndValidateSetup();
  if (res.error) return showAlert("adminAlert", res.error);

  const d = res.inst;
  const coursesHtml = res.courses.length ? res.courses.map(c => `${escapeHtml(c.name)} (${c.batches}B)`).join(", ") : "—";

  const summaryHtml = `
    <p style="margin-bottom:10px;">Please verify all details below before saving:</p>
    <table class="summary-table">
      <tr><th>Code</th><td><strong>${escapeHtml(d.code)}</strong></td><th>Institution Type</th><td>${escapeHtml(d.type)}</td></tr>
      <tr><th>Official Name</th><td><strong>${escapeHtml(d.name)}</strong></td><th>Place (Malayalam)</th><td>${escapeHtml(d.placeNameMl)}</td></tr>
      <tr><th>District</th><td>${escapeHtml(d.district)}</td><th>Regional Office</th><td>${escapeHtml(d.regionalOffice || "—")}</td></tr>
      <tr><th>Taluk</th><td>${escapeHtml(d.taluk)}</td><th>Local Body</th><td>${escapeHtml(d.localBodyName)} (${escapeHtml(d.localBodyType)})</td></tr>
      <tr><th>Treasury</th><td>${escapeHtml(d.treasury || "—")}</td><th>PIN / Post Office</th><td>${escapeHtml(d.pin)} — ${escapeHtml(d.postOffice)}</td></tr>
      ${d.type === "School" ? `<tr><th>Category / Gender</th><td>${escapeHtml(d.schoolCategory)} / ${escapeHtml(d.schoolGender)}</td><th>UDISE+ Code</th><td>${escapeHtml(d.udiseCode || "—")}</td></tr>` : ""}
      <tr><th>DDO Code</th><td>${escapeHtml(d.ddoCode || "—")}</td><th>Official Email</th><td>${escapeHtml(d.email)}</td></tr>
      <tr><th>Primary Phone</th><td>${escapeHtml(d.primaryPhone)}</td><th>Alternate Phone</th><td>${escapeHtml(d.alternatePhone || "—")}</td></tr>
      <tr><th>Address Line 1</th><td>${escapeHtml(d.address1)}</td><th>Address Line 2</th><td>${escapeHtml(d.address2 || "—")}</td></tr>
      <tr><th>Entrance Gate GPS</th><td>${escapeHtml(d.latitude)}, ${escapeHtml(d.longitude)}</td><th>Campus Note</th><td>${escapeHtml(d.campusNote || "—")}</td></tr>
      ${d.type === "School" ? `<tr><th>Courses &amp; Batches</th><td colspan="3">${coursesHtml}</td></tr>` : ""}
    </table>
  `;

  openSummaryModal("Review Institution Setup Report", summaryHtml, "Confirm & Save Setup", () => executeSaveSetup(res.inst, res.courses));
}

async function executeSaveSetup(inst, courses) {
  closeSummaryModal();
  const btn = document.getElementById("saveSetupBtn");
  btn.disabled = true; btn.textContent = "Saving...";

  try {
    const res = await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "setup_institution", institution: inst, courses })
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);

    state.activeInst = inst;
    state.activePin = inst.reviewPin;
    EditTracker.clear();
    document.getElementById("resumeCode").value = inst.code;
    document.getElementById("resumePin").value = inst.reviewPin;
    updateActiveWorkspaceHeader();
    initManualAddForm();
    buildSetupPrintout(inst, courses);

    const baseUrl = window.location.href.split("?")[0];
    const staffUrl = `${baseUrl}?mode=staff&code=${encodeURIComponent(inst.code)}`;
    document.getElementById("staffShareLink").textContent = staffUrl;
    document.getElementById("setupSuccessBox").style.display = "block";

    document.getElementById("waShareBtn").onclick = () => {
      const msg = `Official VHSE Contacts Directory (${inst.name}): Please tap this link and enter your contact details:\n${staffUrl}`;
      window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank");
    };
    document.getElementById("copyStaffLinkBtn").onclick = () => {
      navigator.clipboard.writeText(staffUrl);
      showAlert("adminAlert", "WhatsApp staff link copied to clipboard!", "success");
    };
    document.getElementById("printSetupCopyBtn").onclick = () => {
      buildSetupPrintout(inst, courses);
      window.print();
    };
    document.getElementById("switchToReviewBtn").onclick = () => {
      switchAdminTab("review");
      refreshStaffEntries();
    };
  } catch (err) {
    showAlert("adminAlert", "Error: " + err.message);
  } finally {
    btn.disabled = false; btn.textContent = "Preview Report & Save Setup";
  }
}

// =========================================================================
// INSTANT INLINE VALIDATION FOR INSTITUTION SETUP FORM
// =========================================================================
document.addEventListener("DOMContentLoaded", () => {
  const bindInstant = (id, validator) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("blur", () => {
      const msg = validator(el.value);
      setFieldFeedback(el, msg || "");
    });
    el.addEventListener("input", () => {
      if (el.classList.contains("input-invalid") && !validator(el.value)) {
        clearFieldFeedback(el);
      }
    });
  };

  bindInstant("schoolCode", v => {
    if (!v.trim()) return "";
    return isValidSchoolCode(v.trim()) ? "" : "School Code must be 6 digits starting with 9 (e.g., 901001).";
  });

  bindInstant("udiseCode", v => {
    const d = v.replace(/\D/g, "");
    if (!d) return "";
    return isValidUdiseCode(d) ? "" : "UDISE+ Code must be 11 digits starting with 32.";
  });

  bindInstant("ddoCode", v => {
    const d = v.replace(/\D/g, "");
    if (!d) return "";
    return isValidDdoCode(d) ? "" : "DDO Code must be exactly 10 digits.";
  });

  bindInstant("pin", v => {
    if (!v.trim()) return "";
    return isValidKeralaPin(v.trim()) ? "" : "Enter a valid 6-digit Kerala PIN (67–69xxxx).";
  });

  bindInstant("placeNameMl", v => {
    if (!v.trim()) return "";
    return isValidMalayalam(v.trim()) ? "" : "Enter Place Name in Malayalam Unicode only (no English letters).";
  });

  bindInstant("primaryPhone", v => {
    if (!v.trim()) return "";
    return isValidPhone(v.trim()) ? "" : "Enter a valid landline (with STD code) or 10-digit mobile.";
  });

  bindInstant("alternatePhone", v => {
    const val = v.trim();
    if (!val) return "";
    if (!isValidPhone(val)) return "Enter a valid landline or 10-digit mobile.";
    if (val === document.getElementById("primaryPhone").value.trim()) return "Alternate Phone must differ from Primary Phone.";
    return "";
  });

  bindInstant("instEmail", v => {
    if (!v.trim()) return "";
    return isValidEmail(v.trim()) ? "" : "Enter a valid Official Email address.";
  });

  bindInstant("reviewPin", v => {
    if (!v.trim()) return "";
    return /^\d{4}$/.test(v.trim()) ? "" : "Review PIN must be exactly 4 digits.";
  });
});
