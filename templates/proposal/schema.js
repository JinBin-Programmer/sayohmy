/* 求婚 · 戒指盒 —— 字段定义 */
JTS.register({
  id: 'proposal',
  version: 1,
  name: { zh: '戒指盒求婚', en: 'The Ring Box' },
  category: { zh: '求婚', en: 'Proposal' },
  occasions: ['proposal'],
  tagline: {
    zh: '丝绒戒指盒慢慢打开，钻石一闪一闪；两个按钮都是"我愿意"。答应后金色彩带落下，盖上订婚纪念章。',
    en: 'A velvet ring box opens, the diamond glints, and both buttons say yes. Then gold confetti and an engagement seal.',
  },
  thumb: 'radial-gradient(circle at 50% 45%, #f6d77a 0 6%, transparent 7%), radial-gradient(ellipse at 50% 60%, #7a1a33, #2a0612 75%)',
  music: 'box',
  steps: [
    { id: 'cover', label: { zh: '戒指盒', en: 'Ring box' } },
    { id: 'story', label: { zh: '想说的话', en: 'Words' } },
    { id: 'ask',   label: { zh: '求婚', en: 'Question' } },
    { id: 'yes',   label: { zh: '答应后', en: 'After yes' } },
  ],
  fields: [
    ...JTS.couple('cover'),
    ...JTS.look([
      { v: 'red', swatch: 'linear-gradient(160deg, #a52a4d, #4a0b1e)', label: { zh: '酒红丝绒', en: 'Red velvet' } },
      { v: 'navy', swatch: 'linear-gradient(160deg, #2f4f9a, #0d1a40)', label: { zh: '深蓝丝绒', en: 'Navy velvet' },
        vars: { '--velvet-l': '#2f4f9a', '--velvet': '#1c3370', '--velvet-2': '#0d1a40', '--velvet-d': '#081230', '--wine': '#060d22', '--wine-l': '#142a5a' } },
      { v: 'emerald', swatch: 'linear-gradient(160deg, #1f7a5a, #06331f)', label: { zh: '祖母绿丝绒', en: 'Emerald velvet' },
        vars: { '--velvet-l': '#1f7a5a', '--velvet': '#0f5a40', '--velvet-2': '#06331f', '--velvet-d': '#04261a', '--wine': '#03170f', '--wine-l': '#0b3b2a' } },
      { v: 'black', swatch: 'linear-gradient(160deg, #3a3a40, #0e0e10)', label: { zh: '黑色丝绒', en: 'Black velvet' },
        vars: { '--velvet-l': '#3a3a40', '--velvet': '#222226', '--velvet-2': '#0e0e10', '--velvet-d': '#08080a', '--wine': '#050506', '--wine-l': '#1a1a20' } },
      { v: 'blush', swatch: 'linear-gradient(160deg, #e88aa6, #8f3552)', label: { zh: '樱花粉丝绒', en: 'Blush pink' },
        vars: { '--velvet-l': '#e88aa6', '--velvet': '#c9607f', '--velvet-2': '#8f3552', '--velvet-d': '#6e2840', '--wine': '#3a1222', '--wine-l': '#7a2c48' } },
    ]),
    { key: 'gem', step: 'look', type: 'choice', preview: 'ask', label: { zh: '戒指上的宝石', en: 'Ring stone' }, default: 'diamond',
      options: [
        { v: 'diamond', swatch: 'linear-gradient(135deg, #fff, #cfe8ff 50%, #8fb9e8)', label: { zh: '钻石', en: 'Diamond' } },
        { v: 'ruby', swatch: 'linear-gradient(135deg, #ffd0d8, #e0115f 50%, #7a0026)', label: { zh: '红宝石', en: 'Ruby' } },
        { v: 'sapphire', swatch: 'linear-gradient(135deg, #d6e4ff, #2f5fd0 50%, #0f2a6e)', label: { zh: '蓝宝石', en: 'Sapphire' } },
        { v: 'emerald', swatch: 'linear-gradient(135deg, #d4ffe8, #1fa96b 50%, #06502f)', label: { zh: '祖母绿', en: 'Emerald' } },
        { v: 'pink', swatch: 'linear-gradient(135deg, #fff0f6, #ff8fc0 50%, #c2457d)', label: { zh: '粉钻', en: 'Pink diamond' } },
      ] },
    { key: 'cut', step: 'look', type: 'choice', preview: 'ask', label: { zh: '宝石形状', en: 'Stone shape' }, default: 'round',
      options: [
        { v: 'round', icon: '💎', label: { zh: '经典', en: 'Classic' } },
        { v: 'heart', icon: '💗', label: { zh: '心形', en: 'Heart' } },
      ] },
    { key: 'metal', step: 'look', type: 'choice', preview: 'ask', label: { zh: '戒圈', en: 'Band' }, default: 'gold',
      options: [
        { v: 'gold', swatch: 'linear-gradient(135deg, #fff1c2, #e7c46a 45%, #9c6d1c)', label: { zh: '黄金', en: 'Gold' } },
        { v: 'silver', swatch: 'linear-gradient(135deg, #ffffff, #c9ced6 45%, #7d8591)', label: { zh: '铂金', en: 'Platinum' } },
        { v: 'rose', swatch: 'linear-gradient(135deg, #ffe1d6, #e6a08a 45%, #a45a48)', label: { zh: '玫瑰金', en: 'Rose gold' } },
      ] },
    { key: 'boxHint', step: 'cover', type: 'text', max: 20, label: { zh: '盒子下面的提示', en: 'Hint under the box' }, default: { zh: '轻触，打开它', en: 'Tap to open' } },

    { key: 'storyLines', step: 'story', type: 'lines', label: { zh: '戒指出现时一句句浮现的话', en: 'Lines that appear as the ring shines' },
      hint: { zh: '3–5 句', en: '3–5 lines' },
      default: {
        zh: ['从遇见你的那天起', '我就想好了以后的每一天', '想和你一起醒来', '一起变老'],
        en: ['From the day I met you', 'I knew how I wanted every day to look', 'waking up next to you', 'and growing old together'],
      } },

    { key: 'question', step: 'ask', type: 'textarea', label: { zh: '求婚的那一句', en: 'The question' },
      hint: { zh: '{to} = 收到的人；*星号* 包住的字会变金色', en: '{to} = receiver; *stars* turn words gold' },
      default: {
        she: { zh: '{to}，\n你愿意*嫁给我*吗？', en: '{to},\nwill you *marry me*?' },
        he: { zh: '{to}，\n你愿意*娶我*吗？', en: '{to},\nwill you *marry me*?' },
        they: { zh: '{to}，\n你愿意*和我结婚*吗？', en: '{to},\nwill you *marry me*?' },
      } },
    { key: 'yesLabel', step: 'ask', type: 'text', max: 10, label: { zh: '按钮一', en: 'Button 1' }, default: { zh: '我愿意', en: 'Yes' } },
    { key: 'yesLabel2', step: 'ask', type: 'text', max: 10, label: { zh: '按钮二（也是答应）', en: 'Button 2 (also yes)' }, default: { zh: '当然愿意', en: 'Of course!' } },

    { key: 'photo', step: 'yes', type: 'image', label: { zh: '合照（可不放）', en: 'Photo (optional)' } },
    { key: 'yesTitle', step: 'yes', type: 'textarea', label: { zh: '大标题', en: 'Headline' },
      default: { she: { zh: '她答应了！', en: 'She said yes!' }, he: { zh: '他答应了！', en: 'He said yes!' }, they: { zh: 'TA 答应了！', en: 'They said yes!' } } },
    { key: 'yesText', step: 'yes', type: 'textarea', label: { zh: '想说的话', en: 'Message' },
      default: {
        zh: '谢谢你，愿意把余生交给我。\n往后的柴米油盐、日出日落，\n我都想和你一起。',
        en: 'Thank you for saying yes to forever.\nEvery sunrise and every ordinary Tuesday,\nI want them all with you.',
      } },
    { key: 'sealText', step: 'yes', type: 'text', max: 12, label: { zh: '纪念章上的字', en: 'Seal text' }, default: { zh: '订婚纪念', en: 'Engaged' } },
  ],
});
