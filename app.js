let year = 2027;
const dayMilliseconds = 24 * 60 * 60 * 1000;
const monthNames = [
  "一月", "二月", "三月", "四月", "五月", "六月",
  "七月", "八月", "九月", "十月", "十一月", "十二月",
];
const englishMonths = [
  "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
  "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
];
const weekdays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const weekdaysChinese = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
const lunarMonthNames = [
  "", "正月", "二月", "三月", "四月", "五月", "六月",
  "七月", "八月", "九月", "十月", "冬月", "腊月",
];
const lunarMonthStarts = [
  ["2027-01-01", 11, 24],
  ["2027-01-08", 12, 1],
  ["2027-02-06", 1, 1],
  ["2027-03-08", 2, 1],
  ["2027-04-07", 3, 1],
  ["2027-05-06", 4, 1],
  ["2027-06-05", 5, 1],
  ["2027-07-04", 6, 1],
  ["2027-08-02", 7, 1],
  ["2027-09-01", 8, 1],
  ["2027-09-30", 9, 1],
  ["2027-10-29", 10, 1],
  ["2027-11-28", 11, 1],
  ["2027-12-28", 12, 1],
].map(([date, month, day]) => ({
  timestamp: Date.UTC(
    Number(date.slice(0, 4)),
    Number(date.slice(5, 7)) - 1,
    Number(date.slice(8, 10)),
  ),
  month,
  day,
}));
const chinaHolidayRanges = [
  ["2027-01-01", "2027-01-03"],
  ["2027-02-05", "2027-02-13"],
  ["2027-04-03", "2027-04-05"],
  ["2027-05-01", "2027-05-05"],
  ["2027-06-09", "2027-06-09"],
  ["2027-09-15", "2027-09-15"],
  ["2027-10-01", "2027-10-07"],
];
const chinaMakeupWorkdays = new Set([
  "2027-01-31",
  "2027-02-14",
  "2027-05-08",
  "2027-09-26",
  "2027-10-09",
]);
const solarChineseFestivals = new Map([
  ["2027-01-01", "元旦"],
  ["2027-04-05", "清明"],
  ["2027-05-01", "劳动节"],
  ["2027-10-01", "国庆节"],
]);
const westernFestivals = new Map([
  ["2027-02-14", "情人节"],
  ["2027-07-04", "美国独立日"],
  ["2027-10-31", "万圣节"],
  ["2027-12-24", "平安夜"],
  ["2027-12-25", "圣诞节"],
  ["2027-12-26", "节礼日"],
]);
const lunarFestivals = new Map([
  ["12-8", "腊八节"],
  ["1-1", "春节"],
  ["1-15", "元宵节"],
  ["5-5", "端午节"],
  ["7-7", "七夕"],
  ["8-15", "中秋节"],
  ["9-9", "重阳节"],
]);
const photoUrls = new Map();
const photoFiles = new Map();
const photoOrientations = new Map();
const photoLayouts = new Map();
const photoPositions = new Map();
const calendarPositions = new Map();
const monthTitlePositions = new Map();
const portraitStyles = new Map();
const landscapeStyles = new Map();
const calendarTextSizes = new Map();
const photoCaptions = new Map();
const photoCaptionPositions = new Map();
const photoCaptionColors = new Map();
const translationVersions = new Map();
const translationStatuses = new Map();
const useLocalTranslationModel = location.protocol === "http:"
  && (location.hostname === "localhost" || location.hostname === "127.0.0.1" || location.hostname === "[::1]");
const translationDefaultStatus = useLocalTranslationModel
  ? "输入地点后自动使用本地模型翻译；英文也可自行修改。"
  : "输入地点后尝试浏览器本地翻译；英文也可自行修改。";
const photoFilters = new Map();
const photoFilterPresets = {
  original: { grayscale: 0, sepia: 0, saturate: 1, contrast: 1, brightness: 1, hue: 0 },
  portra: { grayscale: 0, sepia: 0.09, saturate: 0.88, contrast: 0.94, brightness: 1.04, hue: 0 },
  c200: { grayscale: 0, sepia: 0.02, saturate: 1.08, contrast: 0.98, brightness: 1.02, hue: 3 },
  velvia: { grayscale: 0, sepia: 0, saturate: 1.42, contrast: 1.12, brightness: 0.99, hue: -3 },
  gold: { grayscale: 0, sepia: 0.18, saturate: 1.04, contrast: 1.02, brightness: 1.03, hue: -4 },
  faded: { grayscale: 0, sepia: 0.22, saturate: 0.78, contrast: 0.84, brightness: 1.09, hue: 0 },
  mono: { grayscale: 1, sepia: 0, saturate: 1, contrast: 1.08, brightness: 1.02, hue: 0 },
  daylight: { grayscale: 0, sepia: 0.06, saturate: 0.92, contrast: 0.9, brightness: 1.08, hue: 5 },
  cinema: { grayscale: 0, sepia: 0.03, saturate: 0.8, contrast: 1.14, brightness: 0.97, hue: 12 },
  autumn: { grayscale: 0, sepia: 0.28, saturate: 1.12, contrast: 1.06, brightness: 1.02, hue: -8 },
  vintage: { grayscale: 0, sepia: 0.14, saturate: 0.7, contrast: 0.88, brightness: 1.04, hue: 14 },
  monoContrast: { grayscale: 1, sepia: 0, saturate: 1, contrast: 1.28, brightness: 0.99, hue: 0 },
};
let translatorPromise;
let translationWorker;
let translationRequestId = 0;
const translationRequests = new Map();
let activeMonth = 0;
function monthKey(month = activeMonth, selectedYear = year) {
  return `${selectedYear}-${month}`;
}
const stickerPresets = {
  rabbit: {
    label: "粉红兔子",
    svg: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><g><ellipse cx="32" cy="24" rx="9" ry="22" fill="#f7c4d0"/><ellipse cx="68" cy="24" rx="9" ry="22" fill="#f7c4d0"/><ellipse cx="32" cy="28" rx="5" ry="16" fill="#fbe2e8"/><ellipse cx="68" cy="28" rx="5" ry="16" fill="#fbe2e8"/><circle cx="50" cy="60" r="29" fill="#f8d3db"/><circle cx="41" cy="54" r="2.5" fill="#5c4148"/><circle cx="59" cy="54" r="2.5" fill="#5c4148"/><path d="M46 63c2 2 6 2 8 0" fill="none" stroke="#c96a80" stroke-width="2" stroke-linecap="round"/><circle cx="37" cy="68" r="3.4" fill="#f6a9bb" opacity=".85"/><circle cx="63" cy="68" r="3.4" fill="#f6a9bb" opacity=".85"/></g></svg>',
  },
  person: {
    label: "插画小人",
    svg: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><g><circle cx="50" cy="30" r="16" fill="#f2d7a7"/><path d="M35 23c-4-5-4-11 1-14 5-3 11 1 12 6" fill="#4a3526"/><circle cx="44" cy="30" r="2.2" fill="#3c2a22"/><circle cx="56" cy="30" r="2.2" fill="#3c2a22"/><path d="M46 36c2 2 6 2 8 0" fill="none" stroke="#c9806a" stroke-width="2" stroke-linecap="round"/><path d="M50 46 30 88h40Z" fill="#7d9d8c"/><path d="M30 88h40v6H30Z" fill="#5f7d6e"/></g></svg>',
  },
  bear: {
    label: "抱抱熊",
    svg: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><g><circle cx="27" cy="30" r="12" fill="#a97850"/><circle cx="73" cy="30" r="12" fill="#a97850"/><circle cx="27" cy="31" r="6" fill="#d8b48c"/><circle cx="73" cy="31" r="6" fill="#d8b48c"/><circle cx="50" cy="58" r="34" fill="#b98a63"/><circle cx="42" cy="52" r="2.6" fill="#4a3526"/><circle cx="58" cy="52" r="2.6" fill="#4a3526"/><ellipse cx="50" cy="67" rx="9" ry="7" fill="#d8b48c"/><path d="M46 61c2 3 6 3 8 0" fill="none" stroke="#4a3526" stroke-width="2" stroke-linecap="round"/></g></svg>',
  },
};
const calendarStickers = new Map();
const coverStickers = [];
const stickerObjectUrls = new Map();
let selectedStickerId = null;
let stickerTarget = "calendar";
let stickerDrag = null;
const defaultPortraitStyle = {
  titleColor: "#e7fff8",
  titleFont: "serif",
  panelColor: "#0f222b",
  panelOpacity: 14,
};
const titleFontStacks = {
  serif: '"Songti SC", "STSong", "SimSun", serif',
  sans: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
  rounded: '"Arial Rounded MT Bold", "PingFang SC", "Hiragino Sans GB", sans-serif',
  georgia: 'Georgia, "Times New Roman", serif',
  baskerville: 'Baskerville, "Times New Roman", serif',
  didot: 'Didot, "Times New Roman", serif',
  mono: '"Courier New", monospace',
  script: '"Brush Script MT", cursive',
};

const monthList = document.querySelector("#month-list");
const yearSelect = document.querySelector("#year-select");
const yearLabel = document.querySelector("#year-label");
const printBooklet = document.querySelector("#print-booklet");
const coverTitleInput = document.querySelector("#cover-title-input");
const coverSubtitleInput = document.querySelector("#cover-subtitle-input");
const coverNoteInput = document.querySelector("#cover-note-input");
const coverTitle = document.querySelector("#cover-title");
const coverSubtitle = document.querySelector("#cover-subtitle");
const coverNote = document.querySelector("#cover-note");
const coverPhotoCount = document.querySelector("#cover-photo-count");
const coverPhotoInput = document.querySelector("#cover-photo-input");
const coverPhotoSlotInput = document.querySelector("#cover-photo-slot-input");
const coverPhotoActions = document.querySelector("#cover-photo-actions");
const coverPhotosGrid = document.querySelector("#cover-photos");
const coverEditorPreview = document.querySelector("#cover-editor-preview");
const editorCalendarView = document.querySelector("#editor-calendar-view");
const viewSwitch = document.querySelector("#view-switch");
const editorSection = document.querySelector(".editor");
const calendarCover = document.querySelector("#calendar-cover");
const calendarStickerLayer = document.querySelector("#calendar-sticker-layer");
const coverStickerLayer = document.querySelector("#cover-sticker-layer");
const stickerPresetsContainer = document.querySelector("#sticker-presets");
const stickerTargetLabel = document.querySelector("#sticker-target-label");
const stickerImageInput = document.querySelector("#sticker-image-input");
const addImageStickerButton = document.querySelector("#add-image-sticker");
let coverPhotoFiles = [];
let coverPhotoUrls = [];
let coverPhotoPositions = [];
let coverPhotoSelectionVersion = 0;
let selectedCoverPhotoSlot = null;
let coverPhotoDrag = null;
let suppressCoverPhotoClick = false;
const printPages = document.querySelector("#print-pages");
const calendarGrid = document.querySelector("#calendar-grid");
const calendarPoster = document.querySelector("#calendar-poster");
const monthPhoto = document.querySelector("#month-photo");
const photoPlaceholder = document.querySelector("#photo-placeholder");
const photoFrame = document.querySelector("#photo-frame");
const photoCaption = document.querySelector("#photo-caption");
const photoCaptionZh = document.querySelector("#photo-caption-zh");
const photoCaptionEn = document.querySelector("#photo-caption-en");
const photoCaptionInputZh = document.querySelector("#photo-caption-input-zh");
const photoCaptionInputEn = document.querySelector("#photo-caption-input-en");
const photoCaptionColor = document.querySelector("#photo-caption-color");
const translationStatus = document.querySelector("#translation-status");
const photoFilterSelect = document.querySelector("#photo-filter-select");
const photoFilterStrength = document.querySelector("#photo-filter-strength");
const photoFilterStrengthValue = document.querySelector("#photo-filter-strength-value");
const photoInput = document.querySelector("#photo-input");
const uploadCard = document.querySelector("#upload-card");
const uploadPrompt = document.querySelector("#upload-prompt");
const removePhoto = document.querySelector("#remove-photo");
const layoutSwitch = document.querySelector("#layout-switch");
const layoutButtons = layoutSwitch.querySelectorAll(".orientation-button");
const calendarDatePanel = document.querySelector("#calendar-date-panel");
const calendarContent = document.querySelector(".calendar-content");
const calendarHeading = document.querySelector("#calendar-heading");
const portraitStyleControls = document.querySelector("#portrait-style-controls");
const landscapeStyleControls = document.querySelector("#landscape-style-controls");
const monthTitleColor = document.querySelector("#month-title-color");
const monthTitleFont = document.querySelector("#month-title-font");
const calendarPanelColor = document.querySelector("#calendar-panel-color");
const calendarPanelOpacity = document.querySelector("#calendar-panel-opacity");
const calendarPanelOpacityValue = document.querySelector("#calendar-panel-opacity-value");
const portraitCalendarTextSize = document.querySelector("#portrait-calendar-text-size");
const portraitCalendarTextSizeValue = document.querySelector("#portrait-calendar-text-size-value");
const landscapeCalendarBackground = document.querySelector("#landscape-calendar-background");
const landscapeCalendarTextSize = document.querySelector("#landscape-calendar-text-size");
const landscapeCalendarTextSizeValue = document.querySelector("#landscape-calendar-text-size-value");
let calendarDrag = null;
let titleDrag = null;
let photoCaptionDrag = null;
let photoDrag = null;

function dateKey(month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getLunarDate(key) {
  const [dateYear, dateMonth, dateDay] = key.split("-").map(Number);
  if (dateYear === 2027) {
    const timestamp = Date.UTC(dateYear, dateMonth - 1, dateDay);
    let currentMonth = lunarMonthStarts[0];
    for (const monthStart of lunarMonthStarts) {
      if (monthStart.timestamp > timestamp) break;
      currentMonth = monthStart;
    }
    return {
      month: currentMonth.month,
      day: currentMonth.day + Math.round((timestamp - currentMonth.timestamp) / dayMilliseconds),
    };
  }
  const parts = new Intl.DateTimeFormat("zh-CN-u-ca-chinese", {
    month: "long", day: "numeric", timeZone: "UTC",
  }).formatToParts(new Date(Date.UTC(dateYear, dateMonth - 1, dateDay)));
  const monthText = parts.find((part) => part.type === "month")?.value || "正月";
  const dayText = parts.find((part) => part.type === "day")?.value || "初一";
  const monthMap = new Map([
    ["正月", 1], ["一月", 1], ["二月", 2], ["三月", 3], ["四月", 4],
    ["五月", 5], ["六月", 6], ["七月", 7], ["八月", 8], ["九月", 9],
    ["十月", 10], ["冬月", 11], ["十一月", 11], ["腊月", 12], ["十二月", 12],
  ]);
  const digitMap = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
  let day = 1;
  if (/^\d+$/.test(dayText)) {
    day = Number(dayText);
  } else {
  const numeral = dayText.replace(/^初|^十|^廿|^卅/, "");
  if (dayText === "初十" || dayText === "十") day = 10;
  else if (dayText.startsWith("廿")) day = 20 + (digitMap[numeral] || 0);
  else if (dayText.startsWith("卅")) day = 30 + (digitMap[numeral] || 0);
  else if (dayText.startsWith("十")) day = 10 + (digitMap[numeral] || 0);
  else day = digitMap[numeral] || 1;
  }
  return { month: monthMap.get(monthText.replace(/^闰/, "")) || 1, day, leap: monthText.startsWith("闰") };
}

function lunarDayName(day) {
  const digits = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
  if (day === 10) return "初十";
  if (day < 10) return `初${digits[day]}`;
  if (day < 20) return `十${digits[day - 10]}`;
  if (day === 20) return "二十";
  if (day < 30) return `廿${digits[day - 20]}`;
  return "三十";
}

function lunarDateLabel(lunarDate) {
  const monthName = lunarDate.day === 1 ? `${lunarDate.leap ? "闰" : ""}${lunarMonthNames[lunarDate.month]}` : "";
  return `${monthName}${lunarDayName(lunarDate.day)}`;
}

function lunarFestival(lunarDate, key) {
  if (key === "2027-02-05") return "除夕";
  if (lunarDate.leap) return undefined;
  return lunarFestivals.get(`${lunarDate.month}-${lunarDate.day}`);
}

function calculateWesternEaster(gregorianYear) {
  const a = gregorianYear % 19;
  const b = Math.floor(gregorianYear / 100);
  const c = gregorianYear % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(gregorianYear, month - 1, day);
}

function westernFestivalDates() {
  const easter = calculateWesternEaster(year);
  const thanksgivingFirstDay = new Date(Date.UTC(year, 10, 1)).getUTCDay();
  const firstThursday = 1 + ((4 - thanksgivingFirstDay + 7) % 7);
  return new Map([
    ...westernFestivals,
    [`${year}-11-${String(firstThursday + 21).padStart(2, "0")}`, "感恩节（美）"],
    [dateKeyFromTimestamp(easter - 2 * dayMilliseconds), "受难日"],
    [dateKeyFromTimestamp(easter), "复活节"],
    [dateKeyFromTimestamp(easter + dayMilliseconds), "复活节星期一"],
  ]);
}

function dateKeyFromTimestamp(timestamp) {
  const date = new Date(timestamp);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

let westernFestivalMap = westernFestivalDates();

function isChinaHoliday(key) {
  return chinaHolidayRanges.some(([start, end]) => key >= start && key <= end);
}

function getDayEvent(key, lunarDate) {
  const chineseFestival = lunarFestival(lunarDate, key) || solarChineseFestivals.get(key);
  const westernFestival = westernFestivalMap.get(key);
  const isMakeupWorkday = chinaMakeupWorkdays.has(key);
  const isHoliday = isChinaHoliday(key);
  const label = chineseFestival || westernFestival || "";
  const classes = [];

  if (isHoliday) classes.push("china-holiday");
  if (isMakeupWorkday) classes.push("makeup-workday");
  if (chineseFestival) classes.push("chinese-festival");
  if (westernFestival) classes.push("western-festival");

  const details = [];
  if (chineseFestival) details.push(chineseFestival);
  if (westernFestival) details.push(westernFestival);

  return { label, classes, details };
}

function renderMonthButtons() {
  monthList.replaceChildren();
  monthList.setAttribute("aria-label", language === "en" ? `Months of ${year}` : `${year} 年月份`);

  monthNames.forEach((name, index) => {
    const button = document.createElement("button");
    button.className = "month-choice";
    button.type = "button";
    button.textContent = language === "en" ? englishMonths[index].slice(0, 3) : name;
    button.setAttribute("aria-label", language === "en"
      ? `${englishMonths[index]} ${year}`
      : `${year} 年${name}`);
    button.setAttribute("aria-current", String(index === activeMonth));
    button.addEventListener("click", () => selectMonth(index));
    monthList.append(button);
  });
}

function getPortraitStyle(month = activeMonth) {
  return { ...defaultPortraitStyle, ...portraitStyles.get(monthKey(month)) };
}

function renderPortraitStyle() {
  const style = getPortraitStyle();
  const rgb = style.panelColor.match(/[0-9a-f]{2}/gi)?.map((part) => Number.parseInt(part, 16));
  if (!rgb || rgb.length !== 3) return;
  calendarPoster.style.setProperty("--portrait-title-color", style.titleColor);
  calendarPoster.style.setProperty("--portrait-title-font", titleFontStacks[style.titleFont]);
  calendarHeading.style.color = style.titleColor;
  calendarHeading.style.fontFamily = titleFontStacks[style.titleFont];
  calendarDatePanel.style.backgroundColor = calendarPoster.dataset.layout === "portrait"
    ? `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${style.panelOpacity / 100})`
    : "transparent";
  monthTitleColor.value = style.titleColor;
  monthTitleFont.value = style.titleFont;
  calendarPanelColor.value = style.panelColor;
  calendarPanelOpacity.value = String(style.panelOpacity);
  calendarPanelOpacityValue.value = `${style.panelOpacity}%`;
  calendarPanelOpacityValue.textContent = `${style.panelOpacity}%`;
  portraitStyleControls.hidden = calendarPoster.dataset.layout !== "portrait";
}

function getLandscapeStyle(month = activeMonth) {
  return { calendarBackground: "#f8f4e9", ...landscapeStyles.get(monthKey(month)) };
}

function renderLandscapeStyle() {
  const style = getLandscapeStyle();
  calendarContent.style.setProperty("--landscape-calendar-background", style.calendarBackground);
  landscapeCalendarBackground.value = style.calendarBackground;
  landscapeStyleControls.hidden = calendarPoster.dataset.layout !== "landscape";
}

function getCalendarTextSizes(month = activeMonth) {
  return { portrait: 100, landscape: 100, ...calendarTextSizes.get(monthKey(month)) };
}

function renderCalendarTextSizes() {
  const sizes = getCalendarTextSizes();
  const layout = calendarPoster.dataset.layout;
  calendarPoster.style.setProperty(
    "--calendar-text-scale",
    String(sizes[layout] / 100 * (layout === "landscape" ? 1.4 : 1)),
  );
  portraitCalendarTextSize.value = String(sizes.portrait);
  portraitCalendarTextSizeValue.value = `${sizes.portrait}%`;
  portraitCalendarTextSizeValue.textContent = `${sizes.portrait}%`;
  landscapeCalendarTextSize.value = String(sizes.landscape);
  landscapeCalendarTextSizeValue.value = `${sizes.landscape}%`;
  landscapeCalendarTextSizeValue.textContent = `${sizes.landscape}%`;
}

function getPhotoCaption(month = activeMonth) {
  return photoCaptions.get(monthKey(month)) || { zh: "", en: "" };
}

function renderPhotoCaption(syncInputs = true) {
  const caption = getPhotoCaption();
  const position = photoCaptionPositions.get(monthKey()) || { x: 8, y: 88 };
  const color = photoCaptionColors.get(monthKey()) || "#0f222b";
  const rgb = color.match(/[0-9a-f]{2}/gi).map((part) => Number.parseInt(part, 16));
  photoCaptionZh.textContent = caption.zh;
  photoCaptionEn.textContent = caption.en;
  photoCaptionZh.hidden = !caption.zh;
  photoCaptionEn.hidden = !caption.en;
  photoCaption.hidden = !photoUrls.has(monthKey()) || (!caption.zh && !caption.en);
  photoCaption.style.left = `${position.x}%`;
  photoCaption.style.top = `${position.y}%`;
  photoCaption.style.backgroundColor = `rgba(${rgb.join(", ")}, 0.3)`;
  photoCaptionColor.value = color;
  if (syncInputs) {
    photoCaptionInputZh.value = caption.zh;
    photoCaptionInputEn.value = caption.en;
  }
  translationStatus.textContent = localizeText(translationStatuses.get(monthKey()) || translationDefaultStatus);
}

function getPhotoFilter(month = activeMonth) {
  return { preset: "original", strength: 100, ...photoFilters.get(monthKey(month)) };
}

function renderPhotoFilter() {
  const { preset, strength } = getPhotoFilter();
  const amount = strength / 100;
  const settings = photoFilterPresets[preset] || photoFilterPresets.original;
  const mix = (value) => 1 + (value - 1) * amount;
  monthPhoto.style.filter = [
    `grayscale(${settings.grayscale * amount})`,
    `sepia(${settings.sepia * amount})`,
    `saturate(${mix(settings.saturate)})`,
    `contrast(${mix(settings.contrast)})`,
    `brightness(${mix(settings.brightness)})`,
    `hue-rotate(${settings.hue * amount}deg)`,
  ].join(" ");
  photoFilterSelect.value = preset;
  photoFilterStrength.value = String(strength);
  photoFilterStrengthValue.value = `${strength}%`;
  photoFilterStrengthValue.textContent = `${strength}%`;
}

function renderPhotoPosition() {
  const position = photoPositions.get(monthKey()) || { x: 50, y: 50 };
  monthPhoto.style.objectPosition = calendarPoster.dataset.layout === "portrait"
    ? `${position.x}% ${position.y}%`
    : "50% 50%";
  monthPhoto.setAttribute("aria-label", calendarPoster.dataset.layout === "portrait"
    ? localizeText("照片，可拖动或使用方向键调整裁切位置")
    : monthPhoto.alt);
}

function setPhotoPosition(x, y, key = monthKey()) {
  photoPositions.set(key, {
    x: Math.max(0, Math.min(100, x)),
    y: Math.max(0, Math.min(100, y)),
  });
  if (key === monthKey()) renderPhotoPosition();
}

function constrainPhotoCaptionPosition(x, y) {
  const frameRect = photoFrame.getBoundingClientRect();
  const captionRect = photoCaption.getBoundingClientRect();
  const minX = frameRect.width ? (captionRect.width / frameRect.width) * 50 : 0;
  const minY = frameRect.height ? (captionRect.height / frameRect.height) * 50 : 0;
  return {
    x: Math.min(100 - minX, Math.max(minX, x)),
    y: Math.min(100 - minY, Math.max(minY, y)),
  };
}

function setPhotoCaptionPosition(x, y, month = activeMonth) {
  const position = constrainPhotoCaptionPosition(x, y);
  photoCaptionPositions.set(monthKey(month), position);
  if (month === activeMonth) {
    photoCaption.style.left = `${position.x}%`;
    photoCaption.style.top = `${position.y}%`;
  }
}

function currentLayout() {
  return photoLayouts.get(monthKey()) || photoOrientations.get(monthKey()) || "portrait";
}

function renderLayoutSwitch() {
  const layout = currentLayout();
  calendarPoster.dataset.layout = layout;
  portraitStyleControls.hidden = layout !== "portrait";
  landscapeStyleControls.hidden = layout !== "landscape";
  layoutButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.layout === layout));
  });
}

function constrainCalendarPosition(x, y) {
  const posterRect = calendarPoster.getBoundingClientRect();
  const panelRect = calendarDatePanel.getBoundingClientRect();
  const minX = posterRect.width ? (panelRect.width / posterRect.width) * 50 : 0;
  const minY = posterRect.height ? (panelRect.height / posterRect.height) * 50 : 0;
  return {
    x: Math.min(100 - minX, Math.max(minX, x)),
    y: Math.min(100 - minY, Math.max(minY, y)),
  };
}

function setCalendarPosition(x, y, month = activeMonth) {
  const position = constrainCalendarPosition(x, y);
  calendarPositions.set(monthKey(month), position);
  if (month === activeMonth && calendarPoster.dataset.layout === "portrait") {
    calendarDatePanel.style.left = `${position.x}%`;
    calendarDatePanel.style.top = `${position.y}%`;
  }
}

function renderCalendarPosition() {
  if (calendarPoster.dataset.layout !== "portrait") {
    calendarDatePanel.style.left = "";
    calendarDatePanel.style.top = "";
    calendarDatePanel.classList.remove("is-dragging");
    return;
  }
  const position = calendarPositions.get(monthKey()) || { x: 62, y: 76 };
  calendarDatePanel.style.left = `${position.x}%`;
  calendarDatePanel.style.top = `${position.y}%`;
  setCalendarPosition(position.x, position.y);
}

function constrainTitlePosition(x, y) {
  const posterRect = calendarPoster.getBoundingClientRect();
  const titleRect = calendarHeading.getBoundingClientRect();
  const maxX = posterRect.width ? 100 - (titleRect.width / posterRect.width) * 100 : 100;
  const maxY = posterRect.height ? 100 - (titleRect.height / posterRect.height) * 100 : 100;
  return {
    x: Math.min(maxX, Math.max(0, x)),
    y: Math.min(maxY, Math.max(0, y)),
  };
}

function setTitlePosition(x, y, month = activeMonth) {
  const position = constrainTitlePosition(x, y);
  monthTitlePositions.set(monthKey(month), position);
  if (month === activeMonth && calendarPoster.dataset.layout === "portrait") {
    calendarHeading.style.left = `${position.x}%`;
    calendarHeading.style.top = `${position.y}%`;
  }
}

function renderTitlePosition() {
  if (calendarPoster.dataset.layout !== "portrait") {
    calendarHeading.style.left = "";
    calendarHeading.style.top = "";
    calendarHeading.classList.remove("is-dragging");
    return;
  }
  const position = monthTitlePositions.get(monthKey()) || { x: 7, y: 5 };
  calendarHeading.style.left = `${position.x}%`;
  calendarHeading.style.top = `${position.y}%`;
  setTitlePosition(position.x, position.y);
}

function renderCalendar() {
  const firstWeekday = new Date(year, activeMonth, 1).getDay();
  const daysInMonth = new Date(year, activeMonth + 1, 0).getDate();
  document.querySelector("#lunar-legend").hidden = language === "en";
  calendarGrid.replaceChildren();

  weekdays.forEach((weekday, index) => {
    const cell = document.createElement("span");
    cell.className = "weekday";
    cell.setAttribute("role", "columnheader");
    cell.setAttribute("aria-label", language === "en"
      ? ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][index]
      : weekdaysChinese[index]);
    cell.textContent = weekday;
    calendarGrid.append(cell);
  });

  for (let blank = 0; blank < firstWeekday; blank += 1) {
    const cell = document.createElement("span");
    cell.className = "calendar-empty";
    cell.setAttribute("aria-hidden", "true");
    calendarGrid.append(cell);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const weekday = (firstWeekday + day - 1) % 7;
    const key = dateKey(activeMonth, day);
    const lunarDate = getLunarDate(key);
    const event = getDayEvent(key, lunarDate);
    const cell = document.createElement("div");
    cell.className = [
      "calendar-day",
      weekday === 0 || weekday === 6 ? "weekend" : "",
      ...event.classes,
    ].filter(Boolean).join(" ");
    cell.setAttribute("role", "gridcell");
    cell.dataset.date = key;
    const details = language === "en"
      ? event.details.map((name) => englishFestivals[name][1]).join(", ")
      : event.details.join("，");
    const dateDescription = language === "en"
      ? `${englishMonths[activeMonth]} ${day}, ${year}`
      : `${year}年${activeMonth + 1}月${day}日，农历${lunarDate.leap ? "闰" : ""}${lunarMonthNames[lunarDate.month]}${lunarDayName(lunarDate.day)}`;
    cell.setAttribute("aria-label", `${dateDescription}${details ? `${language === "en" ? ", " : "，"}${details}` : ""}`);
    cell.title = cell.getAttribute("aria-label");

    const dateNumber = document.createElement("span");
    dateNumber.className = "day-number";
    dateNumber.textContent = String(day);
    cell.append(dateNumber);

    if (language === "zh") {
      const lunarLabel = document.createElement("span");
      lunarLabel.className = "lunar-label";
      lunarLabel.textContent = lunarDateLabel(lunarDate);
      cell.append(lunarLabel);
    }

    if (event.label) {
      const eventLabel = document.createElement("span");
      eventLabel.className = "day-event";
      eventLabel.textContent = language === "en" ? englishFestivals[event.label][0] : event.label;
      cell.append(eventLabel);
    }

    calendarGrid.append(cell);
  }

  document.querySelector("#current-month-label").textContent = language === "en"
    ? `${englishMonths[activeMonth]} · ${year}`
    : `${monthNames[activeMonth]} · ${englishMonths[activeMonth]}`;
  const calendarTitle = document.querySelector("#calendar-title");
  calendarTitle.textContent = englishMonths[activeMonth];
  document.querySelector("#calendar-month-number").textContent =
    String(activeMonth + 1).padStart(2, "0");
  document.querySelector("#calendar-year").textContent = String(year);
  document.querySelector("#day-count").textContent =
    `${String(daysInMonth).padStart(2, "0")} DAYS TO BLOOM`;
  document.querySelector("#previous-month").disabled = activeMonth === 0;
  document.querySelector("#next-month").disabled = activeMonth === 11;
  monthList.querySelectorAll(".month-choice").forEach((button, index) => {
    button.setAttribute("aria-current", String(index === activeMonth));
  });
  renderPhoto();
  renderStickers(calendarStickerLayer, calendarStickers.get(monthKey()) || []);
}

function renderPhoto() {
  const photoUrl = photoUrls.get(monthKey());
  const hasPhoto = Boolean(photoUrl);
  monthPhoto.hidden = !hasPhoto;
  photoPlaceholder.hidden = hasPhoto;
  uploadPrompt.hidden = hasPhoto;
  removePhoto.hidden = !hasPhoto;
  renderLayoutSwitch();
  if (hasPhoto) {
    monthPhoto.alt = language === "en"
      ? `${englishMonths[activeMonth]} calendar photo`
      : `${monthNames[activeMonth]}月历照片`;
    monthPhoto.src = photoUrl;
    if (monthPhoto.complete && monthPhoto.naturalWidth) updatePhotoOrientation();
  } else {
    monthPhoto.removeAttribute("src");
    calendarPoster.dataset.photoOrientation = "none";
  }
  renderCalendarPosition();
  renderTitlePosition();
  renderPortraitStyle();
  renderLandscapeStyle();
  renderCalendarTextSizes();
  renderPhotoCaption();
  renderPhotoFilter();
  renderPhotoPosition();
}

function updatePhotoOrientation() {
  const photoUrl = photoUrls.get(monthKey());
  if (!photoUrl || monthPhoto.getAttribute("src") !== photoUrl) return;
  if (!monthPhoto.naturalWidth || !monthPhoto.naturalHeight) return;
  const orientation = monthPhoto.naturalWidth > monthPhoto.naturalHeight
    ? "landscape"
    : "portrait";
  const orientationChanged = photoOrientations.get(monthKey()) !== orientation;
  photoOrientations.set(monthKey(), orientation);
  if (orientationChanged) scheduleProjectSave();
  calendarPoster.dataset.photoOrientation = orientation;
  renderLayoutSwitch();
  renderCalendarPosition();
  renderTitlePosition();
  renderPortraitStyle();
  renderLandscapeStyle();
  renderCalendarTextSizes();
  renderPhotoCaption();
  renderPhotoPosition();
}

function selectMonth(index) {
  activeMonth = index;
  renderCalendar();
}

function renderYearLabels() {
  document.querySelector(".topbar-note").innerHTML = language === "en"
    ? `<span class="status-dot"></span> Your ${year}`
    : `<span class="status-dot"></span> 你的 ${year} 年`;
  document.title = language === "en" ? `CalendarPaper — ${year} Calendar` : `CalendarPaper — ${year} 月历`;
}

function selectYear(nextYear) {
  year = Number(nextYear);
  westernFestivalMap = westernFestivalDates();
  yearLabel.textContent = String(year);
  yearSelect.value = String(year);
  renderYearLabels();
  document.querySelector(".eyebrow").textContent = `A YEAR IN LITTLE MOMENTS · ${year}`;
  document.querySelector(".page-footer span:last-child").textContent = `MADE WITH CARE · ${year}`;
  if (!coverSubtitleInput.value || /^\d{4}$/.test(coverSubtitleInput.value)) {
    coverSubtitleInput.value = String(year);
    coverSubtitle.textContent = String(year);
  }
  renderMonthButtons();
  renderCalendar();
}

function renderCoverTitle() {
  const title = coverTitleInput.value || "Calendar";
  coverTitle.textContent = title;
  calendarCover.style.setProperty("--cover-title-size", `${Math.max(11, Math.min(20, 280 / title.length))}pt`);
}

function updateStickerTarget() {
  stickerTargetLabel.textContent = localizeText(stickerTarget === "cover" ? "添加到封面" : "添加到本月");
}

function renderStickerPresets() {
  stickerPresetsContainer.replaceChildren();
  for (const [type, preset] of Object.entries(stickerPresets)) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sticker-preset";
    button.innerHTML = preset.svg;
    const label = document.createElement("span");
    label.textContent = localizeText(preset.label);
    button.append(label);
    button.addEventListener("click", () => addSticker({ type }));
    stickerPresetsContainer.append(button);
  }
}

function renderStickers(layer, stickers) {
  layer.replaceChildren();
  for (const sticker of stickers) {
    const element = document.createElement("div");
    element.className = "sticker";
    element.classList.toggle("is-selected", sticker.id === selectedStickerId);
    element.dataset.id = sticker.id;
    element.tabIndex = 0;
    element.setAttribute("role", "group");
    element.setAttribute("aria-label", localizeText("贴纸，可拖动或使用方向键移动"));
    element.style.left = `${sticker.x}%`;
    element.style.top = `${sticker.y}%`;
    element.style.width = `${sticker.size}%`;
    if (sticker.type === "image") {
      let url = stickerObjectUrls.get(sticker.id);
      if (!url) {
        url = URL.createObjectURL(sticker.image);
        stickerObjectUrls.set(sticker.id, url);
      }
      const image = document.createElement("img");
      image.src = url;
      image.alt = "";
      image.draggable = false;
      element.append(image);
    } else {
      element.innerHTML = stickerPresets[sticker.type].svg;
    }
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "sticker-remove";
    remove.textContent = "×";
    remove.setAttribute("aria-label", localizeText("移除贴纸"));
    const resize = document.createElement("span");
    resize.className = "sticker-resize";
    resize.setAttribute("aria-hidden", "true");
    element.append(remove, resize);
    layer.append(element);
  }
}

function renderAllStickers() {
  renderStickers(coverStickerLayer, coverStickers);
  renderStickers(calendarStickerLayer, calendarStickers.get(monthKey()) || []);
}

function currentStickers() {
  if (stickerTarget === "cover") return coverStickers;
  const key = monthKey();
  if (!calendarStickers.has(key)) calendarStickers.set(key, []);
  return calendarStickers.get(key);
}

function addSticker(data) {
  const sticker = { id: crypto.randomUUID(), ...data, x: 50, y: 50, size: 25 };
  currentStickers().push(sticker);
  selectedStickerId = sticker.id;
  renderAllStickers();
  scheduleProjectSave();
}

function removeSticker(id) {
  const stickers = currentStickers();
  const index = stickers.findIndex((sticker) => sticker.id === id);
  if (index < 0) return;
  stickers.splice(index, 1);
  const url = stickerObjectUrls.get(id);
  if (url) URL.revokeObjectURL(url);
  stickerObjectUrls.delete(id);
  selectedStickerId = null;
  renderAllStickers();
  scheduleProjectSave();
}

for (const layer of [calendarStickerLayer, coverStickerLayer]) {
  layer.addEventListener("pointerdown", (event) => {
    const element = event.target.closest(".sticker");
    if (!element || event.button !== 0 || event.target.closest(".sticker-remove")) return;
    const sticker = currentStickers().find((item) => item.id === element.dataset.id);
    if (!sticker) return;
    selectedStickerId = sticker.id;
    layer.querySelectorAll(".sticker").forEach((item) => item.classList.toggle("is-selected", item === element));
    const rect = layer.getBoundingClientRect();
    stickerDrag = {
      sticker, element, rect, pointerId: event.pointerId,
      x: event.clientX, y: event.clientY, startX: sticker.x, startY: sticker.y,
      size: sticker.size, resize: Boolean(event.target.closest(".sticker-resize")),
    };
    element.setPointerCapture(event.pointerId);
    element.classList.add("is-dragging");
    element.focus();
    event.preventDefault();
  });
  layer.addEventListener("pointermove", (event) => {
    if (!stickerDrag || stickerDrag.pointerId !== event.pointerId) return;
    const { sticker, element, rect, x, y, startX, startY, size, resize } = stickerDrag;
    if (!rect.width || !rect.height) return;
    if (resize) {
      sticker.size = Math.min(60, Math.max(5, size + (event.clientX - x) / rect.width * 200));
      element.style.width = `${sticker.size}%`;
    } else {
      sticker.x = Math.min(100, Math.max(0, startX + (event.clientX - x) / rect.width * 100));
      sticker.y = Math.min(100, Math.max(0, startY + (event.clientY - y) / rect.height * 100));
      element.style.left = `${sticker.x}%`;
      element.style.top = `${sticker.y}%`;
    }
  });
  const finish = (event) => {
    if (!stickerDrag || stickerDrag.pointerId !== event.pointerId) return;
    const { element } = stickerDrag;
    stickerDrag = null;
    element.classList.remove("is-dragging");
    if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
    scheduleProjectSave();
  };
  layer.addEventListener("pointerup", finish);
  layer.addEventListener("pointercancel", finish);
  layer.addEventListener("click", (event) => {
    if (event.target.closest(".sticker-remove")) removeSticker(event.target.closest(".sticker").dataset.id);
  });
  layer.addEventListener("keydown", (event) => {
    const element = event.target.closest(".sticker");
    if (!element || event.target.closest(".sticker-remove")) return;
    const sticker = currentStickers().find((item) => item.id === element.dataset.id);
    if (!sticker) return;
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      removeSticker(sticker.id);
      return;
    }
    const step = event.shiftKey ? 5 : 1;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (!moves[event.key]) return;
    event.preventDefault();
    sticker.x = Math.min(100, Math.max(0, sticker.x + moves[event.key][0]));
    sticker.y = Math.min(100, Math.max(0, sticker.y + moves[event.key][1]));
    selectedStickerId = sticker.id;
    element.classList.add("is-selected");
    element.style.left = `${sticker.x}%`;
    element.style.top = `${sticker.y}%`;
    scheduleProjectSave();
  });
}

addImageStickerButton.addEventListener("click", () => stickerImageInput.click());
stickerImageInput.addEventListener("change", async () => {
  const file = stickerImageInput.files?.[0];
  const target = stickerTarget;
  const key = monthKey();
  stickerImageInput.value = "";
  if (!file) return;
  try {
    await validatePhoto(file);
    if (target !== stickerTarget || (target === "calendar" && key !== monthKey())) {
      window.alert(localizeText("页面已切换，请重新选择贴纸。"));
      return;
    }
    addSticker({ type: "image", image: file });
  } catch (error) {
    console.error("读取贴纸失败：", error);
    window.alert(localizeText("无法读取贴纸图片，请选择有效的图片文件。"));
  }
});

function renderCoverNote() {
  const text = coverNoteInput.value;
  coverNote.textContent = text === coverNoteInput.defaultValue ? localizeText(text) : text;
}

function renderCoverPhotos() {
  const count = Number(coverPhotoCount.value);
  calendarCover.classList.toggle("has-photos", count > 0);
  coverPhotoActions.hidden = count === 0;
  coverPhotosGrid.hidden = count === 0;
  coverPhotosGrid.style.setProperty("--cover-columns", Math.sqrt(count) || 1);
  coverPhotosGrid.replaceChildren();
  for (let index = 0; index < count; index += 1) {
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = "cover-photo-slot";
    slot.dataset.index = String(index);
    const hasPhoto = Boolean(coverPhotoUrls[index]);
    slot.classList.toggle("is-empty", !hasPhoto);
    const label = language === "en"
      ? `${hasPhoto ? "Replace or drag to crop" : "Add"} cover photo ${index + 1}`
      : hasPhoto ? `替换或拖动调整第 ${index + 1} 张封面照片` : `添加第 ${index + 1} 张封面照片`;
    slot.setAttribute("aria-label", label);
    slot.title = label;
    if (coverPhotoUrls[index]) {
      const image = document.createElement("img");
      image.src = coverPhotoUrls[index];
      image.alt = "";
      image.draggable = false;
      const position = coverPhotoPositions[index] || { x: 50, y: 50 };
      image.style.objectPosition = `${position.x}% ${position.y}%`;
      slot.append(image);
    }
    coverPhotosGrid.append(slot);
  }
}

function setCoverPhotos(files, positions = []) {
  coverPhotoSelectionVersion += 1;
  coverPhotoUrls.forEach((url) => { if (url) URL.revokeObjectURL(url); });
  coverPhotoFiles = [...files];
  coverPhotoPositions = positions.map((position) => position ? { ...position } : null);
  coverPhotoUrls = coverPhotoFiles.map((file) => file ? URL.createObjectURL(file) : null);
  renderCoverPhotos();
}

async function chooseCoverPhotos(files, slotIndex = null) {
  if (!files.length) return;
  const selectionVersion = ++coverPhotoSelectionVersion;
  if (slotIndex === null && files.length > Number(coverPhotoCount.value)) {
    window.alert(localizeText("选择的封面照片数量超过了当前排版的数量。"));
    return;
  }
  try {
    await Promise.all(files.map((file) => validatePhoto(file)));
  } catch (error) {
    if (selectionVersion !== coverPhotoSelectionVersion) return;
    console.error("读取封面照片失败：", error);
    window.alert(localizeText("封面照片无法读取，请选择有效的图片文件。"));
    return;
  }
  if (selectionVersion !== coverPhotoSelectionVersion) return;
  if (slotIndex === null) {
    setCoverPhotos(files);
  } else {
    const updated = Array.from({ length: Math.max(coverPhotoFiles.length, slotIndex + 1) },
      (_, index) => coverPhotoFiles[index] ?? null);
    updated[slotIndex] = files[0];
    const positions = Array.from({ length: updated.length }, (_, index) => coverPhotoPositions[index] ?? null);
    positions[slotIndex] = null;
    setCoverPhotos(updated, positions);
  }
  scheduleProjectSave();
}

function setCoverPhotoPosition(index, x, y) {
  const position = {
    x: Math.min(100, Math.max(0, x)),
    y: Math.min(100, Math.max(0, y)),
  };
  while (coverPhotoPositions.length <= index) coverPhotoPositions.push(null);
  coverPhotoPositions[index] = position;
  const image = coverPhotosGrid.querySelector(`[data-index="${index}"] img`);
  if (image) image.style.objectPosition = `${position.x}% ${position.y}%`;
}

async function printFullYear() {
  const savedMonth = activeMonth;
  const pageNodes = [];
  try {
    await Promise.all([...calendarCover.querySelectorAll("img")].map((image) => image.decode()));
    for (let month = 0; month < 12; month += 1) {
      activeMonth = month;
      renderCalendar();
      await Promise.all([...calendarStickerLayer.querySelectorAll("img")].map((image) => image.decode()));
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const page = calendarPoster.cloneNode(true);
      if (page.dataset.layout === "portrait") {
        const datePanel = page.querySelector("#calendar-date-panel");
        const top = Number.parseFloat(datePanel.style.top);
        const centerY = Number.isFinite(top) ? Math.min(Math.max(top, 0), 100) : 76;
        // Anchor from below so Chromium does not paginate the untransformed panel.
        datePanel.style.bottom = `${100 - centerY}%`;
        datePanel.style.top = "auto";
        datePanel.style.transform = "translate(-50%, 50%)";
        datePanel.style.maxHeight = "none";
        datePanel.style.overflow = "visible";
      }
      pageNodes.push(page);
    }
  } catch (error) {
    console.error("读取打印图片失败：", error);
    window.alert(localizeText("无法读取打印图片，请检查封面照片和贴纸。"));
    return;
  } finally {
    activeMonth = savedMonth;
    renderCalendar();
  }
  printPages.replaceChildren();
  const cover = calendarCover.cloneNode(true);
  cover.hidden = false;
  cover.classList.add("print-cover-page");
  printPages.append(cover, ...pageNodes);
  document.body.classList.add("print-booklet");
  window.print();
}

function openPhotoPicker() {
  photoInput.click();
}

function usePhoto(file) {
  if (!file) return;
  if (file.type && !file.type.startsWith("image/")) {
    window.alert(localizeText("请选择图片文件（例如 JPG、PNG 或 WebP）。"));
    return;
  }

  const previousUrl = photoUrls.get(monthKey());
  if (previousUrl) {
    if (monthPhoto.getAttribute("src") === previousUrl) monthPhoto.removeAttribute("src");
    URL.revokeObjectURL(previousUrl);
  }
  photoOrientations.delete(monthKey());
  photoPositions.delete(monthKey());
  photoFiles.set(monthKey(), file);
  photoUrls.set(monthKey(), URL.createObjectURL(file));
  photoInput.value = "";
  renderPhoto();
  scheduleProjectSave();
}

renderStickerPresets();
updateStickerTarget();
renderCoverNote();
renderMonthButtons();
renderCalendar();
document.querySelector("#language-select").addEventListener("change", (event) => {
  language = event.currentTarget.value;
  renderStaticTranslations();
  renderStickerPresets();
  updateStickerTarget();
  renderAllStickers();
  renderCoverNote();
  renderCoverPhotos();
  renderYearLabels();
  renderMonthButtons();
  renderCalendar();
});
yearSelect.value = String(year);
yearSelect.addEventListener("change", () => selectYear(yearSelect.value));
coverTitleInput.addEventListener("input", renderCoverTitle);
coverSubtitleInput.addEventListener("input", () => { coverSubtitle.textContent = coverSubtitleInput.value || String(year); });
coverNoteInput.addEventListener("input", renderCoverNote);
coverPhotoCount.addEventListener("change", renderCoverPhotos);
coverPhotosGrid.addEventListener("click", (event) => {
  if (suppressCoverPhotoClick && event.detail !== 0) {
    suppressCoverPhotoClick = false;
    return;
  }
  const slot = event.target.closest(".cover-photo-slot");
  if (!slot) return;
  selectedCoverPhotoSlot = Number(slot.dataset.index);
  coverPhotoSlotInput.click();
});
coverPhotosGrid.addEventListener("pointerdown", (event) => {
  const slot = event.target.closest(".cover-photo-slot");
  const image = slot?.querySelector("img");
  if (!image || event.button !== 0 || !image.naturalWidth || !image.naturalHeight) return;
  const rect = slot.getBoundingClientRect();
  const scale = Math.max(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
  const index = Number(slot.dataset.index);
  const position = coverPhotoPositions[index] || { x: 50, y: 50 };
  coverPhotoDrag = {
    slot, index, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY,
    x: position.x, y: position.y,
    excessX: Math.max(0, image.naturalWidth * scale - rect.width),
    excessY: Math.max(0, image.naturalHeight * scale - rect.height),
    moved: false,
  };
  slot.setPointerCapture(event.pointerId);
});
coverPhotosGrid.addEventListener("pointermove", (event) => {
  if (!coverPhotoDrag || event.pointerId !== coverPhotoDrag.pointerId) return;
  const dx = event.clientX - coverPhotoDrag.startX;
  const dy = event.clientY - coverPhotoDrag.startY;
  if (Math.hypot(dx, dy) < 4 && !coverPhotoDrag.moved) return;
  coverPhotoDrag.moved = true;
  coverPhotoDrag.slot.classList.add("is-dragging");
  setCoverPhotoPosition(
    coverPhotoDrag.index,
    coverPhotoDrag.x - (coverPhotoDrag.excessX > 0.1 ? dx / coverPhotoDrag.excessX * 100 : 0),
    coverPhotoDrag.y - (coverPhotoDrag.excessY > 0.1 ? dy / coverPhotoDrag.excessY * 100 : 0),
  );
});
function finishCoverPhotoDrag(event) {
  if (!coverPhotoDrag || event.pointerId !== coverPhotoDrag.pointerId) return;
  const { slot, moved } = coverPhotoDrag;
  coverPhotoDrag = null;
  slot.classList.remove("is-dragging");
  if (slot.hasPointerCapture(event.pointerId)) slot.releasePointerCapture(event.pointerId);
  if (moved) {
    suppressCoverPhotoClick = true;
    setTimeout(() => { suppressCoverPhotoClick = false; }, 0);
    scheduleProjectSave();
  }
}
coverPhotosGrid.addEventListener("pointerup", finishCoverPhotoDrag);
coverPhotosGrid.addEventListener("pointercancel", finishCoverPhotoDrag);
coverPhotosGrid.addEventListener("keydown", (event) => {
  const slot = event.target.closest(".cover-photo-slot");
  if (!slot?.querySelector("img")) return;
  const steps = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] };
  const step = steps[event.key];
  if (!step) return;
  event.preventDefault();
  const index = Number(slot.dataset.index);
  const position = coverPhotoPositions[index] || { x: 50, y: 50 };
  setCoverPhotoPosition(index, position.x - step[0], position.y - step[1]);
  scheduleProjectSave();
});
document.querySelector("#choose-cover-photos").addEventListener("click", () => coverPhotoInput.click());
document.querySelector("#remove-cover-photos").addEventListener("click", () => {
  setCoverPhotos([]);
  scheduleProjectSave();
});
coverPhotoInput.addEventListener("change", () => {
  const files = [...coverPhotoInput.files];
  coverPhotoInput.value = "";
  chooseCoverPhotos(files);
});
coverPhotoSlotInput.addEventListener("change", () => {
  const files = [...coverPhotoSlotInput.files];
  const slot = selectedCoverPhotoSlot;
  coverPhotoSlotInput.value = "";
  selectedCoverPhotoSlot = null;
  if (slot !== null) chooseCoverPhotos(files, slot);
});
function updateCoverEditorScale() {
  const coverWidth = calendarCover.offsetWidth;
  const coverHeight = calendarCover.offsetHeight;
  if (!coverWidth || !coverHeight || !coverEditorPreview.clientWidth) return;
  const scale = Math.min(
    coverEditorPreview.clientWidth / coverWidth,
    1.2,
  );
  coverEditorPreview.style.setProperty("--cover-editor-scale", scale);
}

function setEditorView(view) {
  const isCover = view === "cover";
  stickerTarget = isCover ? "cover" : "calendar";
  selectedStickerId = null;
  updateStickerTarget();
  renderAllStickers();
  editorSection.classList.toggle("view-cover", isCover);
  editorCalendarView.hidden = isCover;
  coverEditorPreview.hidden = !isCover;
  viewSwitch.querySelectorAll("[data-view]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.view === view));
  });
  if (isCover) updateCoverEditorScale();
}

viewSwitch.addEventListener("click", (event) => {
  const button = event.target.closest("[data-view]");
  if (button) setEditorView(button.dataset.view);
});
new ResizeObserver(updateCoverEditorScale).observe(coverEditorPreview);
printBooklet.addEventListener("click", printFullYear);
window.addEventListener("afterprint", () => {
  printPages.replaceChildren();
  document.body.classList.remove("print-booklet");
});

monthPhoto.addEventListener("load", updatePhotoOrientation);
monthPhoto.addEventListener("error", () => {
  const photoUrl = photoUrls.get(monthKey());
  if (!photoUrl || monthPhoto.getAttribute("src") !== photoUrl) return;
  photoUrls.delete(monthKey());
  photoFiles.delete(monthKey());
  photoOrientations.delete(monthKey());
  URL.revokeObjectURL(photoUrl);
  renderPhoto();
  scheduleProjectSave();
  window.alert(localizeText("这张图片无法在浏览器中预览，请尝试 JPG、PNG 或 WebP 格式。"));
});
photoInput.addEventListener("change", (event) => {
  usePhoto(event.currentTarget.files?.[0]);
});
uploadCard.addEventListener("click", openPhotoPicker);
uploadPrompt.addEventListener("click", openPhotoPicker);
document.querySelector("#print-button").addEventListener("click", () => window.print());
document.querySelector("#previous-month").addEventListener("click", () => {
  if (activeMonth > 0) selectMonth(activeMonth - 1);
});
document.querySelector("#next-month").addEventListener("click", () => {
  if (activeMonth < 11) selectMonth(activeMonth + 1);
});
layoutButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const layout = button.dataset.layout;
    if (layout !== "portrait" && layout !== "landscape") return;
    photoLayouts.set(monthKey(), layout);
    renderLayoutSwitch();
    renderCalendarPosition();
    renderTitlePosition();
    renderPortraitStyle();
    renderLandscapeStyle();
    renderCalendarTextSizes();
    renderPhotoPosition();
  });
});
removePhoto.addEventListener("click", () => {
  const photoUrl = photoUrls.get(monthKey());
  if (photoUrl) {
    if (monthPhoto.getAttribute("src") === photoUrl) monthPhoto.removeAttribute("src");
    URL.revokeObjectURL(photoUrl);
  }
  photoUrls.delete(monthKey());
  photoFiles.delete(monthKey());
  photoOrientations.delete(monthKey());
  photoPositions.delete(monthKey());
  renderPhoto();
});

monthPhoto.addEventListener("pointerdown", (event) => {
  if (calendarPoster.dataset.layout !== "portrait" || event.button !== 0 || !monthPhoto.naturalWidth) return;
  const rect = monthPhoto.getBoundingClientRect();
  const scale = Math.max(rect.width / monthPhoto.naturalWidth, rect.height / monthPhoto.naturalHeight);
  const position = photoPositions.get(monthKey()) || { x: 50, y: 50 };
  photoDrag = {
    key: monthKey(),
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    x: position.x,
    y: position.y,
    overflowX: Math.max(0, monthPhoto.naturalWidth * scale - rect.width),
    overflowY: Math.max(0, monthPhoto.naturalHeight * scale - rect.height),
  };
  monthPhoto.setPointerCapture(event.pointerId);
  monthPhoto.classList.add("is-dragging");
  event.preventDefault();
});

monthPhoto.addEventListener("pointermove", (event) => {
  if (!photoDrag || event.pointerId !== photoDrag.pointerId) return;
  const { key, startX, startY, x, y, overflowX, overflowY } = photoDrag;
  setPhotoPosition(
    overflowX > 0.01 ? x - (event.clientX - startX) / overflowX * 100 : x,
    overflowY > 0.01 ? y - (event.clientY - startY) / overflowY * 100 : y,
    key,
  );
});

function finishPhotoDrag(event) {
  if (!photoDrag || event.pointerId !== photoDrag.pointerId) return;
  if (monthPhoto.hasPointerCapture(event.pointerId)) monthPhoto.releasePointerCapture(event.pointerId);
  monthPhoto.classList.remove("is-dragging");
  photoDrag = null;
}

monthPhoto.addEventListener("pointerup", finishPhotoDrag);
monthPhoto.addEventListener("pointercancel", finishPhotoDrag);
monthPhoto.addEventListener("keydown", (event) => {
  if (calendarPoster.dataset.layout !== "portrait") return;
  const step = event.shiftKey ? 10 : 2;
  const changes = {
    ArrowLeft: [step, 0],
    ArrowRight: [-step, 0],
    ArrowUp: [0, step],
    ArrowDown: [0, -step],
  };
  const change = changes[event.key];
  if (!change) return;
  event.preventDefault();
  const position = photoPositions.get(monthKey()) || { x: 50, y: 50 };
  setPhotoPosition(position.x + change[0], position.y + change[1]);
});

calendarDatePanel.addEventListener("pointerdown", (event) => {
  if (calendarPoster.dataset.layout !== "portrait" || event.button !== 0) return;
  const posterRect = calendarPoster.getBoundingClientRect();
  const panelRect = calendarDatePanel.getBoundingClientRect();
  calendarDrag = {
    month: activeMonth,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    centerX: panelRect.left - posterRect.left + panelRect.width / 2,
    centerY: panelRect.top - posterRect.top + panelRect.height / 2,
    posterRect,
  };
  calendarDatePanel.setPointerCapture(event.pointerId);
  calendarDatePanel.classList.add("is-dragging");
  event.preventDefault();
});

calendarDatePanel.addEventListener("pointermove", (event) => {
  if (!calendarDrag || event.pointerId !== calendarDrag.pointerId) return;
  const { posterRect, month, startX, startY, centerX, centerY } = calendarDrag;
  const nextPosition = constrainCalendarPosition(
    ((centerX + event.clientX - startX) / posterRect.width) * 100,
    ((centerY + event.clientY - startY) / posterRect.height) * 100,
  );
  setCalendarPosition(nextPosition.x, nextPosition.y, month);
});

function finishCalendarDrag(event) {
  if (!calendarDrag || event.pointerId !== calendarDrag.pointerId) return;
  if (calendarDatePanel.hasPointerCapture(event.pointerId)) {
    calendarDatePanel.releasePointerCapture(event.pointerId);
  }
  calendarDatePanel.classList.remove("is-dragging");
  calendarDrag = null;
}

calendarDatePanel.addEventListener("pointerup", finishCalendarDrag);
calendarDatePanel.addEventListener("pointercancel", finishCalendarDrag);

calendarHeading.addEventListener("pointerdown", (event) => {
  if (calendarPoster.dataset.layout !== "portrait" || event.button !== 0) return;
  const posterRect = calendarPoster.getBoundingClientRect();
  const headingRect = calendarHeading.getBoundingClientRect();
  titleDrag = {
    month: activeMonth,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    x: ((headingRect.left - posterRect.left) / posterRect.width) * 100,
    y: ((headingRect.top - posterRect.top) / posterRect.height) * 100,
    posterRect,
  };
  calendarHeading.setPointerCapture(event.pointerId);
  calendarHeading.classList.add("is-dragging");
  event.preventDefault();
});

calendarHeading.addEventListener("pointermove", (event) => {
  if (!titleDrag || event.pointerId !== titleDrag.pointerId) return;
  const { posterRect, month, startX, startY, x, y } = titleDrag;
  setTitlePosition(
    x + ((event.clientX - startX) / posterRect.width) * 100,
    y + ((event.clientY - startY) / posterRect.height) * 100,
    month,
  );
});

function finishTitleDrag(event) {
  if (!titleDrag || event.pointerId !== titleDrag.pointerId) return;
  if (calendarHeading.hasPointerCapture(event.pointerId)) {
    calendarHeading.releasePointerCapture(event.pointerId);
  }
  calendarHeading.classList.remove("is-dragging");
  titleDrag = null;
}

calendarHeading.addEventListener("pointerup", finishTitleDrag);
calendarHeading.addEventListener("pointercancel", finishTitleDrag);

calendarHeading.addEventListener("keydown", (event) => {
  if (calendarPoster.dataset.layout !== "portrait") return;
  const position = monthTitlePositions.get(monthKey()) || { x: 7, y: 5 };
  const step = event.shiftKey ? 5 : 2;
  const changes = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  };
  const change = changes[event.key];
  if (!change) return;
  event.preventDefault();
  setTitlePosition(position.x + change[0], position.y + change[1]);
});

function updatePortraitStyle(key, value) {
  const style = getPortraitStyle();
  portraitStyles.set(monthKey(), { ...style, [key]: value });
  renderPortraitStyle();
}

monthTitleColor.addEventListener("input", () => updatePortraitStyle("titleColor", monthTitleColor.value));
monthTitleFont.addEventListener("change", () => updatePortraitStyle("titleFont", monthTitleFont.value));
calendarPanelColor.addEventListener("change", () => updatePortraitStyle("panelColor", calendarPanelColor.value));
calendarPanelOpacity.addEventListener("input", () => {
  updatePortraitStyle("panelOpacity", Number(calendarPanelOpacity.value));
});
portraitCalendarTextSize.addEventListener("input", () => {
  const sizes = getCalendarTextSizes();
  calendarTextSizes.set(monthKey(), { ...sizes, portrait: Number(portraitCalendarTextSize.value) });
  renderCalendarTextSizes();
});
landscapeCalendarBackground.addEventListener("change", () => {
  const style = getLandscapeStyle();
  landscapeStyles.set(monthKey(), {
    ...style,
    calendarBackground: landscapeCalendarBackground.value,
  });
  renderLandscapeStyle();
});
landscapeCalendarTextSize.addEventListener("input", () => {
  const sizes = getCalendarTextSizes();
  calendarTextSizes.set(monthKey(), { ...sizes, landscape: Number(landscapeCalendarTextSize.value) });
  renderCalendarTextSizes();
});

function updatePhotoCaption() {
  photoCaptions.set(monthKey(), {
    zh: photoCaptionInputZh.value.trim(),
    en: photoCaptionInputEn.value.trim(),
  });
  renderPhotoCaption(false);
}

function updatePhotoFilter() {
  photoFilters.set(monthKey(), {
    preset: photoFilterSelect.value,
    strength: Number(photoFilterStrength.value),
  });
  renderPhotoFilter();
}

photoFilterSelect.addEventListener("change", updatePhotoFilter);
photoFilterStrength.addEventListener("input", updatePhotoFilter);

function setTranslationStatus(key, message) {
  translationStatuses.set(key, message);
  if (key === monthKey()) translationStatus.textContent = localizeText(message);
}

function translateWithLocalModel(key, text, version) {
  if (!translationWorker) {
    translationWorker = new Worker("./translation-worker.js", { type: "module" });
    translationWorker.addEventListener("message", (event) => {
      const { id, progress, status, translation, error } = event.data;
      const request = translationRequests.get(id);
      if (!request) return;
      if ((translationVersions.get(request.key) || 0) === request.version) {
        if (progress !== undefined) setTranslationStatus(request.key, `正在读取本地翻译模型：${progress}%`);
        if (status === "translating") setTranslationStatus(request.key, "正在本地翻译地点……");
      }
      if (translation !== undefined || status === "ready" || error) {
        translationRequests.delete(id);
        if (error) request.reject(new Error(error));
        else request.resolve(translation);
      }
    });
    translationWorker.addEventListener("error", (event) => {
      const error = new Error(event.message || "本地翻译工作线程启动失败");
      translationWorker.terminate();
      translationWorker = null;
      for (const request of translationRequests.values()) request.reject(error);
      translationRequests.clear();
    });
  }
  const id = ++translationRequestId;
  return new Promise((resolve, reject) => {
    translationRequests.set(id, { key, version, resolve, reject });
    translationWorker.postMessage({ id, text });
  });
}

async function translatePhotoCaption(key, text, version) {
  try {
    let translated;
    if (useLocalTranslationModel) {
      setTranslationStatus(key, "正在准备本地翻译模型……");
      await new Promise((resolve) => setTimeout(resolve, 500));
      if (translationVersions.get(key) !== version) return;
      translated = await translateWithLocalModel(key, text, version);
    } else {
      if (!("Translator" in globalThis)) {
        setTranslationStatus(key, "当前浏览器不支持本地翻译。可启动项目本地服务使用离线模型，或手动填写英文。");
        return;
      }
      setTranslationStatus(key, "正在准备浏览器本地翻译，首次使用可能需要下载语言模型……");
      if (!translatorPromise) {
        translatorPromise = Translator.create({ sourceLanguage: "zh", targetLanguage: "en" });
      }
      const translator = await translatorPromise;
      await new Promise((resolve) => setTimeout(resolve, 500));
      if (translationVersions.get(key) !== version) return;
      setTranslationStatus(key, "正在翻译地点……");
      translated = await translator.translate(text);
    }
    if (translationVersions.get(key) !== version) return;
    const caption = photoCaptions.get(key);
    if (!caption || caption.zh !== text) return;
    photoCaptions.set(key, { ...caption, en: translated });
    scheduleProjectSave();
    setTranslationStatus(key, "已自动翻译，可手动修改英文地点。");
    if (key === monthKey()) renderPhotoCaption();
  } catch (error) {
    translatorPromise = null;
    if (translationVersions.get(key) !== version) return;
    console.error("地点本地翻译失败：", error);
    setTranslationStatus(key, useLocalTranslationModel
      ? "本地翻译失败，请检查模型文件是否完整，或手动填写英文地点。"
      : "本地翻译失败或语言模型不可用，请手动填写英文地点。");
  }
}

function handleLocationInput(isComposing = false) {
  updatePhotoCaption();
  const key = monthKey();
  const version = (translationVersions.get(key) || 0) + 1;
  translationVersions.set(key, version);
  const text = photoCaptionInputZh.value.trim();
  if (!text || isComposing) {
    setTranslationStatus(key, translationDefaultStatus);
    return;
  }
  translatePhotoCaption(key, text, version);
}

photoCaptionInputZh.addEventListener("input", (event) => handleLocationInput(event.isComposing));
photoCaptionInputZh.addEventListener("compositionend", () => handleLocationInput());
photoCaptionInputEn.addEventListener("input", () => {
  const key = monthKey();
  translationVersions.set(key, (translationVersions.get(key) || 0) + 1);
  updatePhotoCaption();
  setTranslationStatus(key, "英文地点已手动修改；更改地点后会重新尝试翻译。");
});
photoCaptionColor.addEventListener("input", () => {
  photoCaptionColors.set(monthKey(), photoCaptionColor.value);
  renderPhotoCaption(false);
});

photoCaption.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 || photoCaption.hidden) return;
  const frameRect = photoFrame.getBoundingClientRect();
  const captionRect = photoCaption.getBoundingClientRect();
  photoCaptionDrag = {
    month: activeMonth,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    centerX: captionRect.left - frameRect.left + captionRect.width / 2,
    centerY: captionRect.top - frameRect.top + captionRect.height / 2,
    frameRect,
  };
  photoCaption.setPointerCapture(event.pointerId);
  photoCaption.classList.add("is-dragging");
  event.preventDefault();
});

photoCaption.addEventListener("pointermove", (event) => {
  if (!photoCaptionDrag || event.pointerId !== photoCaptionDrag.pointerId) return;
  const { frameRect, month, startX, startY, centerX, centerY } = photoCaptionDrag;
  setPhotoCaptionPosition(
    ((centerX + event.clientX - startX) / frameRect.width) * 100,
    ((centerY + event.clientY - startY) / frameRect.height) * 100,
    month,
  );
});

function finishPhotoCaptionDrag(event) {
  if (!photoCaptionDrag || event.pointerId !== photoCaptionDrag.pointerId) return;
  if (photoCaption.hasPointerCapture(event.pointerId)) {
    photoCaption.releasePointerCapture(event.pointerId);
  }
  photoCaption.classList.remove("is-dragging");
  photoCaptionDrag = null;
}

photoCaption.addEventListener("pointerup", finishPhotoCaptionDrag);
photoCaption.addEventListener("pointercancel", finishPhotoCaptionDrag);

photoCaption.addEventListener("keydown", (event) => {
  const position = photoCaptionPositions.get(monthKey()) || { x: 8, y: 88 };
  const step = event.shiftKey ? 5 : 2;
  const changes = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  };
  const change = changes[event.key];
  if (!change) return;
  event.preventDefault();
  setPhotoCaptionPosition(position.x + change[0], position.y + change[1]);
});

calendarDatePanel.addEventListener("keydown", (event) => {
  if (calendarPoster.dataset.layout !== "portrait") return;
  const position = calendarPositions.get(monthKey()) || { x: 62, y: 76 };
  const step = event.shiftKey ? 5 : 2;
  const changes = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  };
  const change = changes[event.key];
  if (!change) return;
  event.preventDefault();
  setCalendarPosition(position.x + change[0], position.y + change[1]);
});

window.addEventListener("resize", () => {
  renderCalendarPosition();
  renderTitlePosition();
  renderPhotoCaption();
});

uploadCard.addEventListener("dragover", (event) => {
  event.preventDefault();
  uploadCard.classList.add("drag-active");
});
uploadCard.addEventListener("dragleave", () => uploadCard.classList.remove("drag-active"));
uploadCard.addEventListener("drop", (event) => {
  event.preventDefault();
  uploadCard.classList.remove("drag-active");
  usePhoto(event.dataTransfer?.files[0]);
});

if (useLocalTranslationModel) {
  const key = monthKey();
  const version = translationVersions.get(key) || 0;
  setTranslationStatus(key, "正在准备本地翻译模型……");
  Promise.resolve().then(() => translateWithLocalModel(key, null, version)).then(() => {
    if ((translationVersions.get(key) || 0) === version) {
      setTranslationStatus(key, "本地翻译模型已准备就绪；输入地点后自动翻译。");
    }
  }).catch((error) => {
    console.error("本地翻译模型初始化失败：", error);
    if ((translationVersions.get(key) || 0) === version) {
      setTranslationStatus(key, "本地翻译模型未能启动，请检查模型文件或手动填写英文地点。");
    }
  });
}
