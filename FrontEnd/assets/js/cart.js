async function loadComponent(id, file) {
  const res = await fetch(file);
  const data = await res.text();
  document.getElementById(id).innerHTML = data;

  // QUAN TRỌNG: Sau khi chèn HTML xong, mới khởi tạo logic cho Header
  if (id === "header") {
    if (typeof initHeader === "function") {
      initHeader();
    } else {
      // Nếu header.js chưa kịp load, ta đợi một chút rồi gọi lại
      setTimeout(initHeader, 100);
    }
  }
}

loadComponent("header", "header.html");
loadComponent("footer", "footer.html");

function renderCart() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const tbody = document.querySelector("tbody");

  tbody.innerHTML = "";

  let total = 0;

  cart.forEach((item, index) => {
    const rowTotal = item.price * item.quantity;
    total += rowTotal;

    tbody.innerHTML += `
      <tr>
        <td class="product-img">
          <img src="http://localhost:3000/uploads/${item.image}" />
        </td>
        <td class="product-info">${item.name}</td>
        <td>${item.size}</td>
        <td>${item.price.toLocaleString()}₫</td>
        <td>
          <div class="quantity-control">
            <button onclick="changeQty(${index}, -1)">-</button>
            <input value="${item.quantity}" />
            <button onclick="changeQty(${index}, 1)">+</button>
          </div>
        </td>
        <td>${rowTotal.toLocaleString()}₫</td>
        <td>
          <button class="remove-btn" onclick="removeItem(${index})">🗑</button>
        </td>
      </tr>
    `;
  });

  document.querySelector(".cart-summary strong").innerText =
    total.toLocaleString() + "₫";
}

function changeQty(index, delta) {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  cart[index].quantity += delta;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}
function removeItem(index) {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  cart.splice(index, 1);

  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}

window.addEventListener("DOMContentLoaded", () => {
  renderCart();

  const continueBtn = document.querySelector(".btn-continue");
  const checkoutBtn = document.querySelector(".btn-checkout");

  continueBtn?.addEventListener("click", () => {
    window.location.href = "home.html";
  });

  checkoutBtn?.addEventListener("click", () => {
    window.location.href = "checkout.html";
  });
});
