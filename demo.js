(function () {
  var SYNTHETIC_RECORDS = [
    {
      id: "REC-04182",
      docTitle: "Synthetic County Land Deed — Book 412, Page 88",
      batchRef: "Batch DEMO-2026-01 · Item 1 of 3 (Synthetic)",
      sourceNote:
        "Illustrative scanned document. Handwritten numeral in Recording Date caused a disagreement between Pass A and Pass B.",
      documentLines: [
        { label: "County / Office", value: "Osage-Sample County Clerk (Synthetic)" },
        { label: "Instrument No.", value: "1984-004182" },
        { label: "Document Type", value: "Warranty Deed" },
        { label: "Grantor", value: "Redbud Valley Holdings LLC" },
        { label: "Grantee", value: "Cimarron Municipal Water Authority" },
        { label: "Parcel ID", value: "74-20-14-00820" },
        {
          label: "Recording Date (handwritten)",
          value: "08 / 14 / 1984",
          handwritten: true,
          cropNote: "Closed-top handwritten '4' resembles '9' at 200 DPI scan."
        }
      ],
      fields: [
        { key: "instrument_no", label: "Instrument Number", passA: "1984-004182", passB: "1984-004182" },
        { key: "doc_type", label: "Document Type", passA: "Warranty Deed", passB: "Warranty Deed" },
        { key: "grantor", label: "Grantor", passA: "Redbud Valley Holdings LLC", passB: "Redbud Valley Holdings LLC" },
        { key: "grantee", label: "Grantee", passA: "Cimarron Municipal Water Authority", passB: "Cimarron Municipal Water Authority" },
        { key: "parcel_id", label: "Parcel ID", passA: "74-20-14-00820", passB: "74-20-14-00820" },
        {
          key: "recording_date",
          label: "Recording Date",
          passA: "1984-08-19",
          passB: "1984-08-14",
          disagreement: true,
          recommended: "1984-08-14",
          reason:
            "Independent extraction passes disagreed (1984-08-19 vs 1984-08-14). Routed to human review before export."
        }
      ]
    },
    {
      id: "REC-04183",
      docTitle: "Synthetic Utility Easement — Folder 19-B",
      batchRef: "Batch DEMO-2026-01 · Item 2 of 3 (Synthetic)",
      sourceNote:
        "Illustrative scanned document. Both independent extraction passes agreed on every field; queued in random agreement audit sample.",
      documentLines: [
        { label: "County / Office", value: "Osage-Sample County Clerk (Synthetic)" },
        { label: "Instrument No.", value: "1984-004183" },
        { label: "Document Type", value: "Utility Easement" },
        { label: "Grantor", value: "Prairie Line Trust" },
        { label: "Grantee", value: "Green Country Electric Cooperative" },
        { label: "Parcel ID", value: "74-20-14-00845" },
        { label: "Recording Date", value: "08 / 15 / 1984" }
      ],
      fields: [
        { key: "instrument_no", label: "Instrument Number", passA: "1984-004183", passB: "1984-004183" },
        { key: "doc_type", label: "Document Type", passA: "Utility Easement", passB: "Utility Easement" },
        { key: "grantor", label: "Grantor", passA: "Prairie Line Trust", passB: "Prairie Line Trust" },
        { key: "grantee", label: "Grantee", passA: "Green Country Electric Cooperative", passB: "Green Country Electric Cooperative" },
        { key: "parcel_id", label: "Parcel ID", passA: "74-20-14-00845", passB: "74-20-14-00845" },
        { key: "recording_date", label: "Recording Date", passA: "1984-08-15", passB: "1984-08-15" }
      ],
      sampledAgreement: true
    },
    {
      id: "REC-04184",
      docTitle: "Synthetic Release of Lien — Book 412, Page 91",
      batchRef: "Batch DEMO-2026-01 · Item 3 of 3 (Synthetic)",
      sourceNote:
        "Illustrative scanned document. Both extraction passes agreed; verified against batch inventory manifest.",
      documentLines: [
        { label: "County / Office", value: "Osage-Sample County Clerk (Synthetic)" },
        { label: "Instrument No.", value: "1984-004184" },
        { label: "Document Type", value: "Release of Lien" },
        { label: "Grantor", value: "First Plains Savings Bank" },
        { label: "Grantee", value: "M. & E. Holloway" },
        { label: "Parcel ID", value: "74-20-14-00912" },
        { label: "Recording Date", value: "08 / 16 / 1984" }
      ],
      fields: [
        { key: "instrument_no", label: "Instrument Number", passA: "1984-004184", passB: "1984-004184" },
        { key: "doc_type", label: "Document Type", passA: "Release of Lien", passB: "Release of Lien" },
        { key: "grantor", label: "Grantor", passA: "First Plains Savings Bank", passB: "First Plains Savings Bank" },
        { key: "grantee", label: "Grantee", passA: "M. & E. Holloway", passB: "M. & E. Holloway" },
        { key: "parcel_id", label: "Parcel ID", passA: "74-20-14-00912", passB: "74-20-14-00912" },
        { key: "recording_date", label: "Recording Date", passA: "1984-08-16", passB: "1984-08-16" }
      ]
    }
  ];

  function csvEscape(value) {
    var str = String(value == null ? "" : value);
    if (/[",\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function initRecordsDemo(root) {
    var activeIndex = 0;
    var resolvedValue = null;
    var resolvedMethod = "";

    var tabButtons = root.querySelectorAll("[data-demo-record]");
    var docTitleEl = root.querySelector("[data-doc-title]");
    var docBatchEl = root.querySelector("[data-doc-batch]");
    var docBodyEl = root.querySelector("[data-doc-body]");
    var docNoteEl = root.querySelector("[data-doc-note]");
    var fieldsBodyEl = root.querySelector("[data-fields-body]");
    var reviewBoxEl = root.querySelector("[data-review-box]");
    var reviewChoiceA = root.querySelector("[data-choose-a]");
    var reviewChoiceB = root.querySelector("[data-choose-b]");
    var customInput = root.querySelector("[data-custom-value]");
    var confirmBtn = root.querySelector("[data-confirm-review]");
    var resetBtn = root.querySelector("[data-reset-demo]");
    var exportBtn = root.querySelector("[data-export-csv]");
    var statusBadgeEl = root.querySelector("[data-batch-status]");
    var liveRegionEl = root.querySelector("[data-demo-live]");
    var csvPreviewEl = root.querySelector("[data-csv-preview]");

    if (!docBodyEl || !fieldsBodyEl) {
      return;
    }

    function announce(msg) {
      if (liveRegionEl) {
        liveRegionEl.textContent = msg;
      }
    }

    function buildCsvRows() {
      var headers = [
        "record_id",
        "instrument_no",
        "doc_type",
        "grantor",
        "grantee",
        "parcel_id",
        "recording_date",
        "verification_status"
      ];
      var lines = [headers.join(",")];

      SYNTHETIC_RECORDS.forEach(function (rec) {
        var map = {};
        var hasOpenDisagreement = false;
        rec.fields.forEach(function (f) {
          if (f.disagreement) {
            if (resolvedValue) {
              map[f.key] = resolvedValue;
            } else {
              map[f.key] = "REVIEW_REQUIRED";
              hasOpenDisagreement = true;
            }
          } else {
            map[f.key] = f.passA;
          }
        });
        var status = hasOpenDisagreement
          ? "flagged_disagreement"
          : rec.id === "REC-04182"
            ? "human_resolved"
            : rec.sampledAgreement
              ? "agreed_and_sampled"
              : "agreed_two_pass";

        lines.push(
          [
            rec.id,
            map.instrument_no,
            map.doc_type,
            map.grantor,
            map.grantee,
            map.parcel_id,
            map.recording_date,
            status
          ]
            .map(csvEscape)
            .join(",")
        );
      });

      return lines.join("\n");
    }

    function render() {
      var rec = SYNTHETIC_RECORDS[activeIndex];

      tabButtons.forEach(function (btn, idx) {
        var isCurrent = idx === activeIndex;
        btn.setAttribute("aria-selected", String(isCurrent));
        btn.setAttribute("tabindex", isCurrent ? "0" : "-1");
        btn.classList.toggle("is-active", isCurrent);
        if (idx === 0) {
          btn.textContent = resolvedValue
            ? "REC-04182 · Resolved"
            : "REC-04182 · 1 Flagged";
        }
      });

      if (docTitleEl) docTitleEl.textContent = rec.docTitle;
      if (docBatchEl) docBatchEl.textContent = rec.batchRef;
      if (docNoteEl) docNoteEl.textContent = rec.sourceNote;

      docBodyEl.replaceChildren();
      rec.documentLines.forEach(function (line) {
        var row = document.createElement("div");
        row.className = "mock-doc-row" + (line.handwritten ? " is-highlighted" : "");
        var dt = document.createElement("span");
        dt.className = "mock-doc-label";
        dt.textContent = line.label;
        var dd = document.createElement("span");
        dd.className = "mock-doc-val" + (line.handwritten ? " is-handwritten" : "");
        dd.textContent = line.value;
        row.appendChild(dt);
        row.appendChild(dd);
        if (line.cropNote) {
          var note = document.createElement("span");
          note.className = "mock-doc-crop-note";
          note.textContent = line.cropNote;
          row.appendChild(note);
        }
        docBodyEl.appendChild(row);
      });

      fieldsBodyEl.replaceChildren();
      rec.fields.forEach(function (f) {
        var tr = document.createElement("tr");
        var isFlagged = Boolean(f.disagreement && !resolvedValue);
        var isResolved = Boolean(f.disagreement && resolvedValue);
        if (isFlagged) tr.className = "row-flagged";
        if (isResolved) tr.className = "row-resolved";

        var tdField = document.createElement("th");
        tdField.scope = "row";
        tdField.textContent = f.label;

        var tdA = document.createElement("td");
        tdA.className = "mono-cell";
        tdA.textContent = f.passA;

        var tdB = document.createElement("td");
        tdB.className = "mono-cell";
        tdB.textContent = f.passB;

        var tdStatus = document.createElement("td");
        if (isFlagged) {
          tdStatus.innerHTML =
            '<span class="demo-pill demo-pill-flag">Flagged for review</span>';
        } else if (isResolved) {
          tdStatus.innerHTML =
            '<span class="demo-pill demo-pill-ok">Verified: ' +
            resolvedValue.replace(/[<>&"]/g, "") +
            "</span>";
        } else if (rec.sampledAgreement && f.key === "recording_date") {
          tdStatus.innerHTML =
            '<span class="demo-pill demo-pill-sample">Matched · QA sample</span>';
        } else {
          tdStatus.innerHTML =
            '<span class="demo-pill demo-pill-ok">Matched</span>';
        }

        tr.appendChild(tdField);
        tr.appendChild(tdA);
        tr.appendChild(tdB);
        tr.appendChild(tdStatus);
        fieldsBodyEl.appendChild(tr);
      });

      var disagreementField = rec.fields.find(function (f) {
        return f.disagreement;
      });
      if (reviewBoxEl) {
        if (disagreementField) {
          reviewBoxEl.hidden = false;
          if (reviewChoiceA) {
            reviewChoiceA.textContent = "Use Pass A (" + disagreementField.passA + ")";
            reviewChoiceA.setAttribute(
              "aria-pressed",
              String(resolvedValue === disagreementField.passA)
            );
          }
          if (reviewChoiceB) {
            reviewChoiceB.textContent = "Use Pass B (" + disagreementField.passB + ")";
            reviewChoiceB.setAttribute(
              "aria-pressed",
              String(resolvedValue === disagreementField.passB)
            );
          }
          if (customInput && !customInput.value) {
            customInput.value = resolvedValue || disagreementField.recommended;
          }
          var reviewSummary = reviewBoxEl.querySelector("[data-review-summary]");
          if (reviewSummary) {
            reviewSummary.textContent = resolvedValue
              ? "Resolved as " +
                resolvedValue +
                " (" +
                resolvedMethod +
                "). Batch is clear for CSV export."
              : disagreementField.reason;
          }
        } else {
          reviewBoxEl.hidden = true;
        }
      }

      if (statusBadgeEl) {
        if (resolvedValue) {
          statusBadgeEl.textContent = "Batch status: 3 of 3 verified · Ready for CSV export";
          statusBadgeEl.className = "demo-batch-status is-ready";
        } else {
          statusBadgeEl.textContent =
            "Batch status: 2 matched · 1 disagreement flagged on REC-04182";
          statusBadgeEl.className = "demo-batch-status is-flagged";
        }
      }

      if (csvPreviewEl) {
        csvPreviewEl.textContent = buildCsvRows();
      }
    }

    tabButtons.forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        activeIndex = idx;
        render();
        announce("Viewing synthetic record " + SYNTHETIC_RECORDS[idx].id + ".");
      });

      btn.addEventListener("keydown", function (event) {
        var nextIdx = null;
        if (event.key === "ArrowRight") {
          nextIdx = (idx + 1) % tabButtons.length;
        } else if (event.key === "ArrowLeft") {
          nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
        } else if (event.key === "Home") {
          nextIdx = 0;
        } else if (event.key === "End") {
          nextIdx = tabButtons.length - 1;
        }
        if (nextIdx !== null) {
          event.preventDefault();
          activeIndex = nextIdx;
          render();
          tabButtons[nextIdx].focus();
        }
      });
    });

    if (reviewChoiceA) {
      reviewChoiceA.addEventListener("click", function () {
        var val = "1984-08-19";
        resolvedValue = val;
        resolvedMethod = "Pass A selected";
        if (customInput) customInput.value = val;
        render();
        announce("Recording Date confirmed as " + val + ". Corrected CSV updated.");
      });
    }

    if (reviewChoiceB) {
      reviewChoiceB.addEventListener("click", function () {
        var val = "1984-08-14";
        resolvedValue = val;
        resolvedMethod = "Pass B selected after inspecting handwritten source";
        if (customInput) customInput.value = val;
        render();
        announce("Recording Date confirmed as " + val + ". Corrected CSV updated.");
      });
    }

    if (confirmBtn && customInput) {
      confirmBtn.addEventListener("click", function () {
        var val = customInput.value.trim();
        if (!val) {
          announce("Enter a verified Recording Date value before confirming.");
          customInput.focus();
          return;
        }
        resolvedValue = val;
        resolvedMethod = "Reviewer verified entry";
        render();
        announce("Recording Date confirmed as " + val + ". Corrected CSV is ready.");
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        resolvedValue = null;
        resolvedMethod = "";
        activeIndex = 0;
        if (customInput) customInput.value = "1984-08-14";
        render();
        announce("Demonstration reset. Disagreement on REC-04182 restored for review.");
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        var csv = buildCsvRows();
        var filename = resolvedValue
          ? "ross-applied-synthetic-batch-verified.csv"
          : "ross-applied-synthetic-batch-with-flag.csv";
        var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.setTimeout(function () {
          URL.revokeObjectURL(url);
        }, 1000);
        announce("Downloaded " + filename + ".");
      });
    }

    render();
  }

  function initWorkflowTabs(root) {
    var tabs = root.querySelectorAll('[role="tab"]');
    var panels = root.querySelectorAll('[role="tabpanel"]');
    if (!tabs.length || !panels.length) return;

    function activate(index, shouldFocus) {
      tabs.forEach(function (tab, idx) {
        var selected = idx === index;
        tab.setAttribute("aria-selected", String(selected));
        tab.setAttribute("tabindex", selected ? "0" : "-1");
        tab.classList.toggle("is-active", selected);
        if (panels[idx]) {
          panels[idx].hidden = !selected;
        }
      });
      if (shouldFocus && tabs[index]) {
        tabs[index].focus();
      }
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () {
        activate(idx, false);
      });
      tab.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          activate((idx + 1) % tabs.length, true);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          activate((idx - 1 + tabs.length) % tabs.length, true);
        } else if (event.key === "Home") {
          event.preventDefault();
          activate(0, true);
        } else if (event.key === "End") {
          event.preventDefault();
          activate(tabs.length - 1, true);
        }
      });
    });
  }

  document.querySelectorAll("[data-records-demo]").forEach(initRecordsDemo);
  document.querySelectorAll("[data-workflow-tabs]").forEach(initWorkflowTabs);
})();
