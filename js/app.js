// =========================================================================
// js/app.js — Application Bootstrap & Event Wiring
// =========================================================================

document.addEventListener("DOMContentLoaded", () => {
  // Modal wiring
  document.getElementById("summaryCloseX").addEventListener("click", closeSummaryModal);
  document.getElementById("summaryCancelBtn").addEventListener("click", closeSummaryModal);
  document.getElementById("summaryConfirmBtn").addEventListener("click", () => {
    if (typeof modalConfirmHandler === "function") modalConfirmHandler();
  });

  // Staff Self-Entry Route
  const params = new URLSearchParams(window.location.search);
  if (params.get("mode") === "staff" && params.get("code")) {
    state.isStaffMode = true;
    initStaffSelfEntryPage(params.get("code").trim().toUpperCase());

    document.getElementById("chkSelfVerify").addEventListener("change", e => {
      document.getElementById("submitSelfBtn").disabled = !e.target.checked;
    });
    document.getElementById("submitSelfBtn").addEventListener("click", handlePreviewSelfEntry);
    document.getElementById("confirmOverwriteBtn").addEventListener("click", () => submitSelfEntry(true));
    document.getElementById("cancelOverwriteBtn").addEventListener("click", () => {
      document.getElementById("overwriteBox").classList.remove("show");
    });
    document.getElementById("selfSubmitAnotherBtn").addEventListener("click", () => {
      document.getElementById("selfSuccessBox").style.display = "none";
      document.getElementById("selfFormBody").style.display = "block";
      document.getElementById("submitSelfBtn").disabled = true;
    });
    return;
  }

  // Admin Page Initialization
  populateSelect(document.getElementById("schoolCategory"), CONFIG.SCHOOL_CATEGORIES, true, "-- Select Category --");
  populateSelect(document.getElementById("courseSelect"), CONFIG.COURSES, true, "-- Select Course --");

  initGateMap();
  updateSetupUIByType();
  loadLocalBodiesData();
  renderSetupCourses();

  // Tabs & Cascading Jurisdiction Listeners
  document.querySelectorAll(".admin-tab").forEach(t => t.addEventListener("click", () => switchAdminTab(t.dataset.tab)));
  document.getElementById("instType").addEventListener("change", updateSetupUIByType);
  document.getElementById("district").addEventListener("change", handleDistrictChange);
  document.getElementById("taluk").addEventListener("change", updateTreasuryDropdown);
  document.getElementById("localBodyType").addEventListener("change", updateLocalBodyDropdown);
  document.getElementById("localBodyName").addEventListener("change", handleLocalBodyZoom);
  document.getElementById("localBodyOther").addEventListener("blur", handleLocalBodyZoom);
  document.getElementById("pin").addEventListener("input", e => {
    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 6);
    if (e.target.value.length === 6) handlePinInput();
  });

  // Strict Numeric Enforcement on Code Fields
  ["schoolCode", "udiseCode", "ddoCode"].forEach(id => {
    document.getElementById(id).addEventListener("input", e => {
      e.target.value = e.target.value.replace(/\D/g, "");
    });
  });

  // Reverification Lookup & Edited Badge Tracking
  document.getElementById("fetchMasterBtn").addEventListener("click", handleFetchMasterRecord);
  TRACKED_SETUP_FIELDS.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", () => EditTracker.check(id));
      el.addEventListener("change", () => EditTracker.check(id));
    }
  });

  document.querySelectorAll("select[data-other]").forEach(sel => {
    sel.addEventListener("change", () => {
      document.getElementById(sel.dataset.other).classList.toggle("show", sel.value === OTHER_VAL);
      resetSetupCheckbox();
    });
  });

  document.querySelectorAll("#tab-setup input, #tab-setup select").forEach(el => {
    if (el.id !== "chkSetupVerify") el.addEventListener("change", resetSetupCheckbox);
  });

  document.querySelectorAll(".title-case").forEach(inp => {
    inp.addEventListener("blur", () => { inp.value = toSmartTitleCase(inp.value, inp.classList.contains("name-only")); });
  });

  document.getElementById("instEmail").addEventListener("blur", e => { e.target.value = cleanSpaces(e.target.value).toLowerCase(); });
  document.getElementById("pasteCoords").addEventListener("change", e => parsePastedLocation(e.target.value));
  document.getElementById("pasteCoords").addEventListener("paste", e => setTimeout(() => parsePastedLocation(e.target.value), 50));
  document.getElementById("gpsBtn").addEventListener("click", handleDeviceGPS);

  ["latInput", "lngInput"].forEach(id => {
    document.getElementById(id).addEventListener("change", () => {
      const lat = parseFloat(document.getElementById("latInput").value);
      const lng = parseFloat(document.getElementById("lngInput").value);
      if (isValidKeralaCoord(lat, lng)) setGateCoordinates(lat, lng, true);
    });
  });

  document.getElementById("addCourseBtn").addEventListener("click", () => {
    hideAlert("adminAlert");
    const name = getSelOrOther(document.getElementById("courseSelect"), document.getElementById("courseOther"));
    const batches = Number(document.getElementById("courseBatches").value) || 1;
    if (!name) return showAlert("adminAlert", "Select or enter a course name.");
    if (state.setupCourses.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      return showAlert("adminAlert", `"${name}" is already added.`);
    }
    state.setupCourses.push({ name, batches });
    document.getElementById("courseSelect").value = "";
    document.getElementById("courseOther").value = "";
    document.getElementById("courseOtherWrap").classList.remove("show");
    document.getElementById("courseBatches").value = "1";
    renderSetupCourses();
    resetSetupCheckbox();
  });

  document.getElementById("chkSetupVerify").addEventListener("change", e => {
    document.getElementById("saveSetupBtn").disabled = !e.target.checked;
  });
  document.getElementById("saveSetupBtn").addEventListener("click", handlePreviewSetup);

  document.getElementById("resumeBtn").addEventListener("click", () => {
    loadExistingInstitution(
      cleanSpaces(document.getElementById("resumeCode").value).toUpperCase(),
      cleanSpaces(document.getElementById("resumePin").value),
      true
    );
  });

  // Review Tab Controls
  document.querySelectorAll("#filterPills .pill").forEach(p => {
    p.addEventListener("click", () => {
      document.querySelectorAll("#filterPills .pill").forEach(x => x.classList.remove("active"));
      p.classList.add("active");
      state.activeFilter = p.dataset.filter;
      renderStaffFeed();
    });
  });

  document.getElementById("jumpPendingBtn").addEventListener("click", () => {
    document.querySelectorAll("#filterPills .pill").forEach(x => x.classList.toggle("active", x.dataset.filter === "pending"));
    state.activeFilter = "pending";
    renderStaffFeed();
    document.getElementById("staffFeedContainer").scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("refreshStaffBtn").addEventListener("click", refreshStaffEntries);
  document.getElementById("toggleManualAddBtn").addEventListener("click", () => {
    const box = document.getElementById("manualAddBox");
    box.style.display = box.style.display === "none" ? "block" : "none";
  });
  document.getElementById("closeManualAddBtn").addEventListener("click", () => {
    document.getElementById("manualAddBox").style.display = "none";
  });
  document.getElementById("saveManualStaffBtn").addEventListener("click", handleAddManualStaff);
  document.getElementById("chkFinalDeclaration").addEventListener("change", updateApprovalProgress);
  document.getElementById("finalLockBtn").addEventListener("click", handlePreviewFinalLock);
});
