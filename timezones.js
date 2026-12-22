// Curated list of city -> IANA timezone. Search matches name (zh/en) or timezone id.
const CITY_LIST = [
  { name: "北京", en: "Beijing", country: "中国", tz: "Asia/Shanghai" },
  { name: "上海", en: "Shanghai", country: "中国", tz: "Asia/Shanghai" },
  { name: "深圳", en: "Shenzhen", country: "中国", tz: "Asia/Shanghai" },
  { name: "广州", en: "Guangzhou", country: "中国", tz: "Asia/Shanghai" },
  { name: "杭州", en: "Hangzhou", country: "中国", tz: "Asia/Shanghai" },
  { name: "成都", en: "Chengdu", country: "中国", tz: "Asia/Shanghai" },
  { name: "重庆", en: "Chongqing", country: "中国", tz: "Asia/Shanghai" },
  { name: "武汉", en: "Wuhan", country: "中国", tz: "Asia/Shanghai" },
  { name: "西安", en: "Xi'an", country: "中国", tz: "Asia/Shanghai" },
  { name: "南京", en: "Nanjing", country: "中国", tz: "Asia/Shanghai" },
  { name: "苏州", en: "Suzhou", country: "中国", tz: "Asia/Shanghai" },
  { name: "天津", en: "Tianjin", country: "中国", tz: "Asia/Shanghai" },
  { name: "青岛", en: "Qingdao", country: "中国", tz: "Asia/Shanghai" },
  { name: "厦门", en: "Xiamen", country: "中国", tz: "Asia/Shanghai" },
  { name: "乌鲁木齐", en: "Urumqi", country: "中国", tz: "Asia/Urumqi" },
  { name: "香港", en: "Hong Kong", country: "中国香港", tz: "Asia/Hong_Kong" },
  { name: "澳门", en: "Macau", country: "中国澳门", tz: "Asia/Macau" },
  { name: "台北", en: "Taipei", country: "中国台湾", tz: "Asia/Taipei" },
  { name: "高雄", en: "Kaohsiung", country: "中国台湾", tz: "Asia/Taipei" },
  { name: "东京", en: "Tokyo", country: "日本", tz: "Asia/Tokyo" },
  { name: "首尔", en: "Seoul", country: "韩国", tz: "Asia/Seoul" },
  { name: "新加坡", en: "Singapore", country: "新加坡", tz: "Asia/Singapore" },
  { name: "曼谷", en: "Bangkok", country: "泰国", tz: "Asia/Bangkok" },
  { name: "雅加达", en: "Jakarta", country: "印度尼西亚", tz: "Asia/Jakarta" },
  { name: "吉隆坡", en: "Kuala Lumpur", country: "马来西亚", tz: "Asia/Kuala_Lumpur" },
  { name: "马尼拉", en: "Manila", country: "菲律宾", tz: "Asia/Manila" },
  { name: "新德里", en: "New Delhi", country: "印度", tz: "Asia/Kolkata" },
  { name: "孟买", en: "Mumbai", country: "印度", tz: "Asia/Kolkata" },
  { name: "迪拜", en: "Dubai", country: "阿联酋", tz: "Asia/Dubai" },
  { name: "特拉维夫", en: "Tel Aviv", country: "以色列", tz: "Asia/Jerusalem" },
  { name: "伊斯坦布尔", en: "Istanbul", country: "土耳其", tz: "Europe/Istanbul" },
  { name: "莫斯科", en: "Moscow", country: "俄罗斯", tz: "Europe/Moscow" },
  { name: "伦敦", en: "London", country: "英国", tz: "Europe/London" },
  { name: "都柏林", en: "Dublin", country: "爱尔兰", tz: "Europe/Dublin" },
  { name: "巴黎", en: "Paris", country: "法国", tz: "Europe/Paris" },
  { name: "柏林", en: "Berlin", country: "德国", tz: "Europe/Berlin" },
  { name: "法兰克福", en: "Frankfurt", country: "德国", tz: "Europe/Berlin" },
  { name: "马德里", en: "Madrid", country: "西班牙", tz: "Europe/Madrid" },
  { name: "罗马", en: "Rome", country: "意大利", tz: "Europe/Rome" },
  { name: "阿姆斯特丹", en: "Amsterdam", country: "荷兰", tz: "Europe/Amsterdam" },
  { name: "苏黎世", en: "Zurich", country: "瑞士", tz: "Europe/Zurich" },
  { name: "斯德哥尔摩", en: "Stockholm", country: "瑞典", tz: "Europe/Stockholm" },
  { name: "赫尔辛基", en: "Helsinki", country: "芬兰", tz: "Europe/Helsinki" },
  { name: "华沙", en: "Warsaw", country: "波兰", tz: "Europe/Warsaw" },
  { name: "雅典", en: "Athens", country: "希腊", tz: "Europe/Athens" },
  { name: "开普敦", en: "Cape Town", country: "南非", tz: "Africa/Johannesburg" },
  { name: "约翰内斯堡", en: "Johannesburg", country: "南非", tz: "Africa/Johannesburg" },
  { name: "开罗", en: "Cairo", country: "埃及", tz: "Africa/Cairo" },
  { name: "拉各斯", en: "Lagos", country: "尼日利亚", tz: "Africa/Lagos" },
  { name: "内罗毕", en: "Nairobi", country: "肯尼亚", tz: "Africa/Nairobi" },
  { name: "纽约", en: "New York", country: "美国", tz: "America/New_York" },
  { name: "华盛顿", en: "Washington", country: "美国", tz: "America/New_York" },
  { name: "波士顿", en: "Boston", country: "美国", tz: "America/New_York" },
  { name: "迈阿密", en: "Miami", country: "美国", tz: "America/New_York" },
  { name: "芝加哥", en: "Chicago", country: "美国", tz: "America/Chicago" },
  { name: "休斯顿", en: "Houston", country: "美国", tz: "America/Chicago" },
  { name: "丹佛", en: "Denver", country: "美国", tz: "America/Denver" },
  { name: "凤凰城", en: "Phoenix", country: "美国", tz: "America/Phoenix" },
  { name: "洛杉矶", en: "Los Angeles", country: "美国", tz: "America/Los_Angeles" },
  { name: "旧金山", en: "San Francisco", country: "美国", tz: "America/Los_Angeles" },
  { name: "西雅图", en: "Seattle", country: "美国", tz: "America/Los_Angeles" },
  { name: "拉斯维加斯", en: "Las Vegas", country: "美国", tz: "America/Los_Angeles" },
  { name: "檀香山", en: "Honolulu", country: "美国", tz: "Pacific/Honolulu" },
  { name: "安克雷奇", en: "Anchorage", country: "美国", tz: "America/Anchorage" },
  { name: "多伦多", en: "Toronto", country: "加拿大", tz: "America/Toronto" },
  { name: "温哥华", en: "Vancouver", country: "加拿大", tz: "America/Vancouver" },
  { name: "蒙特利尔", en: "Montreal", country: "加拿大", tz: "America/Toronto" },
  { name: "墨西哥城", en: "Mexico City", country: "墨西哥", tz: "America/Mexico_City" },
  { name: "圣保罗", en: "Sao Paulo", country: "巴西", tz: "America/Sao_Paulo" },
  { name: "里约热内卢", en: "Rio de Janeiro", country: "巴西", tz: "America/Sao_Paulo" },
  { name: "布宜诺斯艾利斯", en: "Buenos Aires", country: "阿根廷", tz: "America/Argentina/Buenos_Aires" },
  { name: "圣地亚哥", en: "Santiago", country: "智利", tz: "America/Santiago" },
  { name: "波哥大", en: "Bogota", country: "哥伦比亚", tz: "America/Bogota" },
  { name: "利马", en: "Lima", country: "秘鲁", tz: "America/Lima" },
  { name: "悉尼", en: "Sydney", country: "澳大利亚", tz: "Australia/Sydney" },
  { name: "墨尔本", en: "Melbourne", country: "澳大利亚", tz: "Australia/Melbourne" },
  { name: "布里斯班", en: "Brisbane", country: "澳大利亚", tz: "Australia/Brisbane" },
  { name: "珀斯", en: "Perth", country: "澳大利亚", tz: "Australia/Perth" },
  { name: "奥克兰", en: "Auckland", country: "新西兰", tz: "Pacific/Auckland" },
  { name: "格林尼治标准时间", en: "UTC", country: "", tz: "UTC" },
];

// Full IANA timezone list (populated lazily), used as a fallback when the
// curated CITY_LIST has no match — guarantees any real timezone can be added.
let ALL_TIMEZONES = null;
function getAllTimezones() {
  if (ALL_TIMEZONES) return ALL_TIMEZONES;
  try {
    ALL_TIMEZONES = Intl.supportedValuesOf("timeZone");
  } catch (e) {
    ALL_TIMEZONES = [];
  }
  return ALL_TIMEZONES;
}

function tzToDisplayName(tz) {
  // "America/Argentina/Buenos_Aires" -> "Buenos Aires", "Asia/Hong_Kong" -> "Hong Kong"
  const last = tz.split("/").pop();
  return last.replace(/_/g, " ");
}

function searchCities(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const curated = CITY_LIST.filter(c =>
    c.name.toLowerCase().includes(q) ||
    c.en.toLowerCase().includes(q) ||
    c.country.toLowerCase().includes(q) ||
    c.tz.toLowerCase().includes(q)
  );

  if (curated.length >= 8) return curated.slice(0, 8);

  // Fallback: search the full IANA timezone database by id / city segment,
  // skipping tz ids already represented in curated results.
  const curatedTz = new Set(curated.map(c => c.tz));
  const qNoSpace = q.replace(/\s+/g, "_");
  const fallback = getAllTimezones()
    .filter(tz => !curatedTz.has(tz))
    .filter(tz => tz.toLowerCase().includes(qNoSpace) || tz.toLowerCase().includes(q))
    .slice(0, 8 - curated.length)
    .map(tz => ({ name: tzToDisplayName(tz), en: tz, country: "", tz }));

  return curated.concat(fallback).slice(0, 8);
}
