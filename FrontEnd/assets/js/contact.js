const contactForm = document.getElementById("contactForm");
const formMessage = document.getElementById("formMessage");

// Load header and footer
async function loadComponent(id, file) {
  const res = await fetch(file);
  const data = await res.text();
  document.getElementById(id).innerHTML = data;

  if (id === "header" && typeof initHeader === "function") {
    initHeader();
  }
}

loadComponent("header", "header.html");
loadComponent("footer", "footer.html");

// Handle form submission
contactForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const fullName = document.getElementById("fullName").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const message = document.getElementById("message").value.trim();

  // Validation
  if (!fullName || !email || !phone || !message) {
    showMessage("Vui lòng điền đầy đủ thông tin", "error");
    return;
  }

  if (!isValidEmail(email)) {
    showMessage("Email không hợp lệ", "error");
    return;
  }

  if (!isValidPhone(phone)) {
    showMessage("Số điện thoại không hợp lệ", "error");
    return;
  }

  // Show loading
  showMessage("Đang gửi...", "loading");
  const submitBtn = contactForm.querySelector(".submit-btn");
  submitBtn.disabled = true;

  try {
    // Simulate sending email (In production, you would send to your backend)
    // For now, we'll just show a success message
    await new Promise((resolve) => setTimeout(resolve, 1500));

    showMessage(
      "✅ Cảm ơn bạn! Chúng tôi sẽ liên hệ với bạn sớm nhất.",
      "success",
    );

    // Reset form
    contactForm.reset();
    submitBtn.disabled = false;

    // Clear message after 5 seconds
    setTimeout(() => {
      formMessage.textContent = "";
      formMessage.className = "form-message";
    }, 5000);
  } catch (error) {
    console.error("Error:", error);
    showMessage("❌ Lỗi gửi form. Vui lòng thử lại.", "error");
    submitBtn.disabled = false;
  }
});

// Helper Functions
function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = `form-message ${type}`;
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function isValidPhone(phone) {
  // Vietnamese phone number format: 10 digits starting with 0
  const phoneRegex = /^0\d{9,10}$/;
  return phoneRegex.test(phone);
}
