/* 节日刮刮卡（情人节 / 520 / 七夕）—— 字段定义 */
JTS.register({
  id: 'festival',
  version: 1,
  name: { zh: '节日刮刮卡', en: 'Scratch-to-Reveal Card' },
  category: { zh: '情人节 · 520 · 七夕', en: "Valentine's · 520 · Qixi" },
  occasions: ['festival'],
  tagline: {
    zh: '选节日换整套风格：玫瑰情人节、霓虹 520、银河七夕。用手指刮开银色涂层，刮出藏起来的话和照片。',
    en: "Pick the occasion for a whole new look: roses, neon 520, or the Milky Way of Qixi. Scratch the silver foil with a finger to reveal your hidden message and photo.",
  },
  thumb: 'linear-gradient(135deg, #c9184a 0 34%, #ff4fa3 34% 67%, #1b2a6b 67%)',
  music: 'box',
  steps: [
    { id: 'cover',  label: { zh: '贺卡', en: 'Card' } },
    { id: 'scratch', label: { zh: '刮刮卡', en: 'Scratch' } },
    { id: 'reveal', label: { zh: '刮开后', en: 'Revealed' } },
  ],
  fields: [
    { key: 'occasion', step: 'cover', type: 'select', label: { zh: '哪个节日', en: 'Occasion' }, default: 'valentine',
      options: [
        { v: 'valentine', label: { zh: '情人节 2.14', en: "Valentine's" } },
        { v: 'n520', label: { zh: '520', en: '520' } },
        { v: 'qixi', label: { zh: '七夕', en: 'Qixi' } },
      ] },
    ...JTS.couple('cover'),
    ...JTS.look(null),
    { key: 'headline', step: 'cover', type: 'text', max: 20, label: { zh: '贺卡标题（留空跟着节日自动）', en: 'Card title (empty = automatic)' }, default: '' },
    { key: 'scratchHint', step: 'scratch', type: 'text', max: 24, label: { zh: '刮刮卡上的提示', en: 'Hint on the foil' }, default: { zh: '用手指刮开这里', en: 'Scratch here' } },
    { key: 'secret', step: 'reveal', type: 'text', max: 14, label: { zh: '藏在涂层下面的话', en: 'Hidden message' }, default: { zh: '我爱你', en: 'I love you' } },
    { key: 'photo', step: 'reveal', type: 'image', label: { zh: '一起刮出来的照片（可不放）', en: 'Hidden photo (optional)' } },
    { key: 'message', step: 'reveal', type: 'textarea', label: { zh: '刮开后的祝福', en: 'Message after revealing' },
      default: {
        zh: '节日快乐，我的宝贝。\n不用等节日，\n每一天我都想对你说这句话。',
        en: "Happy holiday, my love.\nI don't need a special day\nto mean these words, but here they are.",
      } },
  ],
});
