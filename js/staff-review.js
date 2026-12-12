// =========================================================================
// js/staff-review.js — Staff Form, Review Tab, Self-Entry & A4 Printouts
// =========================================================================

const state = {
  isStaffMode: false,
  setupCourses: [],
  activeInst: null,
  activePin: "",
  staffList: [],
  activeFilter: "all",
  stickyCourse: "",
  selfInst: null,
  selfCourses: [],
  lastSelfSubmitted: null
};

let manualFormCtrl = null;
let selfFormCtrl = null;
const drawerCtrls = {};

const isSchoolType = t => t === "School" || t === "VHSE School";

function switchAdminTab(tabName) {
  hideAlert("adminAlert");
  document.querySelectorAll(".admin-tab").forEach(t => t.classList.toggle("active", t.dataset.tab === tabName));
  document.querySelectorAll(".tab-pane").forEach(p => p.classList.toggle("active", p.id === "tab-" + tabName));
  if (tabName === "setup" && leafletMap) setTimeout(() => leafletMap.invalidateSize(), 150);
}

// =========================================================================
// REUSABLE STAFF FORM BUILDER (Cascading Subjects, Tag Builder, Blood Donation)
// =========================================================================
function buildStaffFormHTML(prefix, isSchool, courses, isMobileLayout = false) {
  const gridClass = isMobileLayout ? "grid-1" : "grid-3";
  const today = getTodayISO();
  const maxRet = getMaxRetISO();

  const rolesHtml = CONFIG.SPECIAL_ROLES.map(r => `
    <label class="role-chip">
      <input type="checkbox" name="${prefix}_role" value="${escapeHtml(r)}" /> ${escapeHtml(r)}
    </label>
  `).join("");

  return `
    ${isSchool ? `
      <div class="toggle-group">
        <button type="button" class="toggle-btn active" id="${prefix}_btnAdmin">Administrative Staff</button>
        <button type="button" class="toggle-btn" id="${prefix}_btnTeach">Teaching Staff</button>
      </div>
    ` : `<div style="font-size:0.84rem; font-weight:700; color:var(--primary); margin-bottom:10px;">Category: Administrative Staff</div>`}

    ${isSchool && prefix === "manual" ? `
      <div class="field" id="${prefix}_batchCourseWrap" style="display:none; margin-bottom:12px; background:#fff; padding:10px; border-radius:7px; border:1px solid #bfdbfe;">
        <label for="${prefix}_batchCourse">Sticky Course Group (Fast Batch Entry)</label>
        <select id="${prefix}_batchCourse"></select>
      </div>
    ` : ""}

    <div class="${gridClass}">
      <div class="field">
        <label for="${prefix}_status">Employment Status <span class="req">*</span></label>
        <select id="${prefix}_status"></select>
        <div class="other-wrap" id="${prefix}_statusOtherWrap">
          <input type="text" id="${prefix}_statusOther" class="title-case" placeholder="Specify Status" />
        </div>
      </div>

      <div class="field">
        <label for="${prefix}_pen" id="${prefix}_penLabel">PEN (6–7 Digits) <span class="req">*</span></label>
        <input type="text" id="${prefix}_pen" inputmode="numeric" maxlength="7" placeholder="e.g., 456789" />
      </div>

      <div class="field">
        <label for="${prefix}_name">Staff Name <span class="req">*</span></label>
        <input type="text" id="${prefix}_name" class="title-case name-only" placeholder="e.g., K. A. Joseph" />
      </div>

      <div class="field">
        <label for="${prefix}_gender">Gender <span class="req">*</span></label>
        <select id="${prefix}_gender">
          <option value="">-- Select --</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div class="field">
        <label for="${prefix}_dob">Date of Birth <span class="req">*</span></label>
        <input type="date" id="${prefix}_dob" max="${today}" />
      </div>

      <div class="field">
        <label for="${prefix}_desig">Designation <span class="req">*</span></label>
        <select id="${prefix}_desig"></select>
        <div class="other-wrap" id="${prefix}_desigOtherWrap">
          <input type="text" id="${prefix}_desigOther" class="title-case" placeholder="Specify Designation" />
        </div>
        <label class="inline-check" id="${prefix}_alsoTeachesWrap" style="display:none;">
          <input type="checkbox" id="${prefix}_alsoTeaches" /> Also handles teaching classes?
        </label>
      </div>

      <div class="field" id="${prefix}_courseWrap" style="display:none;">
        <label for="${prefix}_course">Course Currently Teaching <span class="req">*</span></label>
        <select id="${prefix}_course"></select>
        <div class="other-wrap" id="${prefix}_courseOtherWrap">
          <input type="text" id="${prefix}_courseOther" class="title-case" placeholder="Specify Course" />
        </div>
      </div>

      <div class="field" id="${prefix}_subjectWrap" style="display:none;">
        <label for="${prefix}_subject">Subject <span class="req">*</span></label>
        <select id="${prefix}_subject"></select>
        <div class="other-wrap" id="${prefix}_subjectOtherWrap">
          <input type="text" id="${prefix}_subjectOther" class="title-case" placeholder="Specify Subject" />
        </div>
      </div>

      <div class="field">
        <label for="${prefix}_mob1">Primary Mobile <span class="req">*</span></label>
        <input type="tel" id="${prefix}_mob1" inputmode="numeric" maxlength="14" placeholder="10-digit mobile" />
      </div>

      <div class="field">
        <label for="${prefix}_mob2">Alternate Mobile (Optional)</label>
        <input type="tel" id="${prefix}_mob2" inputmode="numeric" maxlength="14" placeholder="Optional 10-digit mobile" />
      </div>

      <div class="field">
        <label for="${prefix}_email">Email (Optional)</label>
        <input type="email" id="${prefix}_email" placeholder="name@example.com" />
      </div>

      <div class="full pref-panel" id="${prefix}_prefPanel">
        <div class="field">
          <label for="${prefix}_callPref">Preferred Phone Number for Calls</label>
          <select id="${prefix}_callPref">
            <option value="Primary">Primary</option>
            <option value="Alternate">Alternate</option>
            <option value="Both">Both</option>
          </select>
        </div>
        <div class="field">
          <label for="${prefix}_waPref">Preferred Phone Number for WhatsApp</label>
          <select id="${prefix}_waPref">
            <option value="Primary">Primary</option>
            <option value="Alternate">Alternate</option>
            <option value="Both">Both</option>
            <option value="None">None</option>
          </select>
        </div>
      </div>

      <div class="field">
        <label for="${prefix}_blood">Blood Group (Optional)</label>
        <select id="${prefix}_blood"></select>
      </div>

      <div class="field" id="${prefix}_bloodDonateWrap" style="display:none;">
        <label for="${prefix}_bloodDonate">Willing to Donate Blood? <span class="req">*</span></label>
        <select id="${prefix}_bloodDonate">
          <option value="">-- Select --</option>
          <option value="Yes">Yes</option>
          <option value="No">No</option>
        </select>
      </div>

      <div class="field">
        <label for="${prefix}_dojService" id="${prefix}_dojServiceLbl">Date of Joining in Service <span class="req">*</span></label>
        <input type="date" id="${prefix}_dojService" max="${today}" />
      </div>

      <div class="field">
        <label for="${prefix}_dojVhse" id="${prefix}_dojVhseLbl">Date of Joining in VHSE <span class="req">*</span></label>
        <input type="date" id="${prefix}_dojVhse" max="${today}" />
        <label class="inline-check">
          <input type="checkbox" id="${prefix}_sameAsService" /> Same as Joining in Service
        </label>
      </div>

      <div class="field">
        <label for="${prefix}_doj">Date of Joining Current Institution (Optional)</label>
        <input type="date" id="${prefix}_doj" max="${today}" />
        <label class="inline-check">
          <input type="checkbox" id="${prefix}_sameAsVhse" /> Same as Joining in VHSE
        </label>
      </div>

      <div class="field">
        <label for="${prefix}_retDate" id="${prefix}_retLabel">Retirement Date <span class="req">*</span></label>
        <input type="date" id="${prefix}_retDate" min="${today}" max="${maxRet}" />
      </div>

      <div class="field full">
        <label>Special Roles / Nodal Charges (Optional)</label>
        <div class="roles-grid">${rolesHtml}</div>
        <div style="display:flex; gap:8px; margin-top:8px;">
          <input type="text" id="${prefix}_otherRoleInput" class="title-case" placeholder="Type any other charge (commas allowed) and click + Add" />
          <button type="button" class="btn btn-secondary btn-sm" id="${prefix}_addRoleBtn" style="white-space:nowrap;">+ Add</button>
        </div>
        <div class="custom-tags" id="${prefix}_customRoleTags"></div>
      </div>
    </div>
  `;
}

function wireStaffForm(prefix, isSchool, courses, editIdx = -1) {
  let category = "Administrative Staff";
  let customRoles = [];
  const $ = id => document.getElementById(`${prefix}_${id}`);

  const cleanSchoolCourses = courses.map(c => extractCourseName(c)).filter(Boolean);
  const courseOptions = [...cleanSchoolCourses, "Common / Non-Vocational"];
  const adminDesigs = isSchool ? CONFIG.SCHOOL_ADMIN_DESIGNATIONS : CONFIG.OFFICE_ADMIN_DESIGNATIONS;

  populateSelect($("desig"), adminDesigs, true);
  populateSelect($("status"), CONFIG.STATUSES, true);
  populateSelect($("course"), courseOptions, true);
  populateSelect($("blood"), CONFIG.BLOOD_GROUPS, false, "-- Optional --");

  if (isSchool && prefix === "manual" && $("batchCourse")) {
    populateSelect($("batchCourse"), courseOptions, false, "-- Pick Course Group --");
    $("batchCourse").addEventListener("change", () => {
      state.stickyCourse = $("batchCourse").value;
      if (state.stickyCourse) {
        $("course").value = state.stickyCourse;
        syncVocationalSubjectDefault();
      }
    });
  }

  function renderCustomRoleTags() {
    $("customRoleTags").innerHTML = customRoles.map((r, i) => `
      <span class="custom-tag">
        ${escapeHtml(r)}
        <button type="button" data-idx="${i}" aria-label="Remove">&times;</button>
      </span>
    `).join("");
    $("customRoleTags").querySelectorAll("button").forEach(btn => {
      btn.addEventListener("click", () => {
        customRoles.splice(Number(btn.dataset.idx), 1);
        renderCustomRoleTags();
      });
    });
  }

  $("addRoleBtn").addEventListener("click", () => {
    const val = toSmartTitleCase($("otherRoleInput").value);
    if (!val) return;
    if (!customRoles.some(x => x.toLowerCase() === val.toLowerCase())) {
      customRoles.push(val);
      renderCustomRoleTags();
    }
    $("otherRoleInput").value = "";
  });

  function refreshSubjectOptions() {
    const desig = $("desig").value;
    const isVocational = desig === "Vocational Teacher (VT)" || desig === "Vocational Instructor";
    const isNonVocational = desig === "Non-Vocational Teacher (Sr)" || desig === "Non-Vocational Teacher (Jr)";

    let list = [];
    if (isVocational) {
      list = cleanSchoolCourses.length ? [...cleanSchoolCourses] : ["Vocational Core Subject"];
    } else if (isNonVocational) {
      list = [...CONFIG.NON_VOCATIONAL_SUBJECTS];
    } else {
      list = [...cleanSchoolCourses, ...CONFIG.NON_VOCATIONAL_SUBJECTS];
    }

    populateSelect($("subject"), list, true);
    if (isVocational) syncVocationalSubjectDefault();
  }

  function syncVocationalSubjectDefault() {
    const desig = $("desig").value;
    if (desig !== "Vocational Teacher (VT)" && desig !== "Vocational Instructor") return;
    const chosenCourse = $("course").value;
    if (chosenCourse && [...$("subject").options].some(o => o.value === chosenCourse)) {
      $("subject").value = chosenCourse;
      $("subjectOtherWrap").classList.remove("show");
    } else if (cleanSchoolCourses.length === 1) {
      $("subject").value = cleanSchoolCourses[0];
    }
  }

  function updateVisibility() {
    const desig = $("desig").value;
    const isPrincipal = desig === "Principal" || desig === "Principal-in-Charge";
    $("alsoTeachesWrap").style.display = (isSchool && category === "Administrative Staff" && isPrincipal) ? "flex" : "none";
    if (!isPrincipal) $("alsoTeaches").checked = false;

    const showTeach = isSchool && (category === "Teaching Staff" || $("alsoTeaches").checked);
    $("subjectWrap").style.display = showTeach ? "flex" : "none";
    $("courseWrap").style.display = showTeach ? "flex" : "none";
    if (prefix === "manual" && $("batchCourseWrap")) {
      $("batchCourseWrap").style.display = (isSchool && category === "Teaching Staff") ? "flex" : "none";
    }

    const isGuest = $("status").value === "Guest / Daily Wage";
    $("penLabel").innerHTML = isGuest ? "PEN (Optional for Guest)" : 'PEN (6–7 Digits) <span class="req">*</span>';
    $("dojServiceLbl").innerHTML = isGuest ? "Date of Joining in Service (Optional)" : 'Date of Joining in Service <span class="req">*</span>';
    $("dojVhseLbl").innerHTML = isGuest ? "Date of Joining in VHSE (Optional)" : 'Date of Joining in VHSE <span class="req">*</span>';
    $("retLabel").innerHTML = isGuest ? "Retirement / Contract End (Optional)" : 'Retirement Date <span class="req">*</span>';

    const hasBlood = !!$("blood").value;
    $("bloodDonateWrap").style.display = hasBlood ? "flex" : "none";
    if (!hasBlood) $("bloodDonate").value = "";
  }

  function setCategory(cat) {
    category = cat;
    if (isSchool) {
      $("btnAdmin").classList.toggle("active", category === "Administrative Staff");
      $("btnTeach").classList.toggle("active", category === "Teaching Staff");
      populateSelect($("desig"), category === "Administrative Staff" ? adminDesigs : CONFIG.TEACHING_DESIGNATIONS, true);
      $("desigOtherWrap").classList.remove("show");
      if (category === "Teaching Staff" && state.stickyCourse) $("course").value = state.stickyCourse;
    }
    refreshSubjectOptions();
    updateVisibility();
  }

  if (isSchool) {
    $("btnAdmin").addEventListener("click", () => setCategory("Administrative Staff"));
    $("btnTeach").addEventListener("click", () => setCategory("Teaching Staff"));
  }

  ["desig", "status", "subject", "course"].forEach(k => {
    $(k).addEventListener("change", () => {
      $(k + "OtherWrap").classList.toggle("show", $(k).value === OTHER_VAL);
      if (k === "desig") refreshSubjectOptions();
      if (k === "course") syncVocationalSubjectDefault();
      updateVisibility();
    });
  });

  $("blood").addEventListener("change", updateVisibility);
  $("alsoTeaches").addEventListener("change", () => { refreshSubjectOptions(); updateVisibility(); });
  $("mob2").addEventListener("input", () => $("prefPanel").classList.toggle("show", isValidMobile($("mob2").value)));

  // =========================================================================
  // INSTANT INLINE VALIDATION & LIVE PEN DUPLICATE CHECK
  // =========================================================================
  async function checkPenInstant() {
    const penEl = $("pen");
    const pen = (penEl.value || "").replace(/\D/g, "");
    penEl.value = pen;
    const isGuest = $("status").value === "Guest / Daily Wage";

    if (!pen) {
      clearFieldFeedback(penEl);
      return;
    }
    if (!isValidPen(pen)) {
      setFieldFeedback(penEl, "Enter a valid 6–7 digit PEN (no dummy patterns like 123456).", "error");
      return;
    }

    // 1. Instant local check for Admin Manual/Edit mode
    if (prefix !== "self") {
      const dup = state.staffList.find((x, i) => i !== editIdx && x.pen === pen);
      if (dup) {
        setFieldFeedback(penEl, `PEN ${pen} is already listed under ${dup.name} in this institution.`, "error");
        return;
      }
    }

    // 2. Live backend check (same school vs. other schools)
    const instCode = prefix === "self"
      ? (state.selfInst ? state.selfInst.code : "")
      : (state.activeInst ? state.activeInst.code : "");
    if (!instCode) {
      clearFieldFeedback(penEl);
      return;
    }

    try {
      const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=check_pen&code=${encodeURIComponent(instCode)}&pen=${encodeURIComponent(pen)}`, { redirect: "follow" });
      const json = await res.json();
      if (!json.success || penEl.value !== pen) return;

      const msgs = [];
      if (json.sameSchool) {
        msgs.push(`PEN ${pen} is already registered under ${json.sameSchool.name} in this institution. If you continue and submit, the previous entry will be replaced.`);
      }
      if (json.otherSchools && json.otherSchools.length > 0) {
        const names = [...new Set(json.otherSchools.map(o => `${o.instName} (${o.code})`))].join(", ");
        msgs.push(`Note: PEN ${pen} is already registered at ${names}. You can still fill and submit this form if you are working in both schools/institutions.`);
      }

      if (msgs.length > 0) {
        setFieldFeedback(penEl, msgs.join(" "), "warn");
      } else {
        clearFieldFeedback(penEl);
      }
    } catch (e) {
      clearFieldFeedback(penEl);
    }
  }

  $("pen").addEventListener("blur", checkPenInstant);
  $("pen").addEventListener("input", () => {
    if ($("pen").classList.contains("input-invalid") && isValidPen($("pen").value.replace(/\D/g, ""))) {
      clearFieldFeedback($("pen"));
    }
  });

  $("name").addEventListener("blur", () => {
    $("name").value = toSmartTitleCase($("name").value, true);
    if ($("name").value && !isValidName($("name").value)) {
      setFieldFeedback($("name"), "Enter a valid Staff Name (letters, spaces, dots only).", "error");
    } else {
      clearFieldFeedback($("name"));
    }
  });
  $("name").addEventListener("input", () => {
    if ($("name").classList.contains("input-invalid") && isValidName($("name").value)) clearFieldFeedback($("name"));
  });

  $("mob1").addEventListener("blur", () => {
    $("mob1").value = sanitizeMobile($("mob1").value);
    if ($("mob1").value && !isValidMobile($("mob1").value)) {
      setFieldFeedback($("mob1"), "Enter a valid 10-digit Primary Mobile.", "error");
    } else {
      clearFieldFeedback($("mob1"));
    }
  });
  $("mob1").addEventListener("input", () => {
    if ($("mob1").classList.contains("input-invalid") && isValidMobile(sanitizeMobile($("mob1").value))) clearFieldFeedback($("mob1"));
  });

  $("mob2").addEventListener("blur", () => {
    $("mob2").value = sanitizeMobile($("mob2").value);
    $("prefPanel").classList.toggle("show", isValidMobile($("mob2").value));
    const v = $("mob2").value;
    if (!v) {
      clearFieldFeedback($("mob2"));
    } else if (!isValidMobile(v)) {
      setFieldFeedback($("mob2"), "Alternate Mobile must be a valid 10-digit number.", "error");
    } else if (v === sanitizeMobile($("mob1").value)) {
      setFieldFeedback($("mob2"), "Alternate Mobile must differ from Primary Mobile.", "error");
    } else {
      clearFieldFeedback($("mob2"));
    }
  });

  $("email").addEventListener("blur", () => {
    $("email").value = cleanSpaces($("email").value).toLowerCase();
    if ($("email").value && !isValidEmail($("email").value)) {
      setFieldFeedback($("email"), "Enter a valid Email address (or leave blank).", "error");
    } else {
      clearFieldFeedback($("email"));
    }
  });

  const validateDatesInstant = () => {
    const dob = $("dob").value;
    const svc = $("dojService").value;
    const vhse = $("dojVhse").value;
    const curr = $("doj").value;

    setFieldFeedback($("dob"), (dob && svc && dob >= svc) ? "Date of Birth must be earlier than Date of Joining in Service." : "");
    setFieldFeedback($("dojVhse"), (svc && vhse && vhse < svc) ? "DOJ in VHSE cannot be earlier than DOJ in Service." : "");
    setFieldFeedback($("doj"), (vhse && curr && curr < vhse) ? "DOJ Current Institution cannot be earlier than DOJ in VHSE." : "");
  };

  const syncSameDates = () => {
    if ($("sameAsService").checked) {
      $("dojVhse").value = $("dojService").value;
      $("dojVhse").disabled = true;
    } else {
      $("dojVhse").disabled = false;
    }
    if ($("sameAsVhse").checked) {
      $("doj").value = $("dojVhse").value;
      $("doj").disabled = true;
    } else {
      $("doj").disabled = false;
    }
    validateDatesInstant();
  };

  $("sameAsService").addEventListener("change", syncSameDates);
  $("sameAsVhse").addEventListener("change", syncSameDates);
  $("dob").addEventListener("change", validateDatesInstant);
  $("dojService").addEventListener("change", syncSameDates);
  $("dojVhse").addEventListener("change", syncSameDates);
  $("doj").addEventListener("change", validateDatesInstant);

  refreshSubjectOptions();
  updateVisibility();

  return {
    extractAndValidate() {
      const status = getSelOrOther($("status"), $("statusOther"));
      const isGuest = status === "Guest / Daily Wage";
      const pen = ($("pen").value || "").replace(/\D/g, "");
      const name = toSmartTitleCase($("name").value, true);
      const gender = $("gender").value;
      const dob = $("dob").value;
      const designation = getSelOrOther($("desig"), $("desigOther"));
      const alsoTeaches = isSchool && category === "Administrative Staff" && $("alsoTeaches").checked;
      const needsTeach = isSchool && (category === "Teaching Staff" || alsoTeaches);
      const subject = needsTeach ? getSelOrOther($("subject"), $("subjectOther")) : "";
      const course = needsTeach ? getSelOrOther($("course"), $("courseOther")) : "";
      const primaryMobile = sanitizeMobile($("mob1").value);
      const alternateMobile = sanitizeMobile($("mob2").value);
      const email = cleanSpaces($("email").value).toLowerCase();
      const bloodGroup = $("blood").value;
      const bloodDonate = bloodGroup ? $("bloodDonate").value : "";
      const dojService = $("dojService").value;
      const dojVhse = $("dojVhse").value;
      const dateOfJoining = $("doj").value;
      const retirementDate = $("retDate").value;

      const pendingOther = toSmartTitleCase($("otherRoleInput").value);
      const allCustom = [...customRoles];
      if (pendingOther && !allCustom.some(x => x.toLowerCase() === pendingOther.toLowerCase())) {
        allCustom.push(pendingOther);
      }
      const checkedRoles = [...document.querySelectorAll(`input[name="${prefix}_role"]:checked`)].map(cb => cb.value);
      const specialRoles = [...checkedRoles, ...allCustom].join(" | ");

      if (!status) return { error: "Select Employment Status." };
      if (!isGuest && !isValidPen(pen)) return { error: "Enter a valid 6–7 digit PEN (no dummy patterns like 123456)." };
      if (isGuest && pen && !isValidPen(pen)) return { error: "Entered PEN must be a valid 6–7 digit number." };
      if (!isValidName(name)) return { error: "Enter a valid Staff Name (letters, spaces, dots only)." };
      if (!gender) return { error: "Select Gender." };
      if (!dob) return { error: "Enter Date of Birth." };
      if (dojService && dob >= dojService) return { error: "Date of Birth must be earlier than Date of Joining in Service." };
      if (!designation) return { error: "Select or specify Designation." };
      if (needsTeach && (!course || !subject)) return { error: "Course Currently Teaching and Subject are required." };
      if (!isValidMobile(primaryMobile)) return { error: "Enter a valid 10-digit Primary Mobile." };
      if (alternateMobile) {
        if (!isValidMobile(alternateMobile)) return { error: "Alternate Mobile must be a valid 10-digit number." };
        if (alternateMobile === primaryMobile) return { error: "Alternate Mobile must differ from Primary Mobile." };
      }
      if (email && !isValidEmail(email)) return { error: "Enter a valid Email address (or leave blank)." };
      if (bloodGroup && !bloodDonate) return { error: "Please select whether willing to donate blood." };
      if (!isGuest && (!dojService || !dojVhse)) return { error: "Date of Joining in Service and Date of Joining in VHSE are mandatory for non-guest staff." };
      if (dojService && dojVhse && dojVhse < dojService) return { error: "Date of Joining in VHSE cannot be earlier than Date of Joining in Service." };
      if (dojVhse && dateOfJoining && dateOfJoining < dojVhse) return { error: "Date of Joining Current Institution cannot be earlier than Date of Joining in VHSE." };
      if (!isGuest && !retirementDate) return { error: "Retirement Date is required for non-guest staff." };

      return {
        data: {
          category: alsoTeaches ? "Administrative (Also Teaching)" : category,
          pen, name, gender, dob, designation, alsoTeaches, subject, course,
          primaryMobile, alternateMobile,
          callPref: alternateMobile ? $("callPref").value : "Primary",
          waPref: alternateMobile ? $("waPref").value : "Primary",
          email, status, specialRoles, bloodGroup, bloodDonate,
          dojService, dojVhse, dateOfJoining, retirementDate
        }
      };
    },

    populate(s) {
      setCategory(s.category.startsWith("Administrative") ? "Administrative Staff" : "Teaching Staff");
      setSelVal($("status"), $("statusOther"), $("statusOtherWrap"), s.status);
      $("pen").value = s.pen || "";
      $("name").value = s.name || "";
      $("gender").value = s.gender || "";
      $("dob").value = s.dob || "";
      setSelVal($("desig"), $("desigOther"), $("desigOtherWrap"), s.designation);
      $("alsoTeaches").checked = !!s.alsoTeaches;
      refreshSubjectOptions();
      updateVisibility();
      setSelVal($("course"), $("courseOther"), $("courseOtherWrap"), extractCourseName(s.course));
      setSelVal($("subject"), $("subjectOther"), $("subjectOtherWrap"), s.subject);
      $("mob1").value = s.primaryMobile || "";
      $("mob2").value = s.alternateMobile || "";
      $("prefPanel").classList.toggle("show", isValidMobile(s.alternateMobile));
      $("callPref").value = s.callPref || "Primary";
      $("waPref").value = s.waPref || "Primary";
      $("email").value = s.email || "";
      $("blood").value = s.bloodGroup || "";
      updateVisibility();
      $("bloodDonate").value = s.bloodDonate || "";
      $("dojService").value = s.dojService || "";
      $("dojVhse").value = s.dojVhse || "";
      $("doj").value = s.dateOfJoining || "";
      $("sameAsService").checked = false;
      $("sameAsVhse").checked = false;
      $("dojVhse").disabled = false;
      $("doj").disabled = false;
      $("retDate").value = s.retirementDate || "";

      const sep = (s.specialRoles || "").includes("|") ? "|" : ",";
      const roleParts = (s.specialRoles || "").split(sep).map(x => x.trim()).filter(Boolean);
      const standardSet = new Set(CONFIG.SPECIAL_ROLES);
      document.querySelectorAll(`input[name="${prefix}_role"]`).forEach(cb => {
        cb.checked = roleParts.includes(cb.value);
      });
      customRoles = roleParts.filter(r => !standardSet.has(r));
      renderCustomRoleTags();
    },

    reset() {
      ["status", "desig", "subject"].forEach(k => {
        $(k).value = ""; $(k + "Other").value = ""; $(k + "OtherWrap").classList.remove("show");
      });
      ["pen", "name", "mob1", "mob2", "email", "dob", "dojService", "dojVhse", "doj"].forEach(k => clearFieldFeedback($(k)));
      $("pen").value = ""; $("name").value = ""; $("gender").value = ""; $("dob").value = "";
      $("alsoTeaches").checked = false;
      if (!(category === "Teaching Staff" && state.stickyCourse)) $("course").value = "";
      $("courseOther").value = ""; $("courseOtherWrap").classList.remove("show");
      $("mob1").value = ""; $("mob2").value = ""; $("prefPanel").classList.remove("show");
      $("email").value = ""; $("blood").value = ""; $("bloodDonate").value = "";
      $("dojService").value = ""; $("dojVhse").value = ""; $("doj").value = ""; $("retDate").value = "";
      $("sameAsService").checked = false; $("sameAsVhse").checked = false;
      $("dojVhse").disabled = false; $("doj").disabled = false;
      document.querySelectorAll(`input[name="${prefix}_role"]`).forEach(cb => cb.checked = false);
      $("otherRoleInput").value = "";
      customRoles = [];
      renderCustomRoleTags();
      refreshSubjectOptions();
      updateVisibility();
    }
  };
}

// =========================================================================
// RESUME EXISTING INSTITUTION & REVIEW TAB LOGIC
// =========================================================================
async function loadExistingInstitution(code, pin, switchToReview = true) {
  hideAlert("adminAlert");
  if (!code || !/^\d{4}$/.test(pin)) return showAlert("adminAlert", "Enter Institution Code and 4-digit PIN.");

  const btn = document.getElementById("resumeBtn");
  btn.disabled = true; btn.textContent = "Loading...";

  try {
    const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=get_review&code=${encodeURIComponent(code)}&pin=${encodeURIComponent(pin)}`, { redirect: "follow" });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);

    const d = json.institution;
    state.activeInst = d;
    state.activePin = pin;
    state.setupCourses = (json.courses || []).map(c => ({ name: extractCourseName(c), batches: Number(c.batches) || 1 }));
    state.staffList = json.staff || [];

    const normalizedType = d.type === "VHSE School" ? "School"
      : d.type === "VHSE Regional Office" ? "Regional Office"
      : d.type === "VHSE Directorate" ? "Directorate" : d.type;

    document.getElementById("instType").value = normalizedType;
    updateSetupUIByType();
    document.getElementById("district").value = d.district;
    handleDistrictChange();
    if (d.regionalOffice) document.getElementById("regionalOffice").value = d.regionalOffice;
    document.getElementById("taluk").value = d.taluk || "";
    updateTreasuryDropdown();
    document.getElementById("localBodyType").value = d.localBodyType || "";
    updateLocalBodyDropdown();
    setSelVal(document.getElementById("localBodyName"), document.getElementById("localBodyOther"), document.getElementById("localBodyOtherWrap"), d.localBodyName || "");
    setSelVal(document.getElementById("treasury"), document.getElementById("treasuryOther"), document.getElementById("treasuryOtherWrap"), d.treasury || d.subTreasury || "");
    document.getElementById("pin").value = d.pin || "";
    await handlePinInput();
    setSelVal(document.getElementById("postOffice"), document.getElementById("postOfficeOther"), document.getElementById("postOfficeOtherWrap"), d.postOffice || "");
    document.getElementById("schoolCode").value = isSchoolType(d.type) ? d.code : "";
    setSelVal(document.getElementById("schoolCategory"), document.getElementById("schoolCategoryOther"), document.getElementById("schoolCategoryOtherWrap"), d.schoolCategory);
    document.getElementById("schoolGender").value = d.schoolGender || "";
    document.getElementById("udiseCode").value = d.udiseCode || "";
    document.getElementById("ddoCode").value = d.ddoCode || "";
    document.getElementById("instName").value = d.name;
    document.getElementById("placeNameMl").value = d.placeNameMl || "";
    document.getElementById("address1").value = d.address1;
    document.getElementById("address2").value = d.address2 || "";
    document.getElementById("primaryPhone").value = d.primaryPhone;
    document.getElementById("alternatePhone").value = d.alternatePhone || "";
    document.getElementById("instEmail").value = d.email;
    document.getElementById("reviewPin").value = pin;
    document.getElementById("campusNote").value = d.campusNote || "";
    if (d.latitude && d.longitude) setGateCoordinates(d.latitude, d.longitude, true);
    renderSetupCourses();

    EditTracker.capture(TRACKED_SETUP_FIELDS);
    updateActiveWorkspaceHeader();
    initManualAddForm();
    renderStaffFeed();
    if (switchToReview) switchAdminTab("review");
    showAlert("adminAlert", `Loaded ${d.name} (${state.staffList.length} staff entries).`, "success");
  } catch (err) {
    showAlert("adminAlert", "Error: " + err.message);
  } finally {
    btn.disabled = false; btn.textContent = "Load Institution";
  }
}

async function refreshStaffEntries() {
  if (!state.activeInst) return;
  const btn = document.getElementById("refreshStaffBtn");
  btn.disabled = true; btn.textContent = "Refreshing...";
  try {
    const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=get_review&code=${encodeURIComponent(state.activeInst.code)}&pin=${encodeURIComponent(state.activePin)}`, { redirect: "follow" });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);
    state.staffList = json.staff || [];
    renderStaffFeed();
  } catch (err) {
    showAlert("adminAlert", "Refresh failed: " + err.message);
  } finally {
    btn.disabled = false; btn.textContent = "↻ Refresh Entries";
  }
}

function updateActiveWorkspaceHeader() {
  const b = document.getElementById("activeInstBadge");
  b.textContent = `${state.activeInst.name} (${state.activeInst.code})`;
  b.style.display = "block";
  document.getElementById("reviewNotLoadedMsg").style.display = "none";
  document.getElementById("reviewWorkspace").style.display = "block";
}

function initManualAddForm() {
  const isSchool = isSchoolType(state.activeInst.type);
  document.getElementById("manualStaffFormContainer").innerHTML = buildStaffFormHTML("manual", isSchool, state.setupCourses, false);
  manualFormCtrl = wireStaffForm("manual", isSchool, state.setupCourses);
}

function renderStaffFeed() {
  document.getElementById("staffCountBadge").textContent = state.staffList.length;
  const container = document.getElementById("staffFeedContainer");

  if (state.staffList.length === 0) {
    container.innerHTML = `<div class="empty-state">Details of staff entry will be shown here once they submit data.</div>`;
    updateApprovalProgress();
    return;
  }

  const filtered = state.staffList.map((s, idx) => ({ s, idx })).filter(({ s }) => {
    if (state.activeFilter === "pending") return !s.approved;
    if (state.activeFilter === "approved") return s.approved;
    if (state.activeFilter === "admin") return s.category.startsWith("Administrative");
    if (state.activeFilter === "teaching") return s.category.startsWith("Teaching");
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">No staff entries match this filter.</div>`;
    updateApprovalProgress();
    return;
  }

  container.innerHTML = filtered.map(({ s, idx }) => `
    <div class="staff-card ${s.approved ? "approved" : "pending"}" id="card_${idx}">
      <div class="staff-row-summary">
        <div>
          <strong>${escapeHtml(s.name)}</strong>
          <small>${escapeHtml(s.category)}${s.submittedAt ? " • " + escapeHtml(s.submittedAt) : ""}</small>
        </div>
        <div><strong>${escapeHtml(s.pen || "Guest / N/A")}</strong><small>PEN</small></div>
        <div>${escapeHtml(s.designation)}<br/><small>${escapeHtml(s.subject ? s.subject + " (" + s.course + ")" : s.status)}</small></div>
        <div>${escapeHtml(s.primaryMobile)}<br/><small>${s.retirementDate ? "Ret: " + escapeHtml(s.retirementDate) : ""}</small></div>
        <div>
          <span class="badge ${s.approved ? "badge-approved" : "badge-pending"}">${s.approved ? "Approved" : "Pending Review"}</span>
        </div>
        <div>
          <button type="button" class="btn btn-outline btn-sm" onclick="toggleStaffDrawer(${idx})">Expand</button>
        </div>
      </div>
      <div class="staff-drawer" id="drawer_${idx}">
        <div id="drawerForm_${idx}"></div>
        <div class="actions-bar" style="margin-top:14px;">
          <button type="button" class="btn btn-teal btn-sm" onclick="saveAndApproveStaff(${idx})">✓ Save &amp; Approve</button>
          <button type="button" class="btn btn-danger-outline btn-sm" onclick="removeStaffEntry(${idx})">Remove</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="toggleStaffDrawer(${idx})">Collapse</button>
        </div>
      </div>
    </div>
  `).join("");

  updateApprovalProgress();
}

window.toggleStaffDrawer = function(idx) {
  const drawer = document.getElementById(`drawer_${idx}`);
  const isOpen = drawer.classList.toggle("open");
  if (isOpen) {
    const isSchool = isSchoolType(state.activeInst.type);
    const prefix = `ed${idx}`;
    document.getElementById(`drawerForm_${idx}`).innerHTML = buildStaffFormHTML(prefix, isSchool, state.setupCourses, false);
    drawerCtrls[idx] = wireStaffForm(prefix, isSchool, state.setupCourses, idx);
    drawerCtrls[idx].populate(state.staffList[idx]);
  }
};

window.saveAndApproveStaff = function(idx) {
  hideAlert("adminAlert");
  const res = drawerCtrls[idx].extractAndValidate();
  if (res.error) return showAlert("adminAlert", res.error);

  if (res.data.pen) {
    const dup = state.staffList.find((x, i) => i !== idx && x.pen === res.data.pen);
    if (dup) return showAlert("adminAlert", `PEN ${res.data.pen} is already listed under ${dup.name}.`);
  }

  state.staffList[idx] = { ...state.staffList[idx], ...res.data, approved: true };
  renderStaffFeed();
};

window.removeStaffEntry = function(idx) {
  if (!confirm(`Remove ${state.staffList[idx].name} from the roster?`)) return;
  state.staffList.splice(idx, 1);
  renderStaffFeed();
};

function handleAddManualStaff() {
  hideAlert("adminAlert");
  const res = manualFormCtrl.extractAndValidate();
  if (res.error) return showAlert("adminAlert", res.error);

  if (res.data.pen) {
    const dup = state.staffList.find(x => x.pen === res.data.pen);
    if (dup) return showAlert("adminAlert", `PEN ${res.data.pen} is already listed under ${dup.name}.`);
  }

  state.staffList.unshift({ ...res.data, submittedAt: "Added Manually", approved: true });
  manualFormCtrl.reset();
  renderStaffFeed();
  showAlert("adminAlert", `${res.data.name} added and marked Approved.`, "success");
}

function updateApprovalProgress() {
  const total = state.staffList.length;
  const approved = state.staffList.filter(s => s.approved).length;
  const pendingCount = total - approved;
  const el = document.getElementById("approvalProgress");
  const certChecked = document.getElementById("chkFinalDeclaration").checked;
  const warnBox = document.getElementById("pendingCertWarn");

  if (total === 0) {
    el.textContent = "Waiting for staff entries before final lock.";
    el.style.color = "var(--muted)";
    warnBox.classList.remove("show");
  } else if (pendingCount > 0) {
    el.textContent = `${approved} of ${total} staff approved — ${pendingCount} pending review.`;
    el.style.color = "var(--warn)";
    if (certChecked) {
      document.getElementById("pendingCertWarnText").textContent =
        `Warning: ${pendingCount} staff entr${pendingCount > 1 ? "ies are" : "y is"} still Pending Review. Expand and approve all pending entries before final lock.`;
      warnBox.classList.add("show");
    } else {
      warnBox.classList.remove("show");
    }
  } else {
    el.textContent = `All ${total} of ${total} staff entries approved. Ready for Official Lock.`;
    el.style.color = "var(--success)";
    warnBox.classList.remove("show");
  }

  document.getElementById("finalLockBtn").disabled = !(total > 0 && pendingCount === 0 && certChecked);
}

function handlePreviewFinalLock() {
  hideAlert("adminAlert");
  const subName = toSmartTitleCase(document.getElementById("subName").value, true);
  const subDesig = toSmartTitleCase(document.getElementById("subDesig").value);
  if (!isValidName(subName) || !subDesig) {
    return showAlert("adminAlert", "Enter the Name and Designation of the person submitting.");
  }

  const inst = state.activeInst;
  const staffSummaryRows = state.staffList.map((s, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><strong>${escapeHtml(s.name)}</strong> (${escapeHtml(s.pen || "Guest")})</td>
      <td>${escapeHtml(s.designation)}${s.subject ? " — " + escapeHtml(s.subject) : ""}</td>
      <td>${escapeHtml(s.primaryMobile)}</td>
    </tr>
  `).join("");

  const html = `
    <p style="margin-bottom:10px;">Confirm the final official report before locking. Once locked, you will be able to print the Official Custody Copy.</p>
    <table class="summary-table">
      <tr><th>Institution</th><td><strong>${escapeHtml(inst.name)}</strong> (${escapeHtml(inst.code)}) — ${escapeHtml(inst.district)}</td></tr>
      <tr><th>Approved Staff</th><td>${state.staffList.length} Staff Members</td></tr>
      <tr><th>Submitted By</th><td>${escapeHtml(subName)} (${escapeHtml(subDesig)})</td></tr>
    </table>
    <table class="summary-table">
      <thead><tr><th style="width:6%;">#</th><th style="width:36%;">Name &amp; PEN</th><th style="width:38%;">Designation</th><th style="width:20%;">Mobile</th></tr></thead>
      <tbody>${staffSummaryRows}</tbody>
    </table>
  `;

  openSummaryModal("Final Official Lock Summary", html, "Accept & Lock Official Record", () => executeFinalLock(subName, subDesig));
}

async function executeFinalLock(subName, subDesig) {
  closeSummaryModal();
  const btn = document.getElementById("finalLockBtn");
  btn.disabled = true; btn.textContent = "Locking Official Record...";

  try {
    const res = await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "finalize_lock",
        pin: state.activePin,
        institution: state.activeInst,
        courses: state.setupCourses,
        staff: state.staffList,
        submittedBy: { name: subName, designation: subDesig }
      })
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);

    buildEvidencePrintout(json, { name: subName, designation: subDesig });
    document.getElementById("lockSuccessMeta").textContent =
      `Submission ID: ${json.submissionId} | Verification Hash: ${json.verificationHash} | Timestamp: ${json.serverTimestamp}`;
    document.getElementById("lockSuccessBox").style.display = "block";
  } catch (err) {
    showAlert("adminAlert", "Error: " + err.message);
    btn.disabled = false;
  } finally {
    btn.textContent = "Preview Final Report & Lock Official Record";
  }
}

// =========================================================================
// PAGE 2: MOBILE-FIRST STAFF SELF-ENTRY (With WhatsApp GET Fallback & Preview)
// =========================================================================
async function initStaffSelfEntryPage(code) {
  document.body.classList.add("staff-mode");
  document.getElementById("adminPage").style.display = "none";
  document.getElementById("staffPage").style.display = "block";

  try {
    const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=get_public&code=${encodeURIComponent(code)}`, { redirect: "follow" });
    const json = await res.json();
    if (!json.success) throw new Error(json.message);

    state.selfInst = json.institution;
    state.selfCourses = (json.courses || []).map(c => ({ name: extractCourseName(c), batches: Number(c.batches) || 1 }));
    const isSchool = isSchoolType(state.selfInst.type);

    document.getElementById("selfInstTitle").textContent = state.selfInst.name;
    document.getElementById("selfInstMeta").textContent = `${state.selfInst.code} • ${state.selfInst.type} • ${state.selfInst.district}`;
    document.getElementById("selfStaffFormContainer").innerHTML = buildStaffFormHTML("self", isSchool, state.selfCourses, true);
    selfFormCtrl = wireStaffForm("self", isSchool, state.selfCourses);
    document.getElementById("selfFormBody").style.display = "block";
  } catch (err) {
    document.getElementById("selfInstTitle").textContent = "Invalid Institution Link";
    showAlert("staffAlert", "Could not load institution: " + err.message);
  }
}

function handlePreviewSelfEntry() {
  hideAlert("staffAlert");
  const resObj = selfFormCtrl.extractAndValidate();
  if (resObj.error) return showAlert("staffAlert", resObj.error);
  const s = resObj.data;

  const html = `
    <p style="margin-bottom:10px;">Check your details carefully before submitting:</p>
    <table class="summary-table">
      <tr><th>Staff Name</th><td><strong>${escapeHtml(s.name)}</strong></td><th>PEN</th><td>${escapeHtml(s.pen || "Guest / N/A")}</td></tr>
      <tr><th>Gender</th><td>${escapeHtml(s.gender || "—")}</td><th>Date of Birth</th><td>${escapeHtml(s.dob || "—")}</td></tr>
      <tr><th>Category</th><td>${escapeHtml(s.category)}</td><th>Employment Status</th><td>${escapeHtml(s.status)}</td></tr>
      <tr><th>Designation</th><td>${escapeHtml(s.designation)}</td><th>Subject / Course</th><td>${s.subject ? escapeHtml(s.subject + " (" + s.course + ")") : "—"}</td></tr>
      <tr><th>Primary Mobile</th><td>${escapeHtml(s.primaryMobile)}</td><th>Alternate Mobile</th><td>${escapeHtml(s.alternateMobile || "—")}</td></tr>
      <tr><th>Call Preference</th><td>${escapeHtml(s.callPref)}</td><th>WhatsApp Preference</th><td>${escapeHtml(s.waPref)}</td></tr>
      <tr><th>Email</th><td>${escapeHtml(s.email || "—")}</td><th>Blood Group</th><td>${escapeHtml(s.bloodGroup || "—")}${s.bloodDonate ? " (Donate: " + escapeHtml(s.bloodDonate) + ")" : ""}</td></tr>
      <tr><th>DOJ in Service</th><td>${escapeHtml(s.dojService || "—")}</td><th>DOJ in VHSE</th><td>${escapeHtml(s.dojVhse || "—")}</td></tr>
      <tr><th>DOJ Current Inst.</th><td>${escapeHtml(s.dateOfJoining || "—")}</td><th>Retirement Date</th><td>${escapeHtml(s.retirementDate || "—")}</td></tr>
      <tr><th>Special Roles</th><td colspan="3">${escapeHtml(s.specialRoles || "—")}</td></tr>
    </table>
  `;

  openSummaryModal("Review Your Details", html, "Confirm & Submit", () => submitSelfEntry(false, s));
}

async function postWithWhatsAppFallback(payload) {
  try {
    const res = await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    return await res.json();
  } catch (postErr) {
    const url = `${CONFIG.APPS_SCRIPT_URL}?action=add_staff_self_get&payload=${encodeURIComponent(JSON.stringify(payload))}`;
    const resGet = await fetch(url, { method: "GET", redirect: "follow" });
    return await resGet.json();
  }
}

async function submitSelfEntry(confirmOverwrite = false, validatedData = null) {
  closeSummaryModal();
  hideAlert("staffAlert");

  const data = validatedData || selfFormCtrl.extractAndValidate().data;
  if (!data) return;

  const btn = document.getElementById("submitSelfBtn");
  btn.disabled = true; btn.textContent = "Submitting...";

  try {
    const payload = {
      action: "add_staff_self",
      code: state.selfInst.code,
      staff: data,
      confirmOverwrite
    };

    const json = await postWithWhatsAppFallback(payload);

    if (json.duplicate) {
      document.getElementById("overwriteMsg").innerHTML =
        `An entry for <strong>${escapeHtml(json.identifier)}</strong> (<strong>${escapeHtml(json.existingName)}</strong>) already exists. Do you want to replace your previous submission with these new details?`;
      document.getElementById("overwriteBox").classList.add("show");
      btn.disabled = false; btn.textContent = "Preview Summary & Submit";
      return;
    }

    if (!json.success) throw new Error(json.message);

    document.getElementById("overwriteBox").classList.remove("show");
    state.lastSelfSubmitted = { data, timestamp: json.serverTimestamp || "" };
    buildSelfPrintout(state.selfInst, data, json.serverTimestamp || "");

    selfFormCtrl.reset();
    document.getElementById("chkSelfVerify").checked = false;
    document.getElementById("selfFormBody").style.display = "none";
    document.getElementById("selfSuccessMsg").textContent = json.message;

    document.getElementById("journeyPromptBox").style.display = "block";
    document.getElementById("journeyCardBox").style.display = "none";
    document.getElementById("showJourneyBtn").onclick = () => {
      document.getElementById("journeyPromptBox").style.display = "none";
      document.getElementById("journeyCardBox").style.display = "block";
      renderJourneySummary(state.selfInst, data);
    };

    document.getElementById("selfSuccessBox").style.display = "block";
  } catch (err) {
    showAlert("staffAlert", "Error: " + err.message);
    btn.disabled = false;
  } finally {
    btn.textContent = "Preview Summary & Submit";
  }
}

// =========================================================================
// PRINTOUT BUILDERS (Setup Copy, Staff Copy, Final Evidence Custody Copy)
// =========================================================================
function buildSetupPrintout(inst, courses) {
  const coursesText = courses.map(c => `${c.name} (${c.batches} Batch${c.batches > 1 ? "es" : ""})`).join(", ");
  document.getElementById("printReceipt").innerHTML = `
    <div class="receipt-header">
      <h2 style="margin:0;">VHSE CONTACTS — INSTITUTION SETUP COPY</h2>
      <div style="font-size:9.5pt; margin-top:3px;">Directorate of General Education (VHSE Wing), Government of Kerala</div>
    </div>
    <table class="print-table">
      <tr><th>Code</th><td>${escapeHtml(inst.code)}</td><th>Type</th><td>${escapeHtml(inst.type)}</td><th>District</th><td>${escapeHtml(inst.district)}</td></tr>
      <tr><th>Official Name</th><td colspan="3"><strong>${escapeHtml(inst.name)}</strong>${inst.placeNameMl ? ` (${escapeHtml(inst.placeNameMl)})` : ""}</td><th>Regional Office</th><td>${escapeHtml(inst.regionalOffice || "—")}</td></tr>
      ${isSchoolType(inst.type) ? `<tr><th>Category</th><td>${escapeHtml(inst.schoolCategory)}</td><th>Gender</th><td>${escapeHtml(inst.schoolGender)}</td><th>UDISE+ Code</th><td>${escapeHtml(inst.udiseCode || "—")}</td></tr>` : ""}
      <tr><th>Address</th><td colspan="5">${escapeHtml([inst.address1, inst.address2, inst.postOffice, "PIN: " + inst.pin, "Taluk: " + inst.taluk, inst.localBodyName + " (" + inst.localBodyType + ")"].filter(Boolean).join(", "))}</td></tr>
      <tr><th>Phone(s)</th><td colspan="2">${escapeHtml(inst.primaryPhone)}${inst.alternatePhone ? " / " + escapeHtml(inst.alternatePhone) : ""}</td><th>Email</th><td colspan="2">${escapeHtml(inst.email)}</td></tr>
      <tr><th>Treasury</th><td colspan="2">${escapeHtml(inst.treasury || inst.subTreasury || "—")}</td><th>DDO Code</th><td colspan="2">${escapeHtml(inst.ddoCode || "—")}</td></tr>
      <tr><th>Entrance Gate GPS</th><td colspan="2">${escapeHtml(inst.latitude)}, ${escapeHtml(inst.longitude)}</td><th>Campus Note</th><td colspan="2">${escapeHtml(inst.campusNote || "—")}</td></tr>
      ${isSchoolType(inst.type) ? `<tr><th>Courses &amp; Batches</th><td colspan="5">${escapeHtml(coursesText)}</td></tr>` : ""}
    </table>
  `;
}

function buildSelfPrintout(inst, s, timestamp) {
  document.getElementById("printReceipt").innerHTML = `
    <div class="receipt-header">
      <h2 style="margin:0;">VHSE CONTACTS — STAFF SELF-ENTRY RECEIPT</h2>
      <div style="font-size:9.5pt; margin-top:3px;">${escapeHtml(inst.name)} (${escapeHtml(inst.code)}) • ${escapeHtml(inst.district)}</div>
    </div>
    <div class="receipt-meta">
      <div><strong>Status:</strong> Submitted (Pending Principal/Clerk Approval)</div>
      <div><strong>Timestamp:</strong> ${escapeHtml(timestamp)}</div>
    </div>
    <table class="print-table">
      <tr><th>Staff Name</th><td><strong>${escapeHtml(s.name)}</strong></td><th>PEN</th><td>${escapeHtml(s.pen || "Guest / N/A")}</td></tr>
      <tr><th>Gender</th><td>${escapeHtml(s.gender || "—")}</td><th>Date of Birth</th><td>${escapeHtml(s.dob || "—")}</td></tr>
      <tr><th>Category</th><td>${escapeHtml(s.category)}</td><th>Employment Status</th><td>${escapeHtml(s.status)}</td></tr>
      <tr><th>Designation</th><td>${escapeHtml(s.designation)}</td><th>Subject / Course</th><td>${s.subject ? escapeHtml(s.subject + " (" + s.course + ")") : "—"}</td></tr>
      <tr><th>Primary Mobile</th><td>${escapeHtml(s.primaryMobile)}</td><th>Alternate Mobile</th><td>${escapeHtml(s.alternateMobile || "—")}</td></tr>
      <tr><th>Preferred Phone (Calls)</th><td>${escapeHtml(s.callPref)}</td><th>Preferred Phone (WhatsApp)</th><td>${escapeHtml(s.waPref)}</td></tr>
      <tr><th>Email</th><td>${escapeHtml(s.email || "—")}</td><th>Blood Group</th><td>${escapeHtml(s.bloodGroup || "—")}${s.bloodDonate ? " (Donate: " + escapeHtml(s.bloodDonate) + ")" : ""}</td></tr>
      <tr><th>DOJ in Service</th><td>${escapeHtml(s.dojService || "—")}</td><th>DOJ in VHSE</th><td>${escapeHtml(s.dojVhse || "—")}</td></tr>
      <tr><th>DOJ Current Inst.</th><td>${escapeHtml(s.dateOfJoining || "—")}</td><th>Retirement Date</th><td>${escapeHtml(s.retirementDate || "—")}</td></tr>
      <tr><th>Special Roles</th><td colspan="3">${escapeHtml(s.specialRoles || "—")}</td></tr>
    </table>
  `;
}

function buildEvidencePrintout(meta, submittedBy) {
  const inst = state.activeInst;
  const isSchool = isSchoolType(inst.type);

  const staffRows = state.staffList.map((s, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><strong>${escapeHtml(s.name)}</strong><br/><small>PEN: ${escapeHtml(s.pen || "N/A")} | ${escapeHtml(s.category)}</small></td>
      <td>${escapeHtml(s.designation)}${s.subject ? `<br/><small>${escapeHtml(s.subject)} (${escapeHtml(s.course)})</small>` : ""}${s.specialRoles ? `<br/><small>Roles: ${escapeHtml(s.specialRoles)}</small>` : ""}</td>
      <td>${escapeHtml(s.primaryMobile)}${s.alternateMobile ? `<br/>Alt: ${escapeHtml(s.alternateMobile)}<br/><small>Calls: ${s.callPref} | WA: ${s.waPref}</small>` : ""}${s.email ? `<br/><small>${escapeHtml(s.email)}</small>` : ""}</td>
      <td>${escapeHtml(s.status)}${s.bloodGroup ? ` | Blood: ${escapeHtml(s.bloodGroup)} (${escapeHtml(s.bloodDonate || "—")})` : ""}<br/><small>Svc: ${escapeHtml(s.dojService || "—")} | VHSE: ${escapeHtml(s.dojVhse || "—")}<br/>Inst: ${escapeHtml(s.dateOfJoining || "—")} | Ret: ${escapeHtml(s.retirementDate || "—")}</small></td>
    </tr>
  `).join("");

  const coursesText = state.setupCourses.map(c => `${c.name} (${c.batches} Batch${c.batches > 1 ? "es" : ""})`).join(", ");

  document.getElementById("printReceipt").innerHTML = `
    <div class="receipt-header">
      <h2 style="margin:0;">VHSE CONTACTS — OFFICIAL DIRECTORY SUBMISSION RECORD</h2>
      <div style="font-size:9.5pt; margin-top:3px;">Directorate of General Education (VHSE Wing), Government of Kerala</div>
    </div>

    <div class="receipt-meta">
      <div><strong>Submission ID:</strong> ${escapeHtml(meta.submissionId)}</div>
      <div><strong>Verification Hash:</strong> ${escapeHtml(meta.verificationHash)}</div>
      <div><strong>Server Timestamp:</strong> ${escapeHtml(meta.serverTimestamp)}</div>
    </div>

    <h3 style="margin:8px 0 5px; border:none;">1. Institution Details</h3>
    <table class="print-table">
      <tr><th>Code</th><td>${escapeHtml(inst.code)}</td><th>Type</th><td>${escapeHtml(inst.type)}</td><th>District</th><td>${escapeHtml(inst.district)}</td></tr>
      <tr><th>Official Name</th><td colspan="3"><strong>${escapeHtml(inst.name)}</strong>${inst.placeNameMl ? ` (${escapeHtml(inst.placeNameMl)})` : ""}</td><th>Regional Office</th><td>${escapeHtml(inst.regionalOffice || "—")}</td></tr>
      ${isSchool ? `<tr><th>Category</th><td>${escapeHtml(inst.schoolCategory)}</td><th>Gender</th><td>${escapeHtml(inst.schoolGender)}</td><th>UDISE+ Code</th><td>${escapeHtml(inst.udiseCode || "—")}</td></tr>` : ""}
      <tr><th>Address</th><td colspan="5">${escapeHtml([inst.address1, inst.address2, inst.postOffice, "PIN: " + inst.pin, "Taluk: " + inst.taluk, inst.localBodyName + " (" + inst.localBodyType + ")"].filter(Boolean).join(", "))}</td></tr>
      <tr><th>Phone(s)</th><td colspan="2">${escapeHtml(inst.primaryPhone)}${inst.alternatePhone ? " / " + escapeHtml(inst.alternatePhone) : ""}</td><th>Email</th><td colspan="2">${escapeHtml(inst.email)}</td></tr>
      <tr><th>Treasury</th><td colspan="2">${escapeHtml(inst.treasury || inst.subTreasury || "—")}</td><th>DDO Code</th><td colspan="2">${escapeHtml(inst.ddoCode || "—")}</td></tr>
      <tr><th>Entrance Gate GPS</th><td colspan="2">${escapeHtml(inst.latitude)}, ${escapeHtml(inst.longitude)}</td><th>Campus Note</th><td colspan="2">${escapeHtml(inst.campusNote || "—")}</td></tr>
      ${isSchool ? `<tr><th>Courses &amp; Batches</th><td colspan="5">${escapeHtml(coursesText)}</td></tr>` : ""}
    </table>

    <h3 style="margin:8px 0 5px; border:none;">2. Verified Staff Roster (${state.staffList.length})</h3>
    <table class="print-table">
      <thead>
        <tr><th>#</th><th>Name, PEN &amp; Category</th><th>Designation, Subject &amp; Charges</th><th>Contact &amp; Preferences</th><th>Status, Blood &amp; Service Dates</th></tr>
      </thead>
      <tbody>${staffRows}</tbody>
    </table>

    <p style="font-size:9pt; margin-top:10px;">
      <strong>Official Declaration:</strong> Certified that all institution, location, course, and staff details listed above have been verified against official records and locked into VHSE Contacts under Verification Hash <strong>${escapeHtml(meta.verificationHash)}</strong>. A signed copy of this record shall be retained at the office for future reference or dispute resolution.
    </p>

    <div class="sig-grid">
      <div class="sig-box">
        <strong>Prepared / Submitted By:</strong><br/>
        ${escapeHtml(submittedBy.name)} (${escapeHtml(submittedBy.designation)})<br/><br/>
        Signature &amp; Date
      </div>
      <div class="sig-box">
        <strong>Verified &amp; Certified By:</strong><br/>
        Principal / Head of Office<br/><br/>
        Signature, Date &amp; Official Office Seal
      </div>
    </div>
  `;
}

// =========================================================================
// YOUR LIFE SNAPSHOT — ROLE-AWARE QUOTES + 15 VARIATIONS + LIVE TICKER
// =========================================================================
let journeyTickerId = null;

function formatDateSpan(fromDate, toDate) {
  if (!fromDate || !toDate || isNaN(fromDate.getTime()) || isNaN(toDate.getTime()) || toDate < fromDate) return "";
  let years = toDate.getFullYear() - fromDate.getFullYear();
  let months = toDate.getMonth() - fromDate.getMonth();
  if (toDate.getDate() < fromDate.getDate()) months--;
  if (months < 0) { years--; months += 12; }
  const parts = [];
  if (years > 0) parts.push(`${years} year${years > 1 ? "s" : ""}`);
  if (months > 0) parts.push(`${months} month${months > 1 ? "s" : ""}`);
  return parts.length ? parts.join(" and ") : "less than a month";
}

function formatTenure(isoDate) {
  return isoDate ? formatDateSpan(new Date(isoDate + "T00:00:00"), new Date()) : "";
}

function formatTimeToRetirement(isoDate) {
  return isoDate ? formatDateSpan(new Date(), new Date(isoDate + "T00:00:00")) : "";
}

function renderJourneySummary(inst, s) {
  if (journeyTickerId) clearInterval(journeyTickerId);

  const dobDate = s.dob ? new Date(s.dob + "T00:00:00") : null;
  const sentenceEl = document.getElementById("liveLivedSentence");

  function updateTicker() {
    if (!dobDate || isNaN(dobDate.getTime())) {
      sentenceEl.textContent = "";
      return;
    }
    const diffSec = Math.max(0, Math.floor((Date.now() - dobDate.getTime()) / 1000));
    const days = Math.floor(diffSec / 86400);
    const hours = Math.floor((diffSec % 86400) / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const secs = diffSec % 60;
    sentenceEl.innerHTML = `At this moment you have lived <span style="color:var(--primary);">${days.toLocaleString()}</span> days, <span style="color:var(--primary);">${hours}</span> Hrs, <span style="color:var(--primary);">${mins}</span> Mins, <span style="color:var(--primary);">${secs}</span> Secs.`;
  }

  updateTicker();
  journeyTickerId = setInterval(updateTicker, 1000);

  // Teaching quotes strictly for Teaching Staff or Principals who also teach
  const isTeacher = s.category.includes("Teaching") || !!s.alsoTeaches;
  const quotePool = isTeacher ? CONFIG.TEACHING_QUOTES : CONFIG.GENERAL_QUOTES;
  const quote = quotePool[Math.floor(Math.random() * quotePool.length)];
  document.getElementById("journeyQuote").textContent = quote;

  const name = `<strong>${escapeHtml(s.name)}</strong>`;
  const instName = `<strong>${escapeHtml(inst.name)}</strong>`;
  const role = s.subject ? `${escapeHtml(s.designation)} (${escapeHtml(s.subject)})` : escapeHtml(s.designation);
  const svc = formatTenure(s.dojService);
  const vhse = formatTenure(s.dojVhse);
  const curr = formatTenure(s.dateOfJoining);
  const rem = formatTimeToRetirement(s.retirementDate);

  const svcPhrase = svc
    ? `You have contributed <strong>${svc}</strong> to Government service${vhse && s.dojVhse !== s.dojService ? ` (including <strong>${vhse}</strong> in VHSE)` : ""}${curr ? ` and <strong>${curr}</strong> at ${instName}` : ""}.`
    : `Your work at ${instName} adds real strength to the VHSE family.`;

  const remPhrase = rem
    ? `With <strong>${rem}</strong> of rewarding service still ahead before a well-earned retirement, there are plenty of bright milestones yet to come!`
    : `Every milestone you have achieved so far stands as a proud legacy of dedication.`;

  const extras = [];
  if (s.specialRoles) {
    extras.push(`Taking on additional charges like <strong>${escapeHtml(s.specialRoles.replace(/\s*\|\s*/g, ", "))}</strong> shows how deeply your team can count on you.`);
  }
  if (s.bloodDonate === "Yes") {
    extras.push(`A heartfelt thank you for your willingness to donate blood (${escapeHtml(s.bloodGroup)}) — a quiet act of generosity that saves lives.`);
  }

  const variations = [
    [`Hello ${name}! Thank you for keeping your official profile up to date.`, `Serving as ${role} at ${instName}, your steady efforts make a real difference every single day.`, svcPhrase, remPhrase, `Wishing you great health, fresh energy, and many proud moments ahead!`],
    [`Warm greetings, ${name}!`, `In your role as ${role} at ${instName}, you bring experience and care to everything you handle.`, svcPhrase, remPhrase, `May the days ahead bring you joy, peace, and continued success.`],
    [`Great to have your record updated, ${name}!`, `Behind every well-run institution are dependable people like you—thank you for your work as ${role} at ${instName}.`, svcPhrase, remPhrase, `Here’s to many more fulfilling days with your colleagues and community.`],
    [`Thank you, ${name}, for taking a moment to submit your details.`, `As ${role} at ${instName}, your dedication quietly makes a lasting difference.`, svcPhrase, remPhrase, `Keep shining and inspiring everyone around you!`],
    [`A big thank you, ${name}!`, `Your presence as ${role} at ${instName} adds warmth, discipline, and purpose to the institution.`, svcPhrase, remPhrase, `Wishing you a wonderful journey ahead filled with good health and happiness.`],
    [`Hi ${name} — your details are safely recorded!`, `Working as ${role} at ${instName} is no small responsibility, and your commitment truly counts.`, svcPhrase, remPhrase, `May every upcoming chapter be even more rewarding than the last.`],
    [`Well done, ${name}!`, `As ${role} at ${instName}, you play a vital part in carrying the VHSE mission forward.`, svcPhrase, remPhrase, `Wishing you endless positivity and proud achievements in the years to come.`],
    [`Greetings, ${name}!`, `Every smooth day at ${instName} reflects the sincerity you put into your role as ${role}.`, svcPhrase, remPhrase, `Stay healthy, stay curious, and keep making a difference!`],
    [`Thank you for updating your profile, ${name}!`, `Serving as ${role} at ${instName}, your consistency and experience are assets to the entire department.`, svcPhrase, remPhrase, `May your path ahead be full of meaningful work and happy memories.`],
    [`Hello ${name}, glad to have you on board!`, `As ${role} at ${instName}, the care you put into your duties leaves a mark that lasts well beyond the workday.`, svcPhrase, remPhrase, `Wishing you strength, smiles, and continued excellence.`],
    [`Appreciate your time, ${name}!`, `Your journey as ${role} at ${instName} is a wonderful blend of hard work and public service.`, svcPhrase, remPhrase, `Here’s to good health, great teamwork, and bright days ahead!`],
    [`Namaskaram, ${name}!`, `As ${role} at ${instName}, your daily contribution helps build a stronger future for Kerala’s VHSE community.`, svcPhrase, remPhrase, `May the coming years bring you deep satisfaction and joy.`],
    [`Thanks a ton, ${name}!`, `People like you—serving faithfully as ${role} at ${instName}—are the true backbone of the VHSE wing.`, svcPhrase, remPhrase, `Wishing you vibrant health and many more reasons to smile.`],
    [`All set, ${name}!`, `From routine tasks to big milestones, your work as ${role} at ${instName} truly matters.`, svcPhrase, remPhrase, `Keep moving forward with pride—the best is yet to come!`],
    [`Wonderful, ${name}!`, `As ${role} at ${instName}, you’ve built a journey worth celebrating.`, svcPhrase, remPhrase, `Wishing you warmth, wisdom, and happiness in every step ahead!`]
  ];

  const chosen = variations[Math.floor(Math.random() * variations.length)];
  const finalLines = [...chosen.slice(0, 4), ...extras, chosen[4]];

  document.getElementById("journeyText").innerHTML = finalLines.map(l => `<p style="margin-bottom:6px;">${l}</p>`).join("");

  document.getElementById("copyJourneyBtn").onclick = () => {
    const plain = [
      sentenceEl.innerText,
      document.getElementById("journeyQuote").innerText,
      document.getElementById("journeyText").innerText
    ].filter(Boolean).join("\n\n");
    navigator.clipboard.writeText(plain);
    document.getElementById("copyJourneyBtn").textContent = "Copied!";
    setTimeout(() => { document.getElementById("copyJourneyBtn").textContent = "Copy Snapshot"; }, 2000);
  };
}
