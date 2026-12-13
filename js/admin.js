(function () {
  const TOKEN_KEY = "atmosphero_admin_token_v1";
  const ADMINS_KEY = "atmosphero_admins_v1";
  const LOCAL_SESSION_KEY = "atmosphero_admin_session_v1";

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || "";
  }

  function setToken(token) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  }

  function authHeaders() {
    const token = getToken();
    return token
      ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
      : { "Content-Type": "application/json" };
  }

  function showAdminToast(msg) {
    let toast = document.getElementById("toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "toast";
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function parseSpecs(raw) {
    const specs = {};
    if (!raw) return specs;
    raw.split("\n").forEach((line) => {
      const idx = line.indexOf(":");
      if (idx > 0) {
        const key = line.slice(0, idx).trim();
        const val = line.slice(idx + 1).trim();
        if (key && val) specs[key] = val;
      }
    });
    return specs;
  }

  function formatSpecs(specs) {
    if (!specs || typeof specs !== "object") return "";
    return Object.entries(specs)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");
  }

  function readImageAsDataUrl(file) {
    return new Promise((resolve) => {
      if (!file) return resolve("");
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result || "");
      reader.onerror = () => resolve("");
      reader.readAsDataURL(file);
    });
  }

  // Fallback helpers for file:// mode
  function getLocalAdmins() {
    try {
      return JSON.parse(localStorage.getItem(ADMINS_KEY) || "[]");
    } catch {
      return [];
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const authSection = document.getElementById("auth-section");
    const dashboardSection = document.getElementById("dashboard-section");
    const tabLogin = document.getElementById("tab-login");
    const tabRegister = document.getElementById("tab-register");
    const loginForm = document.getElementById("login-form");
    const registerForm = document.getElementById("register-form");
    const loginError = document.getElementById("login-error");
    const regError = document.getElementById("reg-error");
    const adminWelcome = document.getElementById("admin-welcome");
    const logoutBtn = document.getElementById("logout-btn");
    const addProductForm = document.getElementById("add-product-form");
    const productFormTitle = document.getElementById("product-form-title");
    const productSubmitBtn = document.getElementById("product-submit-btn");
    const cancelEditBtn = document.getElementById("cancel-edit-btn");
    const productsList = document.getElementById("admin-products-list");
    const productsCount = document.getElementById("admin-products-count");
    const resetBtn = document.getElementById("reset-products-btn");
    const ordersList = document.getElementById("admin-orders-list");
    const messagesList = document.getElementById("admin-messages-list");

    let editingProductId = null;

    function switchTab(mode) {
      loginError.textContent = "";
      regError.textContent = "";
      if (mode === "register") {
        tabRegister.classList.add("active");
        tabLogin.classList.remove("active");
        registerForm.style.display = "grid";
        loginForm.style.display = "none";
      } else {
        tabLogin.classList.add("active");
        tabRegister.classList.remove("active");
        loginForm.style.display = "grid";
        registerForm.style.display = "none";
      }
    }

    tabLogin.addEventListener("click", () => switchTab("login"));
    tabRegister.addEventListener("click", () => switchTab("register"));

    function resetEditMode() {
      editingProductId = null;
      addProductForm.reset();
      productFormTitle.textContent = "ახალი პროდუქტის დამატება";
      productSubmitBtn.textContent = "პროდუქტის დამატება";
      cancelEditBtn.style.display = "none";
    }

    function startEditProduct(productId) {
      const product = getProducts().find((p) => p.id === productId);
      if (!product) return;

      editingProductId = product.id;
      document.getElementById("prod-name").value = product.name || "";
      document.getElementById("prod-brand").value = product.brand || "";
      document.getElementById("prod-price").value = product.price || "";
      document.getElementById("prod-category").value = product.category || "ელექტრო ინსტრუმენტები";
      document.getElementById("prod-badge").value = product.badge || "";
      document.getElementById("prod-desc").value = product.description || "";
      document.getElementById("prod-specs").value = formatSpecs(product.specs);
      document.getElementById("prod-image").value = "";

      productFormTitle.textContent = "პროდუქტის რედაქტირება";
      productSubmitBtn.textContent = "ცვლილებების შენახვა";
      cancelEditBtn.style.display = "inline-flex";
      addProductForm.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    cancelEditBtn.addEventListener("click", resetEditMode);

    async function renderAdminProducts() {
      const products = await fetchProducts();
      productsCount.textContent = products.length;

      if (products.length === 0) {
        productsList.innerHTML = `<p style="color:#71717a;">პროდუქტები არ არის.</p>`;
        return;
      }

      productsList.innerHTML = products
        .map((p) => {
          const thumbSrc = p.image || getCategorySvg(p.category);
          const thumbStyle = p.image
            ? "width:48px; height:48px; object-fit:cover; border-radius:6px; border:1px solid #e4e4e0; flex-shrink:0;"
            : "width:48px; height:48px; object-fit:contain; padding:4px; background:#ffffff; border-radius:6px; border:1px solid #e4e4e0; flex-shrink:0;";

          return `
            <div class="admin-product-row">
              <div style="display:flex; align-items:center; gap:12px; min-width:0;">
                <img src="${thumbSrc}" alt="${p.name}" style="${thumbStyle}" />
                <div style="min-width:0;">
                  <div style="font-weight:700; font-size:0.9rem; color:#18181b; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${p.name}</div>
                  <div style="font-size:0.8rem; color:#71717a;">${p.brand} · ${p.category} · <strong style="color:#18181b;">${p.price} ₾</strong></div>
                </div>
              </div>
              <div style="display:flex; gap:6px; flex-shrink:0;">
                <button type="button" class="btn btn-sm btn-outline" data-edit-id="${p.id}">რედაქტირება</button>
                <button type="button" class="btn btn-sm btn-danger" data-delete-id="${p.id}">წაშლა</button>
              </div>
            </div>
          `;
        })
        .join("");
    }

    async function renderOrdersAndMessages() {
      if (!IS_API_MODE) return;
      if (ordersList) {
        try {
          const res = await fetch("/api/orders", { headers: authHeaders() });
          if (res.ok) {
            const orders = await res.json();
            if (orders.length === 0) {
              ordersList.innerHTML = `<p style="color:#71717a; font-size:0.9rem;">შეკვეთები ჯერ არ არის.</p>`;
            } else {
              ordersList.innerHTML = orders
                .map(
                  (o) => `
                  <div class="admin-product-row" style="flex-direction:column; align-items:stretch; gap:6px;">
                    <div style="display:flex; justify-content:space-between; font-size:0.88rem;">
                      <strong>${o.customerName} · ${o.phone}</strong>
                      <strong style="color:#ea580c;">${o.total} ₾</strong>
                    </div>
                    <div style="font-size:0.82rem; color:#52525b;">
                      ${o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}
                    </div>
                    ${o.address ? `<div style="font-size:0.8rem; color:#71717a;">მისამართი: ${o.address}</div>` : ""}
                  </div>
                `
                )
                .join("");
            }
          }
        } catch {}
      }

      if (messagesList) {
        try {
          const res = await fetch("/api/messages", { headers: authHeaders() });
          if (res.ok) {
            const msgs = await res.json();
            if (msgs.length === 0) {
              messagesList.innerHTML = `<p style="color:#71717a; font-size:0.9rem;">შეტყობინებები ჯერ არ არის.</p>`;
            } else {
              messagesList.innerHTML = msgs
                .map(
                  (m) => `
                  <div class="admin-product-row" style="flex-direction:column; align-items:stretch; gap:4px;">
                    <strong style="font-size:0.88rem;">${m.name} · ${m.phone}</strong>
                    <div style="font-size:0.84rem; color:#52525b;">${m.message}</div>
                  </div>
                `
                )
                .join("");
            }
          }
        } catch {}
      }
    }

    async function getCurrentAdmin() {
      if (IS_API_MODE) {
        const token = getToken();
        if (!token) return null;
        try {
          const res = await fetch("/api/auth/me", { headers: authHeaders() });
          if (!res.ok) {
            setToken(null);
            return null;
          }
          const data = await res.json();
          return data.admin;
        } catch {
          return null;
        }
      }
      try {
        return JSON.parse(localStorage.getItem(LOCAL_SESSION_KEY) || "null");
      } catch {
        return null;
      }
    }

    async function updateView() {
      const admin = await getCurrentAdmin();
      if (admin) {
        authSection.style.display = "none";
        dashboardSection.style.display = "block";
        adminWelcome.textContent = `გამარჯობა, ${admin.name}`;
        await renderAdminProducts();
        await renderOrdersAndMessages();
      } else {
        authSection.style.display = "block";
        dashboardSection.style.display = "none";
        if (IS_API_MODE) {
          try {
            const res = await fetch("/api/auth/status");
            const data = await res.json();
            if (!data.hasAdmins) {
              tabRegister.style.display = "block";
              switchTab("register");
            } else {
              tabRegister.style.display = "none";
              switchTab("login");
            }
          } catch {}
        } else if (getLocalAdmins().length === 0) {
          switchTab("register");
        }
      }
    }

    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      regError.textContent = "";
      const name = document.getElementById("reg-name").value.trim();
      const email = document.getElementById("reg-email").value.trim().toLowerCase();
      const password = document.getElementById("reg-password").value;

      if (IS_API_MODE) {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password })
        });
        const data = await res.json();
        if (!res.ok) {
          regError.textContent = data.error || "რეგისტრაცია ვერ მოხერხდა.";
          return;
        }
        setToken(data.token);
      } else {
        const admins = getLocalAdmins();
        if (admins.some((a) => a.email === email)) {
          regError.textContent = "ამ ელფოსტით ადმინისტრატორი უკვე რეგისტრირებულია.";
          return;
        }
        admins.push({ name, email, password });
        localStorage.setItem(ADMINS_KEY, JSON.stringify(admins));
        localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify({ name, email }));
      }

      registerForm.reset();
      showAdminToast("რეგისტრაცია წარმატებით დასრულდა");
      updateView();
    });

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      loginError.textContent = "";
      const email = document.getElementById("login-email").value.trim().toLowerCase();
      const password = document.getElementById("login-password").value;

      if (IS_API_MODE) {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) {
          loginError.textContent = data.error || "ელფოსტა ან პაროლი არასწორია.";
          return;
        }
        setToken(data.token);
      } else {
        const admin = getLocalAdmins().find((a) => a.email === email && a.password === password);
        if (!admin) {
          loginError.textContent = "ელფოსტა ან პაროლი არასწორია.";
          return;
        }
        localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify({ name: admin.name, email: admin.email }));
      }

      loginForm.reset();
      showAdminToast("წარმატებით შეხვედით ადმინ პანელში");
      updateView();
    });

    logoutBtn.addEventListener("click", () => {
      setToken(null);
      localStorage.removeItem(LOCAL_SESSION_KEY);
      resetEditMode();
      showAdminToast("გამოხვედით ანგარიშიდან");
      updateView();
    });

    addProductForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fileInput = document.getElementById("prod-image");
      const imageDataUrl = await readImageAsDataUrl(fileInput.files && fileInput.files[0]);

      const productData = {
        name: document.getElementById("prod-name").value.trim(),
        brand: document.getElementById("prod-brand").value.trim(),
        price: Number(document.getElementById("prod-price").value),
        category: document.getElementById("prod-category").value,
        badge: document.getElementById("prod-badge").value.trim() || "ახალი",
        description: document.getElementById("prod-desc").value.trim(),
        image: imageDataUrl,
        specs: parseSpecs(document.getElementById("prod-specs").value)
      };

      if (IS_API_MODE) {
        const url = editingProductId !== null ? `/api/products/${editingProductId}` : "/api/products";
        const method = editingProductId !== null ? "PUT" : "POST";
        const res = await fetch(url, {
          method,
          headers: authHeaders(),
          body: JSON.stringify(productData)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          showAdminToast(err.error || "შენახვა ვერ მოხერხდა");
          return;
        }
      } else {
        const products = getProducts();
        if (editingProductId !== null) {
          const updated = products.map((p) =>
            p.id === editingProductId ? { ...p, ...productData, image: imageDataUrl || p.image } : p
          );
          saveLocalProducts(updated);
        } else {
          const nextId = products.reduce((m, p) => Math.max(m, Number(p.id) || 0), 0) + 1;
          products.unshift({ id: nextId, ...productData });
          saveLocalProducts(products);
        }
      }

      const wasEditing = editingProductId !== null;
      resetEditMode();
      await renderAdminProducts();
      showAdminToast(wasEditing ? `„${productData.name}“ განახლდა` : `„${productData.name}“ დაემატა კატალოგში`);
    });

    productsList.addEventListener("click", async (e) => {
      const editBtn = e.target.closest("[data-edit-id]");
      if (editBtn) {
        startEditProduct(Number(editBtn.dataset.editId));
        return;
      }

      const deleteBtn = e.target.closest("[data-delete-id]");
      if (!deleteBtn) return;
      const id = Number(deleteBtn.dataset.deleteId);
      if (editingProductId === id) resetEditMode();

      if (IS_API_MODE) {
        const res = await fetch(`/api/products/${id}`, {
          method: "DELETE",
          headers: authHeaders()
        });
        if (!res.ok) return showAdminToast("წაშლა ვერ მოხერხდა");
      } else {
        saveLocalProducts(getProducts().filter((p) => p.id !== id));
      }

      await renderAdminProducts();
      showAdminToast("პროდუქტი წაიშალა");
    });

    resetBtn.addEventListener("click", async () => {
      resetEditMode();
      if (IS_API_MODE) {
        await fetch("/api/products/reset", { method: "POST", headers: authHeaders() });
      } else {
        saveLocalProducts(DEFAULT_PRODUCTS.slice());
      }
      await renderAdminProducts();
      showAdminToast("საწყისი კატალოგი აღდგენილია");
    });

    updateView();
  });
})();
