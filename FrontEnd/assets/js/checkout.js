async function loadComponent(id, file) {
  const res = await fetch(file);
  const data = await res.text();
  document.getElementById(id).innerHTML = data;

  if (id === "header") {
    if (typeof initHeader === "function") {
      initHeader();
    } else {
      setTimeout(initHeader, 100);
    }
  }
}

loadComponent("header", "header.html");
loadComponent("footer", "footer.html");

function formatPrice(value) {
  return Number(value).toLocaleString() + "₫";
}

function renderCheckoutSummary() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const summaryList = document.getElementById("summaryList");
  const summaryTotal = document.getElementById("summaryTotal");

  if (!summaryList || !summaryTotal) return;

  summaryList.innerHTML = "";

  if (cart.length === 0) {
    summaryList.innerHTML =
      '<p class="empty-state">Giỏ hàng của bạn đang trống.</p>';
    summaryTotal.innerText = "0₫";
    return;
  }

  let total = 0;

  cart.forEach((item) => {
    const rowTotal = item.price * item.quantity;
    total += rowTotal;

    summaryList.innerHTML += `
      <div class="summary-item">
        <img src="http://localhost:3000/uploads/${item.image}" alt="${item.name}" />
        <div class="summary-item-info">
          <strong>${item.name}</strong>
          <span>Size: ${item.size} • Số lượng: ${item.quantity}</span>
        </div>
        <div>${formatPrice(rowTotal)}</div>
      </div>
    `;
  });

  summaryTotal.innerText = formatPrice(total);
}

function validateCardInfo() {
  const cardName = document.getElementById("cardName")?.value.trim();
  const cardNumber = document
    .getElementById("cardNumber")
    ?.value.replace(/\s+/g, "");
  const cardExpiry = document.getElementById("cardExpiry")?.value.trim();
  const cardCvv = document.getElementById("cardCvv")?.value.trim();

  if (!cardName || !cardNumber || !cardExpiry || !cardCvv) {
    alert("Vui lòng điền đầy đủ thông tin thẻ.");
    return false;
  }

  if (!/^\d{12,19}$/.test(cardNumber)) {
    alert("Số thẻ không hợp lệ. Vui lòng kiểm tra lại.");
    return false;
  }

  if (!/^(0[1-9]|1[0-2])\/(\d{2})$/.test(cardExpiry)) {
    alert("Hạn dùng thẻ phải theo định dạng MM/YY.");
    return false;
  }

  if (!/^\d{3,4}$/.test(cardCvv)) {
    alert("CVV phải là 3 hoặc 4 chữ số.");
    return false;
  }

  return true;
}

function toggleCardFields() {
  const selectedMethod = document.querySelector(
    'input[name="paymentMethod"]:checked',
  )?.value;
  const cardFields = document.getElementById("cardPaymentFields");

  if (!cardFields) return;

  if (selectedMethod === "card") {
    cardFields.classList.remove("hidden");
  } else {
    cardFields.classList.add("hidden");
  }
}

async function handlePlaceOrder() {
  const name = document.getElementById("customerName")?.value.trim();
  const email = document.getElementById("customerEmail")?.value.trim();
  const phone = document.getElementById("customerPhone")?.value.trim();
  const address = document.getElementById("customerAddress")?.value.trim();
  const paymentMethod =
    document.querySelector('input[name="paymentMethod"]:checked')?.value ||
    "cod";

  if (!name || !email || !phone || !address) {
    alert("Vui lòng điền đầy đủ thông tin giao nhận.");
    return;
  }

  if (paymentMethod === "card" && !validateCardInfo()) {
    return;
  }

  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  if (cart.length === 0) {
    alert("Giỏ hàng đang trống. Vui lòng thêm sản phẩm trước khi đặt hàng.");
    return;
  }

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) {
    alert("Vui lòng đăng nhập trước khi đặt hàng.");
    window.location.href = `login.html?redirect=${encodeURIComponent(window.location.href)}`;
    return;
  }

  const orderData = {
    userId: currentUser.id,
    total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    paymentMethod,
    shipping: {
      name,
      email,
      phone,
      address,
    },
    items: cart.map((item) => ({
      productId: item.id,
      quantity: item.quantity,
      price: item.price,
    })),
  };

  try {
    const placeOrderBtn = document.getElementById("placeOrderBtn");
    placeOrderBtn.disabled = true;
    placeOrderBtn.textContent = "Đang xử lý...";

    const response = await fetch("http://localhost:3000/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(orderData),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Đặt hàng thất bại");
    }

    localStorage.removeItem("cart");
    alert("Đặt hàng thành công! Mã đơn hàng: " + result.orderId);
    window.location.href = "home.html";
  } catch (error) {
    console.error("Order error:", error);
    alert(error.message || "Đặt hàng thất bại. Vui lòng thử lại.");
  } finally {
    const placeOrderBtn = document.getElementById("placeOrderBtn");
    placeOrderBtn.disabled = false;
    placeOrderBtn.textContent = "Đặt hàng";
  }
}

window.addEventListener("DOMContentLoaded", () => {
  renderCheckoutSummary();

  document
    .getElementById("placeOrderBtn")
    ?.addEventListener("click", handlePlaceOrder);
  document.getElementById("backToCartBtn")?.addEventListener("click", () => {
    window.location.href = "cart.html";
  });

  document.querySelectorAll('input[name="paymentMethod"]').forEach((input) => {
    input.addEventListener("change", toggleCardFields);
  });

  toggleCardFields();
});
