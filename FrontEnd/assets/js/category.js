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

const API = "http://localhost:3000/api/products/category";

function formatPrice(min, max) {
  if (!min && !max) return "Liên hệ";

  if (min === max) {
    return Number(min).toLocaleString() + "đ";
  }

  return `${Number(min).toLocaleString()} - ${Number(max).toLocaleString()}đ`;
}

const params = new URLSearchParams(window.location.search);
const categoryId = params.get("category");
const searchQuery = params.get("search");

window.addEventListener("DOMContentLoaded", () => {
  if (searchQuery) {
    loadSearchProducts(searchQuery);
  } else if (categoryId) {
    loadCategoryProducts(categoryId);
  }
});

let allProducts = [];
let categoryName = "";

async function loadCategoryProducts(categoryId) {
  try {
    const res = await fetch(`${API}/${categoryId}`);

    if (!res.ok) {
      throw new Error("API lỗi: " + res.status);
    }

    const data = await res.json();

    if (!data || data.length === 0) {
      renderProducts([]);
      return;
    }

    // ✅ lấy tên danh mục từ product đầu tiên
    categoryName = data[0].category_name;

    document.getElementById("categoryTitle").innerText = categoryName;
    document.getElementById("breadcrumbCategory").innerText = categoryName;

    allProducts = data;
    renderProducts(allProducts);
  } catch (err) {
    console.error("Lỗi:", err);
  }
}

async function loadSearchProducts(query) {
  try {
    const res = await fetch(
      `http://localhost:3000/api/products/search?q=${encodeURIComponent(query)}`,
    );

    if (!res.ok) {
      throw new Error("API lỗi: " + res.status);
    }

    const data = await res.json();

    document.getElementById("categoryTitle").innerText =
      `Kết quả tìm kiếm: "${query}"`;
    document.getElementById("breadcrumbCategory").innerText =
      `Tìm kiếm: "${query}"`;

    allProducts = data;
    renderProducts(allProducts);
  } catch (err) {
    console.error("Lỗi:", err);
  }
}

const sortSelect = document.querySelector(".sort-select");

sortSelect.addEventListener("change", () => {
  const value = sortSelect.value;

  let sorted = [...allProducts]; // clone mảng

  if (value === "asc") {
    sorted.sort((a, b) => a.min_price - b.min_price);
  } else if (value === "desc") {
    sorted.sort((a, b) => b.min_price - a.min_price);
  }

  renderProducts(sorted);
});

window.addEventListener("DOMContentLoaded", () => {
  const productListContainer = document.getElementById("productList");
  const closeSizeBtn = document.getElementById("closeSizeModal");
  const cancelSizeBtn = document.getElementById("cancelSizeBtn");
  const confirmSizeBtn = document.getElementById("confirmSizeBtn");
  const sizeModalOverlay = document.getElementById("cartSizeModal");

  function ensureLogin(redirectUrl = window.location.href) {
    if (window.requireLogin) return window.requireLogin(redirectUrl);
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) {
      window.location.href = `login.html?redirect=${encodeURIComponent(redirectUrl)}`;
      return false;
    }
    return true;
  }

  productListContainer?.addEventListener("click", (event) => {
    const button = event.target.closest(".add-to-cart-btn");
    if (!button) return;

    const productId = button.dataset.productId;
    if (productId) {
      if (!ensureLogin(window.location.href)) return;
      openSizeSelection(productId);
    }
  });

  closeSizeBtn?.addEventListener("click", closeSizeModal);
  cancelSizeBtn?.addEventListener("click", closeSizeModal);
  confirmSizeBtn?.addEventListener("click", confirmSizeAddToCart);

  sizeModalOverlay?.addEventListener("click", (event) => {
    if (event.target === sizeModalOverlay) {
      closeSizeModal();
    }
  });

  document.addEventListener("click", (event) => {
    const sizeButton = event.target.closest(".size-option");
    if (!sizeButton) return;
    updateSizeSelection(sizeButton);
  });
});

function renderProducts(products) {
  const container = document.getElementById("productList");

  if (!products || products.length === 0) {
    container.innerHTML = "<p>Không có sản phẩm</p>";
    return;
  }

  container.innerHTML = products
    .map(
      (p) => `
    <div class="product-card">
      <img src="http://localhost:3000/uploads/${p.image}" alt="${p.name}" 
        onerror="this.src='https://via.placeholder.com/200x200?text=No+Image'"/>
      <h3>${p.name}</h3>
      <p class="price">${formatPrice(p.min_price, p.max_price)}</p>
      <a href="productDetails.html?id=${p.id}">
        <button type="button">Mua ngay</button>
      </a>
      <button type="button" class="add-to-cart-btn" data-product-id="${p.id}" title="Thêm vào giỏ hàng">
        <i class='fas fa-cart-plus' style='font-size:12px'></i>
      </button>
    </div>
  `,
    )
    .join("");
}

let modalProduct = null;
let selectedSize = null;

function showSizeModal() {
  document.getElementById("cartSizeModal").classList.remove("hidden");
}

function closeSizeModal() {
  document.getElementById("cartSizeModal").classList.add("hidden");
}

function renderSizeOptions(sizes) {
  const container = document.getElementById("sizeOptions");
  if (!container) return;

  if (!sizes || sizes.length === 0) {
    container.innerHTML = "<p>Không có size để chọn.</p>";
    return;
  }

  selectedSize = sizes[0];
  container.innerHTML = sizes
    .map(
      (size) => `
        <button type="button" class="size-option${
          size.size === selectedSize.size ? " active" : ""
        }" data-size="${size.size}" data-price="${size.price}">
          ${size.size} - ${Number(size.price).toLocaleString()}đ
        </button>
      `,
    )
    .join("");
}

function updateSizeSelection(target) {
  const buttons = document.querySelectorAll(".size-option");
  buttons.forEach((btn) => btn.classList.remove("active"));

  target.classList.add("active");
  selectedSize = {
    size: target.dataset.size,
    price: Number(target.dataset.price),
  };
}

async function openSizeSelection(productId) {
  try {
    const res = await fetch(
      `http://localhost:3000/api/products/productDetail/${productId}`,
    );
    const product = await res.json();

    if (!product || !product.sizes || product.sizes.length === 0) {
      alert("Sản phẩm hiện chưa có size để thêm vào giỏ hàng.");
      return;
    }

    modalProduct = product;
    document.getElementById("sizeModalProductName").innerText = product.name;
    renderSizeOptions(product.sizes);
    document.getElementById("sizeModalQuantity").value = 1;
    showSizeModal();
  } catch (error) {
    console.error("Lỗi khi tải dữ liệu sản phẩm:", error);
    alert("Không thể mở kích thước sản phẩm. Vui lòng thử lại.");
  }
}

function confirmSizeAddToCart() {
  if (!modalProduct || !selectedSize) {
    alert("Vui lòng chọn size trước khi thêm vào giỏ hàng.");
    return;
  }

  const quantity =
    Number(document.getElementById("sizeModalQuantity").value) || 1;
  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  const existingItem = cart.find(
    (item) => item.id === modalProduct.id && item.size === selectedSize.size,
  );

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      id: modalProduct.id,
      name: modalProduct.name,
      image: modalProduct.image,
      size: selectedSize.size,
      price: selectedSize.price,
      quantity,
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  window.updateCartCount?.();
  closeSizeModal();
}
