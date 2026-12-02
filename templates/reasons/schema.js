/* 爱你的理由 · 卡片 —— 字段定义 */
JTS.register({
  id: 'reasons',
  version: 1,
  name: { zh: '爱你的 N 个理由', en: 'Reasons I Love You' },
  category: { zh: '理由卡', en: 'Reasons' },
  occasions: ['anniversary', 'birthday', 'confession', 'festival'],
  tagline: {
    zh: '一叠撞色大海报卡片，每张写一个爱 TA 的理由，手指一划飞走下一张，最后一张写着"还有无数个"。',
    en: 'A deck of bold poster cards, one reason each. Swipe them away one by one, until the last card: "and countless more".',
  },
  thumb: 'linear-gradient(135deg, #e8553e 0 33%, #f2b134 33% 66%, #2c4bd8 66%)',
  music: 'box',
  steps: [
    { id: 'cover', label: { zh: '封面', en: 'Cover' } },
    { id: 'deck',  label: { zh: '卡片', en: 'Cards' } },
    { id: 'end',   label: { zh: '结尾', en: 'Ending' } },
  ],
  fields: [
    ...JTS.couple('cover'),
    ...JTS.look([
      { v: 'retro', swatch: 'conic-gradient(#e8553e 0 25%, #f2b134 0 50%, #2c4bd8 0 75%, #f59bb6 0)', label: { zh: '复古撞色', en: 'Retro pop' } },
      { v: 'pastel', swatch: 'conic-gradient(#ff8fab 0 25%, #ffd166 0 50%, #7aa7ff 0 75%, #c3a6ff 0)', label: { zh: '马卡龙', en: 'Pastel' },
        vars: { '--bg': '#fbf5ef', '--tomato': '#ff8fab', '--mustard': '#ffd166', '--cobalt': '#7aa7ff', '--pink': '#c3a6ff', '--mint': '#7fd1b9' } },
      { v: 'ocean', swatch: 'conic-gradient(#0f6e8c 0 25%, #f2c14e 0 50%, #1d3557 0 75%, #7ec4cf 0)', label: { zh: '海洋', en: 'Ocean' },
        vars: { '--bg': '#eef4f7', '--tomato': '#0f6e8c', '--mustard': '#f2c14e', '--cobalt': '#1d3557', '--pink': '#7ec4cf', '--mint': '#2a9d8f' } },
      { v: 'berry', swatch: 'conic-gradient(#b5179e 0 25%, #ff9e00 0 50%, #560bad 0 75%, #f72585 0)', label: { zh: '莓果', en: 'Berry' },
        vars: { '--bg': '#f8eef2', '--tomato': '#b5179e', '--mustard': '#ff9e00', '--cobalt': '#560bad', '--pink': '#f72585', '--mint': '#4cc9f0' } },
      { v: 'earth', swatch: 'conic-gradient(#bc6c25 0 25%, #dda15e 0 50%, #283618 0 75%, #e5989b 0)', label: { zh: '大地色', en: 'Earthy' },
        vars: { '--bg': '#f1ebe1', '--tomato': '#bc6c25', '--mustard': '#dda15e', '--cobalt': '#283618', '--pink': '#e5989b', '--mint': '#606c38' } },
    ], 'confetti'),
    { key: 'title', step: 'cover', type: 'text', max: 24, label: { zh: '封面标题', en: 'Cover title' },
      hint: { zh: '{n} 会换成理由的数量', en: '{n} becomes the number of reasons' }, default: { zh: '爱你的 {n} 个理由', en: '{n} reasons I love you' } },
    { key: 'reasons', step: 'deck', type: 'lines', label: { zh: '理由（一行一个，最多 52 个）', en: 'Reasons (one per line, up to 52)' },
      default: {
        zh: ['你笑起来眼睛会弯', '你记得我随口说过的话', '你吃东西的样子超可爱', '你会在我累的时候抱抱我', '你认真工作的样子很迷人', '你说晚安的语气', '你连生气都很可爱', '和你在一起，我变成更好的人'],
        en: ['Your eyes curl up when you laugh', 'You remember things I said in passing', 'The way you eat is adorable', 'You hug me when I am tired', 'You look amazing when you focus', 'How you say good night', 'Even your angry face is cute', 'You make me a better person'],
      } },
    { key: 'endTitle', step: 'end', type: 'text', max: 24, label: { zh: '最后一张卡', en: 'Last card' }, default: { zh: '还有无数个……', en: 'and countless more…' } },
    { key: 'endText', step: 'end', type: 'textarea', label: { zh: '结尾的话', en: 'Ending message' },
      default: { zh: '理由写不完，\n因为每天都会多一个。', en: "I'll never finish this list,\nbecause I find a new one every day." } },
  ],
});
