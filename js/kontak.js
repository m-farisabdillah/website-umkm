const STORAGE_KEY = "frist_last_jenis_pesan";
const DRAFT_KEY = "frist_kontak_draft";
const HISTORY_KEY = "frist_kontak_riwayat";
let isKontakFormInitialized = false;

function initKontakForm() {
  const form = document.querySelector("#form-kontak");

  if (!form || isKontakFormInitialized) {
    return;
  }

  isKontakFormInitialized = true;

  const formStatus = document.querySelector("#form-status");
  const previewPanel = document.querySelector("#preview-kontak");
  const previewContent = document.querySelector("#preview-konten");
  const clearHistoryButton = document.querySelector("#hapus-riwayat");
  const radioInputs = Array.from(
    document.querySelectorAll('input[name="jenisPesan"]'),
  );

  const fields = {
    namaLengkap: {
      label: "Nama Lengkap",
      input: document.querySelector("#nama-lengkap"),
      error: document.querySelector("#error-nama-lengkap"),
    },
    emailBalasan: {
      label: "Alamat Email",
      input: document.querySelector("#email-balasan"),
      error: document.querySelector("#error-email-balasan"),
    },
    jenisPesan: {
      label: "Jenis Pesan",
      inputs: radioInputs,
      error: document.querySelector("#error-jenis-pesan"),
    },
    isiPesan: {
      label: "Isi Pengaduan / Saran",
      input: document.querySelector("#isi-pesan"),
      error: document.querySelector("#error-isi-pesan"),
    },
    persetujuan: {
      label: "Persetujuan",
      input: document.querySelector("#setuju-simulasi"),
      error: document.querySelector("#error-setuju-simulasi"),
    },
  };

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let history = [];

  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      return;
    }
  }

  function removeStorage(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      return;
    }
  }

  function readJsonStorage(key, fallback) {
    const stored = readStorage(key);

    if (!stored) {
      return fallback;
    }

    try {
      return JSON.parse(stored) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function getSelectedJenisPesan() {
    const selected = radioInputs.find((radio) => radio.checked);
    return selected ? selected.value : "";
  }

  function getInputs(field) {
    return field.inputs ?? [field.input];
  }

  function validateNama() {
    const value = fields.namaLengkap.input.value.trim();

    if (!value) {
      return "Nama lengkap wajib diisi.";
    }

    if (value.length < 3) {
      return "Nama lengkap minimal 3 huruf.";
    }

    return "";
  }

  function validateEmail() {
    const input = fields.emailBalasan.input;
    const value = input.value.trim();

    if (!value) {
      return "Alamat email wajib diisi.";
    }

    if (input.validity.typeMismatch || !emailPattern.test(value)) {
      return "Format email tidak valid (contoh: nama@email.com).";
    }

    return "";
  }

  function validateJenisPesan() {
    if (!getSelectedJenisPesan()) {
      return "Pilih salah satu jenis pesan.";
    }

    return "";
  }

  function validateIsiPesan() {
    const value = fields.isiPesan.input.value.trim();

    if (!value) {
      return "Isi pengaduan atau saran wajib diisi.";
    }

    if (value.length < 10) {
      return `Isi pesan minimal 10 karakter (saat ini ${value.length} karakter).`;
    }

    return "";
  }

  function validateSetuju() {
    if (!fields.persetujuan.input.checked) {
      return "Centang persetujuan sebelum mengirim formulir.";
    }

    return "";
  }

  const validators = {
    namaLengkap: validateNama,
    emailBalasan: validateEmail,
    jenisPesan: validateJenisPesan,
    isiPesan: validateIsiPesan,
    persetujuan: validateSetuju,
  };

  function showError(field, message) {
    getInputs(field).forEach((input) => {
      input.setAttribute("aria-invalid", "true");
    });
    field.error.textContent = message;
  }

  function clearError(field) {
    getInputs(field).forEach((input) => {
      input.removeAttribute("aria-invalid");
    });
    field.error.textContent = "";
  }

  function clearAllErrors() {
    Object.values(fields).forEach(clearError);
  }

  function validateField(key) {
    const field = fields[key];
    const message = validators[key]();

    if (message) {
      showError(field, message);
      return false;
    }

    clearError(field);
    return true;
  }

  function focusField(field) {
    const [firstInput] = getInputs(field);

    if (firstInput) {
      firstInput.focus();
    }
  }

  function setFormStatus(type, message) {
    formStatus.className = `form-status ${type}`;
    formStatus.textContent = message;
  }

  function resetFormStatus() {
    formStatus.className = "form-status";
    formStatus.textContent = "";
  }

  function saveJenisPesan() {
    const value = getSelectedJenisPesan();

    if (!value) {
      return;
    }

    writeStorage(STORAGE_KEY, value);
  }

  function restoreJenisPesan() {
    const stored = readStorage(STORAGE_KEY) ?? "";

    if (!stored) {
      return;
    }

    const matchingRadio = radioInputs.find((radio) => radio.value === stored);

    if (matchingRadio) {
      matchingRadio.checked = true;
    }
  }

  function saveDraft() {
    const draft = {
      namaLengkap: fields.namaLengkap.input.value,
      emailBalasan: fields.emailBalasan.input.value,
      jenisPesan: getSelectedJenisPesan(),
      isiPesan: fields.isiPesan.input.value,
    };

    writeStorage(DRAFT_KEY, JSON.stringify(draft));
  }

  function restoreDraft() {
    const draft = readJsonStorage(DRAFT_KEY, null);

    if (!draft || typeof draft !== "object") {
      return;
    }

    if (typeof draft.namaLengkap === "string") {
      fields.namaLengkap.input.value = draft.namaLengkap;
    }

    if (typeof draft.emailBalasan === "string") {
      fields.emailBalasan.input.value = draft.emailBalasan;
    }

    if (typeof draft.isiPesan === "string") {
      fields.isiPesan.input.value = draft.isiPesan;
    }

    const matchingRadio = radioInputs.find(
      (radio) => radio.value === draft.jenisPesan,
    );

    if (matchingRadio) {
      matchingRadio.checked = true;
    }
  }

  function loadHistory() {
    const stored = readJsonStorage(HISTORY_KEY, []);

    if (!Array.isArray(stored)) {
      return [];
    }

    return stored.filter((entry) => entry && typeof entry === "object");
  }

  function saveHistory() {
    writeStorage(HISTORY_KEY, JSON.stringify(history));
  }

  function formatWaktuKirim(date) {
    const formatted = new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Jakarta",
    }).format(date);

    return `${formatted} WIB`;
  }

  function addPreviewItem(list, label, value) {
    const group = document.createElement("div");
    group.className = "mb-3";

    const term = document.createElement("dt");
    term.className = "fw-semibold";
    term.textContent = label;

    const description = document.createElement("dd");
    description.className = "mb-0 text-break";
    description.textContent = value;

    group.append(term, description);
    list.append(group);
  }

  function createHistoryEntry(entry, position, total) {
    const item = document.createElement("article");
    item.className =
      position === 0 ? "history-entry" : "history-entry border-top mt-3 pt-3";

    const heading = document.createElement("h4");
    heading.className = "h6 fw-bold mb-2";
    heading.textContent = `Aduan / Saran #${total - position}`;

    const details = document.createElement("dl");
    details.className = "mb-0";

    addPreviewItem(details, "Nama Lengkap", entry.nama ?? "");
    addPreviewItem(details, "Alamat Email", entry.email ?? "");
    addPreviewItem(details, "Jenis Pesan", entry.jenisPesan ?? "");
    addPreviewItem(details, "Isi Pesan", entry.isiPesan ?? "");
    addPreviewItem(details, "Waktu Kirim", entry.waktuKirim ?? "");

    item.append(heading, details);
    return item;
  }

  function renderHistory() {
    if (history.length === 0) {
      previewContent.replaceChildren();
      previewPanel.hidden = true;
      return;
    }

    const list = document.createElement("div");
    list.className = "history-list";

    history
      .slice()
      .reverse()
      .forEach((entry, position) => {
        list.append(createHistoryEntry(entry, position, history.length));
      });

    previewContent.replaceChildren(list);
    previewPanel.hidden = false;
  }

  function handleClearHistory() {
    history = [];
    removeStorage(HISTORY_KEY);
    previewContent.replaceChildren();
    previewPanel.hidden = true;
  }

  function handleSubmit(event) {
    event.preventDefault();
    saveJenisPesan();
    saveDraft();

    const invalidFields = [];

    Object.keys(validators).forEach((key) => {
      if (!validateField(key)) {
        invalidFields.push(fields[key]);
      }
    });

    if (invalidFields.length > 0) {
      const labels = invalidFields.map((field) => field.label).join(", ");
      setFormStatus(
        "error",
        `Formulir belum dapat dikirim. Periksa kembali isian berikut: ${labels}.`,
      );
      focusField(invalidFields[0]);
      return;
    }

    history.push({
      nama: fields.namaLengkap.input.value.trim(),
      email: fields.emailBalasan.input.value.trim(),
      jenisPesan: getSelectedJenisPesan(),
      isiPesan: fields.isiPesan.input.value.trim(),
      waktuKirim: formatWaktuKirim(new Date()),
    });
    saveHistory();
    renderHistory();
    removeStorage(DRAFT_KEY);

    setFormStatus(
      "success",
      "Terima kasih, aduan/saran Anda telah tercatat dan akan ditindaklanjuti melalui email oleh tim Frist Digital Store.",
    );
  }

  function handleReset() {
    removeStorage(DRAFT_KEY);
    clearAllErrors();
    resetFormStatus();
    previewPanel.hidden = true;
    previewContent.replaceChildren();
  }

  ["namaLengkap", "emailBalasan", "isiPesan"].forEach((key) => {
    const input = fields[key].input;
    const handleUpdate = () => {
      saveDraft();
      validateField(key);
    };

    input.addEventListener("input", handleUpdate);
    input.addEventListener("blur", () => validateField(key));
    input.addEventListener("change", handleUpdate);
  });

  radioInputs.forEach((radio) => {
    radio.addEventListener("change", () => {
      saveJenisPesan();
      saveDraft();
      validateField("jenisPesan");
    });
  });

  fields.persetujuan.input.addEventListener("change", () => {
    validateField("persetujuan");
  });

  form.addEventListener("submit", handleSubmit);
  form.addEventListener("reset", handleReset);

  if (clearHistoryButton) {
    clearHistoryButton.addEventListener("click", handleClearHistory);
  }

  restoreJenisPesan();
  restoreDraft();
  history = loadHistory();
  renderHistory();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initKontakForm, {
    once: true,
  });
}

initKontakForm();
