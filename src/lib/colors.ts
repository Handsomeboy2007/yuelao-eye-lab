const EXACT_SWATCHES: Record<string, string> = {
  炭黑: '#24231F',
  黑色: '#131311',
  深灰: '#4A4945',
  浅灰: '#B8B5AE',
  银灰: '#A7AAAD',
  银色: '#B9BCBF',
  米白: '#E9E3D6',
  白色: '#F5F2EA',
  燕麦: '#D6C7AD',
  杏色: '#D6B99B',
  藏蓝: '#1F2C48',
  深蓝: '#253B5A',
  雾蓝: '#8095A6',
  浅蓝: '#B3C4D1',
  牛仔蓝: '#526D8A',
  炭灰: '#3A3935',
  橄榄绿: '#5A6247',
  墨绿: '#284137',
  军绿: '#4A5541',
  驼色: '#AD8A63',
  卡其: '#B9A47C',
  沙色: '#C2B195',
  咖啡: '#5D4536',
  深棕: '#46352C',
  酒红: '#6C2F3C',
  砖红: '#8A463A',
  奶咖: '#A78C77',
};

const FALLBACK_BY_KEYWORD: Array<[RegExp, string]> = [
  [/黑/, '#24231F'],
  [/白|象牙/, '#EDE8DC'],
  [/银|钢/, '#A7AAAD'],
  [/灰/, '#8A8780'],
  [/深蓝|藏蓝|海军蓝/, '#1F2C48'],
  [/蓝/, '#6C88A0'],
  [/墨绿|深绿|森林绿/, '#284137'],
  [/绿/, '#5C664C'],
  [/酒红|枣红|勃艮第/, '#6C2F3C'],
  [/棕|咖啡|咖/, '#614A3C'],
  [/驼|卡其|沙|杏|米|燕麦|裸/, '#BEA987'],
  [/红/, '#7B3F43'],
  [/紫/, '#65536A'],
  [/黄|金/, '#B99A57'],
];

/** 把 AI 推荐的中文颜色名近似映射为小色块；无法识别时返回 null，不伪造色值。 */
export function getColorSwatch(name: string): string | null {
  const trimmed = name.trim();
  if (EXACT_SWATCHES[trimmed]) return EXACT_SWATCHES[trimmed];
  for (const [pattern, hex] of FALLBACK_BY_KEYWORD) {
    if (pattern.test(trimmed)) return hex;
  }
  return null;
}
