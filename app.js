(() => {
  "use strict";

  const API = "https://al3mri393-api.al3mri393.workers.dev";
  const $ = id => document.getElementById(id);

  const grid = $("appsGrid");
  const count = $("appCount");
  const notice = $("notice");

  let apps = [];
  let adminNews = [];
  let editingNewsId = null;
  let token = localStorage.getItem("al3mri_admin_token") || "";
  let editingApp = null;
  let galleryToDelete = [];
let categories = [];
let activeCategory = "all-apps";
let editingCategoryId = null;

async function loadCategories() {
  const bar = $("categoriesBar");
  if (!bar) return;

  try {
    const data = await api("/api/categories");
    categories = Array.isArray(data.categories) ? data.categories : [];
    renderCategories();
  } catch (error) {
    console.error("Categories loading:", error);
    bar.innerHTML = "";
  }
}

function renderCategories() {
  const bar = $("categoriesBar");
  if (!bar) return;

  bar.innerHTML = categories.map(category => `
    <button
      class="category-btn ${activeCategory === category.slug ? "active" : ""}"
      data-category="${safeText(category.slug)}">
      ${safeText(category.name)}
    </button>
  `).join("");

  bar.querySelectorAll(".category-btn").forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      renderCategories();
      renderApps();
    });
  });
}

async function loadAdminCategories() {
  const container = $("adminCategories");
  if (!container) return;

  try {
    const data = await api("/api/admin/categories");

    const adminCategories = Array.isArray(data.categories)
      ? data.categories
      : [];

    container.innerHTML = adminCategories.map(category => `
      <div class="admin-app-item">
        <div>
          <strong>${safeText(category.name)}</strong>
          <p class="muted tiny">
            ${safeText(category.slug)} — الترتيب: ${category.sort_order}
          </p>
        </div>
      </div>
    `).join("");

  } catch (error) {
    console.error("Admin categories:", error);
    container.innerHTML =
      "<p class='muted'>تعذر تحميل الأقسام.</p>";
  }
}  const container = $("adminCategories");
    container.innerHTML = adminCategories.map(category => `
      <div class="admin-app-item">
        <div>
          <strong>${safeText(category.name)}</strong>
          <p class="muted tiny">
            ${safeText(category.slug)} — الترتيب: ${category.sort_order}
          </p>
        </div>
      </div>
    `).join("");
  } catch (error) {
    console.error("Admin categories:", error);
    container.innerHTML = "<p class='muted'>تعذر تحميل الأقسام.</p>";
  }
}
  const container = $("adminCategories");
  if (!container) return;

  try {
    const data = await api("/api/admin/categories");
    const adminCategories = Array.isArray(data.categories)
      ? data.categories
      : [];

    container.innerHTML = adminCategories.map(category => `
      <div class="admin-app-item">
        <div>
          <strong>${escapeHtml(category.name)}</strong>
          <p class="muted tiny">
            ${escapeHtml(category.slug)} — الترتيب: ${category.sort_order}
          </p>
        </div>
      </div>
    `).join("");

  } catch (error) {
    console.error("Admin categories:", error);
    container.innerHTML = "<p class='muted'>تعذر تحميل الأقسام.</p>";
  }
}
  const bar = $("categoriesBar");
  if (!bar) return;

  try {
    const data = await api("/api/categories");
    categories = Array.isArray(data.categories) ? data.categories : [];
    renderCategories();
  } catch (error) {
    console.error("Categories loading:", error);
    bar.innerHTML = "";
  }
}

function renderCategories() {
  const bar = $("categoriesBar");
  if (!bar) return;

  bar.innerHTML = categories.map(category => `
    <button
      class="category-btn ${activeCategory === category.slug ? "active" : ""}"
      data-category="${category.slug}">
      ${category.name}
    </button>
  `).join("");

  bar.querySelectorAll(".category-btn").forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      renderCategories();
      renderApps();
    });
  });
}
let categories = [];
let activeCategory = "all-apps";
  let editingCategoryId = null;
  function message(text, error = false) {
    if (!notice) return;
    notice.textContent = text;
    notice.classList.toggle("error", error);
  }

  function modalMessage(text, error = false) {
    const el = $("modalMessage");
    if (!el) return;
    el.textContent = text;
    el.classList.toggle("error", error);
  }

  function safeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function fileUrl(path) {
    if (!path) return "";
    return String(path);
  }
function enableImageZoom() {
  if ($("imageZoom")) return;

  const style = document.createElement("style");
  style.textContent = `
    #imageZoom {
      position: fixed;
      inset: 0;
      z-index: 99999;
      background: rgba(0,0,0,.94);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    #imageZoom.open {
      display: flex;
    }
    #imageZoom img {
      max-width: 100%;
      max-height: 90vh;
      object-fit: contain;
      border-radius: 10px;
    }
    #imageZoom button {
      position: absolute;
      top: 18px;
      right: 18px;
      background: #fff;
      color: #000;
      border: 0;
      border-radius: 50%;
      width: 42px;
      height: 42px;
      font-size: 25px;
    }
    .app-cover, .app-icon {
      cursor: zoom-in;
    }
  `;
  document.head.appendChild(style);

  const overlay = document.createElement("div");
  overlay.id = "imageZoom";
  overlay.innerHTML = `
    <button type="button" aria-label="إغلاق">×</button>
    <img src="" alt="عرض الصورة بالحجم الكامل">
  `;
  document.body.appendChild(overlay);

  const close = () => {
    overlay.classList.remove("open");
    overlay.querySelector("img").src = "";
  };

  overlay.addEventListener("click", close);

  overlay.querySelector("img").addEventListener("click", event => {
    event.stopPropagation();
  });

  document.addEventListener("click", event => {
    const image = event.target.closest(".app-cover, .app-icon");
    if (!image) return;

    overlay.querySelector("img").src = image.src;
    overlay.classList.add("open");
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") close();
  });
}
  async function api(path, options = {}) {
    const headers = new Headers(options.headers || {});

    if (token) {
      headers.set("Authorization", "Bearer " + token);
    }

    const response = await fetch(API + path, {
      ...options,
      headers
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 401 && path !== "/api/admin/login") {
        token = "";
        localStorage.removeItem("al3mri_admin_token");
        updateAdminView();
      }

      throw new Error(data.error || "حدث خطأ في الاتصال بالخادم.");
    }

    return data;
  }

  function galleryPaths(app) {
    if (Array.isArray(app.gallery_paths)) return app.gallery_paths;
    try {
      return JSON.parse(app.gallery_paths || "[]");
    } catch {
      return [];
    }
  }

  function renderApps() {
      let visibleApps = [...apps];

  if (activeCategory === "most-downloaded") {
    visibleApps.sort((a, b) => 
      Number(b.downloads || 0) - Number(a.downloads || 0)
    );
  } else if (activeCategory === "latest") {
    visibleApps.sort((a, b) => 
      new Date(b.created_at) - new Date(a.created_at)
    );
  } else if (activeCategory !== "all-apps") {
    const selectedCategory = categories.find(
      category => category.slug === activeCategory
    );

    visibleApps = selectedCategory
      ? visibleApps.filter(app =>
          Number(app.category_id) === Number(selectedCategory.id)
        )
      : [];
  }
    if (!grid) return;

count.textContent = visibleApps.length;
    if (!apps.length) {
      grid.innerHTML = '<p class="empty-state">لا توجد تطبيقات حالياً</p>';
      return;
    }

    grid.innerHTML = visibleApps.map(app => {
      const cover = fileUrl(app.image_path || app.image_url);
      const icon = fileUrl(app.icon_path);
      const apk = fileUrl(app.storage_path || app.apk_url);
      const downloads = Number(app.downloads || 0);

      return `
        <article class="app-card">
          ${cover ? `<img class="app-cover" src="${safeText(cover)}" alt="صورة ${safeText(app.name)}">` : ""}

          <div class="app-content">
            ${icon ? `<img class="app-icon" src="${safeText(icon)}" alt="أيقونة التطبيق">` : ""}
            <div class="app-info">
              <h3>${safeText(app.name)}</h3>
              <p>${safeText(app.description)}</p>
              <small>الإصدار: ${safeText(app.version || "1.0")}</small>
            </div>
          </div>

          <div class="download-count">
            ⬇️ ${downloads.toLocaleString("en-US")} تحميل
          </div>

          <a class="download-btn"
             href="${safeText(apk)}"
             data-download="${safeText(app.id)}"
             target="_blank"
             rel="noopener"
             download>
            تحميل التطبيق
          </a>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-download]").forEach(button => {
      button.addEventListener("click", async () => {
        const app = apps.find(item =>
          String(item.id) === button.dataset.download
        );

        if (!app) return;

        try {
          const data = await api("/api/apps/download", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: app.id })
          });

          app.downloads = Number(data.downloads);

          const counter = button.parentElement.querySelector(".download-count");
          if (counter) {
            counter.textContent =
              `⬇️ ${app.downloads.toLocaleString("en-US")} تحميل`;
          }
        } catch (error) {
          console.error("Download counter:", error);
        }
      });
    });
  }

  function renderNewsTicker() {
    const ticker = $("newsTicker");
    const track = $("newsTrack");
    if (!ticker || !track) return;

    if (!newsItems.length) {
      ticker.hidden = true;
      track.innerHTML = "";
      return;
    }

    const items = [...newsItems, ...newsItems];
    track.innerHTML = items.map(item => `
      <span class="news-ticker-item">${safeText(item.title)}</span>
      <span class="news-ticker-separator" aria-hidden="true">✦</span>
    `).join("");
    ticker.hidden = false;
  }

  let newsItems = [];

  async function loadNews() {
    try {
      const data = await api("/api/news");
      newsItems = Array.isArray(data.news) ? data.news : [];
      renderNewsTicker();
    } catch (error) {
      console.error("News loading:", error);
    }
  }

  async function loadApps() {
    if (!grid) return;

    grid.innerHTML = "<p>جاري تحميل التطبيقات...</p>";

    try {
      const data = await api("/api/apps");
      apps = data.apps || [];
      renderApps();
      renderAdminApps();
    } catch (error) {
      message("تعذر تحميل التطبيقات: " + error.message, true);
      grid.innerHTML = "<p>تعذر تحميل التطبيقات</p>";
    }
  }

  function renderAdminApps() {
    const area = $("adminApps");
    if (!area) return;

area.innerHTML = apps.map(app => `      <div class="admin-app-row" data-id="${safeText(app.id)}">
        <div>
          <strong>${safeText(app.name)}</strong>
          <small>الإصدار ${safeText(app.version || "1.0")}</small>
        </div>
        <div class="admin-actions">
          <button type="button" data-edit="${safeText(app.id)}">تعديل</button>
          <button type="button" data-delete="${safeText(app.id)}">حذف</button>
        </div>
      </div>
    `).join("");

    area.querySelectorAll("[data-edit]").forEach(button => {
      button.addEventListener("click", () => {
        const app = apps.find(item =>
          String(item.id) === button.dataset.edit
        );
        if (app) openEditor(app);
      });
    });

    area.querySelectorAll("[data-delete]").forEach(button => {
      button.addEventListener("click", () => {
        const app = apps.find(item =>
          String(item.id) === button.dataset.delete
        );
        if (app) deleteApp(app);
      });
    });
  }

  function openEditor(app) {
    editingApp = app;
    galleryToDelete = [];

    let dialog = $("appEditor");

    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.id = "appEditor";

      dialog.innerHTML = `
        <form id="editForm">
          <h3>تعديل التطبيق</h3>

          <label>اسم التطبيق
            <input id="editName" required>
          </label>

          <label>الوصف
            <textarea id="editDescription"></textarea>
          </label>

          <label>الإصدار
            <input id="editVersion">
          </label>

          <label>استبدال ملف APK (اختياري)
            <input id="editApk" type="file" accept=".apk">
          </label>

          <label>تغيير صورة الغلاف
            <input id="editCover" type="file" accept="image/*">
          </label>

          <label>تغيير الأيقونة
            <input id="editIcon" type="file" accept="image/*">
          </label>

          <label>إضافة صور للمعرض
            <input id="editGallery" type="file" accept="image/*" multiple>
          </label>

          <div id="editGalleryPreview"></div>
          <p id="editMessage" role="status"></p>

          <button type="submit">حفظ التعديلات</button>
          <button type="button" id="closeEditor">إغلاق</button>
        </form>
      `;

      document.body.appendChild(dialog);
      $("closeEditor").addEventListener("click", () => dialog.close());
      $("editForm").addEventListener("submit", saveEdit);
    }

    $("editName").value = app.name || "";
    $("editDescription").value = app.description || "";
    $("editVersion").value = app.version || "1.0";

    $("editApk").value = "";
    $("editCover").value = "";
    $("editIcon").value = "";
    $("editGallery").value = "";

    renderGalleryEditor(app);

    if (!dialog.open) dialog.showModal();
  }

  function renderGalleryEditor(app) {
    const area = $("editGalleryPreview");
    if (!area) return;

    const paths = galleryPaths(app).filter(path =>
      !galleryToDelete.includes(path)
    );

    area.innerHTML = `
      <h4>صور المعرض الحالية</h4>
      ${paths.map(path => `
        <div class="gallery-edit-item">
          <img src="${safeText(fileUrl(path))}" alt="صورة المعرض">
          <button type="button" data-gallery-delete="${safeText(path)}">حذف الصورة</button>
        </div>
      `).join("")}
    `;

    area.querySelectorAll("[data-gallery-delete]").forEach(button => {
      button.addEventListener("click", () => {
        galleryToDelete.push(button.dataset.galleryDelete);
        renderGalleryEditor(app);
      });
    });
  }

  async function saveEdit(event) {
    event.preventDefault();
    if (!editingApp) return;

    const submit = $("editForm").querySelector('[type="submit"]');
    const status = $("editMessage");

    try {
      submit.disabled = true;
      status.textContent = "جاري حفظ التعديلات...";

      const form = new FormData();

      form.append("name", $("editName").value.trim());
      form.append("description", $("editDescription").value.trim());
      form.append("version", $("editVersion").value.trim() || "1.0");
      form.append("removeGallery", JSON.stringify(galleryToDelete));

      const apk = $("editApk").files[0];
      const cover = $("editCover").files[0];
      const icon = $("editIcon").files[0];

      if (apk) form.append("apk", apk);
      if (cover) form.append("cover", cover);
      if (icon) form.append("icon", icon);

      for (const file of $("editGallery").files) {
        form.append("gallery", file);
      }

      await api("/api/admin/apps/" + editingApp.id, {
        method: "PUT",
        body: form
      });

      $("appEditor").close();
      editingApp = null;
      galleryToDelete = [];

      message("تم تحديث التطبيق بنجاح.");
      await loadApps();

    } catch (error) {
      status.textContent = "تعذر الحفظ: " + error.message;
    } finally {
      submit.disabled = false;
    }
  }

  async function deleteApp(app) {
    if (!confirm(`هل تريد حذف التطبيق "${app.name}"؟`)) return;

    try {
      message("جاري حذف التطبيق...");

      await api("/api/admin/apps/" + app.id, {
        method: "DELETE"
      });

      message("تم حذف التطبيق.");
      await loadApps();

   } catch (error) {
      message("تعذر حذف التطبيق: " + error.message, true);
    }
  }
 
async function handleNewApp(event) {
  event.preventDefault();

  const formElement = event.currentTarget;
  const submit = formElement.querySelector('[type="submit"]');

  try {
    if (submit) submit.disabled = true;

    modalMessage("جاري تجهيز الملفات للرفع...");

    const name = $("appName")?.value.trim();
    const description = $("appDescription")?.value.trim() || "";
    const version = $("appVersion")?.value.trim() || "1.0";
    const apk = $("apkFile")?.files[0];

    if (!name || !apk) {
      throw new Error("أدخل اسم التطبيق واختر ملف APK.");
    }

    const form = new FormData();
    form.append("name", name);
    form.append("description", description);
    form.append("version", version);
    form.append("apk", apk);

    const cover = $("appImage")?.files[0];
    const icon = $("appIcon")?.files[0];

    if (cover) form.append("cover", cover);
    if (icon) form.append("icon", icon);

    modalMessage("جاري إرسال الملفات إلى الخادم، يرجى الانتظار...");

    await api("/api/admin/apps", {
      method: "POST",
      body: form
    });

    modalMessage("تم رفع التطبيق بنجاح.");
    formElement.reset();
    await loadApps();

  } catch (error) {
    console.error("Upload error:", error);
    modalMessage("فشل رفع التطبيق: " + error.message, true);
  } finally {
    if (submit) submit.disabled = false;
  }
}

  function renderAdminNews() {
    const area = $("adminNews");
    if (!area) return;

    if (!adminNews.length) {
      area.innerHTML = '<p class="muted">لا توجد أخبار مضافة حتى الآن.</p>';
      return;
    }

    area.innerHTML = adminNews.map(item => `
      <div class="admin-app-row" data-news-id="${safeText(item.id)}">
        <div>
          <strong>${safeText(item.title)}</strong>
          <small>${Number(item.is_active) === 1 ? "منشور" : "متوقف"} · الترتيب: ${Number(item.sort_order) || 0}</small>
        </div>
        <div class="admin-actions">
          <button type="button" data-news-edit="${safeText(item.id)}">تعديل</button>
          <button type="button" data-news-toggle="${safeText(item.id)}">${Number(item.is_active) === 1 ? "إيقاف" : "تفعيل"}</button>
          <button type="button" data-news-delete="${safeText(item.id)}">حذف</button>
        </div>
      </div>
    `).join("");

    area.querySelectorAll("[data-news-edit]").forEach(button => {
      button.addEventListener("click", () => {
        const item = adminNews.find(news => String(news.id) === button.dataset.newsEdit);
        if (!item) return;
        editingNewsId = item.id;
        $("newsTitle").value = item.title || "";
        $("newsSortOrder").value = Number(item.sort_order) || 0;
        $("newsIsActive").checked = Number(item.is_active) === 1;
        $("newsSubmit").textContent = "حفظ التعديلات";
        $("newsCancelEdit").hidden = false;
        $("newsTitle").focus();
      });
    });

    area.querySelectorAll("[data-news-toggle]").forEach(button => {
      button.addEventListener("click", async () => {
        const item = adminNews.find(news => String(news.id) === button.dataset.newsToggle);
        if (!item) return;
        try {
          await api("/api/admin/news/" + item.id, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: item.title,
              is_active: Number(item.is_active) !== 1,
              sort_order: Number(item.sort_order) || 0
            })
          });
          await loadAdminNews();
          await loadNews();
          message("تم تحديث حالة الخبر.");
        } catch (error) {
          message("تعذر تحديث الخبر: " + error.message, true);
        }
      });
    });

    area.querySelectorAll("[data-news-delete]").forEach(button => {
      button.addEventListener("click", async () => {
        const item = adminNews.find(news => String(news.id) === button.dataset.newsDelete);
        if (!item || !confirm("هل تريد حذف هذا الخبر؟")) return;
        try {
          await api("/api/admin/news/" + item.id, { method: "DELETE" });
          if (String(editingNewsId) === String(item.id)) resetNewsForm();
          await loadAdminNews();
          await loadNews();
          message("تم حذف الخبر.");
        } catch (error) {
          message("تعذر حذف الخبر: " + error.message, true);
        }
      });
    });
  }

  async function loadAdminNews() {
    const area = $("adminNews");
    if (!area) return;
    try {
      const data = await api("/api/admin/news");
      adminNews = Array.isArray(data.news) ? data.news : [];
      renderAdminNews();
    } catch (error) {
      area.innerHTML = '<p class="muted">تعذر تحميل الأخبار: ' + safeText(error.message) + '</p>';
    }
  }

  function resetNewsForm() {
    const form = $("newsForm");
    if (form) form.reset();
    editingNewsId = null;
    if ($("newsSortOrder")) $("newsSortOrder").value = "0";
    if ($("newsIsActive")) $("newsIsActive").checked = true;
    if ($("newsSubmit")) $("newsSubmit").textContent = "إضافة الخبر";
    if ($("newsCancelEdit")) $("newsCancelEdit").hidden = true;
  }

  async function saveNews(event) {
    event.preventDefault();
    const title = $("newsTitle").value.trim();
    if (!title) return;

    const submit = $("newsSubmit");
    submit.disabled = true;
    try {
      const payload = {
        title,
        is_active: $("newsIsActive").checked,
        sort_order: Number($("newsSortOrder").value) || 0
      };
      const path = editingNewsId
        ? "/api/admin/news/" + editingNewsId
        : "/api/admin/news";

      await api(path, {
        method: editingNewsId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const wasEditing = Boolean(editingNewsId);
      resetNewsForm();
      await loadAdminNews();
      await loadNews();
      message(wasEditing ? "تم تحديث الخبر." : "تمت إضافة الخبر.");
    } catch (error) {
      message("تعذر حفظ الخبر: " + error.message, true);
    } finally {
      submit.disabled = false;
    }
  }

async function updateAdminView() {
  const adminPanel = $("adminPanel");
  const loginPanel = $("loginPanel");
  const loginForm = $("loginForm");

  let allowed = false;

  if (token) {
    try {
      await api("/api/admin/apps");
      allowed = true;
    } catch {
      allowed = false;
    }
  }

  if (!allowed) {
    token = "";
    localStorage.removeItem("al3mri_admin_token");
  }

  if (adminPanel) adminPanel.hidden = !allowed;
  if (loginPanel) loginPanel.hidden = allowed;
  else if (loginForm) loginForm.hidden = allowed;

  const identity = $("adminIdentity");
  if (identity && allowed) identity.textContent = "الأدمن";

  renderAdminApps();

  if (allowed) {
    await loadAdminNews();
    await loadAdminCategories();
  } else {
    adminNews = [];
    renderAdminNews();
  }

  return allowed;
}    const adminPanel = $("adminPanel");
    const loginPanel = $("loginPanel");
    const loginForm = $("loginForm");

    let allowed = false;

    if (token) {
      try {
        await api("/api/admin/apps");
        allowed = true;
      } catch {
        allowed = false;
      }
    }

    if (!allowed) {
      token = "";
      localStorage.removeItem("al3mri_admin_token");
    }

    if (adminPanel) adminPanel.hidden = !allowed;
    if (loginPanel) loginPanel.hidden = allowed;
    else if (loginForm) loginForm.hidden = allowed;

    const identity = $("adminIdentity");
    if (identity && allowed) identity.textContent = "الأدمن";

    renderAdminApps();
    if (allowed) {
  await loadAdminNews();
  await loadAdminCategories();
} else {
  adminNews = [];
  renderAdminNews();
}

  async function login(event) {
    if (event) event.preventDefault();

    const password = $("password")?.value;

    if (!password) {
      modalMessage("أدخل كلمة المرور.", true);
      return;
    }

    const button = $("loginBtn");

    try {
      if (button) button.disabled = true;

      const data = await api("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });

      token = data.token;
      localStorage.setItem("al3mri_admin_token", token);

      const allowed = await updateAdminView();

      if (!allowed) throw new Error("تعذر التحقق من صلاحيات الإدارة.");

      modalMessage("تم تسجيل الدخول بنجاح.");

    } catch (error) {
      modalMessage("تعذر تسجيل الدخول: " + error.message, true);
    } finally {
      if (button) button.disabled = false;
    }
  }

  async function loadVisitCount() {
    const el = $("visitCount");
    if (!el) return;

    try {
      const response = await fetch(API + "/api/visits", {
        method: "POST",
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error("تعذر تحميل عدد الزيارات");
      }

      const data = await response.json();
      el.textContent = Number(data.visits || 0).toLocaleString("ar-SA");

    } catch (error) {
      console.error("Visit counter:", error);
      el.textContent = "—";
    }
  }

  async function logout() {
    token = "";
    localStorage.removeItem("al3mri_admin_token");

    await updateAdminView();
    modalMessage("تم تسجيل الخروج.");
  }

  const adminOpen = $("adminOpen");
  const adminDialog = $("adminDialog");
  const closeAdmin = $("closeAdmin");

  if (adminOpen && adminDialog) {
    adminOpen.addEventListener("click", () => {
      if (!adminDialog.open) adminDialog.showModal();
    });
  }

  if (closeAdmin && adminDialog) {
    closeAdmin.addEventListener("click", () => {
      adminDialog.close();
    });
  }

  const loginBtn = $("loginBtn");

  if (loginForm) {
    loginForm.addEventListener("submit", login);
  } else if (loginBtn) {
    loginBtn.addEventListener("click", login);
  }

  const logoutBtn = $("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
  }

  const addForm = $("appForm");
  if (addForm) {
    addForm.addEventListener("submit", handleNewApp);
  }

  const newsForm = $("newsForm");
  if (newsForm) {
    newsForm.addEventListener("submit", saveNews);
  }

  const newsCancelEdit = $("newsCancelEdit");
  if (newsCancelEdit) {
    newsCancelEdit.addEventListener("click", resetNewsForm);
  }

  enableImageZoom();
  loadNews();
  loadVisitCount();
  loadApps();
  loadCategories();
  updateAdminView();

})();
