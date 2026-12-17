// saved-designs.ts — 本地保存核心库（change「保存换注册漏斗」第 1 步：免注册保存 7 天）。
// 契约（纯客户端、SSR 安全——无 window 环境下所有函数静默返回默认值，绝不抛错）:
//   saveDesign(payload): 写入一条带 id/createdAt/expiresAt 的设计快照，成功返回该条目，失败返回 null；
//   getSavedDesigns():   读取未过期项（createdAt 倒序），过期项（>7 天）自动从存储清理；
//   removeDesign(id):    按 id 删除一条，返回是否确有删除。
// 存储: window.localStorage 单键 JSON 数组，项结构见 SavedDesign；payload 含文字/字体/样式参数快照。
// 过期语义: expiresAt = createdAt + SAVED_DESIGNS_TTL_DAYS 天；读取侧过滤并回写清理，写侧只补时间戳。
// 失败语义: localStorage 禁用/隐私模式/配额满/JSON 损坏一律静默降级，绝不影响免费复制与 PNG/SVG 下载主流程。
// 埋点: 本库不发任何统计事件，也不改 site-events.ts；save / signup_prompt 由调用方经现有事件通道上报。

export interface SavedDesignPayload {
  /** 文字内容（生成器主体输入） */
  text: string;
  /** 字体标识快照（如字体名），可省略 */
  font?: string;
  /** 风格标识快照（如 old-english / gothic），可省略 */
  style?: string;
  /** 其余样式参数快照（颜色、字号、间距等），键值由调用方自行决定 */
  params?: Record<string, unknown>;
}

export interface SavedDesign extends SavedDesignPayload {
  /** 唯一 id（crypto.randomUUID，降级为时间+随机串） */
  id: string;
  /** ISO 8601 创建时间 */
  createdAt: string;
  /** ISO 8601 过期时间 = createdAt + 7 天，读取过滤依据 */
  expiresAt: string;
}

/** 免注册本地保存时长（天）；「注册后永久保存」由后续账号体系承接 */
export const SAVED_DESIGNS_TTL_DAYS = 7;

const TTL_MS = SAVED_DESIGNS_TTL_DAYS * 24 * 60 * 60 * 1000;
const STORAGE_KEY = 'tlg:saved-designs';
/** 容量护栏：超出丢弃最旧项，防单键写穿 localStorage 配额 */
const MAX_ITEMS = 50;

/**
 * 返回可用的 localStorage；无 window（SSR）、被禁用或隐私模式下探针写入抛错时返回 null。
 * 探针写删一次，提前暴露配额满/只读异常，避免业务路径抛错。
 */
function safeStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    const s = window.localStorage;
    const probe = '__tlg_saved_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch (_e) {
    return null;
  }
}

function makeId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch (_e) { /* 非安全上下文可能抛错，走降级 */ }
  return 'sd-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

function writeAll(designs: SavedDesign[]): boolean {
  const storage = safeStorage();
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(designs));
    return true;
  } catch (_e) {
    return false; // 配额满等写入失败：静默
  }
}

function isExpired(design: SavedDesign, now: number): boolean {
  const exp = typeof design.expiresAt === 'string' ? Date.parse(design.expiresAt) : NaN;
  if (!Number.isNaN(exp)) return exp <= now;
  // 兼容缺 expiresAt 的历史数据：按 createdAt + TTL 推算
  const created = Date.parse(design.createdAt);
  return Number.isNaN(created) || created + TTL_MS <= now;
}

/** 写入一条设计快照（本地 7 天）。成功返回带 id/createdAt/expiresAt 的完整条目，失败返回 null。 */
export function saveDesign(payload: SavedDesignPayload): SavedDesign | null {
  if (payload === null || typeof payload !== 'object' || typeof payload.text !== 'string' || payload.text.length === 0) {
    return null; // 无有效文字不落库
  }
  const now = Date.now();
  const design: SavedDesign = {
    ...payload,
    id: makeId(),
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + TTL_MS).toISOString(),
  };
  // 先读后写：getSavedDesigns 顺带清理过期项；容量护栏丢弃最旧项。
  const next = [design, ...getSavedDesigns()].slice(0, MAX_ITEMS);
  return writeAll(next) ? design : null;
}

/** 读取未过期设计（createdAt 倒序）；过期项自动清理回写。SSR/存储不可用时返回 []。 */
export function getSavedDesigns(): SavedDesign[] {
  const storage = safeStorage();
  if (!storage) return [];
  let raw: string | null = null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch (_e) {
    return [];
  }
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (_e) {
    writeAll([]); // 数据损坏：重置该键，视为空收藏
    return [];
  }
  if (!Array.isArray(parsed)) {
    writeAll([]);
    return [];
  }
  const now = Date.now();
  const valid: SavedDesign[] = [];
  for (const item of parsed) {
    if (
      typeof item !== 'object' || item === null ||
      typeof (item as SavedDesign).id !== 'string' ||
      typeof (item as SavedDesign).createdAt !== 'string' ||
      Number.isNaN(Date.parse((item as SavedDesign).createdAt))
    ) {
      continue; // 结构损坏项随过期项一并清理
    }
    const design = item as SavedDesign;
    if (!isExpired(design, now)) valid.push(design);
  }
  // 有清理动作（过期/损坏项）才回写，避免无谓写入
  if (valid.length !== parsed.length) writeAll(valid);
  return valid.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

/** 按 id 删除一条本地保存。返回是否确有删除；SSR/存储不可用/找不到该 id 时返回 false。 */
export function removeDesign(id: string): boolean {
  const designs = getSavedDesigns();
  const next = designs.filter((d) => d.id !== id);
  if (next.length === designs.length) return false;
  return writeAll(next);
}
