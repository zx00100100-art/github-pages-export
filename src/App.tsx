"use client";

import { useEffect, useMemo, useState } from "react";
import foodData from "./foods.json";

type Food = {
  id: string;
  name: string;
  standardName: string;
  recordType: string;
  scope: string;
  worldRegion: string;
  country: string;
  chinaRegion: string;
  province: string;
  city: string;
  style: string;
  category: string;
  deliveryCategory: string;
  deliverySubcategory: string;
  availability: string;
  productForm: string;
  deliveryFit: string;
  scene: string;
  street: string;
  flavor: string;
  spice: number;
  light: number;
  minPrice: number;
  maxPrice: number;
  budgetBand: string;
  meals: string[];
  people: string;
  ingredients: string;
  protein: string;
  produce: string;
  cooking: string;
  form: string;
  processing: string;
  vegetarian: string;
  halal: string;
  allergens: string;
  healthGoal: string;
  dietPattern: string;
  smallPortion: string;
  addOns: string;
  bundle: string;
  searchKeywords: string;
  weight: number;
};

type Mode = "all" | "delivery" | "china" | "healthy";
type Tab = "basic" | "delivery" | "region" | "health";
type MobilePickerKey = "deliveryCategory" | "chinaRegion" | "province" | "worldRegion" | "country";

type Filters = {
  search: string;
  category: string;
  meal: string;
  budget: string;
  people: string;
  taste: string;
  deliveryCategory: string;
  productForm: string;
  deliveryFit: string;
  smallPortion: string;
  chinaRegion: string;
  province: string;
  worldRegion: string;
  country: string;
  spice: string;
  light: string;
  health: string;
  diet: string;
};

type HistoryItem = {
  id: string;
  name: string;
  category: string;
  recordType: string;
  time: string;
};

const database = foodData as Food[];

const defaultFilters: Filters = {
  search: "",
  category: "不限",
  meal: "不限",
  budget: "不限",
  people: "不限",
  taste: "不限",
  deliveryCategory: "不限",
  productForm: "不限",
  deliveryFit: "不限",
  smallPortion: "不限",
  chinaRegion: "不限",
  province: "不限",
  worldRegion: "不限",
  country: "不限",
  spice: "不限",
  light: "不限",
  health: "不限",
  diet: "不限",
};

const categoryOptions = ["不限", "米饭快餐", "粉面主食", "地方菜", "小吃路边摊", "火锅烧烤", "世界料理", "清淡健康", "甜品饮品"];
const mealOptions = ["不限", "早餐", "午餐", "晚餐", "夜宵", "加餐"];
const budgetOptions = ["不限", "20元内", "20–40元", "40–80元", "80元以上"];
const peopleOptions = ["不限", "一个人", "两个人", "多人分享"];
const tasteOptions = ["不限", "清淡", "咸鲜", "香辣", "酸辣", "香甜", "炭香"];
const productFormOptions = ["不限", "单品", "单人套餐", "小份餐", "双人套餐", "多人分享餐"];
const deliveryFitOptions = ["不限", "适合配送", "建议尽快食用", "需保温防洒或分装"];
const healthOptions = ["不限", "均衡", "清淡控盐", "高蛋白", "高纤维", "低GI", "植物性", "基础饱腹"];
const dietOptions = ["不限", "素食", "蛋奶素", "鱼素", "清真初筛"];
const spiceOptions = [["不限", "不限"], ["0", "不辣"], ["1", "最多微辣"], ["2", "最多中辣"]];
const lightOptions = [["不限", "不限"], ["2", "清淡"], ["3", "特别清淡"]];
const exclusionOptions = [
  ["辣", "🌶"], ["猪肉", "豚"], ["海鲜", "虾"], ["乳制品", "乳"], ["蛋", "蛋"],
  ["大豆", "豆"], ["麸质", "麦"], ["坚果/芝麻", "果"], ["甜食", "糖"],
];

const featuredDeliveryCategories = [
  "中式快餐", "粉面", "麻辣料理", "鱼类料理", "饺子馄饨", "汉堡炸鸡",
  "披萨意面", "烧烤炸串", "轻食沙拉", "健康餐", "茶饮", "咖啡",
];

const modeContent: Record<Mode, { icon: string; eyebrow: string; title: string; description: string }> = {
  all: { icon: "✦", eyebrow: "NO RULES", title: "随便吃", description: "五千多种可能，交给今天的运气。" },
  delivery: { icon: "↗", eyebrow: "DELIVERY", title: "点外卖", description: "从套餐、小份餐到下午茶，一次选明白。" },
  china: { icon: "中", eyebrow: "LOCAL FLAVOR", title: "吃遍中国", description: "34 个省级地区的地方菜、小吃与路边摊。" },
  healthy: { icon: "叶", eyebrow: "LIGHT & WELL", title: "清淡健康", description: "白粥、馒头、单一蔬菜到均衡健康餐。" },
};

function unique(values: string[]) {
  return Array.from(new Set(values.filter((value) => value && value !== "不适用"))).sort((a, b) => a.localeCompare(b, "zh-CN"));
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

function isDelivery(food: Food) {
  return food.recordType.includes("外卖");
}

function foodEmoji(food: Food) {
  const text = food.name + food.category + food.deliveryCategory + food.ingredients;
  if (/沙拉|蔬菜|轻食|健康/.test(text)) return "🥗";
  if (/面|粉|米线|馄饨/.test(text)) return "🍜";
  if (/粥|汤|炖/.test(text)) return "🥣";
  if (/火锅|干锅|香锅/.test(text)) return "🥘";
  if (/烧烤|串|烤肉/.test(text)) return "🍢";
  if (/饭|米|盖浇|煲仔/.test(text)) return "🍚";
  if (/鸡|鸭|鹅/.test(text)) return "🍗";
  if (/鱼|虾|蟹|海鲜/.test(text)) return "🐟";
  if (/饺|包|馒头|饼/.test(text)) return "🥟";
  if (/甜|糕|蛋糕|冰淇淋/.test(text)) return "🍰";
  if (/茶|咖啡|饮品/.test(text)) return "🥤";
  if (/牛|羊|猪|肉/.test(text)) return "🍖";
  return "🍽️";
}

function foodTone(food: Food) {
  if (food.spice >= 2) return "chili";
  if (food.light >= 3 || /健康|沙拉|蔬菜|水果/.test(food.category + food.deliveryCategory)) return "green";
  if (/粥|汤|炖/.test(food.name + food.category)) return "soup";
  if (/甜|茶饮|咖啡/.test(food.name + food.deliveryCategory)) return "sweet";
  if (/烤|烧|肉/.test(food.name + food.cooking)) return "roast";
  return "neutral";
}

function locationLabel(food: Food) {
  if (food.province && food.province !== "全国") {
    return [food.province, food.city && food.city !== "多地" && food.city !== food.province ? food.city : ""].filter(Boolean).join(" · ");
  }
  if (food.scope === "全球") return [food.country, food.city && food.city !== "多地" ? food.city : ""].filter(Boolean).join(" · ");
  if (isDelivery(food)) return "全国常见外卖";
  return food.country || "多地通用";
}

function priceLabel(food: Food) {
  if (!food.minPrice && !food.maxPrice) return "预算自定";
  if (food.minPrice === food.maxPrice) return `${food.minPrice} 元左右`;
  return `${food.minPrice}–${food.maxPrice} 元`;
}

function reasonFor(food: Food) {
  if (isDelivery(food)) {
    return `${food.productForm}的点餐形态，${food.deliveryFit}。${food.flavor || "口味随商家"}，适合今天少想一点、快点开吃。`;
  }
  if (food.recordType === "基础/健康饮食") {
    return `${food.healthGoal}，${food.cooking}。从一顿极简清淡，到认真搭配的健康餐，都可以是正确答案。`;
  }
  if (/路边摊|夜市|摊点|街头/.test(food.street + food.scene)) {
    return `带着 ${locationLabel(food)} 的烟火气，${food.flavor}。今天就吃一口有地方记忆的。`;
  }
  return `${locationLabel(food)}的${food.style || food.category}，${food.flavor}。不用继续比较，今天让这一口替你结束纠结。`;
}

function matchesCategory(food: Food, selected: string) {
  if (selected === "不限") return true;
  const text = [food.name, food.category, food.deliveryCategory, food.deliverySubcategory, food.style, food.form, food.street].join("/");
  if (selected === "米饭快餐") return /快餐|饭|盖浇|煲仔|便当|小碗菜/.test(text);
  if (selected === "粉面主食") return /粉面|面食|面|粉|米线|饺子|馄饨|包点|饼|主食/.test(text);
  if (selected === "地方菜") return /地方菜|主菜|家常菜/.test(text) && food.recordType !== "全球料理";
  if (selected === "小吃路边摊") return /小吃|路边摊|夜市|摊点|街头|熟食|卤味/.test(text);
  if (selected === "火锅烧烤") return /火锅|烧烤|烤肉|串|香锅|干锅|麻辣烫|冒菜/.test(text);
  if (selected === "世界料理") return food.recordType === "全球料理" || /日韩|东南亚|披萨|意面|汉堡/.test(text);
  if (selected === "清淡健康") return food.recordType === "基础/健康饮食" || /健康|轻食|沙拉|清淡/.test(text);
  if (selected === "甜品饮品") return /甜|饮品|茶饮|咖啡|水果|酸奶|烘焙/.test(text);
  return true;
}

function matchesBudget(food: Food, selected: string) {
  if (selected === "不限") return true;
  if (selected === "20元内") return food.minPrice <= 20;
  if (selected === "20–40元") return food.minPrice <= 40 && food.maxPrice >= 20;
  if (selected === "40–80元") return food.minPrice <= 80 && food.maxPrice >= 40;
  return food.maxPrice >= 80;
}

function matchesPeople(food: Food, selected: string) {
  if (selected === "不限") return true;
  const text = food.people + food.productForm + food.form;
  if (selected === "一个人") return /1人|单人|单品|小份/.test(text) && !/多人/.test(text);
  if (selected === "两个人") return /2人|双人|1-2人|2-4人/.test(text);
  return /多人|分享|3-5人|4-6人|聚餐/.test(text);
}

function matchesTaste(food: Food, selected: string) {
  if (selected === "不限") return true;
  const text = food.flavor + food.name + food.cooking;
  if (selected === "清淡") return food.light >= 2 || /清淡|清鲜|原味/.test(text);
  if (selected === "咸鲜") return /咸|鲜/.test(text);
  if (selected === "香辣") return food.spice >= 2 || /香辣|麻辣|辛香/.test(text);
  if (selected === "酸辣") return /酸辣/.test(text);
  if (selected === "香甜") return /甜/.test(text);
  if (selected === "炭香") return /炭|烤|烟熏/.test(text);
  return true;
}

function matchesHealth(food: Food, selected: string) {
  if (selected === "不限") return true;
  const text = food.healthGoal + food.dietPattern + food.category + food.protein + food.produce;
  if (selected === "均衡") return /均衡|健康碗|轻食|食物多样/.test(text);
  if (selected === "清淡控盐") return food.light >= 3 || /清淡|低盐|控盐/.test(text);
  if (selected === "高蛋白") return /高蛋白|补充蛋白|蛋白/.test(text);
  if (selected === "高纤维") return /高纤维|全谷|豆类|蔬菜/.test(text);
  if (selected === "低GI") return /低GI/.test(text);
  if (selected === "植物性") return /植物|素食|豆类/.test(text);
  if (selected === "基础饱腹") return /基础饱腹|基础主食|根茎/.test(text);
  return true;
}

function matchesDiet(food: Food, selected: string) {
  if (selected === "不限") return true;
  const text = food.vegetarian + food.dietPattern + food.ingredients + food.protein;
  if (selected === "素食" || selected === "蛋奶素") return /通常可|蛋奶素|可调整/.test(food.vegetarian) && !/鱼|禽|畜肉|海鲜/.test(food.protein);
  if (selected === "鱼素") return /鱼素/.test(text) || (/鱼|贝/.test(food.protein) && !/禽|畜肉/.test(food.protein));
  if (selected === "清真初筛") return !/通常不适合|猪肉|猪/.test(food.halal + food.ingredients + food.name);
  return true;
}

function violatesExclusion(food: Food, exclusion: string) {
  const text = [food.name, food.ingredients, food.allergens, food.flavor, food.category, food.deliveryCategory].join("/");
  if (exclusion === "辣") return food.spice > 0 || /辣/.test(text);
  if (exclusion === "猪肉") return /猪|培根|火腿|腊肉|香肠|红肠/.test(text);
  if (exclusion === "海鲜") return /鱼|虾|蟹|贝|海鲜|三文鱼|鳕鱼|金枪鱼/.test(text);
  if (exclusion === "乳制品") return /乳|奶|奶酪|酸奶/.test(text);
  if (exclusion === "蛋") return /蛋/.test(text);
  if (exclusion === "大豆") return /大豆|豆腐|豆干|豆皮|毛豆|天贝|纳豆/.test(text);
  if (exclusion === "麸质") return /麸质|小麦|大麦|面粉/.test(text);
  if (exclusion === "坚果/芝麻") return /坚果|花生|芝麻|杏仁|核桃|腰果/.test(text);
  if (exclusion === "甜食") return /香甜|甜品|甜点|糖|蛋糕|冰淇淋/.test(text);
  return false;
}

function weightedPick(items: Food[], favoriteIds: string[]) {
  const weighted = items.map((food) => ({ food, weight: Math.max(0.2, food.weight || 1) * (favoriteIds.includes(food.id) ? 1.08 : 1) }));
  const total = weighted.reduce((sum, item) => sum + item.weight, 0);
  let cursor = Math.random() * total;
  for (const item of weighted) {
    cursor -= item.weight;
    if (cursor <= 0) return item.food;
  }
  return weighted[weighted.length - 1].food;
}

function nowLabel() {
  return new Intl.DateTimeFormat("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date());
}

export default function Home() {
  const [mode, setMode] = useState<Mode>("all");
  const [tab, setTab] = useState<Tab>("basic");
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [exclusions, setExclusions] = useState<string[]>([]);
  const [result, setResult] = useState<Food | null>(null);
  const [rolling, setRolling] = useState(false);
  const [message, setMessage] = useState("先说不想吃什么，剩下的交给我们。");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [drawer, setDrawer] = useState<"history" | "favorites" | null>(null);
  const [toast, setToast] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [mobileFilters, setMobileFilters] = useState(false);
  const [openMobilePicker, setOpenMobilePicker] = useState<MobilePickerKey | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFavorites(readStorage("wte3-favorites", []));
      setHistory(readStorage("wte3-history", []));
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem("wte3-favorites", JSON.stringify(favorites));
    window.localStorage.setItem("wte3-history", JSON.stringify(history));
  }, [favorites, history, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const deliveryCategories = useMemo(() => unique(database.filter(isDelivery).map((food) => food.deliveryCategory)), []);
  const chinaRegions = useMemo(() => unique(database.filter((food) => food.province && food.province !== "全国").map((food) => food.chinaRegion)), []);
  const provinces = useMemo(() => unique(database.filter((food) => filters.chinaRegion === "不限" || food.chinaRegion === filters.chinaRegion).map((food) => food.province)), [filters.chinaRegion]);
  const worldRegions = useMemo(() => unique(database.filter((food) => food.scope === "全球").map((food) => food.worldRegion)), []);
  const countries = useMemo(() => unique(database.filter((food) => food.scope === "全球" && (filters.worldRegion === "不限" || food.worldRegion === filters.worldRegion)).map((food) => food.country)), [filters.worldRegion]);
  const favoriteFoods = useMemo(() => database.filter((food) => favorites.includes(food.id)), [favorites]);

  const matchingFoods = useMemo(() => database.filter((food) => {
    if (mode === "delivery" && !isDelivery(food)) return false;
    if (mode === "china" && !(food.scope === "中国" || food.province && food.province !== "全国")) return false;
    if (mode === "healthy" && !(food.recordType === "基础/健康饮食" || /健康|轻食|沙拉/.test(food.category + food.deliveryCategory + food.healthGoal))) return false;
    if (mode === "healthy" && food.spice > 1) return false;
    if (exclusions.some((item) => violatesExclusion(food, item))) return false;
    if (!matchesDiet(food, filters.diet)) return false;
    if (filters.search && ![food.name, food.standardName, food.style, food.searchKeywords, food.ingredients].join("/").toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (!matchesCategory(food, filters.category)) return false;
    if (filters.meal !== "不限" && !food.meals.includes(filters.meal) && !(filters.meal === "加餐" && /加餐|下午茶/.test(food.scene))) return false;
    if (!matchesBudget(food, filters.budget)) return false;
    if (!matchesPeople(food, filters.people)) return false;
    if (!matchesTaste(food, filters.taste)) return false;
    if (filters.deliveryCategory !== "不限" && food.deliveryCategory !== filters.deliveryCategory) return false;
    if (filters.productForm !== "不限" && food.productForm !== filters.productForm) return false;
    if (filters.deliveryFit !== "不限" && food.deliveryFit !== filters.deliveryFit) return false;
    if (filters.smallPortion !== "不限" && food.smallPortion !== filters.smallPortion) return false;
    if (filters.chinaRegion !== "不限" && food.chinaRegion !== filters.chinaRegion) return false;
    if (filters.province !== "不限" && food.province !== filters.province) return false;
    if (filters.worldRegion !== "不限" && food.worldRegion !== filters.worldRegion) return false;
    if (filters.country !== "不限" && food.country !== filters.country) return false;
    if (filters.spice !== "不限" && food.spice > Number(filters.spice)) return false;
    if (filters.light !== "不限" && food.light < Number(filters.light)) return false;
    if (!matchesHealth(food, filters.health)) return false;
    return true;
  }), [mode, exclusions, filters]);

  const activeLabels = useMemo(() => {
    const values = Object.values(filters).filter((value) => value && value !== "不限");
    return values.concat(exclusions.map((item) => `不吃${item}`)).slice(0, 8);
  }, [filters, exclusions]);

  const regionCounts = useMemo(() => Object.fromEntries(chinaRegions.map((region) => [region, database.filter((food) => food.chinaRegion === region).length])), [chinaRegions]);
  const deliveryCounts = useMemo(() => Object.fromEntries(featuredDeliveryCategories.map((category) => [category, database.filter((food) => food.deliveryCategory === category).length])), []);
  const modeCounts = useMemo(() => ({
    all: database.length,
    delivery: database.filter(isDelivery).length,
    china: database.filter((food) => food.province && food.province !== "全国").length,
    healthy: database.filter((food) => food.spice <= 1 && (food.recordType === "基础/健康饮食" || /健康|轻食|沙拉/.test(food.category + food.deliveryCategory + food.healthGoal))).length,
  }), []);

  function setFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function selectMode(nextMode: Mode, shouldScroll = true) {
    setMode(nextMode);
    setResult(null);
    setMobileFilters(false);
    setOpenMobilePicker(null);
    setMessage(nextMode === "delivery" ? "正在外卖池里替你缩小范围。" : nextMode === "china" ? "从中国地方风味里选一个今天。" : nextMode === "healthy" ? "今天吃得清淡、舒服一点。" : "所有可能都已打开。" );
    if (shouldScroll) window.setTimeout(() => document.querySelector("#decision")?.scrollIntoView({ behavior: "smooth", block: "start" }), 20);
  }

  function resetAll() {
    setMode("all");
    setFilters(defaultFilters);
    setExclusions([]);
    setResult(null);
    setOpenMobilePicker(null);
    setMessage("条件已清空，5,194 种可能重新打开。");
  }

  function rollFrom(candidates: Food[]) {
    if (rolling) return;
    if (!candidates.length) {
      setResult(null);
      setMessage("条件太严格了，没有匹配结果。放宽一项试试。");
      return;
    }
    setRolling(true);
    setMessage(`正在从 ${candidates.length.toLocaleString("zh-CN")} 个答案里替你决定……`);
    const recentIds = new Set(history.slice(0, 12).map((item) => item.id));
    let source = candidates.filter((food) => !recentIds.has(food.id) && food.id !== result?.id);
    if (source.length < Math.min(10, candidates.length)) source = candidates.filter((food) => food.id !== result?.id);
    if (!source.length) source = candidates;
    let frame = 0;
    const timer = window.setInterval(() => {
      setResult(source[Math.floor(Math.random() * source.length)]);
      frame += 1;
      if (frame >= 9) {
        window.clearInterval(timer);
        const winner = weightedPick(source, favorites);
        setResult(winner);
        setMessage("别再想了。今天吃这个。");
        setRolling(false);
      }
    }, 72);
  }

  function chooseAndReveal() {
    setMobileFilters(false);
    setOpenMobilePicker(null);
    rollFrom(matchingFoods);
    window.setTimeout(() => document.querySelector("#decision")?.scrollIntoView({ behavior: "smooth", block: "start" }), 20);
  }

  function surpriseMe() {
    setMode("all");
    setFilters(defaultFilters);
    setExclusions([]);
    window.setTimeout(() => {
      document.querySelector("#decision")?.scrollIntoView({ behavior: "smooth", block: "start" });
      rollFrom(database);
    }, 20);
  }

  function acceptResult() {
    if (!result) return;
    setHistory((current) => [{ id: result.id, name: result.name, category: result.deliverySubcategory !== "不适用" ? result.deliverySubcategory : result.category, recordType: result.recordType, time: nowLabel() }, ...current.filter((item) => item.id !== result.id)].slice(0, 30));
    setToast("已记下：今天就吃它");
  }

  function toggleFavorite() {
    if (!result) return;
    setFavorites((current) => current.includes(result.id) ? current.filter((id) => id !== result.id) : current.concat(result.id));
    setToast(favorites.includes(result.id) ? "已取消喜欢" : "已加入喜欢");
  }

  async function copyForDelivery() {
    if (!result) return;
    const text = result.standardName || result.name;
    let copied = false;
    setToast("正在复制名称……");
    try {
      if (navigator.clipboard?.writeText) {
        copied = await Promise.race([
          navigator.clipboard.writeText(text).then(() => true).catch(() => false),
          new Promise<boolean>((resolve) => window.setTimeout(() => resolve(false), 280)),
        ]);
      }
    } catch { /* 使用兼容复制方式 */ }
    if (!copied) {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand("copy");
        textarea.remove();
      } catch { copied = false; }
    }
    setToast(copied ? "名称已复制，去外卖平台搜索吧" : "复制失败，请长按食物名称复制");
  }

  function chooseRegion(region: string) {
    setMode("china");
    setFilters({ ...defaultFilters, chinaRegion: region });
    setTab("region");
    setResult(null);
    document.querySelector("#decision")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function chooseDeliveryCategory(category: string) {
    setMode("delivery");
    setFilters({ ...defaultFilters, deliveryCategory: category });
    setTab("delivery");
    setResult(null);
    document.querySelector("#decision")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function chips(label: string, key: keyof Filters, options: string[]) {
    return (
      <div className="filter-group">
        <div className="filter-label">{label}</div>
        <div className="chip-row">
          {options.map((value) => <button className={`chip ${filters[key] === value ? "active" : ""}`} type="button" key={value} onClick={() => setFilter(key, value)}>{value}</button>)}
        </div>
      </div>
    );
  }

  function pairedChips(label: string, key: keyof Filters, options: string[][]) {
    return (
      <div className="filter-group">
        <div className="filter-label">{label}</div>
        <div className="chip-row">
          {options.map(([value, text]) => <button className={`chip ${filters[key] === value ? "active" : ""}`} type="button" key={value} onClick={() => setFilter(key, value)}>{text}</button>)}
        </div>
      </div>
    );
  }

  function mobileScrollPicker(label: string, key: MobilePickerKey, options: string[], onChoose?: (value: string) => void) {
    const values = ["不限", ...options.filter((value) => value !== "不限")];
    const isOpen = openMobilePicker === key;
    return (
      <div className={`mobile-scroll-picker ${isOpen ? "open" : ""}`}>
        <button className="mobile-picker-toggle" type="button" aria-expanded={isOpen} onClick={() => setOpenMobilePicker(isOpen ? null : key)}>
          <span><small>{label}</small><b>{filters[key]}</b></span><i>⌄</i>
        </button>
        {isOpen && <div className="mobile-picker-options" role="listbox" aria-label={label}>
          {values.map((value) => (
            <button className={filters[key] === value ? "active" : ""} type="button" role="option" aria-selected={filters[key] === value} key={value} onClick={() => {
              if (onChoose) onChoose(value);
              else setFilter(key, value);
              setOpenMobilePicker(null);
            }}><span>{value}</span><i>{filters[key] === value ? "✓" : ""}</i></button>
          ))}
        </div>}
      </div>
    );
  }

  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="今天吃什么首页"><span className="brand-mark">吃</span><span>今天吃什么</span></a>
        <nav className="top-nav" aria-label="主导航">
          <a href="#decision">现在决定</a><a href="#china-map">吃遍中国</a><a href="#delivery-grid">外卖分类</a>
        </nav>
        <div className="top-actions">
          <button type="button" onClick={() => setDrawer("history")}>最近 <b>{history.length}</b></button>
          <button type="button" onClick={() => setDrawer("favorites")}>喜欢 <b>{favorites.length}</b></button>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <span className="eyebrow"><i />5,194 DISHES · ONE ANSWER</span>
          <h1>别纠结了。<br />今天吃<em>这个。</em></h1>
          <p>从地方小吃、外卖套餐、世界料理，到一碗白粥。你只管说不想吃什么，剩下的交给我们。</p>
          <div className="hero-actions">
            <button className="primary-action" type="button" onClick={surpriseMe}>现在替我选 <span>↗</span></button>
            <a href="#modes">先选一个方向</a>
          </div>
          <div className="hero-stats" aria-label="数据库覆盖情况">
            <div><b>5,194</b><span>食物答案</span></div>
            <div><b>2,809</b><span>外卖选择</span></div>
            <div><b>34</b><span>省级地区</span></div>
            <div><b>82</b><span>国家 / 地区</span></div>
          </div>
        </div>
        <div className="hero-visual" aria-label="热气腾腾的一桌食物">
          <div className="hero-photo" />
          <div className="database-stamp"><span>FOOD DATABASE</span><b>5,194</b><small>更新至 V3</small></div>
          <div className="hero-note"><span>今天的答案</span><b>可能是热汤面，<br />也可能只是一只馒头。</b></div>
          <div className="hero-scribble" aria-hidden="true">随便吃点<br /><i>也要认真选</i></div>
        </div>
      </section>

      <section className="mode-section" id="modes">
        <div className="section-heading compact-heading">
          <div><span className="section-kicker">CHOOSE A MOOD</span><h2>先选今天的心情。</h2></div>
          <p>不用填写一张问卷。选一个方向，再留几个边界就够了。</p>
        </div>
        <div className="mode-grid">
          {(Object.keys(modeContent) as Mode[]).map((key, index) => {
            const item = modeContent[key];
            return (
              <button className={`mode-card mode-${key} ${mode === key ? "selected" : ""}`} type="button" key={key} onClick={() => selectMode(key)}>
                <span className="mode-index">0{index + 1}</span><span className="mode-icon">{item.icon}</span>
                <small>{item.eyebrow}</small><h3>{item.title}</h3><p>{item.description}</p><i>开始选择 ↗</i>
              </button>
            );
          })}
        </div>
      </section>

      <section className="decision-section" id="decision">
        <div className="workspace-heading">
          <div><span className="section-kicker">DECISION STUDIO</span><h2>把不想要的排除，<br />答案就会出现。</h2></div>
          <div className="mode-pill"><span>{modeContent[mode].icon}</span><div><small>当前模式</small><b>{modeContent[mode].title}</b></div><button type="button" onClick={resetAll}>重置</button></div>
        </div>

        <div className="mobile-decision-intro">
          <div><span>今天想怎么选？</span><b>先选模式，需要时再加条件。</b></div>
          <button type="button" onClick={resetAll}>清空</button>
        </div>
        <div className="mobile-mode-strip" aria-label="快速选择模式">
          {(Object.keys(modeContent) as Mode[]).map((key) => (
            <button className={mode === key ? "active" : ""} type="button" key={key} onClick={() => selectMode(key, false)}>
              <span>{modeContent[key].icon}</span><div><b>{modeContent[key].title}</b><small>{modeCounts[key].toLocaleString("zh-CN")} 个</small></div>
            </button>
          ))}
        </div>

        {mobileFilters && <button className="mobile-backdrop" type="button" aria-label="关闭筛选" onClick={() => { setMobileFilters(false); setOpenMobilePicker(null); }} />}
        <div className="decision-grid">
          <aside className={`filter-console ${mobileFilters ? "mobile-open" : ""}`}>
            <div className="console-head">
              <div><span>YOUR BOUNDARIES</span><h3>今天的选择边界</h3></div>
              <button className="mobile-filter-close" type="button" onClick={() => { setMobileFilters(false); setOpenMobilePicker(null); }} aria-label="关闭筛选">×</button>
            </div>
            <div className="filter-tabs" role="tablist" aria-label="筛选条件">
              <button className={tab === "basic" ? "active" : ""} type="button" onClick={() => { setTab("basic"); setOpenMobilePicker(null); }}><span>01</span>基本</button>
              <button className={tab === "delivery" ? "active" : ""} type="button" onClick={() => { setTab("delivery"); setOpenMobilePicker(null); }}><span>02</span>外卖</button>
              <button className={tab === "region" ? "active" : ""} type="button" onClick={() => { setTab("region"); setOpenMobilePicker(null); }}><span>03</span>地域</button>
              <button className={tab === "health" ? "active" : ""} type="button" onClick={() => { setTab("health"); setOpenMobilePicker(null); }}><span>04</span>健康与忌口</button>
            </div>
            <div className="mobile-filter-status"><span className="live-dot" /><b>{matchingFoods.length.toLocaleString("zh-CN")}</b><span>个匹配答案</span><i>{activeLabels.length} 个条件</i></div>

            <div className="tab-content" role="tabpanel">
              {tab === "basic" && <>
                <label className="search-box"><span>⌕</span><input value={filters.search} onChange={(event) => setFilter("search", event.target.value)} placeholder="搜索食物、菜系或食材，例如：馒头" /></label>
                {chips("想吃哪一类", "category", categoryOptions)}
                {chips("现在吃", "meal", mealOptions)}
                {chips("预算", "budget", budgetOptions)}
                {chips("几个人", "people", peopleOptions)}
                {chips("今天想要的味道", "taste", tasteOptions)}
              </>}

              {tab === "delivery" && <>
                <div className="delivery-note"><span>外</span><div><b>2,809 个外卖商品答案</b><p>按常见品类与商品形式建模，不代表某个平台或商家此刻一定在售。</p></div></div>
                <label className="select-field desktop-select-field"><span>外卖一级品类</span><select value={filters.deliveryCategory} onChange={(event) => setFilter("deliveryCategory", event.target.value)}><option>不限</option>{deliveryCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
                {mobileScrollPicker("外卖一级品类", "deliveryCategory", deliveryCategories)}
                {chips("外卖商品形式", "productForm", productFormOptions)}
                {chips("配送适配", "deliveryFit", deliveryFitOptions)}
                {chips("需要小份菜吗", "smallPortion", ["不限", "是", "否", "视商家而定"])}
              </>}

              {tab === "region" && <>
                <div className="select-grid desktop-select-grid">
                  <label className="select-field"><span>中国大区</span><select value={filters.chinaRegion} onChange={(event) => { setFilter("chinaRegion", event.target.value); setFilter("province", "不限"); }}><option>不限</option>{chinaRegions.map((item) => <option key={item}>{item}</option>)}</select></label>
                  <label className="select-field"><span>省级地区</span><select value={filters.province} onChange={(event) => setFilter("province", event.target.value)}><option>不限</option>{provinces.map((item) => <option key={item}>{item}</option>)}</select></label>
                  <label className="select-field"><span>世界大区</span><select value={filters.worldRegion} onChange={(event) => { setFilter("worldRegion", event.target.value); setFilter("country", "不限"); }}><option>不限</option>{worldRegions.map((item) => <option key={item}>{item}</option>)}</select></label>
                  <label className="select-field"><span>国家 / 地区</span><select value={filters.country} onChange={(event) => setFilter("country", event.target.value)}><option>不限</option>{countries.map((item) => <option key={item}>{item}</option>)}</select></label>
                </div>
                <div className="mobile-region-pickers">
                  {mobileScrollPicker("中国大区", "chinaRegion", chinaRegions, (value) => { setFilter("chinaRegion", value); setFilter("province", "不限"); })}
                  {mobileScrollPicker("省级地区", "province", provinces)}
                  {mobileScrollPicker("世界大区", "worldRegion", worldRegions, (value) => { setFilter("worldRegion", value); setFilter("country", "不限"); })}
                  {mobileScrollPicker("国家 / 地区", "country", countries)}
                </div>
                <div className="region-note"><b>关于地域标签</b><p>表示代表性消费地或常见关联地，不把它当作唯一原产地认定；正式产品仍应逐条复核。</p></div>
              </>}

              {tab === "health" && <>
                {chips("健康方向", "health", healthOptions)}
                {pairedChips("清淡程度", "light", lightOptions)}
                {pairedChips("最高辣度", "spice", spiceOptions)}
                {chips("饮食偏好", "diet", dietOptions)}
                <div className="restriction-head"><b>不想吃或需要避开</b><small>可多选 · 硬条件优先</small></div>
                <div className="restriction-grid">
                  {exclusionOptions.map(([name, icon]) => <button className={exclusions.includes(name) ? "active" : ""} type="button" key={name} onClick={() => setExclusions((current) => current.includes(name) ? current.filter((item) => item !== name) : current.concat(name))}><span>{icon}</span><b>{name}</b></button>)}
                </div>
                <div className="health-warning"><b>需要再次确认</b><p>过敏、清真和健康标签只做初筛；点餐前仍要向商家确认配方、认证和交叉接触。</p></div>
              </>}
            </div>

            <div className="filter-summary"><div><span className="live-dot" /><b>当前匹配</b><strong>{matchingFoods.length.toLocaleString("zh-CN")}</strong><small>个答案</small></div><button type="button" onClick={resetAll}>清空条件</button></div>
            {activeLabels.length > 0 && <div className="active-labels">{activeLabels.map((label) => <span key={label}>{label}</span>)}</div>}
            <button className={`draw-button ${rolling ? "rolling" : ""}`} type="button" disabled={rolling} onClick={chooseAndReveal}><span>{rolling ? "正在替你选……" : result ? "换一个答案" : "帮我决定今天吃什么"}</span><i>↗</i></button>
          </aside>

          <section className="result-pane" aria-live="polite">
            <div className="result-head"><div><span>YOUR ANSWER</span><h3>今天就吃这个。</h3></div><p>{message}</p></div>
            {!result ? (
              <div className="empty-result">
                <div className="empty-visual"><span>?</span><i /><i /><b>CLICK TO DECIDE</b></div>
                <div className="empty-copy"><small>答案还藏在</small><strong>{matchingFoods.length.toLocaleString("zh-CN")}</strong><h4>种可能里。</h4><p>你不需要把每一种都想清楚。设置边界，然后按一下。</p></div>
                <div className="empty-foot"><span>近期不重复</span><span>忌口先排除</span><span>本机记住喜欢</span></div>
              </div>
            ) : (
              <article className={`result-card tone-${foodTone(result)} ${rolling ? "is-shuffling" : ""}`}>
                <div className="food-visual">
                  <div className="food-orbit orbit-a" /><div className="food-orbit orbit-b" />
                  <span className="food-emoji" aria-hidden="true">{foodEmoji(result)}</span>
                  <span className="pool-label">{isDelivery(result) ? "外卖选择池" : result.recordType === "全球料理" ? "世界料理池" : result.recordType === "基础/健康饮食" ? "清淡健康池" : "中国地方风味池"}</span>
                </div>
                <div className="food-content">
                  <div className="result-badges"><span>{result.recordType}</span>{isDelivery(result) && <span className="delivery-badge">可用于外卖搜索</span>}</div>
                  <div className="result-location">{locationLabel(result)}<i />{priceLabel(result)}</div>
                  <h4>{result.name}</h4>
                  <p className="result-reason">{reasonFor(result)}</p>
                  <div className="fact-grid">
                    <div><small>类别</small><b>{isDelivery(result) ? result.deliverySubcategory : result.category}</b></div>
                    <div><small>商品形式</small><b>{isDelivery(result) ? result.productForm : result.form}</b></div>
                    <div><small>配送 / 做法</small><b>{isDelivery(result) ? result.deliveryFit : result.cooking}</b></div>
                    <div><small>口味</small><b>{result.flavor || "随配方而定"}</b></div>
                    <div><small>适合人数</small><b>{result.people || "人数灵活"}</b></div>
                    <div><small>餐次</small><b>{result.meals.slice(0, 2).join(" / ") || "不限"}</b></div>
                  </div>
                  <div className="result-tags">{[result.healthGoal, result.dietPattern, result.smallPortion === "是" ? "可选小份" : "", result.addOns === "是" ? "可加料" : ""].filter(Boolean).slice(0, 4).map((item) => <span key={item}>{item}</span>)}</div>
                  <details className="result-more">
                    <summary><span><b>查看完整信息</b><small>食材、健康、忌口与配送</small></span><i>＋</i></summary>
                    <div className="detail-grid">
                      <div><small>主要食材</small><b>{result.ingredients || "配方随商家而定"}</b></div>
                      <div><small>蛋白来源</small><b>{result.protein || "未明确"}</b></div>
                      <div><small>蔬果属性</small><b>{result.produce || "未明确"}</b></div>
                      <div><small>常见场景</small><b>{result.scene || "日常用餐"}</b></div>
                      <div><small>素食 / 清真</small><b>{result.vegetarian || "需确认"} · {result.halal || "需确认"}</b></div>
                      <div><small>常见过敏原</small><b>{result.allergens || "点餐前确认"}</b></div>
                      <div><small>烹饪 / 加工</small><b>{result.cooking || "做法不一"} · {result.processing || "程度不一"}</b></div>
                      <div><small>配送与可得性</small><b>{isDelivery(result) ? `${result.deliveryFit} · ${result.availability}` : "非外卖商品记录，可复制名称搜索"}</b></div>
                    </div>
                  </details>
                  <div className="result-actions">
                    <button className="accept-button" type="button" onClick={acceptResult}>✓ 就吃这个</button>
                    <button className={`favorite-button ${favorites.includes(result.id) ? "saved" : ""}`} type="button" onClick={toggleFavorite}>{favorites.includes(result.id) ? "♥ 已喜欢" : "♡ 喜欢"}</button>
                    <button type="button" onClick={() => rollFrom(matchingFoods)}>换一个</button>
                    <button className="copy-button" type="button" onClick={copyForDelivery}>复制名称去外卖平台搜索</button>
                  </div>
                  <p className="result-caution">外卖信息为品类与商品形式建模，并非实时商家菜单；健康与饮食标签仅作初筛。</p>
                </div>
              </article>
            )}
          </section>
        </div>
      </section>

      <section className="china-section" id="china-map">
        <div className="section-heading">
          <div><span className="section-kicker">EAT ACROSS CHINA</span><h2>从一张暖食地图，<br />吃遍中国。</h2></div>
          <p>每个省级地区至少整理 30 个基础地方食物，再扩展成适合一人食、小份菜和分享餐的外卖形态。</p>
        </div>
        <div className="region-board">
          {chinaRegions.map((region, index) => <button className={`region-card region-${index + 1}`} type="button" key={region} onClick={() => chooseRegion(region)}><span>0{index + 1}</span><small>CHINA REGION</small><h3>{region}</h3><p>{regionCounts[region].toLocaleString("zh-CN")} 个地方与外卖答案</p><i>去这里吃 ↗</i></button>)}
        </div>
        <div className="province-marquee" aria-label="覆盖省级地区"><span>北京</span><span>广东</span><span>四川</span><span>云南</span><span>新疆</span><span>台湾</span><span>香港</span><span>澳门</span><b>等 34 个省级地区</b></div>
      </section>

      <section className="delivery-section" id="delivery-grid">
        <div className="section-heading delivery-heading">
          <div><span className="section-kicker">DELIVERY SELECTOR</span><h2>想点外卖？<br />先决定吃哪一类。</h2></div>
          <div className="delivery-stat"><b>2,809</b><span>个外卖餐食答案</span><small>30 个一级品类 · 非实时菜单</small></div>
        </div>
        <div className="delivery-category-grid">
          {featuredDeliveryCategories.map((category, index) => <button type="button" key={category} onClick={() => chooseDeliveryCategory(category)}><span>{String(index + 1).padStart(2, "0")}</span><div><b>{category}</b><small>{deliveryCounts[category] || 0} 个答案</small></div><i>↗</i></button>)}
        </div>
      </section>

      <section className="method-section">
        <div className="method-intro"><span className="section-kicker">SMART RANDOM</span><h2>随机，但不是<br />毫无章法。</h2><p>真正好用的随机，不是扔骰子，而是先尊重你的边界。</p></div>
        <div className="method-list">
          <article><span>01</span><div><h3>硬条件先排除</h3><p>忌口、饮食偏好与过敏原优先过滤，再进入随机池。</p></div></article>
          <article><span>02</span><div><h3>近期结果不重复</h3><p>避开刚确认过的答案，也尽量切换品类与风格。</p></div></article>
          <article><span>03</span><div><h3>说明为什么适合</h3><p>结果卡同时给出地域、预算、商品形式、配送和健康提示。</p></div></article>
        </div>
      </section>

      <footer>
        <div className="brand footer-brand"><span className="brand-mark">吃</span><span>今天吃什么</span></div>
        <p>看起来像一本温暖的美食杂志，用起来像一个聪明的选餐工具。</p>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>回到顶部 ↑</button>
      </footer>

      <div className="mobile-action-bar">
        <button type="button" onClick={() => setMobileFilters(true)}><span>筛选</span><b>{activeLabels.length}</b></button>
        <button className="mobile-decide" type="button" disabled={rolling} onClick={chooseAndReveal}><span>{rolling ? "正在替你选…" : result ? "换一个答案" : "帮我决定"}</span><small>{matchingFoods.length.toLocaleString("zh-CN")} 个可选</small></button>
      </div>

      {drawer && <div className="drawer-overlay" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setDrawer(null); }}>
        <aside className="drawer" role="dialog" aria-modal="true" aria-label="我的食物记录">
          <div className="drawer-head"><div><span>MY FOOD LIST</span><h2>{drawer === "history" ? "最近确认" : "喜欢的答案"}</h2></div><button type="button" onClick={() => setDrawer(null)} aria-label="关闭">×</button></div>
          <div className="drawer-tabs"><button className={drawer === "history" ? "active" : ""} type="button" onClick={() => setDrawer("history")}>最近</button><button className={drawer === "favorites" ? "active" : ""} type="button" onClick={() => setDrawer("favorites")}>喜欢</button></div>
          {drawer === "history" ? <div className="record-list">{history.length ? history.map((item) => <div className="record-item" key={item.id + item.time}><span>{foodEmoji(database.find((food) => food.id === item.id) || database[0])}</span><div><b>{item.name}</b><small>{item.category} · {item.time}</small></div></div>) : <div className="drawer-empty">还没有确认过任何结果。<br />第一次决定，就从今天开始。</div>}{history.length > 0 && <button className="clear-records" type="button" onClick={() => setHistory([])}>清空最近记录</button>}</div>
          : <div className="record-list">{favoriteFoods.length ? favoriteFoods.map((food) => <div className="record-item" key={food.id}><span>{foodEmoji(food)}</span><div><b>{food.name}</b><small>{food.category} · {locationLabel(food)}</small></div><button type="button" onClick={() => setFavorites((current) => current.filter((id) => id !== food.id))}>移除</button></div>) : <div className="drawer-empty">还没有喜欢的食物。<br />抽到心动答案时，点一下“喜欢”。</div>}</div>}
        </aside>
      </div>}

      {toast && <div className="toast" role="status">✓ {toast}</div>}
    </main>
  );
}
