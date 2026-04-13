const categoryAPI = "http://localhost:3000/api/categories";
const productAPI = "http://localhost:3000/api/products";

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser")) || null;
}

function isLoggedIn() {
  return !!getCurrentUser();
}

function requireLogin(redirectUrl = window.location.href) {
  if (!isLoggedIn()) {
    window.location.href = `login.html?redirect=${encodeURIComponent(redirectUrl)}`;
    return false;
  }
  return true;
}

window.isLoggedIn = isLoggedIn;
window.requireLogin = requireLogin;

function initHeader() {
  const menu = document.getElementById("categoryMenu");
  const parent = document.querySelector(".has-sub");

  if (!menu || !parent) return;

  let loaded = false;
  parent.addEventListener("mouseenter", () => {
    if (!loaded) {
      fetch(categoryAPI)
        .then((res) => res.json())
        .then((data) => {
          menu.innerHTML = data
            .map(
              (c) => `
                        <li><a href="category.html?category=${c.id}">${c.name}</a></li>
                    `,
            )
            .join("");
          loaded = true;
        });
    }
  });

  updateCartCount();
  initSearch();

  const accountIcon = document.getElementById("accountIcon");
  const accountDropdown = document.getElementById("accountDropdown");
  const accountInfo = document.getElementById("accountInfo");
  const accountName = document.querySelector(".account-name");
  const accountEmail = document.querySelector(".account-email");
  const logoutBtn = document.getElementById("logoutBtn");
  const cartIcon = document.getElementById("cartIcon");

  // Setup account menu
  if (accountIcon && accountDropdown) {
    if (isLoggedIn()) {
      const user = getCurrentUser();
      accountIcon.title = "Tài khoản";
      accountInfo.style.display = "block";
      accountName.textContent = user.name;
      accountEmail.textContent = user.email;

      // Toggle dropdown
      accountIcon.addEventListener("click", (e) => {
        e.preventDefault();
        accountDropdown.classList.toggle("show");
      });

      // Close dropdown when clicking outside
      document.addEventListener("click", (e) => {
        if (
          !accountIcon.contains(e.target) &&
          !accountDropdown.contains(e.target)
        ) {
          accountDropdown.classList.remove("show");
        }
      });
    } else {
      accountIcon.title = "Đăng nhập";
      accountInfo.style.display = "none";
      accountIcon.addEventListener("click", (e) => {
        e.preventDefault();
        requireLogin();
      });
    }
  }

  // Logout button
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
  }

  // Cart protection
  if (cartIcon) {
    cartIcon.addEventListener("click", (e) => {
      if (!isLoggedIn()) {
        e.preventDefault();
        requireLogin("cart.html");
      }
    });
  }
}

function updateCartCount() {
  const badge = document.getElementById("cartCount");
  if (!badge) return;

  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const totalQuantity = cart.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0,
  );

  badge.innerText = totalQuantity;
  badge.style.display = totalQuantity > 0 ? "inline-flex" : "none";
}

function initSearch() {
  const searchInput = document.querySelector(".search-box input");
  const searchIcon = document.querySelector(".search-box .fa-search");
  let dropdown = document.querySelector(".search-dropdown");

  if (!dropdown) {
    dropdown = document.createElement("div");
    dropdown.className = "search-dropdown";
    document.querySelector(".search-box").appendChild(dropdown);
  }

  let timeout;
  searchInput.addEventListener("input", (e) => {
    clearTimeout(timeout);
    const query = e.target.value.trim();
    if (query.length < 2) {
      dropdown.style.display = "none";
      return;
    }
    timeout = setTimeout(() => searchProducts(query, dropdown), 300);
  });

  searchInput.addEventListener("focus", () => {
    if (dropdown.innerHTML) dropdown.style.display = "block";
  });

  searchInput.addEventListener("blur", () => {
    setTimeout(() => (dropdown.style.display = "none"), 200);
  });

  searchIcon.addEventListener("click", () => {
    const query = searchInput.value.trim();
    if (query) {
      window.location.href = `category.html?search=${encodeURIComponent(query)}`;
    }
  });
}

function searchProducts(query, dropdown) {
  fetch(`${productAPI}/search?q=${encodeURIComponent(query)}`)
    .then((res) => res.json())
    .then((products) => {
      if (products.length === 0) {
        dropdown.innerHTML =
          "<div class='no-results'>Không tìm thấy sản phẩm</div>";
      } else {
        dropdown.innerHTML = products
          .map(
            (p) => `
                    <div class="search-item" onclick="window.location.href='productDetails.html?id=${p.id}'">
                        <img src="http://localhost:3000/uploads/${encodeURIComponent(p.image)}" alt="${p.name}" />
                        <div class="info">
                            <div class="name">${p.name}</div>
                            <div class="price">${p.min_price ? p.min_price.toLocaleString() + "đ" : "Liên hệ"}</div>
                        </div>
                    </div>
                `,
          )
          .join("");
      }
      dropdown.style.display = "block";
    })
    .catch((err) => {
      console.error("Search error:", err);
      dropdown.style.display = "none";
    });
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "home.html";
}

window.logout = logout;
