/**
 * Tam Thiên Tự dataset - migrated from prototype
 * 40 characters, grouped into 5 blocks of 8
 */

import { HanCharacter, LessonBlock } from '@tamthientu/types';

/**
 * Raw data from prototype: [hanViet, hanzi, meaningVi, emoji, pinyin, english]
 */
const rawData: readonly [
  string, // hanViet
  string, // hanzi
  string, // meaningVi
  string, // emoji
  string, // pinyin
  string  // english
][] = [
  ["Thiên", "天", "trời", "🌤️", "tiān", "Sky / Heaven"],
  ["Địa", "地", "đất", "🌍", "dì", "Earth / Ground"],
  ["Cử", "舉", "cất", "📦", "jǔ", "Raise / Lift"],
  ["Tồn", "存", "còn", "⏳", "cún", "Exist / Remain"],
  ["Tử", "子", "con", "👶", "zǐ", "Child / Son"],
  ["Tôn", "孫", "cháu", "🧒", "sūn", "Grandchild"],
  ["Lục", "六", "sáu", "6️⃣", "liù", "Six"],
  ["Tam", "三", "ba", "3️⃣", "sān", "Three"],
  ["Gia", "家", "nhà", "🏠", "jiā", "Home / Family"],
  ["Quốc", "國", "nước", "🇻🇳", "guó", "Country / Nation"],
  ["Tiền", "前", "trước", "⏩", "qián", "Front / Before"],
  ["Hậu", "後", "sau", "⏪", "hòu", "Back / Behind"],
  ["Ngưu", "牛", "trâu", "🐃", "niú", "Buffalo / Cow"],
  ["Mã", "馬", "ngựa", "🐎", "mǎ", "Horse"],
  ["Cự", "距", "cựa", "🐓", "jù", "Spur (rooster)"],
  ["Nha", "牙", "răng", "🦷", "yá", "Tooth"],
  ["Vô", "無", "chẳng", "🚫", "wú", "None / Without"],
  ["Hữu", "有", "có", "✅", "yǒu", "Have / Exist"],
  ["Khuyển", "犬", "chó", "🐕", "quǎn", "Dog"],
  ["Dương", "羊", "dê", "🐐", "yáng", "Goat / Sheep"],
  ["Quy", "歸", "về", "🏡", "guī", "Return"],
  ["Tẩu", "走", "chạy", "🏃", "zǒu", "Run / Walk"],
  ["Bái", "拜", "lạy", "🙏", "bài", "Worship / Bow"],
  ["Quỳ", "跪", "quỳ", "🧎", "guì", "Kneel"],
  ["Khứ", "去", "đi", "🚶", "qù", "Go / Leave"],
  ["Lai", "來", "lại", "🔙", "lái", "Come"],
  ["Nữ", "女", "gái", "👧", "nǚ", "Girl / Female"],
  ["Nam", "男", "trai", "👦", "nán", "Boy / Male"],
  ["Đái", "帶", "đai", "🎗️", "dài", "Belt / Strap"],
  ["Quan", "冠", "mũ", "👑", "guān", "Hat / Crown"],
  ["Túc", "足", "đủ", "💯", "zú", "Enough / Foot"],
  ["Đa", "多", "nhiều", "📈", "duō", "Many / Much"],
  ["Ái", "愛", "yêu", "❤️", "ài", "Love"],
  ["Tăng", "憎", "ghét", "😡", "zēng", "Hate"],
  ["Thức", "識", "biết", "💡", "shí", "Know / Recognize"],
  ["Tri", "知", "hay", "🧠", "zhī", "Knowledge / Wise"],
  ["Mộc", "木", "cây", "🌳", "mù", "Tree / Wood"],
  ["Căn", "根", "rễ", "🌱", "gēn", "Root"],
  ["Dị", "易", "dễ", "👌", "yì", "Easy"],
  ["Nan", "難", "khó", "🧩", "nán", "Difficult"],
];

const CHARACTERS_PER_BLOCK = 8;

/**
 * Transform raw tuple data into typed HanCharacter array
 */
function transformData(): HanCharacter[] {
  return rawData.map((item, index) => ({
    id: `char-${index}`,
    hanViet: item[0],
    hanzi: item[1],
    meaningVi: item[2],
    emoji: item[3],
    pinyin: item[4],
    english: item[5],
  }));
}

/**
 * Group characters into lesson blocks
 */
function createBlocks(characters: HanCharacter[]): LessonBlock[] {
  const blocks: LessonBlock[] = [];
  for (let i = 0; i < characters.length; i += CHARACTERS_PER_BLOCK) {
    const chunk = characters.slice(i, i + CHARACTERS_PER_BLOCK);
    blocks.push({
      id: `block-${blocks.length + 1}`,
      title: `Khổ ${blocks.length + 1}`,
      order: blocks.length,
      characters: chunk,
    });
  }
  return blocks;
}

export const characters = transformData();
export const blocks = createBlocks(characters);

export const lesson = {
  id: 'tam-thien-tu',
  title: 'Tam Thiên Tự',
  blocks,
  totalCharacters: characters.length,
  charactersPerBlock: CHARACTERS_PER_BLOCK,
  totalBlocks: blocks.length,
} as const;

// Validation
if (characters.length !== 40) {
  throw new Error(`Expected 40 characters, got ${characters.length}`);
}
if (blocks.length !== 5) {
  throw new Error(`Expected 5 blocks, got ${blocks.length}`);
}
blocks.forEach((block, i) => {
  if (block.characters.length > CHARACTERS_PER_BLOCK) {
    throw new Error(`Block ${i} has more than ${CHARACTERS_PER_BLOCK} characters`);
  }
});