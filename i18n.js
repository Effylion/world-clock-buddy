// Static UI text dictionary + translation helpers.
const I18N_KEY = "wcb_lang_v1";

const I18N = {
  zh: {
    brand: "世界时钟",
    searchPlaceholder: "添加城市或时区，如 新加坡 / Singapore",
    zoomTitle: "调整时间轴缩放",
    zoomOut: "缩小",
    zoomIn: "放大",
    formatTitle: "切换 12/24 小时制",
    nowTitle: "回到当前时刻",
    now: "现在",
    emptyState: "还没有添加城市，使用上方搜索框添加一个吧",
    night: "深夜",
    morning: "清晨",
    day: "白天",
    evening: "傍晚",
    hint: "拖动时间轴查看任意时刻的对应时间",
    today: "今天",
    noMatch: "没有找到匹配的城市",
    pin: "置顶",
    remove: "移除",
    prevDays: "向前翻页",
    nextDays: "向后翻页",
    langToggleLabel: "EN",
    langToggleTitle: "切换为英文",
    weekdayShort: { Mon: "周一", Tue: "周二", Wed: "周三", Thu: "周四", Fri: "周五", Sat: "周六", Sun: "周日" },
  },
  en: {
    brand: "World Clock",
    searchPlaceholder: "Add a city or timezone, e.g. Singapore",
    zoomTitle: "Adjust timeline zoom",
    zoomOut: "Zoom out",
    zoomIn: "Zoom in",
    formatTitle: "Toggle 12h / 24h format",
    nowTitle: "Jump back to now",
    now: "Now",
    emptyState: "No cities added yet — use the search box above to add one",
    night: "Night",
    morning: "Morning",
    day: "Day",
    evening: "Evening",
    hint: "Drag the timeline to see corresponding times",
    today: "Today",
    noMatch: "No matching city found",
    pin: "Pin",
    remove: "Remove",
    prevDays: "Page backward",
    nextDays: "Page forward",
    langToggleLabel: "中文",
    langToggleTitle: "Switch to Chinese",
    weekdayShort: { Mon: "Mon", Tue: "Tue", Wed: "Wed", Thu: "Thu", Fri: "Fri", Sat: "Sat", Sun: "Sun" },
  },
};

function loadLang() {
  const stored = localStorage.getItem(I18N_KEY);
  if (stored === "zh" || stored === "en") return stored;
  const sysLang = (navigator.language || "en").toLowerCase();
  return sysLang.startsWith("zh") ? "zh" : "en";
}

function saveLang(lang) {
  localStorage.setItem(I18N_KEY, lang);
}

function t(key) {
  const dict = I18N[currentLang] || I18N.en;
  return dict[key] !== undefined ? dict[key] : (I18N.en[key] !== undefined ? I18N.en[key] : key);
}

function translateWeekday(enShort) {
  const dict = I18N[currentLang] || I18N.en;
  return (dict.weekdayShort && dict.weekdayShort[enShort]) || enShort;
}

const COUNTRY_EN = {
  "中国": "China", "中国台湾": "Taiwan", "中国澳门": "Macau", "中国香港": "Hong Kong",
  "以色列": "Israel", "俄罗斯": "Russia", "加拿大": "Canada", "南非": "South Africa",
  "印度": "India", "印度尼西亚": "Indonesia", "哥伦比亚": "Colombia", "土耳其": "Turkey",
  "埃及": "Egypt", "墨西哥": "Mexico", "尼日利亚": "Nigeria", "巴西": "Brazil",
  "希腊": "Greece", "德国": "Germany", "意大利": "Italy", "新加坡": "Singapore",
  "新西兰": "New Zealand", "日本": "Japan", "智利": "Chile", "法国": "France",
  "波兰": "Poland", "泰国": "Thailand", "澳大利亚": "Australia", "爱尔兰": "Ireland",
  "瑞典": "Sweden", "瑞士": "Switzerland", "秘鲁": "Peru", "美国": "United States",
  "肯尼亚": "Kenya", "芬兰": "Finland", "英国": "United Kingdom", "荷兰": "Netherlands",
  "菲律宾": "Philippines", "西班牙": "Spain", "阿根廷": "Argentina", "阿联酋": "UAE",
  "韩国": "South Korea", "马来西亚": "Malaysia",
};

function translateCountry(zhCountry) {
  if (!zhCountry) return "";
  return COUNTRY_EN[zhCountry] || zhCountry;
}

function applyStaticI18n() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
  });
  document.querySelectorAll("[data-i18n-title]").forEach(el => {
    el.setAttribute("title", t(el.getAttribute("data-i18n-title")));
  });
  const langBtn = document.getElementById("langToggle");
  if (langBtn) {
    langBtn.textContent = t("langToggleLabel");
    langBtn.title = t("langToggleTitle");
  }
  document.documentElement.lang = currentLang === "en" ? "en" : "zh-CN";
}
