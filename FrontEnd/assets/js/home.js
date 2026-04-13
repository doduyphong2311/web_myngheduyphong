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

const list = document.getElementById("productBestSeller");

function scrollLeftBtn() {
  list.scrollBy({
    left: -300,
    behavior: "smooth",
  });
}
function scrollRightBtn() {
  list.scrollBy({
    left: 300,
    behavior: "smooth",
  });
}

async function loadProductSale(categoryId) {
  const res = await fetch(
    `http://localhost:3000/api/products/category/${categoryId}`,
  );
  const data = await res.json();

  const container = document.getElementById("productSaleGrid");
  const title = document.getElementById("productSaleTitle");

  if (!data || data.length === 0) {
    container.innerHTML = "<p>Không có sản phẩm</p>";
    return;
  }

  title.innerText = data[0].category_name;

  const showProducts = data.slice(0, 7);
  const big = showProducts[0];
  const small = showProducts.slice(1);

  const getPrice = (p) => {
    if (!p.min_price) return "Liên hệ";

    if (!p.max_price || p.min_price === p.max_price) {
      return Number(p.min_price).toLocaleString() + "đ";
    }

    return `${Number(p.min_price).toLocaleString()} - ${Number(
      p.max_price,
    ).toLocaleString()}đ`;
  };

  container.innerHTML = `
    <div class="productSale-big">
       
      <a href="productDetails.html?id=${big.id}">
        <img src="http://localhost:3000/uploads/${big.image}" />
      </a>
       <h3>${big.name}</h3>
       <p class="price">${getPrice(big)}</p>
    </div>

    <div class="productSale-small">
      ${small
        .map(
          (p) => `
        <div class="item">
          <a href="productDetails.html?id=${p.id}">
            <img src="http://localhost:3000/uploads/${p.image}" />
          </a>
          <h3>${p.name}</h3>
          <p class="price">${getPrice(p)}</p>
        </div>
      `,
        )
        .join("")}
    </div>
  `;
}

async function loadProductsByCategory(categoryId) {
  const res = await fetch(
    `http://localhost:3000/api/products/category/${categoryId}`,
  );
  const data = await res.json();

  const container = document.getElementById("productBestSeller");
  container.innerHTML = "";

  const categoryName = data[0].category_name;
  document.getElementById("productBestSellerTitle").innerText = categoryName;

  const showProductsBestSellers = data.slice(0, 6);

  showProductsBestSellers.forEach((item) => {
    const price =
      item.min_price === item.max_price
        ? Number(item.min_price).toLocaleString() + "đ"
        : `${Number(item.min_price).toLocaleString()} - ${Number(item.max_price).toLocaleString()}đ`;

    container.innerHTML += `
      <div class="product-card">
        <img src="http://localhost:3000/uploads/${item.image}" alt="">
        <h3>${item.name}</h3>
        <p>${price}</p>
        <a href="productDetails.html?id=${item.id}">
          <button>Mua ngay</button>
        </a>
      </div>
    `;
  });

  // nút xem thêm
  container.innerHTML += `
    <div class="product-card view-more" onclick="goToCategory(${categoryId})">
      <span>+</span>
      <p>Xem thêm</p>
    </div>
  `;
}
function goToCategory(categoryId) {
  window.location.href = `category.html?category=${categoryId}`;
}

async function loadProducts() {
  const res = await fetch("http://localhost:3000/api/products/detail/all");
  const data = await res.json();

  const randomProducts = shuffleArray(data).slice(0, 10);
  const container = document.getElementById("productList");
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

document.addEventListener("DOMContentLoaded", () => {
  loadProductSale(13);
  loadProductsByCategory(12);
  loadProducts();
});
