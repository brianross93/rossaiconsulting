(function () {
  var header = document.querySelector("[data-site-header]");
  var toggle = document.querySelector("[data-nav-toggle]");
  var navigation = document.getElementById("site-navigation");

  function setMenu(open) {
    if (!header || !toggle) {
      return;
    }

    header.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.documentElement.classList.toggle("menu-open", open);
  }

  if (header && toggle && navigation) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });

    navigation.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setMenu(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (
        toggle.getAttribute("aria-expanded") === "true" &&
        !header.contains(event.target)
      ) {
        setMenu(false);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1080) {
        setMenu(false);
      }
    });
  }

  function updateHeader() {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    }
  }

  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  var currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
  document.querySelectorAll("#site-navigation a[href]").forEach(function (link) {
    var linkPath = new URL(link.href, window.location.origin).pathname;
    linkPath = linkPath.replace(/\/+$/, "") || "/";

    if (
      linkPath === currentPath ||
      (linkPath !== "/" && currentPath.indexOf(linkPath + "/") === 0)
    ) {
      link.setAttribute("aria-current", "page");
    }
  });

  document.querySelectorAll("[data-current-year]").forEach(function (element) {
    element.textContent = String(new Date().getFullYear());
  });

  function copyTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.left = "-9999px";
        document.body.appendChild(area);
        area.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(area);
        if (ok) {
          resolve();
        } else {
          reject(new Error("Copy failed"));
        }
      } catch (err) {
        reject(err);
      }
    });
  }

  document.querySelectorAll("[data-copy-email]").forEach(function (button) {
    var email = button.getAttribute("data-copy-email") || "brianross@rossapplied.com";
    var statusId = button.getAttribute("data-copy-status");
    var statusEl = statusId ? document.getElementById(statusId) : null;
    var defaultLabel = button.textContent.trim();

    button.addEventListener("click", function () {
      copyTextToClipboard(email)
        .then(function () {
          button.textContent = "Copied";
          if (statusEl) {
            statusEl.textContent = "Copied " + email + " to clipboard.";
          }
          window.setTimeout(function () {
            button.textContent = defaultLabel;
          }, 2600);
        })
        .catch(function () {
          if (statusEl) {
            statusEl.textContent = "Email address: " + email;
          }
        });
    });
  });

  document.querySelectorAll("[data-mailto-form]").forEach(function (form) {
    var recipient = form.getAttribute("data-mailto-to") || "brianross@rossapplied.com";
    var defaultSubject =
      form.getAttribute("data-mailto-subject") || "Project inquiry — Ross Applied";
    var statusSelector = form.getAttribute("data-mailto-status");
    var statusEl = statusSelector ? document.querySelector(statusSelector) : null;
    var copyBriefBtn = form.querySelector("[data-copy-brief]");

    function buildPayload() {
      var data = new FormData(form);
      var lines = [];
      var subjectParts = [];

      form.querySelectorAll("input, select, textarea").forEach(function (field) {
        if (!field.name || field.type === "submit" || field.type === "button") {
          return;
        }
        var raw = String(data.get(field.name) || "").trim();
        if (!raw) {
          return;
        }
        var labelEl = field.id
          ? form.querySelector('label[for="' + field.id + '"]')
          : null;
        var label = labelEl
          ? labelEl.textContent.replace(/\(optional\)/i, "").trim()
          : field.name;

        if (field.name === "organization" || field.name === "agency") {
          subjectParts.push(raw);
        }
        if (field.name === "scope" || field.name === "service") {
          subjectParts.push(raw);
        }

        lines.push(label + ": " + raw);
      });

      var subject = subjectParts.length
        ? defaultSubject + " (" + subjectParts.slice(0, 2).join(" — ") + ")"
        : defaultSubject;
      var body = lines.join("\n");
      var href =
        "mailto:" +
        recipient +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);

      return { subject: subject, body: body, href: href };
    }

    form.addEventListener("submit", function (event) {
      if (!form.checkValidity()) {
        return;
      }
      event.preventDefault();
      var payload = buildPayload();
      if (statusEl) {
        statusEl.textContent =
          "Email draft prepared for " +
          recipient +
          ". If your mail client does not open, use Copy email or Copy brief text.";
      }
      window.location.href = payload.href;
    });

    if (copyBriefBtn) {
      copyBriefBtn.addEventListener("click", function () {
        var payload = buildPayload();
        var fullText =
          "To: " +
          recipient +
          "\nSubject: " +
          payload.subject +
          "\n\n" +
          (payload.body || "(Fill in one or more fields above to include details.)");
        copyTextToClipboard(fullText)
          .then(function () {
            if (statusEl) {
              statusEl.textContent =
                "Copied formatted inquiry text for " + recipient + ".";
            }
          })
          .catch(function () {
            if (statusEl) {
              statusEl.textContent =
                "Could not copy automatically. Email " + recipient + " directly.";
            }
          });
      });
    }
  });
})();
