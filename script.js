(function () {
  "use strict";

  var form = document.querySelector(".auth-form");
  var message = document.getElementById("form-message");
  if (!form) return;

  /* ---------- password show / hide ---------- */

  document.querySelectorAll(".toggle-visibility").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var input = document.getElementById(btn.dataset.target);
      if (!input) return;
      var isHidden = input.type === "password";
      input.type = isHidden ? "text" : "password";
      btn.textContent = isHidden ? "Hide" : "Show";
      btn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
    });
  });

  /* ---------- helpers ---------- */

  function currentMode() {
    return document.getElementById("sign-up-mode").checked ? "sign-up" : "sign-in";
  }

  function currentRole() {
    var checked = document.querySelector('input[name="role"]:checked');
    return checked ? checked.id.replace("-role", "") : "student";
  }

  function clearError(field) {
    field.classList.remove("error");
    var note = field.querySelector(".field-error-text");
    if (note) note.remove();
  }

  function setError(field, text) {
    field.classList.add("error");
    if (!field.querySelector(".field-error-text")) {
      var note = document.createElement("span");
      note.className = "field-error-text";
      note.textContent = text;
      field.appendChild(note);
    }
  }

  function hideMessage() {
    message.className = "form-message";
    message.textContent = "";
  }

  function showMessage(text, type) {
    message.textContent = text;
    message.className = "form-message show " + type;
  }

  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* ---------- validation ---------- */

  function visibleRequiredFields() {
    // Only validate inputs the person can currently see:
    // the sign-in block, or the active role block + shared register fields, in sign-up mode.
    var scopes = [];
    if (currentMode() === "sign-in") {
      scopes.push(form.querySelector(".sign-in-fields"));
    } else {
      scopes.push(form.querySelector("." + currentRole() + "-fields"));
      scopes.push(form.querySelector(".common-register-fields"));
    }

    var fields = [];
    scopes.forEach(function (scope) {
      if (!scope) return;
      scope.querySelectorAll(".field").forEach(function (field) {
        var input = field.querySelector("input, select");
        if (input) fields.push({ field: field, input: input });
      });
    });
    return fields;
  }

  function validate() {
    var fields = visibleRequiredFields();
    var firstInvalid = null;

    fields.forEach(function (entry) {
      clearError(entry.field);
    });

    fields.forEach(function (entry) {
      var input = entry.input;
      var value = input.value.trim();

      if (!value) {
        setError(entry.field, "This field is required.");
        firstInvalid = firstInvalid || input;
        return;
      }

      if (input.type === "email" && !emailPattern.test(value)) {
        setError(entry.field, "Enter a valid email address.");
        firstInvalid = firstInvalid || input;
      }
    });

    if (currentMode() === "sign-up") {
      var pass = document.getElementById("register-password");
      var confirm = document.getElementById("confirm-password");
      if (pass.value && confirm.value && pass.value !== confirm.value) {
        setError(confirm.closest(".field"), "Passwords don't match.");
        firstInvalid = firstInvalid || confirm;
      }

      var terms = form.querySelector(".terms input");
      if (terms && !terms.checked) {
        showMessage("Please accept the transport safety policy to continue.", "error");
        firstInvalid = firstInvalid || terms;
      }
    }

    if (firstInvalid) {
      firstInvalid.focus();
      if (!message.classList.contains("show")) {
        showMessage("Please check the highlighted fields.", "error");
      }
      return false;
    }

    return true;
  }

  /* ---------- submit ---------- */

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    hideMessage();

    if (!validate()) return;

    var greeting = currentMode() === "sign-in" ? "Signed in" : "Account created";
    showMessage(greeting + " — this is a front-end demo, no data was sent.", "success");
    form.reset();
    document.querySelectorAll(".toggle-visibility").forEach(function (btn) {
      btn.textContent = "Show";
    });
  });

  /* ---------- clear errors as the person types ---------- */

  form.addEventListener("input", function (e) {
    var field = e.target.closest(".field");
    if (field) clearError(field);
  });

  /* ---------- reset state when switching mode / role ---------- */

  document.querySelectorAll('input[name="auth-mode"], input[name="role"]').forEach(function (radio) {
    radio.addEventListener("change", function () {
      hideMessage();
      form.querySelectorAll(".field.error").forEach(function (field) {
        clearError(field);
      });
    });
  });
})();