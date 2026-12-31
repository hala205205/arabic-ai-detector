const API_BASE_URL = "https://arabic-ai-detector-aa69a.containers.snapdeploy.app";
const TOKEN_KEY = "arabic_ai_detector_token";

// عناصر الواجهة
const loginView = document.getElementById("login-view");
const appView = document.getElementById("app-view");

const loginForm = document.getElementById("login-form");
const loginBtn = document.getElementById("login-btn");
const loginError = document.getElementById("login-error");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const logoutBtn = document.getElementById("logout-btn");

const analyzeForm = document.getElementById("analyze-form");
const textInput = document.getElementById("text-input");
const analyzeBtn = document.getElementById("analyze-btn");
const analyzeLoader = document.getElementById("analyze-loader");
const analyzeError = document.getElementById("analyze-error");

const resultCard = document.getElementById("result-card");
const resultBadge = document.getElementById("result-badge");
const resultScore = document.getElementById("result-score");
const resultProgress = document.getElementById("result-progress");

const historyTbody = document.getElementById("history-tbody");
const historyLoader = document.getElementById("history-loader");
const historyError = document.getElementById("history-error");
const emptyHistory = document.getElementById("empty-history");
const refreshBtn = document.getElementById("refresh-btn");

const textModal = document.getElementById("text-modal");
const fullTextContent = document.getElementById("full-text-content");

const noteModal = document.getElementById("note-modal");
const noteForm = document.getElementById("note-form");
const noteInput = document.getElementById("note-input");
const noteError = document.getElementById("note-error");
const saveNoteBtn = document.getElementById("save-note-btn");

let editingCheckId = null;
let isAnalyzing = false;

// دوال مساعدة
function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

function showError(el, message) {
  el.textContent = message;
  el.classList.remove("hidden");
}

function hideError(el) {
  el.textContent = "";
  el.classList.add("hidden");
}

function formatPercentage(score) {
  const numeric = Number(score);
  if (Number.isNaN(numeric)) return "0.00%";
  return `${(numeric * 100).toFixed(2)}%`;
}

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleString("ar-EG", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getPredictionMeta(prediction) {
  const isHuman = prediction === "Human-written";
  return {
    label: isHuman ? "نص مكتوب بواسطة الإنسان" : "نص مولد بالذكاء الاصطناعي",
    badgeClass: isHuman ? "badge-human" : "badge-ai",
    barColor: isHuman ? "var(--human-bar)" : "var(--ai-bar)",
  };
}

function handleUnauthorized(message = "انتهت صلاحية الجلسة، يرجى تسجيل الدخول مجددًا.") {
  clearToken();
  appView.classList.add("hidden");
  loginView.classList.remove("hidden");
  resultCard.classList.add("hidden");
  showError(loginError, message);
}

async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && path !== "/login") {
    handleUnauthorized();
    throw new Error("UNAUTHORIZED");
  }

  if (response.status === 502) {
    throw new Error("خدمة التحليل غير متاحة مؤقتًا (502). يرجى المحاولة بعد قليل.");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail = data?.detail || data?.message || "حدث خطأ أثناء الاتصال بالخادم.";
    throw new Error(detail);
  }

  return data;
}

// التبديل بين الشاشات
function showApp() {
  hideError(loginError);
  loginView.classList.add("hidden");
  appView.classList.remove("hidden");
  loadHistory();
}

function showLogin() {
  clearToken();
  appView.classList.add("hidden");
  loginView.classList.remove("hidden");
  loginForm.reset();
  resultCard.classList.add("hidden");
  historyTbody.innerHTML = "";
}

// تسجيل الدخول
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideError(loginError);

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showError(loginError, "يرجى إدخال البريد الإلكتروني وكلمة المرور.");
    return;
  }

  loginBtn.disabled = true;
  loginBtn.textContent = "جاري تسجيل الدخول...";

  try {
    const data = await apiRequest("/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (!data.access_token) {
      throw new Error("لم يتم استلام رمز الدخول من الخادم.");
    }

    setToken(data.access_token);
    passwordInput.value = "";
    showApp();
  } catch (err) {
    if (err.message !== "UNAUTHORIZED") {
      showError(
        loginError,
        err.message === "Failed to fetch"
          ? "تعذر الاتصال بالخادم. تحقق من الإنترنت أو انتظر قليلًا."
          : err.message
      );
    }
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = "تسجيل الدخول";
  }
});

// تسجيل الخروج
logoutBtn.addEventListener("click", () => {
  showLogin();
});

// عرض نتيجة التحليل
function renderResult(item) {
  const meta = getPredictionMeta(item.prediction);
  const percent = formatPercentage(item.score);

  resultBadge.textContent = meta.label;
  resultBadge.className = `badge ${meta.badgeClass}`;
  resultScore.textContent = percent;
  resultProgress.style.width = `${Math.min(100, Math.max(0, Number(item.score) * 100))}%`;
  resultProgress.style.backgroundColor = meta.barColor;
  resultCard.classList.remove("hidden");
}

// تحليل نص جديد
analyzeForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (isAnalyzing) return;

  hideError(analyzeError);
  const text = textInput.value.trim();

  if (!text) {
    showError(analyzeError, "يرجى إدخال نص عربي قبل الضغط على تحليل النص.");
    return;
  }

  isAnalyzing = true;
  analyzeBtn.disabled = true;
  analyzeLoader.classList.remove("hidden");

  try {
    const result = await apiRequest("/checks", {
      method: "POST",
      body: JSON.stringify({ text }),
    });

    renderResult(result);
    textInput.value = "";
    await loadHistory();
  } catch (err) {
    if (err.message !== "UNAUTHORIZED") {
      showError(
        analyzeError,
        err.message === "Failed to fetch"
          ? "تعذر الاتصال بخدمة التحليل. قد يكون الخادم في وضع الخمول، يرجى المحاولة مجددًا."
          : err.message
      );
    }
  } finally {
    isAnalyzing = false;
    analyzeBtn.disabled = false;
    analyzeLoader.classList.add("hidden");
  }
});

// تحميل السجل
async function loadHistory() {
  hideError(historyError);
  emptyHistory.classList.add("hidden");
  historyLoader.classList.remove("hidden");

  try {
    const items = await apiRequest("/checks", { method: "GET" });
    renderHistory(Array.isArray(items) ? items : []);
  } catch (err) {
    if (err.message !== "UNAUTHORIZED") {
      showError(
        historyError,
        err.message === "Failed to fetch"
          ? "تعذر تحميل السجلات حاليًا."
          : err.message
      );
    }
  } finally {
    historyLoader.classList.add("hidden");
  }
}

function renderHistory(items) {
  historyTbody.innerHTML = "";

  if (items.length === 0) {
    emptyHistory.classList.remove("hidden");
    return;
  }

  emptyHistory.classList.add("hidden");
  const maxPreviewLength = 100;

  items.forEach((item) => {
    const tr = document.createElement("tr");
    const meta = getPredictionMeta(item.prediction);

    // النص مع إمكانية العرض الكامل
    const tdText = document.createElement("td");
    tdText.className = "text-preview";
    const fullText = item.text || "";
    const textSpan = document.createElement("div");

    if (fullText.length > maxPreviewLength) {
      textSpan.textContent = `${fullText.slice(0, maxPreviewLength)}...`;
      const moreBtn = document.createElement("button");
      moreBtn.type = "button";
      moreBtn.className = "link-btn";
      moreBtn.textContent = "عرض النص الكامل";
      moreBtn.addEventListener("click", () => {
        fullTextContent.textContent = fullText;
        textModal.classList.remove("hidden");
      });
      tdText.appendChild(textSpan);
      tdText.appendChild(moreBtn);
    } else {
      textSpan.textContent = fullText;
      tdText.appendChild(textSpan);
    }

    // التصنيف
    const tdPred = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `badge ${meta.badgeClass}`;
    badge.textContent = meta.label;
    tdPred.appendChild(badge);

    // نسبة الثقة
    const tdScore = document.createElement("td");
    tdScore.textContent = formatPercentage(item.score);

    // ملاحظات المراجع
    const tdNotes = document.createElement("td");
    tdNotes.textContent = item.notes || "-";

    // التاريخ
    const tdDate = document.createElement("td");
    tdDate.textContent = formatDate(item.created_at);

    // الإجراءات
    const tdActions = document.createElement("td");
    const actionsDiv = document.createElement("div");
    actionsDiv.className = "row-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-sm btn-outline";
    editBtn.textContent = "تعديل الملاحظة";
    editBtn.addEventListener("click", () => openNoteModal(item));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-sm btn-danger";
    deleteBtn.textContent = "حذف";
    deleteBtn.addEventListener("click", () => handleDelete(item.id));

    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);
    tdActions.appendChild(actionsDiv);

    tr.appendChild(tdText);
    tr.appendChild(tdPred);
    tr.appendChild(tdScore);
    tr.appendChild(tdNotes);
    tr.appendChild(tdDate);
    tr.appendChild(tdActions);

    historyTbody.appendChild(tr);
  });
}

// تعديل الملاحظات
function openNoteModal(item) {
  editingCheckId = item.id;
  noteInput.value = item.notes || "";
  hideError(noteError);
  noteModal.classList.remove("hidden");
  noteInput.focus();
}

noteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (editingCheckId === null) return;

  hideError(noteError);
  saveNoteBtn.disabled = true;
  saveNoteBtn.textContent = "جاري الحفظ...";

  try {
    await apiRequest(`/checks/${editingCheckId}/note`, {
      method: "PUT",
      body: JSON.stringify({ notes: noteInput.value.trim() }),
    });

    noteModal.classList.add("hidden");
    editingCheckId = null;
    await loadHistory();
  } catch (err) {
    if (err.message !== "UNAUTHORIZED") {
      showError(noteError, err.message);
    }
  } finally {
    saveNoteBtn.disabled = false;
    saveNoteBtn.textContent = "حفظ الملاحظة";
  }
});

// حذف السجل
async function handleDelete(id) {
  const confirmed = window.confirm("هل أنت متأكد من حذف هذا السجل؟ لا يمكن التراجع عن هذا الإجراء.");
  if (!confirmed) return;

  hideError(historyError);
  try {
    await apiRequest(`/checks/${id}`, { method: "DELETE" });
    await loadHistory();
  } catch (err) {
    if (err.message !== "UNAUTHORIZED") {
      showError(historyError, err.message);
    }
  }
}

// تحديث السجل يدويًا
refreshBtn.addEventListener("click", loadHistory);

// إغلاق النوافذ المنبثقة
document.querySelectorAll("[data-close]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("data-close");
    document.getElementById(targetId)?.classList.add("hidden");
  });
});

[textModal, noteModal].forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
});

// تشغيل التطبيق عند فتح الصفحة
if (getToken()) {
  showApp();
} else {
  showLogin();
}
