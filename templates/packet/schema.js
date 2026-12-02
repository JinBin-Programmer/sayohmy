/* 节日红包（新年红包 / 开斋节青包 / 屠妖节 / 圣诞）—— 字段定义 */
JTS.register({
  id: 'packet',
  version: 1,
  name: { zh: '节日红包', en: 'Festive Packet' },
  category: { zh: '新年 · 开斋节 · 屠妖节 · 圣诞', en: 'CNY · Raya · Deepavali · Christmas' },
  occasions: ['festival'],
  tagline: {
    zh: '选节日换整套风格：新年红包、开斋节青包、屠妖节、圣诞。点一下封口打开，祝福卡片从包里滑出来，还能放照片和"红包里有什么"。',
    en: "Pick the festival for a whole new look: Chinese New Year angpow, Raya duit raya, Deepavali or Christmas. Tap to open the packet and a card slides out with your wish, a photo and what's inside.",
  },
  thumb: 'linear-gradient(135deg, #c8102e 0 25%, #0e6b46 25% 50%, #7b1fa2 50% 75%, #1f5e3a 75%)',
  music: 'box',
  steps: [
    { id: 'cover', label: { zh: '红包', en: 'Packet' } },
    { id: 'open', label: { zh: '打开', en: 'Opening' } },
    { id: 'wish', label: { zh: '祝福', en: 'Wish' } },
  ],
  fields: [
    // 默认跟着日期走：屠妖节前后 → 屠妖节，11–12 月 → 圣诞，1–2 月 → 新年，3–4 月 → 开斋节（开斋节每年日子会变，大概就好）
    { key: 'fest', step: 'look', type: 'choice', label: { zh: '哪个节日', en: 'Which festival' },
      default: (() => { const d = new Date(), md = (d.getMonth() + 1) * 100 + d.getDate();
        return md >= 1010 && md <= 1110 ? 'deepavali' : md > 1110 ? 'christmas' : md >= 301 && md <= 430 ? 'raya' : 'cny'; })(),
      options: [
        { v: 'cny', label: { zh: '新年红包', en: 'Chinese New Year' }, swatch: '#c8102e' },
        { v: 'raya', label: { zh: '开斋节', en: 'Hari Raya' }, swatch: '#0e6b46' },
        { v: 'deepavali', label: { zh: '屠妖节', en: 'Deepavali' }, swatch: '#7b1fa2' },
        { v: 'christmas', label: { zh: '圣诞节', en: 'Christmas' }, swatch: '#1f5e3a' },
      ] },
    ...JTS.couple('cover'),
    ...JTS.look(null),
    { key: 'headline', step: 'open', type: 'text', max: 24, label: { zh: '卡片标题（留空跟着节日自动）', en: 'Card title (empty = automatic)' }, default: '' },
    { key: 'photo', step: 'wish', type: 'image', label: { zh: '照片（可不放）', en: 'Photo (optional)' } },
    { key: 'message', step: 'wish', type: 'textarea', label: { zh: '祝福的话', en: 'Your wish' },
      default: {
        zh: '祝你身体健康，\n笑口常开，心想事成。\n有你在，每个节日都更值得庆祝。',
        en: 'Wishing you good health,\nlots of laughter and every wish come true.\nEvery celebration is better with you.',
      } },
    { key: 'gift', step: 'wish', type: 'text', max: 30, label: { zh: '包里有什么（可不填，例：RM88 已转到你的 TNG）', en: "What's inside (optional, e.g. RM88 sent to your TNG)" }, default: '' },
  ],
});
