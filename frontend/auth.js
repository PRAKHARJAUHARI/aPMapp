const API_BASE = "/api/auth";

function setMessage(messageElement, message, tone = "") {
  messageElement.textContent = message || "";
  messageElement.classList.remove("error", "success");
  if (tone) {
    messageElement.classList.add(tone);
  }
}

async function getErrorMessage(response, fallbackMessage) {
  try {
    const payload = await response.json();
    return payload?.message || fallbackMessage;
  } catch (error) {
    return fallbackMessage;
  }
}

async function postAuth(path, body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response, "Request failed");
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  const payload = await response.json();
  return payload.data;
}

function saveAuth(data) {
  localStorage.setItem("apm_token", data.token);
  localStorage.setItem("apm_user", JSON.stringify(data.user));
}

function getInviteToken() {
  const params = new URLSearchParams(window.location.search);
  return params.get("invite");
}

function getResetToken() {
  const params = new URLSearchParams(window.location.search);
  return params.get("token");
}

function setupLoginPage() {
  const form = document.getElementById("loginForm");
  const messageElement = document.getElementById("formMessage");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = form.email.value.trim();
    const password = form.password.value;

    try {
      const data = await postAuth("/login", { email, password });
      saveAuth(data);
      window.location.href = "/app";
    } catch (error) {
      setMessage(messageElement, error.message, "error");
    }
  });
}

function setupSignupPage() {
  const form = document.getElementById("signupForm");
  const messageElement = document.getElementById("formMessage");
  const inviteToken = getInviteToken();
  const inviteBanner = document.getElementById("inviteBanner");
  const standardFields = document.querySelectorAll("[data-signup-standard]");

  if (inviteToken) {
    inviteBanner.hidden = false;
    standardFields.forEach((field) => {
      field.hidden = true;
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      let data = null;
      if (inviteToken) {
        const password = form.password.value;
        data = await postAuth("/accept-invitation", {
          invite_token: inviteToken,
          password,
        });
      } else {
        data = await postAuth("/signup", {
          name: form.name.value.trim(),
          organization_name: form.organization_name.value.trim(),
          email: form.email.value.trim(),
          password: form.password.value,
        });
      }

      saveAuth(data);
      window.location.href = "/app";
    } catch (error) {
      setMessage(messageElement, error.message, "error");
    }
  });
}

function setupForgotPasswordPage() {
  const forgotForm = document.getElementById("forgotForm");
  const resetForm = document.getElementById("resetForm");
  const messageElement = document.getElementById("formMessage");
  const resetToken = getResetToken();
  const resetTokenInput = document.getElementById("resetToken");
  const forgotSection = document.getElementById("forgotSection");
  const resetSection = document.getElementById("resetSection");

  if (resetToken) {
    forgotSection.hidden = true;
    resetSection.hidden = false;
    resetTokenInput.value = resetToken;
  } else {
    forgotSection.hidden = false;
    resetSection.hidden = true;
  }

  forgotForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const data = await postAuth("/forgot-password", {
        email: forgotForm.email.value.trim(),
      });
      const note = data.reset_link
        ? `${data.message} Reset link: ${data.reset_link}`
        : data.message;
      setMessage(messageElement, note, "success");
    } catch (error) {
      setMessage(messageElement, error.message, "error");
    }
  });

  resetForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const data = await postAuth("/reset-password", {
        reset_token: resetTokenInput.value.trim(),
        password: resetForm.password.value,
      });
      saveAuth(data);
      window.location.href = "/app";
    } catch (error) {
      setMessage(messageElement, error.message, "error");
    }
  });
}

const pageType = document.body.dataset.page;
if (pageType === "login") {
  setupLoginPage();
}
if (pageType === "signup") {
  setupSignupPage();
}
if (pageType === "forgot-password") {
  setupForgotPasswordPage();
}
