// 好机友热点站 · 行业分类体系
// 替换 AIHOT 仓库的 industry/taxonomy.ts。
// 设计依据：好机友 137 篇语料题材分布（手机 70% / 汽车 / 系统 / 家电 / App / 行业数据 / AI / 政策国标）
// 与 references/立场烈度矩阵.md、topic-guides/手机新品与评测.md 的题材划分。
// ⚠️ key 上线后不要改（进网址 /all?category= 与订阅地址）。标签与名录可随时增减。

/** 网页上的类别。section 是日报分节标题；guide 告诉结构抽取模型这一类收什么、和相邻类别的边界。 */
export const CATEGORIES = [
  {
    key: "phone",
    tagColor: "indigo",
    label: "手机",
    feedLabel: "手机与新品",
    section: "手机新品与评测",
    guide: "手机的发布、开售、降价、配置曝光、实测评测、选购指南与爆料前瞻。折叠屏/阔折叠/复古比例等新形态归这里。发布会汇总也归这里。参数跑分若没有发布或评测主体，归行业数据。",
  },
  {
    key: "auto",
    tagColor: "turquoise",
    label: "汽车",
    feedLabel: "汽车与出行",
    section: "汽车与出行",
    guide: "新能源车与燃油车的新车发布、价格公布、配置升级、交付与订单、续航与充电实测、智能驾驶、车企战略与组织变动。两车对比与车展盘点归这里。",
  },
  {
    key: "os",
    tagColor: "violet",
    label: "系统",
    feedLabel: "系统与软件",
    section: "系统与软件",
    guide: "手机操作系统大版本更新、功能实测、互联互通、隐藏技巧、App 改版与回归、账号与隐私设置变化。重点是可被普通用户感知的界面与功能变化，不是更新日志原文。",
  },
  {
    key: "home",
    tagColor: "green",
    label: "家电",
    feedLabel: "家电与数码",
    section: "家电与数码",
    guide: "扫地机器人、洗地机、路由器、充电配件、耳机、平板、穿戴、相机影像器材等数码家电的发布、实测与技术科普。清洁电器的攻防式实测归这里。",
  },
  {
    key: "ai",
    tagColor: "purple",
    label: "AI",
    feedLabel: "AI 与智能",
    section: "AI 与智能",
    guide: "AI 产品、模型、Agent、AI 助手、AI 功能与智能硬件的发布和实测。只有'用了 AI'的宣传、没有具体功能或可验证变化的营销稿不收。",
  },
  {
    key: "industry",
    tagColor: "orange",
    label: "行业",
    feedLabel: "行业与数据",
    section: "行业与数据",
    guide: "销量与交付数据、财报、市场份额、供应链（存储/闪存/面板/芯片）、产能与合约价、政策与国标、专利与诉讼、标准制定。新闻由当事人发帖带态度，也不变成观点。",
  },
  {
    key: "opinion",
    tagColor: "indigo",
    label: "现象",
    feedLabel: "现象与观点",
    section: "现象与观点",
    guide: "互联网现象观察、行业趋势复盘、深度观点与访谈、梗文化事件、消费者维权与科普。作者是名人不自动归观点，有做法的教程归系统。",
    commentary: true,
  },
] as const satisfies ReadonlyArray<{
  key: string;
  tagColor: string;
  label: string;
  feedLabel?: string;
  section: string;
  guide: string;
  commentary?: true;
}>;

/** 日报报头的重点发布计数：好机友最关心的是新机。category 与 tag 都对上才算。 */
export const RELEASE: { category: string; tag: string; unit: string } | null = {
  category: "phone",
  tag: "新机发布",
  unit: "款新机",
};

/** 周报月报总述可直接写、不必在报道里找到出处的行业通用词（小写）。 */
export const PLAIN_TERMS: readonly string[] = [
  "ai", "app", "ota", "5g", "wi-fi", "ip", "cpu", "gpu", "soc", "oem", "ceo", "ipo", "ios", "android",
];

/** 内容理解一步给每篇资料判的内容类型。评分提示词按类型给五维不同权重。 */
export const ITEM_TYPES = [
  "new_product_launch",   // 新机/新车/新品发布、价格公布
  "hands_on_review",      // 上手与深度实测
  "rumor_leak",           // 爆料前瞻、配置曝光、供应链消息
  "os_app_update",        // 系统大版本更新、App 改版、功能实测
  "sales_data",           // 销量/交付/份额/财报等数据
  "policy_standard",      // 政策、国标、征求意见稿、专利诉讼
  "industry_move",        // 厂商战略、合作、人事、供应链动作
  "internet_phenomenon",  // 互联网现象、梗文化、消费者事件
  "opinion_analysis",     // 观点、复盘、访谈、选购指南
] as const;

// ── 标签词表 ────────────────────────────────────────────────────────────────────────────
/** 每篇资料的第一个标签必须是这些「分类标签」之一。 */
export const CATEGORY_TAGS = [
  "新机发布", "新品评测", "爆料前瞻", "系统更新", "App动态", "技巧教程",
  "新车发布", "汽车评测", "销量数据", "供应链", "政策国标", "专利诉讼",
  "家电评测", "充电配件", "影像器材", "AI产品", "互联网现象", "选购指南",
  "行业动态", "大佬观点", "其他",
] as const;

/** 可选的主题标签。 */
export const TOPIC_TAGS = [
  "手机", "折叠屏", "汽车", "新能源", "智驾", "操作系统", "AI", "大模型", "Agent",
  "芯片", "影像", "相机", "家电", "清洁电器", "穿戴", "平板", "充电", "快充",
  "屏幕", "电池", "存储", "闪存", "卫星通信", "游戏", "互联网", "隐私",
] as const;

/** 可选的实体标签（品牌/公司/平台），与 ENTITIES 的 id 对应。 */
export const ENTITY_TAGS = [
  "小米", "苹果", "华为", "OPPO", "vivo", "荣耀", "一加", "三星", "谷歌",
  "比亚迪", "特斯拉", "理想", "蔚来", "小鹏", "零跑", "问界", "石头科技", "腾讯",
] as const;

/** 模型常写的近义词，统一成词表里的写法。昵称来自好机友画像（阿米/果果/迪子/加加）。 */
export const TAG_SYNONYMS: Readonly<Record<string, string>> = {
  "新品发布": "新机发布", "发布会": "新机发布", "新机": "新机发布",
  "上手": "新品评测", "体验": "新品评测", "实测": "新品评测", "评测": "新品评测", "深度评测": "新品评测",
  "曝光": "爆料前瞻", "前瞻": "爆料前瞻", "传闻": "爆料前瞻", "爆料": "爆料前瞻",
  "系统": "系统更新", "更新": "系统更新", "大版本": "系统更新", "澎湃OS": "系统更新", "鸿蒙": "系统更新", "ColorOS": "系统更新", "OriginOS": "系统更新",
  "应用": "App动态", "改版": "App动态",
  "技巧": "技巧教程", "玩法": "技巧教程", "指南": "技巧教程", "隐藏功能": "技巧教程",
  "新车": "新车发布", "上市": "新车发布", "定价": "新车发布",
  "交付": "销量数据", "份额": "销量数据", "财报": "销量数据", "业绩": "销量数据", "市场数据": "销量数据",
  "内存": "供应链", "闪存": "供应链", "面板": "供应链", "产能": "供应链", "合约价": "供应链",
  "国标": "政策国标", "新规": "政策国标", "征求意见稿": "政策国标", "监管": "政策国标", "法规": "政策国标",
  "专利": "专利诉讼", "诉讼": "专利诉讼", "起诉": "专利诉讼",
  "扫地机": "家电评测", "洗地机": "家电评测", "扫地机器人": "家电评测",
  "数据线": "充电配件", "充电器": "充电配件", "充电头": "充电配件", "充电宝": "充电配件",
  "怎么买": "选购指南", "怎么选": "选购指南", "值不值": "选购指南", "购买建议": "选购指南",
  "观点": "大佬观点", "观察": "互联网现象", "现象": "互联网现象", "趋势": "互联网现象", "复盘": "大佬观点",
  "融资": "行业动态", "合作": "行业动态", "收购": "行业动态", "人事": "行业动态",
};

/** 网页前端展示的标签名：内部斜杠写法换成自然短词，null 表示不对读者展示。 */
export const TAG_DISPLAY: Readonly<Record<string, string | null>> = {
  "互联网现象": "现象",
  "政策国标": "政策",
  "销量数据": "数据",
  "AI产品": "AI",
};

// ── 公司与主体 ──────────────────────────────────────────────────────────────────────────
/** 公司主题：id → 显示名、卡片标签、别名。昵称来自好机友画像，帮助认出说的是哪家。 */
export const ENTITIES: Record<string, {
  name: string;
  displayTag: string | null;
  aliases: string[];
  orgNames?: string[];
  otherNames?: string[];
}> = {
  xiaomi: {
    name: "小米 / 红米", displayTag: "小米",
    aliases: ["小米", "红米", "REDMI", "阿米", "米家", "小米汽车"],
    orgNames: ["小米集团", "小米公司", "Xiaomi", "Redmi", "REDMI", "小米汽车"],
    otherNames: ["小米澎湃OS", "HyperOS", "澎湃OS"],
  },
  apple: {
    name: "苹果", displayTag: "苹果",
    aliases: ["苹果", "Apple", "iPhone", "iPad", "Mac", "果果", "果子", "Apple Watch"],
    orgNames: ["Apple", "苹果", "Apple Inc."],
    otherNames: ["iOS", "macOS", "Apple Intelligence"],
  },
  huawei: {
    name: "华为", displayTag: "华为",
    aliases: ["华为", "HUAWEI", "鸿蒙", "HarmonyOS", "麒麟", "Mate", "Pura"],
    orgNames: ["华为", "华为终端", "Huawei", "华为技术有限公司"],
    otherNames: ["鸿蒙智行", "问界", "智界", "享界", "尊界"],
  },
  oppo: {
    name: "OPPO / 一加", displayTag: "OPPO",
    aliases: ["OPPO", "一加", "加加", "Find", "Reno", "ColorOS", "realme", "真我"],
    orgNames: ["OPPO", "一加", "OnePlus", "realme"],
    otherNames: ["ColorOS"],
  },
  vivo: {
    name: "vivo", displayTag: "vivo",
    aliases: ["vivo", "iQOO", "OriginOS", "蓝厂", "X系列"],
    orgNames: ["vivo", "维沃", "iQOO"],
    otherNames: ["OriginOS"],
  },
  honor: {
    name: "荣耀", displayTag: "荣耀",
    aliases: ["荣耀", "Honor", "Magic", "MagicOS"],
    orgNames: ["荣耀", "荣耀终端", "Honor"],
  },
  samsung: {
    name: "三星", displayTag: "三星",
    aliases: ["三星", "Samsung", "Galaxy", "One UI"],
    orgNames: ["Samsung", "三星电子"],
  },
  google: {
    name: "谷歌", displayTag: "谷歌",
    aliases: ["谷歌", "Google", "Pixel", "Android", "安卓"],
    orgNames: ["Google", "谷歌"],
  },
  byd: {
    name: "比亚迪", displayTag: "比亚迪",
    aliases: ["比亚迪", "BYD", "迪子", "腾势", "仰望", "方程豹", "海豹", "秦", "汉"],
    orgNames: ["比亚迪", "比亚迪汽车", "BYD"],
    otherNames: ["腾势", "仰望", "方程豹"],
  },
  tesla: {
    name: "特斯拉", displayTag: "特斯拉",
    aliases: ["特斯拉", "Tesla", "Model 3", "Model Y"],
    orgNames: ["Tesla", "特斯拉"],
  },
  lixiang: {
    name: "理想", displayTag: "理想",
    aliases: ["理想", "理想汽车", "Li Auto", "L系列"],
    orgNames: ["理想汽车", "Li Auto"],
  },
  nio: {
    name: "蔚来", displayTag: "蔚来",
    aliases: ["蔚来", "NIO", "乐道", "萤火虫"],
    orgNames: ["蔚来", "NIO"],
    otherNames: ["乐道"],
  },
  xpeng: {
    name: "小鹏", displayTag: "小鹏",
    aliases: ["小鹏", "小鹏汽车", "XPeng", "MONA"],
    orgNames: ["小鹏汽车", "XPeng"],
  },
  leapmotor: {
    name: "零跑", displayTag: "零跑",
    aliases: ["零跑", "零跑汽车", "Leapmotor", "D19", "D99"],
    orgNames: ["零跑汽车", "Leapmotor"],
  },
  seres: {
    name: "赛力斯", displayTag: "赛力斯",
    aliases: ["赛力斯", "问界", "AITO", "AIVA"],
    orgNames: ["赛力斯", "赛力斯汽车"],
    otherNames: ["问界", "AIVA"],
  },
  roborock: {
    name: "石头科技", displayTag: "石头",
    aliases: ["石头", "石头科技", "Roborock", "P20", "A30"],
    orgNames: ["石头科技", "Roborock"],
  },
  tencent: {
    name: "腾讯", displayTag: "腾讯",
    aliases: ["腾讯", "Tencent", "微信", "QQ", "混元"],
    orgNames: ["腾讯", "Tencent"],
    otherNames: ["微信", "QQ"],
  },
  qualcomm: {
    name: "高通", displayTag: "高通",
    aliases: ["高通", "Qualcomm", "骁龙", "Snapdragon"],
    orgNames: ["Qualcomm", "高通"],
  },
  mediatek: {
    name: "联发科", displayTag: "联发科",
    aliases: ["联发科", "MediaTek", "天玑", "Dimensity"],
    orgNames: ["MediaTek", "联发科"],
  },
};

/** 身份词典：摘要/标题里出现的品牌，必须在原文里也出现过，防张冠李戴。昵称（阿米/果果/迪子）一并认。 */
export const IDENTITY_LEXICON: ReadonlyArray<{ id: string; name: string; patterns: RegExp[] }> = [
  { id: "xiaomi", name: "小米/红米", patterns: [/小米|红米|\bredmi\b|\bxiaomi\b|阿米|澎湃\s?os|hyper\s?os/i] },
  { id: "apple", name: "苹果", patterns: [/苹果|\bapple\b|\biphone\b|\bipad\b|\bmac\b|果果|果子|ios|apple\s?intelligence/i] },
  { id: "huawei", name: "华为", patterns: [/华为|\bhuawei\b|鸿蒙|harmony\s?os|麒麟|\bmate\b|\bpura\b/i] },
  { id: "oppo", name: "OPPO/一加", patterns: [/\boppo\b|\bone\+?\b|\b一加\b|加加|color\s?os|\brealme\b|真我/i] },
  { id: "vivo", name: "vivo", patterns: [/\bvivo\b|\biqoo\b|origin\s?os|蓝厂/i] },
  { id: "honor", name: "荣耀", patterns: [/荣耀|\bhonor\b|magicos/i] },
  { id: "samsung", name: "三星", patterns: [/三星|\bsamsung\b|\bgalaxy\b/i] },
  { id: "google", name: "谷歌", patterns: [/谷歌|\bgoogle\b|\bpixel\b|\bandroid\b|安卓/i] },
  { id: "byd", name: "比亚迪", patterns: [/比亚迪|\bbyd\b|迪子|腾势|仰望|方程豹/i] },
  { id: "tesla", name: "特斯拉", patterns: [/特斯拉|\btesla\b|\bmodel\s?[3ys]\b/i] },
  { id: "lixiang", name: "理想", patterns: [/理想汽车|\bli\s?auto\b|理想\s?[lL]\d/i] },
  { id: "nio", name: "蔚来", patterns: [/蔚来|\bnio\b|乐道/i] },
  { id: "xpeng", name: "小鹏", patterns: [/小鹏|\bxpeng\b|mona/i] },
  { id: "leapmotor", name: "零跑", patterns: [/零跑|\bleapmotor\b/i] },
  { id: "seres", name: "赛力斯", patterns: [/赛力斯|问界|\baiva\b|\baito\b/i] },
  { id: "roborock", name: "石头科技", patterns: [/石头科技|\broborock\b|石头\s?[pa]\d/i] },
  { id: "tencent", name: "腾讯", patterns: [/腾讯|\btencent\b|微信|\bqq\b/i] },
  { id: "qualcomm", name: "高通", patterns: [/高通|\bqualcomm\b|骁龙|\bsnapdragon\b/i] },
  { id: "mediatek", name: "联发科", patterns: [/联发科|\bmediatek\b|天玑|\bdimensity\b/i] },
];

/** 这些域名上的文章，发布方就是对应公司（托管平台不算）。 */
export const PUBLISHER_DOMAINS: ReadonlyArray<{ entityId: string; domains: readonly string[] }> = [
  { entityId: "apple", domains: ["apple.com", "apple.com.cn"] },
  { entityId: "xiaomi", domains: ["mi.com", "xiaomi.com"] },
  { entityId: "huawei", domains: ["huawei.com", "consumer.huawei.com"] },
  { entityId: "oppo", domains: ["oppo.com"] },
  { entityId: "vivo", domains: ["vivo.com", "vivo.com.cn"] },
  { entityId: "honor", domains: ["honor.com"] },
  { entityId: "samsung", domains: ["samsung.com"] },
  { entityId: "google", domains: ["blog.google", "android.com"] },
  { entityId: "byd", domains: ["byd.com", "bydglobal.com"] },
  { entityId: "tesla", domains: ["tesla.com"] },
  { entityId: "roborock", domains: ["roborock.com", "roborock.cn"] },
  { entityId: "tencent", domains: ["tencent.com"] },
];

/** 原文里的这些写法也算提到了对应公司。 */
export const IDENTITY_CONTEXT_ALIASES: ReadonlyArray<{ entityId: string; pattern: RegExp }> = [
  { entityId: "huawei", pattern: /华为终端|华为官方/i },
  { entityId: "xiaomi", pattern: /小米官方|小米公司/i },
  { entityId: "apple", pattern: /Apple\s?Newsroom/i },
];
