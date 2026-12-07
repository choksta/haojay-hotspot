// 英文版用的行业词：类别、标签、主题和公司的英文名。键是 taxonomy.ts、topics.json 里的中文写法或 key；
// 换行业时和它们一起改。网页英文页和英文的公开接口都读这里，没写到的词照原样显示；tests/industry-english.standalone.test.ts 检查都写到了。
// 好机友适配（2026-12-08）：分类 key / 主题 slug 全部换成数码科技口径。
import type { CATEGORIES } from "./taxonomy.ts";

type CategoryKey = (typeof CATEGORIES)[number]["key"];

/** 类别：筛选标签、分类 RSS 标题、日报栏目。 */
export const CATEGORY_EN: Record<CategoryKey, { label: string; feedLabel: string; section: string }> = {
  phone: { label: "Phones", feedLabel: "Phones & new devices", section: "Phone launches & reviews" },
  auto: { label: "Autos", feedLabel: "Cars & mobility", section: "Cars & mobility" },
  os: { label: "OS & Apps", feedLabel: "OS & software", section: "OS & software" },
  home: { label: "Gadgets", feedLabel: "Home & digital", section: "Home & digital" },
  ai: { label: "AI", feedLabel: "AI & smart", section: "AI & smart" },
  industry: { label: "Industry", feedLabel: "Industry & data", section: "Industry & data" },
  opinion: { label: "Observations", feedLabel: "Trends & views", section: "Trends & views" },
};

/** 标签（含 TAG_DISPLAY 里给读者看的短词）。 */
export const TAG_EN: Record<string, string> = {
  新机发布: "New phones", 新品评测: "Reviews", 爆料前瞻: "Rumors & leaks", 系统更新: "OS updates",
  App动态: "App changes", 技巧教程: "How-tos & tips", 新车发布: "New cars", 汽车评测: "Car reviews",
  销量数据: "Sales data", 数据: "Data", 供应链: "Supply chain", 政策国标: "Policy & standards", 政策: "Policy", 专利诉讼: "Patents & lawsuits",
  家电评测: "Appliance reviews", 充电配件: "Charging", 影像器材: "Cameras & imaging", AI产品: "AI products",
  互联网现象: "Trends", 现象: "Trends", 选购指南: "Buying guides", 行业动态: "Industry",
  大佬观点: "Opinion", 其他: "Other",
  手机: "Phones", 折叠屏: "Foldables", 汽车: "Cars", 新能源: "EV", 智驾: "ADAS", 操作系统: "OS",
  AI: "AI", 大模型: "Foundation models", Agent: "Agents", 芯片: "Chips", 影像: "Imaging", 相机: "Cameras",
  家电: "Appliances", 清洁电器: "Cleaning appliances", 穿戴: "Wearables", 平板: "Tablets",
  充电: "Charging", 快充: "Fast charging", 屏幕: "Displays", 电池: "Batteries", 存储: "Storage",
  闪存: "Flash memory", 卫星通信: "Satellite", 游戏: "Gaming", 互联网: "Internet", 隐私: "Privacy",
  小米: "Xiaomi", 苹果: "Apple", 华为: "Huawei", OPPO: "OPPO", vivo: "vivo", 荣耀: "Honor",
  一加: "OnePlus", 三星: "Samsung", 谷歌: "Google", 比亚迪: "BYD", 特斯拉: "Tesla", 理想: "Li Auto",
  蔚来: "NIO", 小鹏: "XPeng", 零跑: "Leapmotor", 问界: "AITO", 石头科技: "Roborock", 腾讯: "Tencent",
};

/** 主题（topics.json 的 slug）：名字和一句话介绍。 */
export const TOPIC_EN: Record<string, { name: string; definition: string }> = {
  xiaomi: { name: "Xiaomi / Redmi", definition: "New phones, pricing, HyperOS updates and Xiaomi's human-car-home ecosystem." },
  apple: { name: "Apple", definition: "iPhone, iPad and Mac launches, rumors, system updates and pricing strategy." },
  huawei: { name: "Huawei", definition: "Huawei phones, HarmonyOS, Kirin chips and the Harmony Intelligent Mobility Alliance." },
  "oppo-vivo": { name: "OPPO / vivo / OnePlus", definition: "New devices, imaging and ColorOS / OriginOS updates from OPPO, OnePlus, vivo and iQOO." },
  "honor-samsung": { name: "Honor / Samsung", definition: "Honor Magic and Samsung Galaxy launches, specs and software updates." },
  byd: { name: "BYD", definition: "New cars, pricing, sales and technology from BYD and its Denza, Yangwang and Fangchengbao brands." },
  "new-energy-cars": { name: "EV makers", definition: "Deliveries, pricing, ADAS and strategy from Tesla, Li Auto, NIO, XPeng, Leapmotor and AITO." },
  roborock: { name: "Roborock", definition: "Robot vacuums, wet-dry vacuums, cleaning performance tests and market competition." },
  "qualcomm-mediatek": { name: "Qualcomm / MediaTek", definition: "Snapdragon and Dimensity platform launches, process nodes, performance and device adoption." },
  foldable: { name: "Foldables", definition: "Large, small, wide and tri-fold devices: products, pricing, sales and technology." },
  camera: { name: "Cameras & imaging", definition: "Phone camera systems, cameras and lenses: launches, real-world tests and sensor tech." },
  charging: { name: "Charging", definition: "Fast-charge protocols, chargers and power banks: real measured power and false claims." },
  storage: { name: "Storage & flash", definition: "UFS, QLC vs TLC, NAND pricing, capacity and the impact on device prices." },
  display: { name: "Displays", definition: "OLED / LCD / LTPO, refresh rates, dimming and screen aspect-ratio trends." },
  battery: { name: "Batteries", definition: "Large batteries, silicon-carbon anodes, battery life and charging speed." },
  os: { name: "Operating systems", definition: "iOS, Android, HarmonyOS, HyperOS and ColorOS major updates and feature tests." },
  ai: { name: "AI & agents", definition: "AI assistants, foundation models and on-device AI shipping in phones and cars." },
  "autonomous-driving": { name: "Driver assistance", definition: "ADAS policy, technology, incidents and automakers' claims." },
  "new-phones": { name: "New phones", definition: "Launches, pricing, variants and sale dates of new phones." },
  rumors: { name: "Rumors & leaks", definition: "Unreleased devices: specs, pricing, timing and certification leaks. Not official." },
  reviews: { name: "Hands-on reviews", definition: "Reviews with real measurements and scenarios: battery, heat, charging and cameras." },
  "sales-data": { name: "Sales data", definition: "Sales, deliveries, market share, activations and earnings data." },
  policy: { name: "Policy & standards", definition: "New national standards, drafts, regulatory penalties and patent lawsuits." },
  tips: { name: "Tips & buying guides", definition: "System tips, hidden features and buying advice you can act on." },
  phenomenon: { name: "Trends & opinions", definition: "Industry retrospectives, consumer incidents and informed commentary." },
};

/** 主题分组（topics.json 的 groups）。 */
export const TOPIC_GROUP_EN: Record<string, { name: string; blurb: string }> = {
  company: { name: "Brands & companies", blurb: "Follow key brands: launches, pricing and moves" },
  field: { name: "Technology areas", blurb: "Go deep by category: foldables, imaging, charging, ADAS…" },
  genre: { name: "Content types", blurb: "Browse by purpose: new phones, rumors, reviews, sales data…" },
};

/** 日报报头“N 款新机”。 */
export const RELEASE_UNIT_EN = { one: "new phone", many: "new phones" };
