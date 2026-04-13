const API = "http://localhost:3000/api/accounts";
const loginForm = document.getElementById("loginForm");
const messageDiv = document.getElementById("message");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const togglePasswordBtn = document.getElementById("togglePassword");

// Toggle password visibility
togglePasswordBtn.addEventListener("click", () => {
  const type =
    passwordInput.getAttribute("type") === "password" ? "text" : "password";
  passwordInput.setAttribute("type", type);
  togglePasswordBtn.classList.toggle("fa-eye");
  togglePasswordBtn.classList.toggle("fa-eye-slash");
});

const urlParams = new URLSearchParams(window.location.search);
const redirectUrl = urlParams.get("redirect");

// Handle login form submission
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  // Clear previous messages
  messageDiv.className = "";
  messageDiv.textContent = "";

  // Validate inputs
  if (!email || !password) {
    showMessage("Vui lòng nhập email và mật khẩu", "error");
    return;
  }

  if (!isValidEmail(email)) {
    showMessage("Email không hợp lệ", "error");
    return;
  }

  if (password.length < 6) {
    showMessage("Mật khẩu phải có ít nhất 6 ký tự", "error");
    return;
  }

  // Show loading
  showMessage("Đang đăng nhập...", "loading");
  const loginBtn = loginForm.querySelector(".login-btn");
  loginBtn.disabled = true;

  try {
    const response = await fetch(`${API}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      showMessage(error.message || "Đăng nhập thất bại", "error");
      loginBtn.disabled = false;
      return;
    }

    const account = await response.json();

    // Show success
    showMessage("Đăng nhập thành công! Đang chuyển hướng...", "success");

    // Store login info in localStorage
    localStorage.setItem(
      "currentUser",
      JSON.stringify({
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role,
      }),
    );

    // Redirect based on role
    setTimeout(() => {
      if (account.role === "admin") {
        window.location.href = "admin.html";
      } else if (redirectUrl) {
        window.location.href = decodeURIComponent(redirectUrl);
      } else {
        window.location.href = "home.html";
      }
    }, 1500);
  } catch (error) {
    console.error("Lỗi:", error);
    showMessage("Lỗi kết nối. Vui lòng thử lại.", "error");
    loginBtn.disabled = false;
  }
});

// Helper function: show message
function showMessage(text, type) {
  messageDiv.className = `message ${type}`;
  messageDiv.textContent = text;
}

// Helper function: validate email
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Auto-fill demo account (remove in production)
document.addEventListener("DOMContentLoaded", () => {
  // Optional: pre-fill with demo account for testing
  // emailInput.value = "user@example.com";
  // passwordInput.value = "password123";
});
