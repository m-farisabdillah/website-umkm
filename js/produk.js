const DATA_URL = "data/products.json";
const STORAGE_KEY = "frist_selected_operator";
const DEFAULT_OPERATOR = "Semua";

const catalogGrid = document.querySelector("#produk-dinamis");
const catalogStatus = document.querySelector("#catalog-status");
const catalogSummary = document.querySelector("#produk-ringkasan");
const featuredGrid = document.querySelector("#layanan-unggulan");
const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  
const state = {
  products: [],
  filter: DEFAULT_OPERATOR,
  loaded: false,
};

const formatRupiah = (value) => `Rp${new Intl.NumberFormat("id-ID").format(value)}`;

const isCatalogPage = Boolean(catalogGrid || catalogStatus || catalogSummary);

function getValidFilters() {
  return filterButtons.map((button) => button.dataset.filter);
}

function getStoredFilter() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return DEFAULT_OPERATOR;
    }

    const parsed = JSON.parse(stored);
    if (typeof parsed === "string" && getValidFilters().includes(parsed)) {
      return parsed;
    }
  } catch {
    return DEFAULT_OPERATOR;
  }

  return DEFAULT_OPERATOR;
}

function saveFilter(filter) {
  if (typeof filter !== "string" || !getValidFilters().includes(filter)) {
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filter));
  } catch {
    return;
  }
}

function setFilterButtons() {
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === state.filter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function setSummary(text) {
  if (catalogSummary) {
    catalogSummary.textContent = text;
  }
}

function setCatalogMessage(type, text) {
  if (!catalogStatus) {
    return;
  }

  catalogStatus.className = `catalog-status ${type}`;
  catalogStatus.textContent = text;
}

function createInfoMessage(text) {
  const message = document.createElement("p");
  message.className = "empty-state";
  message.textContent = text;
  return message;
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";
  card.dataset.operator = product.operator;

  const image = document.createElement("img");
  image.className = "product-card-image";
  image.src = product.gambar;
  image.alt = product.alt;
  image.loading = "lazy";

  const body = document.createElement("div");
  body.className = "product-card-body";

  const badges = document.createElement("div");
  badges.className = "d-flex flex-wrap gap-2";

  const tierBadge = document.createElement("span");
  tierBadge.className = `product-badge ${
    product.unggulan ? "product-badge-unggulan" : "product-badge-reguler"
  }`;
  tierBadge.textContent = product.unggulan ? "Unggulan" : "Reguler";

  const availabilityBadge = document.createElement("span");
  availabilityBadge.className = product.tersedia
    ? "status-tersedia"
    : "status-gangguan";
  availabilityBadge.textContent = product.tersedia ? "Tersedia" : "Gangguan";

  const title = document.createElement("h3");
  title.className = "product-card-title";
  title.textContent = product.nama;

  const operator = document.createElement("p");
  operator.className = "product-operator text-secondary small mb-0";
  operator.textContent = product.operator;

  const price = document.createElement("p");
  price.className = "product-price";
  price.textContent = formatRupiah(product.harga);

  badges.append(tierBadge, availabilityBadge);
  body.append(badges, title, operator, price);
  card.append(image, body);

  return card;
}

function getFilteredProducts() {
  if (state.filter === DEFAULT_OPERATOR) {
    return state.products;
  }

  return state.products.filter((product) => product.operator === state.filter);
}

function renderCatalog() {
  if (!catalogGrid || !catalogStatus) {
    return;
  }

  const products = getFilteredProducts();

  if (products.length === 0) {
    catalogGrid.replaceChildren(
      createInfoMessage(
        state.filter === DEFAULT_OPERATOR
          ? "Belum ada produk pulsa yang tersedia saat ini."
          : `Belum ada produk pulsa yang tersedia untuk operator ${state.filter} saat ini.`,
      ),
    );
    setCatalogMessage("empty", `Tidak ada produk pulsa untuk operator ${state.filter}.`);
    setSummary("0 produk ditampilkan.");
    return;
  }

  const fragment = document.createDocumentFragment();
  products.forEach((product) => fragment.append(createProductCard(product)));
  catalogGrid.replaceChildren(fragment);

  setCatalogMessage(
    "success",
    `Menampilkan ${products.length} produk pulsa${
      state.filter === DEFAULT_OPERATOR ? "" : ` untuk operator ${state.filter}`
    }.`,
  );
  setSummary(`${products.length} produk ditampilkan.`);
}

function renderFeatured() {
  if (!featuredGrid) {
    return;
  }

  const featuredProducts = state.products.filter((product) => product.unggulan);

  if (featuredProducts.length === 0) {
    featuredGrid.replaceChildren(
      createInfoMessage("Belum ada produk pulsa unggulan yang tersedia saat ini."),
    );
    return;
  }

  const fragment = document.createDocumentFragment();
  featuredProducts.forEach((product) => fragment.append(createProductCard(product)));
  featuredGrid.replaceChildren(fragment);
}

function setLoadingState() {
  if (isCatalogPage) {
    setCatalogMessage("loading", "Memuat data produk pulsa...");
    setSummary("Memuat data produk...");

    if (catalogGrid) {
      catalogGrid.replaceChildren();
    }
  }

  if (featuredGrid) {
    featuredGrid.replaceChildren(createInfoMessage("Memuat produk pulsa unggulan..."));
  }
}

function setErrorState() {
  if (catalogStatus) {
    catalogStatus.className = "catalog-status error";
    catalogStatus.textContent = "Gagal memuat data produk pulsa. ";

    const retryButton = document.createElement("button");
    retryButton.type = "button";
    retryButton.className = "btn btn-sm btn-primary";
    retryButton.textContent = "Coba Lagi";
    retryButton.addEventListener("click", loadProducts);
    catalogStatus.append(retryButton);

    if (catalogGrid) {
      catalogGrid.replaceChildren();
    }

    setSummary("Data produk gagal dimuat.");
  }

  if (featuredGrid) {
    featuredGrid.replaceChildren(
      createInfoMessage("Gagal memuat produk pulsa unggulan."),
    );
  }
}

async function loadProducts() {
  setLoadingState();

  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`Gagal memuat data: ${response.status}`);
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      throw new Error("Format data produk tidak valid.");
    }

    state.products = products;
    state.loaded = true;

    if (isCatalogPage) {
      renderCatalog();
    }

    renderFeatured();
  } catch (error) {
    state.loaded = false;
    setErrorState();
    console.error("Gagal memuat data produk pulsa:", error);
  }
}

function setupFilters() {
  if (filterButtons.length === 0) {
    return;
  }

  state.filter = getStoredFilter();
  setFilterButtons();

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.filter = button.dataset.filter;
      saveFilter(state.filter);
      setFilterButtons();

      if (state.loaded) {
        renderCatalog();
      }
    });
  });
}

function init() {
  if (!catalogGrid && !featuredGrid) {
    return;
  }

  setupFilters();
  loadProducts();
}

init();
