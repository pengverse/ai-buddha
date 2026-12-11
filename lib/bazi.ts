// lib/bazi.ts
// 心灯 · 排四柱统一模块
// 原则：算的归代码，绝不静默降级。天文计算委托给成熟库。

import { Solar, Lunar } from "lunar-javascript";

const YEAR_MIN = 1900;
const YEAR_MAX = 2100;

export class OutOfRangeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OutOfRangeError";
    Object.setPrototypeOf(this, OutOfRangeError.prototype);
  }
}

export interface BaziResult {
  年柱: string;
  月柱: string;
  日柱: string;
  时柱: string;
  备注: string;
}

export function baziExact(
  y: number,
  m: number,
  d: number,
  hour: number,
  minute: number = 0
): BaziResult {
  // 1. 边界校验（不妄语：宁可不给，不可给错）
  if (y < YEAR_MIN || y > YEAR_MAX) {
    throw new OutOfRangeError(
      `年份 ${y} 超出排盘范围（${YEAR_MIN}–${YEAR_MAX}），无法给出可靠结果。宁可不给，不可给错。`
    );
  }

    // 2. 使用 lunar-javascript 进行标准排盘
  // 如果没有时辰 (-1)，暂用中午 12 点代替，保证年月日排盘正确，且不会跨日
  const safeHour = hour === -1 ? 12 : hour;
  const safeMinute = hour === -1 ? 0 : minute;

  const solar = Solar.fromYmdHms(y, m, d, safeHour, safeMinute, 0);
  const lunar = solar.getLunar();
  const bazi = lunar.getEightChar();

  // 3. 提取四柱
  return {
    年柱: bazi.getYear(),
    月柱: bazi.getMonth(),
    日柱: bazi.getDay(),
    时柱: hour === -1 ? "未知" : bazi.getTime(), // 👈 核心：时辰未知就不给具体干支
    备注: `公历: ${solar.toYmdHms()}`,
  };
}

// ============ 自测函数（供开发时验证） ============
export function runSelfTest() {
  console.log("=== 四柱排盘自测 ===");
  const cases: [number, number, number, number, string, string][] = [
    [1949, 10, 1, 0, "己丑 癸酉 甲子 甲子", "书中基准例（子时）"],
    [1996, 5, 23, 12, "丙子 癸巳 庚申 壬午", "书中例（中午）"],
    [2026, 2, 4, 2, "乙巳 己丑 己酉 乙丑", "立春04:01前"],
    [2026, 2, 4, 10, "丙午 庚寅 己酉 己巳", "立春04:01后"],
    [2025, 2, 3, 12, "甲辰 丁丑 癸卯 戊午", "立春22:10前"],
  ];

  let ok = true;
  cases.forEach(([y, m, d, h, expected, note]) => {
    try {
      const r = baziExact(y, m, d, h);
      const actual = `${r.年柱} ${r.月柱} ${r.日柱} ${r.时柱}`;
      const good = actual === expected;
      ok = ok && good;
      console.log(`  ${good ? "OK " : "FAIL"} ${y}-${m}-${d} ${h}时 -> ${actual} | 预期：${expected} | ${note}`);
    } catch (e: any) {
      console.log(`  FAIL 抛出异常：${e.message}`);
      ok = false;
    }
  });

  console.log("\n结论:", ok ? "全部通过" : "有失败项（需核对 lunar-javascript 的流派口径）");
}
// 农历转公历（调用成熟库，不做自己换算）
export function lunarToSolar(
    y: number, m: number, d: number, hour: number, minute: number
  ): { y: number; m: number; d: number; hour: number; minute: number } {
    const lunar = Lunar.fromYmdHms(y, m, d, hour, minute, 0);
    const solar = lunar.getSolar();
    return {
      y: solar.getYear(),
      m: solar.getMonth(),
      d: solar.getDay(),
      hour: solar.getHour(),
      minute: solar.getMinute(),
    };
  }
  // ============ 拓展模块：根性、心相、心台、生命节律 ============

// 1. 根性（地支藏干）
export function getRootNature(y: number, m: number, d: number, hour: number, minute: number) {
  const safeHour = hour === -1 ? 12 : hour;
  const solar = Solar.fromYmdHms(y, m, d, safeHour, hour === -1 ? 0 : minute, 0);
  const bazi = solar.getLunar().getEightChar();
  return {
    年: bazi.getYearHideGan(),
    月: bazi.getMonthHideGan(),
    日: bazi.getDayHideGan(),
    时: hour === -1 ? "未知" : bazi.getTimeHideGan(),
  };
}
  
  // 2. 心相（十神）
  export function getXinXiang(y: number, m: number, d: number, hour: number, minute: number) {
    const safeHour = hour === -1 ? 12 : hour;
    const solar = Solar.fromYmdHms(y, m, d, safeHour, hour === -1 ? 0 : minute, 0);
    const bazi = solar.getLunar().getEightChar();
    return {
      年柱: bazi.getYearShiShenGan(),
      月柱: bazi.getMonthShiShenGan(),
      日柱: "日主",
      时柱: hour === -1 ? "未知" : bazi.getTimeShiShenGan(),
    };
  }
  
  // 3. 心台（命宫）
  export function getXinTai(y: number, m: number, d: number, hour: number, minute: number) {
    // 命宫强依赖精准时辰，没有时辰直接拦截，绝不能瞎猜
    if (hour === -1) return "时辰未知，无法排定命宫";
    
    const solar = Solar.fromYmdHms(y, m, d, hour, minute, 0);
    const bazi = solar.getLunar().getEightChar();
    return bazi.getMingGong(); // 返回：命宫干支，如“戊子”
  }
  
  // 4. 生命节律（大运流年）
  // 注意：gender 参数，1 为男，0 为女（库的要求）
  export function getLifeRhythm(
    y: number, m: number, d: number, hour: number, minute: number, gender: number
  ) {
    // 大运起运虽然依赖时间，但为了防崩溃，未知时辰用中午12点兜底
    const safeHour = hour === -1 ? 12 : hour;
    const solar = Solar.fromYmdHms(y, m, d, safeHour, hour === -1 ? 0 : minute, 0);
    const bazi = solar.getLunar().getEightChar();
    const yun = bazi.getYun(gender);
    
    return {
      startAge: yun.getStartYear(), // 起运岁数（虚岁）
      daYunList: yun.getDaYun().map((dy: any) => ({
        ganZhi: dy.getGanZhi(),
        startAge: dy.getStartAge(),
        endAge: dy.getEndAge(),
        liuNian: dy.getLiuNian().map((ln: any) => ln.getGanZhi()), // 每步大运对应的流年
      })),
    };
  }