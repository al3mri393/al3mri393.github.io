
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

    // القسم الجديد
    form.append("category_id", $("editCategory").value);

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

    message("تم تحديث التطبيق ونقله إلى القسم المحدد بنجاح.");

    await loadApps();

  } catch (error) {
    status.textContent = "تعذر الحفظ: " + error.message;
  } finally {
    submit.disabled = false;
  }
}
