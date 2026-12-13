(function () {
  const CART_KEY = "atmosphero_cart";
  let cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");

  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
  }

  function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = count;
    });
  }

  function showToast(message) {
    let toast = document.getElementById("toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "toast";
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("show"), 2800);
  }

  function addToCart(productId) {
    const product = getProducts().find((p) => p.id === productId);
    if (!product) return;
    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
    }
    saveCart();
    showToast(`„${product.name}“ დაემატა კალათაში`);
  }

  function changeCartQty(productId, delta) {
    const item = cart.find((i) => i.id === productId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter((i) => i.id !== productId);
    }
    saveCart();
    renderCartModal();
  }

  function removeFromCart(productId) {
    cart = cart.filter((item) => item.id !== productId);
    saveCart();
    renderCartModal();
  }

  function ensureCheckoutFields() {
    const footer = document.querySelector("#cart-overlay .drawer-footer");
    if (!footer || document.getElementById("checkout-fields")) return;
    const fields = document.createElement("div");
    fields.id = "checkout-fields";
    fields.style.cssText = "display:grid; gap:8px; margin-bottom:12px;";
    fields.innerHTML = `
      <input type="text" id="order-name" placeholder="თქვენი სახელი *" style="padding:9px 11px; border:1px solid #d4d4ce; border-radius:6px; font-size:0.86rem; background:#ffffff;" />
      <input type="tel" id="order-phone" placeholder="ტელეფონის ნომერი *" style="padding:9px 11px; border:1px solid #d4d4ce; border-radius:6px; font-size:0.86rem; background:#ffffff;" />
      <input type="text" id="order-address" placeholder="მიწოდების მისამართი" style="padding:9px 11px; border:1px solid #d4d4ce; border-radius:6px; font-size:0.86rem; background:#ffffff;" />
    `;
    footer.insertBefore(fields, footer.firstChild);
  }

  function renderCartModal() {
    const list = document.getElementById("cart-items-list");
    const totalEl = document.getElementById("cart-total-price");
    if (!list || !totalEl) return;

    ensureCheckoutFields();

    if (cart.length === 0) {
      list.innerHTML = `<p style="color:#71717a; padding: 16px 0; font-size:0.92rem;">კალათა ცარიელია. აირჩიეთ სასურველი ინსტრუმენტი პროდუქციის გვერდიდან.</p>`;
      totalEl.textContent = "0 ₾";
      return;
    }

    let total = 0;
    list.innerHTML = cart
      .map((item) => {
        total += item.price * item.qty;
        return `
          <div class="cart-item">
            <div style="min-width:0;">
              <div style="font-weight:700; font-size:0.9rem; color:#18181b;">${item.name}</div>
              <div style="font-size:0.84rem; color:#52525b; margin-top:2px;">${item.price} ₾</div>
              <div class="qty-controls">
                <button type="button" class="qty-btn" onclick="window.changeCartQty(${item.id}, -1)" aria-label="შემცირება">−</button>
                <span style="font-size:0.85rem; font-weight:700; min-width:20px; text-align:center;">${item.qty}</span>
                <button type="button" class="qty-btn" onclick="window.changeCartQty(${item.id}, 1)" aria-label="გაზრდა">+</button>
              </div>
            </div>
            <button type="button" class="btn btn-sm btn-ghost" onclick="window.removeCartItem(${item.id})">წაშლა</button>
          </div>
        `;
      })
      .join("");
    totalEl.textContent = `${total} ₾`;
  }

  function openCartModal() {
    const overlay = document.getElementById("cart-overlay");
    if (!overlay) return;
    renderCartModal();
    overlay.classList.add("open");
  }

  function closeModals() {
    document.querySelectorAll(".overlay, .drawer-overlay").forEach((el) => el.classList.remove("open"));
  }

  function getProductImageHtml(product, className) {
    if (product.image) {
      return `<img src="${product.image}" alt="${product.name}" class="${className || ""}" />`;
    }
    return `<img src="${getCategorySvg(product.category)}" alt="${product.name}" class="svg-preview ${className || ""}" />`;
  }

  function openProductModal(productId) {
    const product = getProducts().find((p) => p.id === productId);
    const overlay = document.getElementById("product-overlay");
    const content = document.getElementById("product-modal-content");
    if (!product || !overlay || !content) return;

    const specsEntries = Object.entries(product.specs || {});
    const specsHtml = specsEntries.length
      ? `<ul class="specs-list">${specsEntries
          .map(([k, v]) => `<li><span style="color:#71717a;">${k}</span><strong>${v}</strong></li>`)
          .join("")}</ul>`
      : `<div style="margin: 16px 0;"></div>`;

    const imageHtml = product.image
      ? `<img src="${product.image}" alt="${product.name}" style="width:100%; height:220px; object-fit:cover; border-radius:8px; margin-bottom:16px; border:1px solid #e4e4e0;" />`
      : `<div style="background:#f3f3ef; border:1px solid #e4e4e0; border-radius:8px; height:170px; display:grid; place-items:center; margin-bottom:16px; padding:16px;">${getProductImageHtml(product)}</div>`;

    content.innerHTML = `
      ${imageHtml}
      <div style="font-size:0.76rem; font-weight:700; color:#71717a; text-transform:uppercase; letter-spacing:0.05em;">${product.brand} · ${product.category}</div>
      <h2 style="margin:6px 0 8px; color:#18181b; font-size:1.3rem;">${product.name}</h2>
      <p style="color:#52525b; font-size:0.92rem;">${product.description}</p>
      ${specsHtml}
      <div style="display:flex; align-items:center; justify-content:space-between; gap:12px;">
        <div style="font-size:1.45rem; font-weight:800; color:#18181b;">${product.price} ₾</div>
        <button class="btn btn-primary" onclick="window.addProductToCart(${product.id})">კალათაში დამატება</button>
      </div>
    `;
    overlay.classList.add("open");
  }

  function createProductCard(product) {
    return `
      <article class="product-card">
        <div class="product-thumb" onclick="window.openProductDetails(${product.id})">
          ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
          ${getProductImageHtml(product)}
        </div>
        <div class="product-body">
          <div class="product-meta">
            <span class="product-brand">${product.brand}</span>
            <span class="stock-indicator">მარაგშია</span>
          </div>
          <h3 class="product-title" onclick="window.openProductDetails(${product.id})">${product.name}</h3>
          <p class="product-desc">${product.description}</p>
          <div class="product-footer">
            <div class="product-price">${product.price} ₾</div>
            <div class="product-actions">
              <button class="btn btn-sm btn-outline" onclick="window.openProductDetails(${product.id})">დეტალურად</button>
              <button class="btn btn-sm btn-primary" onclick="window.addProductToCart(${product.id})">კალათაში</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  async function initHomeFeatured() {
    const container = document.getElementById("featured-products");
    if (!container || typeof fetchProducts !== "function") return;
    const products = await fetchProducts();
    container.innerHTML = products.slice(0, 6).map(createProductCard).join("");
  }

  async function initProductsPage() {
    const grid = document.getElementById("products-grid");
    const pillsContainer = document.getElementById("category-pills");
    const searchInput = document.getElementById("product-search");
    const sortSelect = document.getElementById("product-sort");
    const countLabel = document.getElementById("products-count");
    if (!grid || typeof fetchProducts !== "function") return;

    const allProducts = await fetchProducts();
    const categories = ["ყველა", ...new Set(allProducts.map((p) => p.category))];
    const params = new URLSearchParams(window.location.search);
    const initialCat = params.get("category");
    let activeCategory = initialCat && categories.includes(initialCat) ? initialCat : "ყველა";
    let searchQuery = "";
    let sortBy = "default";

    if (pillsContainer) {
      pillsContainer.innerHTML = categories
        .map(
          (cat) =>
            `<button class="pill ${cat === activeCategory ? "active" : ""}" data-category="${cat}">${cat}</button>`
        )
        .join("");

      pillsContainer.addEventListener("click", (e) => {
        const btn = e.target.closest(".pill");
        if (!btn) return;
        activeCategory = btn.dataset.category;
        pillsContainer.querySelectorAll(".pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        render();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value.trim().toLowerCase();
        render();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        sortBy = e.target.value;
        render();
      });
    }

    function render() {
      let filtered = getProducts().filter((p) => {
        const matchCat = activeCategory === "ყველა" || p.category === activeCategory;
        const matchSearch =
          !searchQuery ||
          p.name.toLowerCase().includes(searchQuery) ||
          p.brand.toLowerCase().includes(searchQuery) ||
          p.description.toLowerCase().includes(searchQuery);
        return matchCat && matchSearch;
      });

      if (sortBy === "price-asc") {
        filtered = filtered.slice().sort((a, b) => a.price - b.price);
      } else if (sortBy === "price-desc") {
        filtered = filtered.slice().sort((a, b) => b.price - a.price);
      } else if (sortBy === "name-asc") {
        filtered = filtered.slice().sort((a, b) => a.name.localeCompare(b.name, "ka"));
      }

      if (countLabel) {
        countLabel.textContent = `ნაჩვენებია ${filtered.length} პროდუქტი`;
      }

      if (filtered.length === 0) {
        grid.innerHTML = `<div class="card" style="grid-column:1/-1; text-align:center; padding:44px;">
          <h3>პროდუქტი ვერ მოიძებნა</h3>
          <p style="margin-top:6px;">სცადეთ სხვა საძიებო სიტყვა ან აირჩიეთ სხვა კატეგორია.</p>
        </div>`;
        return;
      }

      grid.innerHTML = filtered.map(createProductCard).join("");
    }

    render();
  }

  function initContactForm() {
    const form = document.getElementById("contact-form");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const inputs = form.querySelectorAll("input, textarea");
      const [nameEl, phoneEl, msgEl] = inputs;
      const payload = {
        name: nameEl ? nameEl.value.trim() : "",
        phone: phoneEl ? phoneEl.value.trim() : "",
        message: msgEl ? msgEl.value.trim() : ""
      };

      if (IS_API_MODE) {
        try {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            showToast(err.error || "შეცდომა გაგზავნისას");
            return;
          }
        } catch {
          // ignore offline
        }
      }

      form.reset();
      showToast("შეტყობინება გაიგზავნა. მენეჯერი მალე დაგიკავშირდებათ.");
    });
  }

  function initNav() {
    const toggle = document.getElementById("menu-toggle");
    const nav = document.getElementById("main-nav");
    if (toggle && nav) {
      toggle.addEventListener("click", () => nav.classList.toggle("open"));
    }

    document.querySelectorAll("[data-open-cart]").forEach((btn) => {
      btn.addEventListener("click", openCartModal);
    });

    document.querySelectorAll(".overlay, .drawer-overlay").forEach((overlay) => {
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeModals();
      });
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", closeModals);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModals();
    });

    const checkoutBtn = document.getElementById("cart-checkout-btn");
    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", async () => {
        if (cart.length === 0) {
          showToast("კალათა ცარიელია");
          return;
        }

        const nameInput = document.getElementById("order-name");
        const phoneInput = document.getElementById("order-phone");
        const addrInput = document.getElementById("order-address");

        const customerName = nameInput ? nameInput.value.trim() : "";
        const phone = phoneInput ? phoneInput.value.trim() : "";
        const address = addrInput ? addrInput.value.trim() : "";

        if (!customerName || !phone) {
          showToast("გთხოვთ შეავსოთ სახელი და ტელეფონის ნომერი");
          return;
        }

        if (IS_API_MODE) {
          try {
            const res = await fetch("/api/orders", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ customerName, phone, address, items: cart })
            });
            if (!res.ok) {
              const err = await res.json().catch(() => ({}));
              showToast(err.error || "შეკვეთის გაგზავნა ვერ მოხერხდა");
              return;
            }
          } catch {
            showToast("სერვერთან კავშირი ვერ დამყარდა");
            return;
          }
        }

        cart = [];
        saveCart();
        if (nameInput) nameInput.value = "";
        if (phoneInput) phoneInput.value = "";
        if (addrInput) addrInput.value = "";
        closeModals();
        showToast("შეკვეთა მიღებულია. მენეჯერი მალე დაგიკავშირდებათ.");
      });
    }
  }

  window.addProductToCart = addToCart;
  window.changeCartQty = changeCartQty;
  window.removeCartItem = removeFromCart;
  window.openProductDetails = openProductModal;

  document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();
    initNav();
    initHomeFeatured();
    initProductsPage();
    initContactForm();
  });
})();
