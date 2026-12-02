/* 幸运转盘 · 转到什么送什么 —— 字段定义 */
JTS.register({
  id: 'wheel',
  version: 1,
  name: { zh: '幸运转盘', en: 'Spin the Wheel' },
  category: { zh: '礼物券', en: 'Gift coupons' },
  occasions: ['birthday', 'anniversary', 'apology', 'festival', 'thanks'],
  tagline: {
    zh: '一个写满礼物的转盘："按摩一次""我煮你最爱的菜""今天家务我包"……TA 转几次，就赢几张券，最后截图来兑换。',
    en: 'A wheel full of little gifts: a massage, your favourite dinner cooked by me, a day with no chores… They spin, win coupons, and screenshot them to redeem.',
  },
  thumb: 'conic-gradient(#ff6b8b 0 60deg, #ffd166 0 120deg, #4cc9a0 0 180deg, #6aa8ff 0 240deg, #b48cff 0 300deg, #ff9f5a 0)',
  music: 'box',
  steps: [
    { id: 'cover', label: { zh: '封面', en: 'Cover' } },
    { id: 'spin', label: { zh: '转盘', en: 'Wheel' } },
    { id: 'end', label: { zh: '我的券', en: 'My coupons' } },
  ],
  fields: [
    ...JTS.couple('cover'),
    ...JTS.look([
      { v: 'candy', swatch: 'conic-gradient(#ff6b8b 0 25%, #ffd166 0 50%, #4cc9a0 0 75%, #6aa8ff 0)', label: { zh: '糖果', en: 'Candy' } },
      { v: 'retro', swatch: 'conic-gradient(#e8553e 0 25%, #f2b134 0 50%, #2c4bd8 0 75%, #f3ecdf 0)', label: { zh: '复古', en: 'Retro' },
        vars: { '--bg': '#f3ecdf', '--bg2': '#e9dcc4', '--ink': '#1d1a16', '--accent': '#e8553e', '--c1': '#e8553e', '--c2': '#f2b134', '--c3': '#2c4bd8', '--c4': '#f59bb6', '--c5': '#4fb38d', '--c6': '#ffffff' } },
      { v: 'night', swatch: 'conic-gradient(#ff4d8d 0 25%, #ffd84d 0 50%, #3ee0c5 0 75%, #1b1740 0)', label: { zh: '霓虹夜', en: 'Neon night' },
        vars: { '--bg': '#1b1740', '--bg2': '#2d2466', '--ink': '#ffffff', '--soft': '#cfc6f5', '--accent': '#ff4d8d', '--c1': '#ff4d8d', '--c2': '#ffd84d', '--c3': '#3ee0c5', '--c4': '#8b7dff', '--c5': '#ff9a4d', '--c6': '#5ac8ff',
          '--music-fg': '#fff', '--music-bg': 'rgba(255,255,255,.12)', '--music-line': 'rgba(255,255,255,.3)' } },
      { v: 'mint', swatch: 'conic-gradient(#2a9d8f 0 25%, #e9c46a 0 50%, #f4a261 0 75%, #e76f51 0)', label: { zh: '夏天', en: 'Summer' },
        vars: { '--bg': '#eef8f4', '--bg2': '#cfeee3', '--ink': '#173b35', '--accent': '#e76f51', '--c1': '#2a9d8f', '--c2': '#e9c46a', '--c3': '#f4a261', '--c4': '#e76f51', '--c5': '#83c5be', '--c6': '#fff7e6' } },
    ], 'confetti'),
    { key: 'title', step: 'cover', type: 'text', max: 24, label: { zh: '封面标题', en: 'Cover title' }, default: { zh: '转一下，看你赢到什么', en: 'Spin to see what you win' } },
    { key: 'prizes', step: 'spin', type: 'lines', max: 10, label: { zh: '转盘上的礼物（一行一格，2–10 个）', en: 'Gifts on the wheel (one per line, 2–10)' },
      default: {
        zh: ['全身按摩一次', '我煮你最爱的菜', '电影之夜，你来选', '早餐送到床边', '今天家务我包', '一个愿望，什么都行'],
        en: ['A full body massage', 'I cook your favourite dinner', 'Movie night, you pick', 'Breakfast in bed', 'A day with no chores', 'One wish, anything'],
      } },
    { key: 'spins', step: 'spin', type: 'number', min: 1, max: 10, label: { zh: '可以转几次', en: 'How many spins' }, default: 3 },
    { key: 'valid', step: 'spin', type: 'text', max: 40, label: { zh: '券上的小字', en: 'Small print on each coupon' },
      default: { zh: '永久有效 · 随时找我兑换', en: 'Never expires · redeem with me anytime' } },
    { key: 'endTitle', step: 'end', type: 'text', max: 24, label: { zh: '结尾标题', en: 'Ending title' }, default: { zh: '这些都是你的了', en: 'These are all yours' } },
    { key: 'endText', step: 'end', type: 'textarea', label: { zh: '结尾的话', en: 'Ending message' },
      default: { zh: '截图这一页，想用的时候拿给我看。\n生日快乐，我的大奖是你。', en: "Screenshot this page and show me when you want to use one.\nHappy birthday. You're my jackpot." } },
  ],
});
