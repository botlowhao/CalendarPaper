const projectStatus = document.querySelector("#project-status");
const projectInput = document.querySelector("#project-input");
const importProjectButton = document.querySelector("#import-project");
const exportProjectButton = document.querySelector("#export-project");
const projectMaps = {
  photoOrientations,
  photoLayouts,
  photoPositions,
  calendarPositions,
  monthTitlePositions,
  portraitStyles,
  landscapeStyles,
  calendarTextSizes,
  photoCaptions,
  photoCaptionPositions,
  photoCaptionColors,
  photoFilters,
};
const projectKeyPattern = /^(202[5-9]|203[0-5])-(?:[0-9]|1[01])$/;
const isColor = (value) => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
const isNumberIn = (value, min, max) => typeof value === "number"
  && Number.isFinite(value) && value >= min && value <= max;
const isPosition = (value) => value && isNumberIn(value.x, 0, 100) && isNumberIn(value.y, 0, 100);
const isLayout = (value) => value === "portrait" || value === "landscape";
const projectValidators = {
  photoOrientations: isLayout,
  photoLayouts: isLayout,
  photoPositions: isPosition,
  calendarPositions: isPosition,
  monthTitlePositions: isPosition,
  portraitStyles: (value) => value && isColor(value.titleColor)
    && Object.hasOwn(titleFontStacks, value.titleFont)
    && [...calendarPanelColor.options].some((option) => option.value === value.panelColor)
    && isNumberIn(value.panelOpacity, 0, 100),
  landscapeStyles: (value) => value
    && [...landscapeCalendarBackground.options].some((option) => option.value === value.calendarBackground),
  calendarTextSizes: (value) => value && isNumberIn(value.portrait, 70, 140)
    && isNumberIn(value.landscape, 70, 140),
  photoCaptions: (value) => value && typeof value.zh === "string" && typeof value.en === "string",
  photoCaptionPositions: isPosition,
  photoCaptionColors: isColor,
  photoFilters: (value) => value && Object.hasOwn(photoFilterPresets, value.preset)
    && isNumberIn(value.strength, 0, 100),
};
let projectDatabase;
let projectRevision = 0;
let projectChanges = 0;
let projectSavedChanges = 0;
let projectSaveTimer;
let projectSaveQueue = Promise.resolve();
let projectStorageAvailable = false;
let projectStatusText = "正在读取本地保存的设计……";

function setProjectStatus(message) {
  projectStatusText = message;
  projectStatus.textContent = localizeText(message);
}

function captureProject() {
  return {
    version: 1,
    year,
    activeMonth,
    language,
    coverTitle: coverTitleInput.value,
    coverSubtitle: coverSubtitleInput.value,
    coverNote: coverNoteInput.value,
    coverPhotoCount: Number(coverPhotoCount.value),
    coverPhotos: [...coverPhotoFiles],
    coverPhotoPositions: coverPhotoPositions.map((position) => position ? { ...position } : null),
    coverStickers: coverStickers.map((sticker) => ({ ...sticker })),
    calendarStickers: [...calendarStickers].map(([key, stickers]) => [key, stickers.map((sticker) => ({ ...sticker }))]),
    maps: Object.fromEntries(Object.entries(projectMaps).map(([name, map]) => [name, [...map]])),
    photos: [...photoFiles],
  };
}

function validateEntries(entries, validateValue) {
  if (!Array.isArray(entries)) throw new Error("Invalid project entries");
  const keys = new Set();
  for (const entry of entries) {
    if (!Array.isArray(entry) || entry.length !== 2 || typeof entry[0] !== "string"
      || !projectKeyPattern.test(entry[0]) || keys.has(entry[0]) || !validateValue(entry[1])) {
      throw new Error("Invalid project entry");
    }
    keys.add(entry[0]);
  }
}

function validateProject(project) {
  if (!project || project.version !== 1 || !Number.isInteger(project.year)
    || project.year < 2025 || project.year > 2035 || !Number.isInteger(project.activeMonth)
    || project.activeMonth < 0 || project.activeMonth > 11
    || !["zh", "en"].includes(project.language)
    || typeof project.coverTitle !== "string" || project.coverTitle.length > 40
    || typeof project.coverSubtitle !== "string" || project.coverSubtitle.length > 40
    || (project.coverNote !== undefined && (typeof project.coverNote !== "string" || project.coverNote.length > 200))
    || !project.maps || typeof project.maps !== "object") {
    throw new Error("Invalid project");
  }
  for (const [name, validator] of Object.entries(projectValidators)) {
    validateEntries(project.maps[name], validator);
  }
  validateEntries(project.photos, (photo) => photo instanceof Blob && photo.size > 0);
  if (project.coverPhotoCount !== undefined || project.coverPhotos !== undefined) {
    if (![0, 1, 4, 9].includes(project.coverPhotoCount) || !Array.isArray(project.coverPhotos)
      || project.coverPhotos.length > 9
      || !project.coverPhotos.every((photo) => photo === null || (photo instanceof Blob && photo.size > 0))) {
      throw new Error("Invalid cover photos");
    }
  }
  if (project.coverPhotoPositions !== undefined
    && (!Array.isArray(project.coverPhotoPositions) || project.coverPhotoPositions.length > 9
      || !project.coverPhotoPositions.every((position) => position === null || isPosition(position)))) {
    throw new Error("Invalid cover photo positions");
  }
  const stickerIds = new Set();
  const validateStickers = (stickers) => Array.isArray(stickers) && stickers.every((sticker) => {
    if (!sticker || typeof sticker.id !== "string" || !/^[a-zA-Z0-9-]{1,100}$/.test(sticker.id)
      || stickerIds.has(sticker.id) || !isPosition(sticker) || !isNumberIn(sticker.size, 5, 60)
      || !(Object.hasOwn(stickerPresets, sticker.type)
        || (sticker.type === "image" && sticker.image instanceof Blob && sticker.image.size > 0))) return false;
    stickerIds.add(sticker.id);
    return true;
  });
  if (!validateStickers(project.coverStickers ?? [])) throw new Error("Invalid cover stickers");
  if (project.calendarStickers !== undefined) validateEntries(project.calendarStickers, validateStickers);
}

function applyProject(project) {
  for (const key of translationVersions.keys()) {
    translationVersions.set(key, translationVersions.get(key) + 1);
  }
  translationStatuses.clear();
  photoUrls.forEach((url) => URL.revokeObjectURL(url));
  photoUrls.clear();
  photoFiles.clear();
  stickerObjectUrls.forEach((url) => URL.revokeObjectURL(url));
  stickerObjectUrls.clear();
  selectedStickerId = null;
  coverStickers.splice(0, coverStickers.length, ...(project.coverStickers ?? []));
  calendarStickers.clear();
  for (const [key, stickers] of project.calendarStickers ?? []) calendarStickers.set(key, stickers);
  for (const [name, map] of Object.entries(projectMaps)) {
    map.clear();
    for (const [key, value] of project.maps[name]) map.set(key, value);
  }
  for (const [key, photo] of project.photos) {
    photoFiles.set(key, photo);
    photoUrls.set(key, URL.createObjectURL(photo));
  }
  language = project.language;
  document.querySelector("#language-select").value = language;
  renderStaticTranslations();
  selectYear(project.year);
  coverTitleInput.value = project.coverTitle;
  coverSubtitleInput.value = project.coverSubtitle;
  coverNoteInput.value = project.coverNote ?? coverNoteInput.defaultValue;
  renderCoverTitle();
  renderCoverNote();
  coverSubtitle.textContent = project.coverSubtitle || String(year);
  coverPhotoCount.value = String(project.coverPhotoCount ?? 0);
  setCoverPhotos(project.coverPhotos ?? [], project.coverPhotoPositions ?? []);
  selectMonth(project.activeMonth);
  renderAllStickers();
  renderStickerPresets();
  updateStickerTarget();
}

function openProjectDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("CalendarPaper", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("projects");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Database upgrade blocked"));
  });
}

function readSavedProject() {
  return new Promise((resolve, reject) => {
    const transaction = projectDatabase.transaction("projects", "readonly");
    const request = transaction.objectStore("projects").get("current");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

function writeSavedProject(project) {
  return new Promise((resolve, reject) => {
    const transaction = projectDatabase.transaction("projects", "readwrite");
    const store = transaction.objectStore("projects");
    const request = store.get("current");
    let conflict = false;
    request.onsuccess = () => {
      const currentRevision = request.result?.revision || 0;
      if (currentRevision !== projectRevision) {
        conflict = true;
        transaction.abort();
        return;
      }
      store.put({ revision: currentRevision + 1, project }, "current");
    };
    transaction.oncomplete = () => {
      projectRevision += 1;
      resolve();
    };
    transaction.onabort = () => reject(conflict ? new Error("PROJECT_CONFLICT") : transaction.error);
  });
}

function flushProjectSave() {
  clearTimeout(projectSaveTimer);
  if (!projectStorageAvailable || projectSavedChanges === projectChanges) return;
  const changes = projectChanges;
  const project = captureProject();
  setProjectStatus("正在保存设计……");
  projectSaveQueue = projectSaveQueue.then(async () => {
    if (!projectStorageAvailable) return;
    await writeSavedProject(project);
    projectSavedChanges = changes;
    if (projectChanges === changes) setProjectStatus("设计已保存在此浏览器。");
  }).catch((error) => {
    console.error("保存工程失败：", error);
    if (error?.message === "PROJECT_CONFLICT") {
      projectStorageAvailable = false;
      setProjectStatus("其他页面修改了本地设计；请导出工程备份后刷新。");
    } else {
      setProjectStatus("本地保存失败，请导出工程文件备份。");
    }
  });
}

function scheduleProjectSave() {
  projectChanges += 1;
  if (!projectStorageAvailable) return;
  clearTimeout(projectSaveTimer);
  setProjectStatus("正在保存设计……");
  projectSaveTimer = setTimeout(flushProjectSave, 500);
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.onabort = () => reject(new Error("Image read aborted"));
    reader.readAsDataURL(blob);
  });
}

async function projectImageData(blob, label) {
  try {
    return await blobToDataUrl(blob);
  } catch (error) {
    const readError = new Error(localizeText("无法读取{image}。原图片可能已移动、修改或无法访问，请重新选择照片或重新添加图片贴纸后再导出。")
      .replace("{image}", label), { cause: error });
    readError.name = "ProjectImageReadError";
    throw readError;
  }
}

function monthImageLabel(key, stickerIndex) {
  const [imageYear, month] = key.split("-").map(Number);
  const label = stickerIndex === undefined ? "的照片" : "的第 {index} 张图片贴纸";
  return localizeText("{year} 年 {month} 月")
    .replace("{year}", imageYear).replace("{month}", month + 1)
    + localizeText(label).replace("{index}", stickerIndex);
}

async function projectExportBlob(project) {
  const { photos, coverPhotos, coverStickers: coverItems, calendarStickers: monthItems, ...metadata } = project;
  const parts = [JSON.stringify(metadata).slice(0, -1), ',"photos":['];
  let first = true;
  for (const [key, photo] of photos) {
    const data = await projectImageData(photo, monthImageLabel(key));
    parts.push(new Blob([`${first ? "" : ","}${JSON.stringify([key, data])}`]));
    first = false;
  }
  parts.push('],"coverPhotos":[');
  first = true;
  for (const [index, photo] of coverPhotos.entries()) {
    const label = localizeText("封面的第 {index} 张照片").replace("{index}", index + 1);
    const data = photo ? await projectImageData(photo, label) : null;
    parts.push(new Blob([`${first ? "" : ","}${JSON.stringify(data)}`]));
    first = false;
  }
  async function appendStickers(stickers, labelForIndex) {
    let firstSticker = true;
    for (const [index, sticker] of stickers.entries()) {
      const item = sticker.type === "image"
        ? { ...sticker, image: await projectImageData(sticker.image, labelForIndex(index + 1)) }
        : sticker;
      parts.push(new Blob([`${firstSticker ? "" : ","}${JSON.stringify(item)}`]));
      firstSticker = false;
    }
  }
  parts.push('],"coverStickers":[');
  await appendStickers(coverItems, (index) => localizeText("封面的第 {index} 张贴纸").replace("{index}", index));
  parts.push('],"calendarStickers":[');
  first = true;
  for (const [key, stickers] of monthItems) {
    parts.push(`${first ? "" : ","}[${JSON.stringify(key)},[`);
    await appendStickers(stickers, (index) => monthImageLabel(key, index));
    parts.push("]]");
    first = false;
  }
  parts.push("]}");
  return new Blob(parts, { type: "application/json" });
}

function dataUrlToBlob(dataUrl) {
  if (typeof dataUrl !== "string") throw new Error("Invalid photo");
  const match = /^data:([^;,]*);base64,([A-Za-z0-9+/]*={0,2})$/.exec(dataUrl);
  if (!match) throw new Error("Invalid photo data");
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type: match[1] });
}

function validatePhoto(photo) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(photo);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve();
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Invalid photo"));
    };
    image.src = url;
  });
}

async function exportProject() {
  exportProjectButton.disabled = true;
  exportProjectButton.firstChild.nodeValue = localizeText("正在准备工程……");
  try {
    const project = captureProject();
    const url = URL.createObjectURL(await projectExportBlob(project));
    const link = document.createElement("a");
    link.href = url;
    link.download = `CalendarPaper-${project.year}.calendarpaper`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    if (projectStorageAvailable && projectSavedChanges === projectChanges) setProjectStatus("工程文件已开始下载。");
  } catch (error) {
    console.error("导出工程失败：", error);
    window.alert(error?.name === "ProjectImageReadError" ? error.message
      : localizeText("无法导出工程文件，请检查浏览器下载权限和可用内存后重试。"));
  } finally {
    exportProjectButton.disabled = false;
    exportProjectButton.firstChild.nodeValue = localizeText("导出工程");
  }
}

async function importProject(file) {
  if (!file) return;
  importProjectButton.disabled = true;
  try {
    const project = JSON.parse(await file.text());
    if (!project || !Array.isArray(project.photos)) throw new Error("Invalid photos");
    project.photos = project.photos.map((entry) => {
      if (!Array.isArray(entry) || entry.length !== 2) throw new Error("Invalid photo entry");
      return [entry[0], dataUrlToBlob(entry[1])];
    });
    if (project.coverPhotos !== undefined) {
      if (!Array.isArray(project.coverPhotos)) throw new Error("Invalid cover photos");
      project.coverPhotos = project.coverPhotos.map((photo) => photo === null ? null : dataUrlToBlob(photo));
    }
    const importStickers = (stickers) => {
      if (!Array.isArray(stickers)) throw new Error("Invalid stickers");
      return stickers.map((sticker) => sticker?.type === "image"
        ? { ...sticker, image: dataUrlToBlob(sticker.image) } : sticker);
    };
    if (project.coverStickers !== undefined) project.coverStickers = importStickers(project.coverStickers);
    if (project.calendarStickers !== undefined) {
      if (!Array.isArray(project.calendarStickers)) throw new Error("Invalid calendar stickers");
      project.calendarStickers = project.calendarStickers.map((entry) => {
        if (!Array.isArray(entry) || entry.length !== 2) throw new Error("Invalid sticker entry");
        return [entry[0], importStickers(entry[1])];
      });
    }
    validateProject(project);
    await Promise.all([
      ...project.photos.map(([, photo]) => validatePhoto(photo)),
      ...(project.coverPhotos ?? []).filter((photo) => photo !== null).map(validatePhoto),
      ...(project.coverStickers ?? []).filter((sticker) => sticker.type === "image").map((sticker) => validatePhoto(sticker.image)),
      ...(project.calendarStickers ?? []).flatMap(([, stickers]) => stickers.filter((sticker) => sticker.type === "image").map((sticker) => validatePhoto(sticker.image))),
    ]);
    if (!window.confirm(localizeText("导入工程将替换当前所有年份的设计和照片，是否继续？"))) return;
    applyProject(project);
    scheduleProjectSave();
    if (projectStorageAvailable) setProjectStatus("工程已导入，正在保存……");
  } catch (error) {
    console.error("导入工程失败：", error);
    window.alert(localizeText("无法导入工程文件，文件无效或不受支持。"));
  } finally {
    projectInput.value = "";
    importProjectButton.disabled = false;
  }
}

importProjectButton.addEventListener("click", () => projectInput.click());
exportProjectButton.addEventListener("click", exportProject);
projectInput.addEventListener("change", () => importProject(projectInput.files?.[0]));
document.addEventListener("input", (event) => {
  if (event.target !== projectInput) scheduleProjectSave();
});
document.addEventListener("change", (event) => {
  if (event.target !== projectInput && event.target !== photoInput) scheduleProjectSave();
});
document.addEventListener("click", (event) => {
  if (event.target.closest(".month-choice, #previous-month, #next-month, .orientation-button, #remove-photo")) {
    scheduleProjectSave();
  }
});
function saveAfterProjectDrag(event) {
  if (event.target.closest("#month-photo, #calendar-date-panel, #calendar-heading, #photo-caption")) {
    scheduleProjectSave();
  }
}
document.addEventListener("pointermove", () => {
  if (photoDrag || calendarDrag || titleDrag || photoCaptionDrag) scheduleProjectSave();
});
document.addEventListener("pointerup", saveAfterProjectDrag);
document.addEventListener("pointercancel", saveAfterProjectDrag);
document.addEventListener("keydown", (event) => {
  if (event.key.startsWith("Arrow")
    && event.target.closest("#month-photo, #calendar-date-panel, #calendar-heading, #photo-caption")) {
    scheduleProjectSave();
  }
});
uploadCard.addEventListener("drop", scheduleProjectSave);
document.querySelector("#language-select").addEventListener("change", () => setProjectStatus(projectStatusText));
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") flushProjectSave();
});
window.addEventListener("beforeunload", (event) => {
  if (projectChanges !== projectSavedChanges) {
    event.preventDefault();
    event.returnValue = "";
  }
});

document.querySelector(".app-shell").inert = true;
openProjectDatabase().then(async (database) => {
  projectDatabase = database;
  const saved = await readSavedProject();
  if (saved) {
    if (!Number.isSafeInteger(saved.revision) || saved.revision < 1) throw new Error("Invalid saved revision");
    validateProject(saved.project);
    projectRevision = saved.revision;
    applyProject(saved.project);
  }
  projectSavedChanges = projectChanges;
  projectStorageAvailable = true;
  setProjectStatus(saved ? "设计已保存在此浏览器。" : "设计将在此浏览器自动保存。");
}).catch((error) => {
  console.error("读取本地工程失败：", error);
  setProjectStatus("本地保存失败，请导出工程文件备份。");
}).finally(() => {
  document.querySelector(".app-shell").inert = false;
});
