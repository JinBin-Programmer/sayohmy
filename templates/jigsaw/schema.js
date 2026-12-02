/* 照片拼图 · 拼好了才看到想说的话 —— 字段定义 */
JTS.register({
  id: 'jigsaw',
  version: 1,
  name: { zh: '照片拼图', en: 'Photo Jigsaw' },
  category: { zh: '小游戏', en: 'Mini game' },
  occasions: ['anniversary', 'birthday', 'confession', 'longdistance', 'thanks'],
  tagline: {
    zh: '把你们的照片打散成拼图，点两块就换位置。全部拼好的那一刻，照片亮起来，你想说的话才出现。',
    en: 'Your photo, scrambled into a puzzle. Tap two pieces to swap them. The moment it\'s whole, the photo lights up and your message appears.',
  },
  thumb: 'conic-gradient(from 0deg at 50% 50%, #ff9a8b 0 25%, #ffd3a5 0 50%, #a18cd1 0 75%, #fbc2eb 0)',
  music: 'box',
  steps: [
    { id: 'cover', label: { zh: '封面', en: 'Cover' } },
    { id: 'puzzle', label: { zh: '拼图', en: 'Puzzle' } },
    { id: 'end', label: { zh: '拼好了', en: 'Solved' } },
  ],
  fields: [
    ...JTS.couple('cover'),
    ...JTS.look([
      { v: 'peach', swatch: 'linear-gradient(160deg, #fff1eb, #ffd3c4)', label: { zh: '蜜桃', en: 'Peach' } },
      { v: 'lilac', swatch: 'linear-gradient(160deg, #f5f0ff, #d9c9ff)', label: { zh: '淡紫', en: 'Lilac' },
        vars: { '--bg': '#f6f1ff', '--bg2': '#ddd0ff', '--ink': '#30244d', '--soft': '#6f6390', '--accent': '#7c5cff' } },
      { v: 'sky', swatch: 'linear-gradient(160deg, #eef7ff, #c4e2ff)', label: { zh: '天空', en: 'Sky' },
        vars: { '--bg': '#eff7ff', '--bg2': '#c6e2ff', '--ink': '#173250', '--soft': '#58708c', '--accent': '#2f7de1' } },
      { v: 'night', swatch: 'linear-gradient(160deg, #1d1b33, #3d2f5c)', label: { zh: '夜晚', en: 'Night' },
        vars: { '--bg': '#1d1b33', '--bg2': '#3d2f5c', '--ink': '#fbf6ff', '--soft': '#c4bcdc', '--accent': '#ff8fb1', '--card': 'rgba(255,255,255,.08)',
          '--music-fg': '#fff', '--music-bg': 'rgba(255,255,255,.12)', '--music-line': 'rgba(255,255,255,.3)' } },
    ], 'hearts'),
    { key: 'size', step: 'look', type: 'choice', preview: 'puzzle', label: { zh: '难度', en: 'Difficulty' }, default: '3',
      options: [
        { v: '3', icon: '🧩', label: { zh: '简单 3×3', en: 'Easy 3×3' } },
        { v: '4', icon: '🧠', label: { zh: '难一点 4×4', en: 'Harder 4×4' } },
      ] },
    { key: 'title', step: 'cover', type: 'text', max: 24, label: { zh: '封面标题', en: 'Cover title' }, default: { zh: '给你的一个小拼图', en: 'A little puzzle for you' } },
    { key: 'photo', step: 'puzzle', type: 'image', label: { zh: '拼图的照片（最好是正方形）', en: 'Puzzle photo (square works best)' },
      hint: { zh: '不放的话，会用一张画好的你们名字的图', en: 'Leave it empty to use a drawing with your names' } },
    { key: 'endTitle', step: 'end', type: 'text', max: 24, label: { zh: '拼好以后的标题', en: 'Title when solved' }, default: { zh: '拼好了，就像我们', en: 'Pieced together, like us' } },
    { key: 'endText', step: 'end', type: 'textarea', label: { zh: '想说的话', en: 'Your message' },
      default: { zh: '少了哪一块都不完整。\n谢谢你，成为我最重要的那一块。', en: "It's never whole with a piece missing.\nThank you for being my favourite piece." } },
  ],
});
