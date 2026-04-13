async function loadComponent(id, file) {
  const res = await fetch(file);
  const data = await res.text();
  document.getElementById(id).innerHTML = data;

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

let currentProduct = null;

const params = new URLSearchParams(window.location.search);
const productId = params.get("id") || params.get("idProductDetail");

async function loadProductDetail() {
  if (!productId) return;

  try {
    const res = await fetch(
      `http://localhost:3000/api/products/productDetail/${productId}`,
    );

    const p = await res.json();

    if (!p) return;
    currentProduct = p;

    renderProduct(p);
  } catch (err) {
    console.error("Lỗi:", err);
  }
}

function renderProduct(p) {
  document.getElementById("productName").innerText = p.name;

  // giá
  const prices = p.sizes.map((s) => s.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);

  const price =
    min === max
      ? min.toLocaleString() + "đ"
      : `${min.toLocaleString()} - ${max.toLocaleString()}đ`;

  document.getElementById("productPrice").innerText = price;
  // size
  const sizeList = document.getElementById("sizeList");
  sizeList.innerHTML = "";

  p.sizes.forEach((s, index) => {
    sizeList.innerHTML += `
    <button class="size-item ${index === 0 ? "active" : ""}" 
      data-price="${s.price}">
      ${s.size}
    </button>
  `;
  });

  if (p.sizes.length > 0) {
    document.getElementById("productPrice").innerText =
      p.sizes[0].price.toLocaleString() + "đ";
  }

  const sizeButtons = document.querySelectorAll(".size-item");

  sizeButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      // remove active
      sizeButtons.forEach((b) => b.classList.remove("active"));

      // add active
      this.classList.add("active");

      // đổi giá
      const price = Number(this.dataset.price);

      document.getElementById("productPrice").innerText =
        price.toLocaleString() + "đ";
    });
  });

  // ảnh chính
  const mainContainer = document.getElementById("thumbMain");

  mainContainer.innerHTML = `
  <img id="mainImage" src="http://localhost:3000/uploads/${encodeURIComponent(p.image)}" />
`;

  // ảnh phụ
  const thumbList = document.getElementById("thumbList");
  thumbList.innerHTML = "";

  const images = [p.image, ...(p.images ? p.images.map((i) => i.image) : [])];

  images.forEach((img) => {
    thumbList.innerHTML += `
      <img 
        src="http://localhost:3000/uploads/${img}" 
        onclick="changeImage(this)"
      />
    `;
  });

  // mô tả
  document.getElementById("productDesc").innerText =
    p.description || "Đang cập nhật...";

  // breadcrumb
  const categoryName = p.category_name || "Danh mục";

  document.getElementById("breadcrumb").innerHTML = `
    <a href="home.html"><span>Trang Chủ</span></a> →
    <a href="category.html?category=${p.category_id}"><span>Danh Mục</span>: ${categoryName}</a> →
    <span>${p.name}</span>
  `;
}

// đổi ảnh
function changeImage(el) {
  document.getElementById("mainImage").src = el.src;
}

async function loadProducts() {
  const res = await fetch("http://localhost:3000/api/products/detail/all");
  const data = await res.json();

  const randomProducts = shuffleArray(data).slice(0, 5);
  const container = document.getElementById("relatedProducts");
  container.innerHTML = "";

  randomProducts.forEach((p) => {
    let price = "Liên hệ";

    if (p.variants && p.variants.length > 0) {
      const prices = p.variants.map((v) => Number(v.price));

      const min = Math.min(...prices);
      const max = Math.max(...prices);

      price =
        min === max
          ? min.toLocaleString() + "đ"
          : `${min.toLocaleString()} - ${max.toLocaleString()}đ`;
    }

    container.innerHTML += `
    <div class="product-card">
      <img src="http://localhost:3000/uploads/${p.image}">
      <div class="product-name">${p.name}</div>
      <div class="product-price">${price}</div>
      <a href="productDetails.html?id=${p.id}">
        <button>Mua ngay</button>
      </a>
    </div>
  `;
  });
}

function shuffleArray(arr) {
  return arr.sort(() => Math.random() - 0.5);
}

document.addEventListener("click", (e) => {
  if (e.target.closest(".cart")) {
    if (!currentProduct) {
      alert("Chưa load sản phẩm");
      return;
    }
    addToCart(currentProduct);
  }

  if (e.target.closest(".buy")) {
    if (!currentProduct) {
      alert("Chưa load sản phẩm");
      return;
    }
    addToCart(currentProduct, true);
  }
});
function ensureLogin(redirectUrl = window.location.href) {
  if (window.requireLogin) return window.requireLogin(redirectUrl);
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) {
    window.location.href = `login.html?redirect=${encodeURIComponent(redirectUrl)}`;
    return false;
  }
  return true;
}

function addToCart(p, redirectToCheckout = false) {
  if (!ensureLogin(window.location.href)) return;
  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  // lấy size đang chọn
  const activeSize = document.querySelector(".size-item.active");

  if (!activeSize) {
    alert("Vui lòng chọn size");
    return;
  }

  const size = activeSize.innerText;
  const price = Number(activeSize.dataset.price);
  const quantity = Number(document.getElementById("quantity").value);

  // kiểm tra trùng (cùng id + size)
  const existing = cart.find((item) => item.id === p.id && item.size === size);

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({
      id: p.id,
      name: p.name,
      image: p.image,
      size: size,
      price: price,
      quantity: quantity,
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  window.updateCartCount?.();

  if (redirectToCheckout) {
    window.location.href = "checkout.html";
    return;
  }

  showCartModal();
}

function showCartModal() {
  const overlay = document.getElementById("cartModalOverlay");
  overlay?.classList.remove("hidden");
}

function hideCartModal() {
  const overlay = document.getElementById("cartModalOverlay");
  overlay?.classList.add("hidden");
}

document.addEventListener("DOMContentLoaded", () => {
  loadProductDetail();
  loadProducts();

  const overlay = document.getElementById("cartModalOverlay");
  const continueBtn = document.getElementById("continueShoppingBtn");
  const goToCartBtn = document.getElementById("goToCartBtn");
  const closeBtn = document.getElementById("closeCartModal");

  continueBtn?.addEventListener("click", hideCartModal);
  closeBtn?.addEventListener("click", hideCartModal);
  goToCartBtn?.addEventListener("click", () => {
    window.location.href = "cart.html";
  });
  overlay?.addEventListener("click", (event) => {
    if (event.target === overlay) hideCartModal();
  });
});
