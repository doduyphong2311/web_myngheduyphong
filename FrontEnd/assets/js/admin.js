const API = "http://localhost:3000/api/products";
let currentProductsID = null;

// LOAD
function loadProducts() {
  fetch(API)
    .then((res) => res.json())
    .then((data) => {
      document.getElementById("productList").innerHTML = `
        <table class="table table-bordered">
          <thead>
            <tr>
              <th>Tên</th>
              <th>Danh mục</th>
            </tr>
          </thead>
          <tbody>
            ${data
              .map(
                (p) => `
              <tr onclick="selectProduct(${p.id})" style="cursor:pointer">
                <td>${p.name}</td>
                <td>${p.category_name}</td>
              </tr>
            `,
              )
              .join("")}
          </tbody>
        </table>
      `;
    })
    .catch((err) => {
      console.error("Lỗi khi tải sản phẩm:", err);
      document.getElementById("productList").innerHTML =
        "<p>Lỗi khi tải danh sách sản phẩm</p>";
    });
}

function loadCategoriesToSelect() {
  fetch("http://localhost:3000/api/categories")
    .then((res) => res.json())
    .then((data) => {
      const select = document.querySelector('[name="categoryId"]');
      select.innerHTML = data
        .map((c) => `<option value="${c.id}">${c.name}</option>`)
        .join("");
    });
}
loadCategoriesToSelect();

// ADD
function addProduct() {
  const name = document.getElementById("name").value;
  const description = document.getElementById("description").value;
  const mainImage = document.getElementById("mainImage").files[0];
  const subImages = document.getElementById("subImages").files;
  const categoryId = document.querySelector('[name="categoryId"]').value;

  const sizes = getSizes();

  const formData = new FormData();
  formData.append("name", name);
  formData.append("description", description);
  formData.append("categoryId", categoryId);
  formData.append("sizes", JSON.stringify(sizes));

  if (mainImage) {
    formData.append("main_image", mainImage);
  }

  for (let file of subImages) {
    formData.append("images", file);
  }

  fetch(API, {
    method: "POST",
    body: formData,
  })
    .then((res) => res.json())
    .then(() => loadProducts())
    .catch((err) => console.error(err));
}

// DELETE
function deleteProduct() {
  if (!currentProductsID) {
    alert("⚠️ Hãy chọn sản phẩm trước!");
    return;
  }

  fetch(API + "/" + currentProductsID, {
    method: "DELETE",
  }).then(() => {
    currentProductsID = null;
    clearForm();
    loadProducts();
  });
}

// EDIT
function editProduct() {
  if (!currentProductsID) {
    alert("⚠️ Hãy chọn sản phẩm trước!");
    return;
  }

  const name = document.getElementById("name").value;
  const description = document.getElementById("description").value;
  const mainImage = document.getElementById("mainImage").files[0];
  const subImages = document.getElementById("subImages").files;
  const categoryId = document.querySelector('[name="categoryId"]').value;

  const sizes = getSizes();

  const formData = new FormData();
  formData.append("name", name);
  formData.append("description", description);
  formData.append("categoryId", categoryId);
  formData.append("sizes", JSON.stringify(sizes));

  if (mainImage) {
    formData.append("main_image", mainImage);
  }

  for (let file of subImages) {
    formData.append("images", file);
  }

  fetch(API + "/" + currentProductsID, {
    method: "PUT",
    body: formData,
  })
    .then(() => loadProducts())
    .catch((err) => console.log(err));
}

// SIZE & PRICE
function addSize(size = "", price = "") {
  const div = document.createElement("div");
  div.innerHTML = `
    <input placeholder="Size (30cm)" value="${size}" class="size"/>
    <input placeholder="Giá" value="${price}" class="sizePrice"/>
    <button onclick="this.parentElement.remove()">X</button>
  `;
  document.getElementById("sizeList").appendChild(div);
}

function getSizes() {
  const sizes = [];
  document.querySelectorAll("#sizeList div").forEach((row) => {
    const size = row.querySelector(".size").value;
    const price = row.querySelector(".sizePrice").value;

    if (size && price) {
      sizes.push({ size, price });
    }
  });
  return sizes;
}

function renderImages(products) {
  const main = document.getElementById("mainPreview");
  const sub = document.getElementById("subPreview");

  // ảnh chính
  main.src = "http://localhost:3000/uploads/" + products.image;

  // clear ảnh phụ
  sub.innerHTML = "";

  const subImgs = (products.images || []).map((i) => i.image);
  const allImages = [products.image, ...subImgs];

  allImages.forEach((img, index) => {
    const el = document.createElement("img");

    el.src = "http://localhost:3000/uploads/" + img;
    el.style.width = "100%";
    el.style.height = "100px";
    el.style.objectFit = "cover";
    el.style.borderRadius = "8px";
    el.style.cursor = "pointer";

    if (index === 0) {
      el.style.border = "2px solid red";
    }

    el.onclick = () => {
      main.src = el.src;

      // reset border
      document
        .querySelectorAll("#subPreview img")
        .forEach((i) => (i.style.border = "none"));

      el.style.border = "2px solid red";
    };

    sub.appendChild(el);
  });

  console.log(products.images);
}

function selectProduct(id) {
  fetch(API + "/productDetail/" + id)
    .then((res) => {
      if (!res.ok) {
        throw new Error("Không tìm thấy sản phẩm");
      }
      return res.json();
    })
    .then((p) => {
      currentProductsID = p.id;

      // đổ dữ liệu lên form
      document.getElementById("name").value = p.name;
      document.getElementById("description").value = p.description;
      document.querySelector('[name="categoryId"]').value = p.category_id;

      // clear size
      document.getElementById("sizeList").innerHTML = "";

      // load size
      p.sizes.forEach((s) => {
        addSize(s.size, s.price);
      });
      renderImages(p);
    })
    .catch((err) => {
      console.error("Lỗi khi chọn sản phẩm:", err);
      alert("Không thể tải thông tin sản phẩm");
    });
}

function clearForm() {
  currentProductsID = null;
  document.getElementById("name").value = "";
  document.getElementById("description").value = "";
  document.querySelector('[name="categoryId"]').value = "";

  // clear sizes
  document.getElementById("sizeList").innerHTML = "";
  // clear images
  document.getElementById("mainPreview").src = "";
  document.getElementById("subPreview").innerHTML = "";
}

loadProducts();

// ================= DANH MỤC =================
const categoryAPI = "http://localhost:3000/api/categories";
let currentCategoryID = null;

function loadCategories() {
  fetch(categoryAPI)
    .then((res) => res.json())
    .then((data) => {
      document.getElementById("categoryList").innerHTML = data
        .map(
          (c) => `
          <tr onclick="selectCategory(${c.id}, '${c.name}', '${c.description}')"
              style="cursor:pointer">
            <td>${c.name}</td>
            <td>${c.description || ""}</td>
          </tr>
        `,
        )
        .join("");
    });
}

function addCategory() {
  const name = document.querySelector('[name="categoryName"]').value;
  const description = document.querySelector(
    '[name="categoryDescription"]',
  ).value;

  fetch(categoryAPI, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: name,
      description: description,
    }),
  })
    .then((res) => res.json())
    .then((data) => {
      console.log(data);
      loadCategories();
    })
    .catch((err) => console.error(err));
}

function deleteCategory() {
  if (!currentCategoryID) {
    alert("⚠️ Hãy chọn danh mục trước!");
    return;
  }
  fetch(categoryAPI + "/" + currentCategoryID, {
    method: "DELETE",
  }).then(() => {
    currentCategoryID = null;
    clearCategoryForm();
    loadCategories();
  });
}

function editCategory() {
  if (!currentCategoryID) {
    alert("⚠️ Hãy chọn danh mục trước!");
    return;
  }
  const name = document.querySelector('[name="categoryName"]').value;
  const description = document.querySelector(
    '[name="categoryDescription"]',
  ).value;

  fetch(categoryAPI + "/" + currentCategoryID, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, description }),
  })
    .then((res) => res.json())
    .then((data) => {
      console.log(data);
      loadCategories();
    })
    .catch((err) => console.error(err));
}

function clearCategoryForm() {
  currentCategoryID = null;
  document.querySelector('[name="categoryName"]').value = "";
  document.querySelector('[name="categoryDescription"]').value = "";
}

function selectCategory(id, name, description) {
  currentCategoryID = id;
  document.querySelector('[name="categoryName"]').value = name;
  document.querySelector('[name="categoryDescription"]').value = description;
}
loadCategories();

// ================= TÀI KHOẢN =================
const accountAPI = "http://localhost:3000/api/accounts";
let currentAccountID = null;

function loadAccounts() {
  fetch(accountAPI)
    .then((res) => res.json())
    .then((data) => {
      document.getElementById("accountList").innerHTML = data
        .map(
          (a) => `
          <tr onclick="selectAccount(${a.id})" style="cursor:pointer">
            <td>${a.name}</td>
            <td>${a.email}</td>
            <td>${a.role}</td>
          </tr>
        `,
        )
        .join("");
    })
    .catch((err) => console.error(err));
}

function getAccountFormData() {
  const name = document.querySelector('[name="accountName"]').value.trim();
  const email = document.querySelector('[name="accountEmail"]').value.trim();
  const password = document.querySelector('[name="accountPassword"]').value;
  const role = document.querySelector('[name="accountRole"]').value || "user";
  return { name, email, password, role };
}

function clearAccountForm() {
  currentAccountID = null;
  document.querySelector('[name="accountName"]').value = "";
  document.querySelector('[name="accountEmail"]').value = "";
  document.querySelector('[name="accountPassword"]').value = "";
  document.querySelector('[name="accountRole"]').value = "user";
}

function selectAccount(id) {
  fetch(`${accountAPI}/${id}`)
    .then((res) => res.json())
    .then((account) => {
      currentAccountID = account.id;
      document.querySelector('[name="accountName"]').value = account.name;
      document.querySelector('[name="accountEmail"]').value = account.email;
      document.querySelector('[name="accountPassword"]').value = "";
      document.querySelector('[name="accountRole"]').value =
        account.role || "user";
    })
    .catch((err) => console.error(err));
}

function addAccount() {
  const { name, email, password, role } = getAccountFormData();

  if (!name || !email || !password) {
    alert("Vui lòng nhập tên, email và mật khẩu");
    return;
  }

  if (password.length < 6) {
    alert("⚠️ Mật khẩu phải có ít nhất 6 ký tự");
    return;
  }

  fetch(accountAPI, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, role }),
  })
    .then((res) => res.json())
    .then(() => {
      clearAccountForm();
      loadAccounts();
      alert("✅ Tài khoản đã được tạo thành công");
    })
    .catch((err) => {
      console.error(err);
      alert("❌ Lỗi tạo tài khoản");
    });
}

function editAccount() {
  if (!currentAccountID) {
    alert("⚠️ Hãy chọn tài khoản trước!");
    return;
  }

  const { name, email, password, role } = getAccountFormData();

  if (!name || !email) {
    alert("Vui lòng nhập tên và email");
    return;
  }

  if (password && password.length < 6) {
    alert("⚠️ Mật khẩu phải có ít nhất 6 ký tự");
    return;
  }

  const body = { name, email, role };
  if (password) {
    body.password = password;
  }

  fetch(`${accountAPI}/${currentAccountID}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
    .then((res) => res.json())
    .then(() => {
      clearAccountForm();
      loadAccounts();
      alert("✅ Tài khoản đã được cập nhật thành công");
    })
    .catch((err) => {
      console.error(err);
      alert("❌ Lỗi cập nhật tài khoản");
    });
}

function deleteAccount() {
  if (!currentAccountID) {
    alert("⚠️ Hãy chọn tài khoản trước!");
    return;
  }

  fetch(`${accountAPI}/${currentAccountID}`, {
    method: "DELETE",
  })
    .then(() => {
      clearAccountForm();
      loadAccounts();
    })
    .catch((err) => console.error(err));
}

loadAccounts();

// ================= đơn hàng =================
const orderAPI = "http://localhost:3000/api/orders";
let currentOrderID = null;

function loadOrders() {
  fetch(orderAPI)
    .then((res) => res.json())
    .then((orders) => {
      document.getElementById("orderList").innerHTML = orders
        .map(
          (order, index) => `
            <tr>
              <td>${order.id}</td>
              <td>${order.user_name || "-"}</td>
              <td>${order.user_email || "-"}</td>
              <td>${new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(order.total)}</td>
              <td>${order.status}</td>
              <td>${new Date(order.created_at).toLocaleString()}</td>
              <td>
                <button class="btn btn-sm btn-info" onclick="selectOrder(${order.id})">
                  Chi tiết
                </button>
              </td>
            </tr>
          `,
        )
        .join("");
    })
    .catch((err) => {
      console.error("Lỗi khi tải đơn hàng:", err);
      document.getElementById("orderList").innerHTML =
        "<tr><td colspan=7>Không thể tải danh sách đơn hàng</td></tr>";
    });
}

function selectOrder(id) {
  fetch(`${orderAPI}/${id}`)
    .then((res) => {
      if (!res.ok) {
        throw new Error("Không tìm thấy đơn hàng");
      }
      return res.json();
    })
    .then((order) => {
      currentOrderID = order.id;
      document.getElementById("orderDetailCard").classList.remove("d-none");
      document.getElementById("detailOrderId").textContent = order.id;
      document.getElementById("detailUserName").textContent =
        order.user_name || "-";
      document.getElementById("detailUserEmail").textContent =
        order.user_email || "-";
      document.getElementById("detailTotal").textContent =
        new Intl.NumberFormat("vi-VN", {
          style: "currency",
          currency: "VND",
        }).format(order.total);
      document.getElementById("detailCreatedAt").textContent = new Date(
        order.created_at,
      ).toLocaleString();
      document.getElementById("orderStatusSelect").value = order.status;

      document.getElementById("orderItemsList").innerHTML = order.items
        .map(
          (item) => `
            <div class="border rounded p-2 mb-2">
              <div><strong>${item.product_name || "Sản phẩm"}</strong></div>
              <div>Số lượng: ${item.quantity}</div>
              <div>Giá: ${new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(item.price)}</div>
            </div>
          `,
        )
        .join("");
    })
    .catch((err) => {
      console.error("Lỗi khi tải chi tiết đơn hàng:", err);
      alert("Không thể tải chi tiết đơn hàng");
    });
}

function updateOrderStatus() {
  if (!currentOrderID) {
    alert("⚠️ Hãy chọn đơn hàng trước khi cập nhật trạng thái");
    return;
  }

  const status = document.getElementById("orderStatusSelect").value;

  fetch(`${orderAPI}/${currentOrderID}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  })
    .then((res) => res.json())
    .then(() => {
      alert("✅ Cập nhật trạng thái thành công");
      loadOrders();
      selectOrder(currentOrderID);
    })
    .catch((err) => {
      console.error("Lỗi khi cập nhật trạng thái đơn hàng:", err);
      alert("Không thể cập nhật trạng thái đơn hàng");
    });
}

loadOrders();

// ================= ADMIN HEADER =================
function initAdminHeader() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) {
    window.location.href = "login.html";
    return;
  }

  // Hiển thị thông tin user
  const userNameEl = document.getElementById("currentUserName");
  const userEmailEl = document.getElementById("currentUserEmail");

  if (userNameEl) userNameEl.textContent = currentUser.name;
  if (userEmailEl) userEmailEl.textContent = `(${currentUser.email})`;

  // Xử lý nút đăng xuất
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      if (confirm("Bạn có chắc muốn đăng xuất?")) {
        localStorage.removeItem("currentUser");
        window.location.href = "home.html";
      }
    });
  }

  const updateOrderStatusBtn = document.getElementById("updateOrderStatusBtn");
  if (updateOrderStatusBtn) {
    updateOrderStatusBtn.addEventListener("click", updateOrderStatus);
  }
}

// Khởi tạo khi trang load
document.addEventListener("DOMContentLoaded", initAdminHeader);
