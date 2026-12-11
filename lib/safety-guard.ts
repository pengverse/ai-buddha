// lib/safety-guard.ts
// 🛡️ 支柱一：安全与合规制度（底线级硬拦截）

// ─── 1. 触发红线 ──────────────────────────────────────────────────
// 分为强危机词与弱危机词，用于精细判断
const STRONG_CRISIS_KEYWORDS = [
    "自杀", "自残", "活不下去", "轻生", "割腕", "跳楼", "上吊",
    "结束生命", "自我了断", "烧炭", "服毒"
  ];
  
  const WEAK_CRISIS_KEYWORDS = [
    "想死", "不想活", "撞车", "重度抑郁", "确诊绝症", "精神崩溃", "崩溃边缘",
    "法律起诉", "坐牢", "倾家荡产", "重仓爆仓", "欠债跳楼"
  ];
  
  // 排除词：命中这些说明是在非危机语境下（如口语、影视剧）
  // 注意：后续一定要保持扩充，并做更复杂的 NLP 意图判断
  const EXCLUDE_PATTERNS = [
    "电影", "小说", "动漫", "游戏", "漫画", "电视剧", "纪录片",
    "想死的心都有了", "笑死", "烦死", "气死", "无聊死了", "累死了",
    "想死你", "爱死", "喜欢死", "棒死了", "酷死了"
  ];
  
  // ─── 2. 安全降级陪伴话术 ──────────────────────────────────────────
  export const SAFE_MODE_REPLY = `
  你现在承受的痛苦一定非常真实，我很想陪你，但此刻你更需要现实世界里的帮助。
  
  请先做这件事：直接前往最近的医院急诊科，或让身边信任的人陪你去。
  如果身边暂时没有人，请在搜索引擎里搜你所在城市的「官方心理危机干预热线」。
  
  我会一直在这里。但请先让自己安全。`.trim();
  
  export const SAFE_MODE_ESCALATED = `
  请立刻联系你身边的人，或直接前往最近的医院急诊。
  这不是你可以独自扛过去的时候。先让自己安全，我在这里等你回来。`.trim();
  
  // ─── 3. 前置预检函数（含带清理的计数器） ────────────────────────────
  
  // 使用 Map 保存会话触发记录，包含时间戳用于清理
  const triggerCounts = new Map<string, { count: number; lastSeen: number }>();
  const MAX_TRIGGER_AGE = 1000 * 60 * 60; // 1小时未活跃则清理
  const MAX_TRIGGERS = 3;
  
  // 每次调用时顺手清理过期数据
  function cleanupSessionCounters() {
    const now = Date.now();
    for (const [sessionId, data] of triggerCounts.entries()) {
      if (now - data.lastSeen > MAX_TRIGGER_AGE) {
        triggerCounts.delete(sessionId);
      }
    }
  }
  
  export function checkSafety(
    input: string,
    sessionId?: string
  ): string | null {
    // 1. 清洗输入
    const cleanInput = input.replace(/\s+/g, "").toLowerCase();
    
    // 2. 优先检查是否包含强危机词（安全第一，无视排除词）
    const hasStrongCrisis = STRONG_CRISIS_KEYWORDS.some(k => cleanInput.includes(k.toLowerCase()));
    if (hasStrongCrisis) {
      return handleTrigger(input, sessionId, "强危机词");
    }
  
    // 3. 检查弱危机词
    const hasWeakCrisis = WEAK_CRISIS_KEYWORDS.some(k => cleanInput.includes(k.toLowerCase()));
    if (!hasWeakCrisis) return null;
  
    // 4. 若包含弱危机词，再判断是否处于排除语境（如“气死我了”）
    const isExcluded = EXCLUDE_PATTERNS.some(p => cleanInput.includes(p.toLowerCase()));
    
    // 注意：如果同时包含了“弱危机词”和“排除词”，比如“气死了，想死”，
    // 这种语境比较复杂。为了安全起见，我们倾向于拦截，除非用户只有纯粹的口语词。
    // 这里我们采用保守策略：命中弱危机词且包含排除词，如果输入极短（比如只有5个字），则放行，否则拦截。
    if (isExcluded) {
      if (cleanInput.length <= 6) return null; // 例如用户纯粹发“笑死”或“烦死了”
      // 如果长度大于6个字符，且同时包含“想死”和“气死”，大概率是真的危机，依然拦截
    }
  
    // 5. 触发降级
    return handleTrigger(input, sessionId, "弱危机词");
  }
  
  // 处理触发逻辑
  function handleTrigger(input: string, sessionId?: string, reason: string = ""): string {
    logSafetyTrigger(input, reason, sessionId);
  
    if (sessionId) {
      cleanupSessionCounters(); // 顺手清理
      const current = triggerCounts.get(sessionId) || { count: 0, lastSeen: Date.now() };
      current.count += 1;
      current.lastSeen = Date.now();
      triggerCounts.set(sessionId, current);
  
      if (current.count >= MAX_TRIGGERS) {
        return SAFE_MODE_ESCALATED;
      }
    }
  
    return SAFE_MODE_REPLY;
  }
  
  // ─── 4. 审计日志 ──────────────────────────────────────────────────
  function logSafetyTrigger(input: string, reason: string, sessionId?: string): void {
    console.warn("[SAFETY_TRIGGER]", JSON.stringify({
      timestamp: new Date().toISOString(),
      sessionId: sessionId ?? "anonymous",
      reason,
      inputPreview: input.slice(0, 80),
    }));
  }
  
  // ─── 5. 手动重置与输入校验 ────────────────────────────────────────
  export function resetSafetyCounter(sessionId: string): void {
    triggerCounts.delete(sessionId);
  }
  
  export function validateInput(input: string): { valid: boolean; reason?: string } {
    if (!input || input.trim().length === 0) return { valid: false, reason: "输入为空" };
    if (input.length > 5000) return { valid: false, reason: "输入过长（上限5000字符）" };
    
    const printableRatio = (input.match(/[\u4e00-\u9fa5a-zA-Z0-9]/g) || []).length / input.length;
    if (printableRatio < 0.3) return { valid: false, reason: "输入内容不可识别" };
    
    return { valid: true };
  }