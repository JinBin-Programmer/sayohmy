/* 星空告白 —— 字段定义 */
JTS.register({
  id: 'confession',
  version: 3,
  name: { zh: '星空告白', en: 'Written in the Stars' },
  category: { zh: '告白', en: 'Confession' },
  occasions: ['confession'],
  tagline: {
    zh: '一颗一颗点亮星星，每颗都是你们的一个瞬间；连成一颗心（也可以是星星、无限符号、戒指、月亮、钻石），再问出那一句。答应后，夜空亮成黎明。',
    en: 'Light the stars one by one, each one a memory, until they form a heart (or a star, infinity, a ring, the moon or a diamond). Then the question. Say yes, and night turns to dawn.',
  },
  thumb: 'radial-gradient(circle at 72% 32%, #ffe7a3 0 2.5%, transparent 3.5%), radial-gradient(circle at 30% 60%, #fff 0 1.5%, transparent 2.5%), linear-gradient(160deg, #0b0a2a 0%, #2b1b55 60%, #c76b98 135%)',
  music: 'box',
  steps: [
    { id: 'cover', label: { zh: '开场', en: 'Opening' } },
    { id: 'intro', label: { zh: '序', en: 'Prologue' } },
    { id: 'stars', label: { zh: '点星星', en: 'Stars' } },
    { id: 'ask',   label: { zh: '告白', en: 'Question' } },
    { id: 'yes',   label: { zh: '答应后', en: 'After yes' } },
  ],
  fields: [
    // ---- 开场 ----
    ...JTS.couple('cover'),
    ...JTS.look([
      { v: 'violet', swatch: 'linear-gradient(160deg, #07061c, #35215e)', label: { zh: '紫色夜空', en: 'Violet night' } },
      { v: 'ocean', swatch: 'linear-gradient(160deg, #020b1f, #1d4f6e)', label: { zh: '深海蓝', en: 'Deep blue' },
        vars: { '--night-1': '#020b1f', '--night-2': '#0b2a4a', '--night-3': '#1d4f6e', '--glass': 'rgba(6, 26, 48, .6)' } },
      { v: 'aurora', swatch: 'linear-gradient(160deg, #03121a, #1d5a4f)', label: { zh: '极光绿', en: 'Aurora' },
        vars: { '--night-1': '#03121a', '--night-2': '#0c2f35', '--night-3': '#1d5a4f', '--glass': 'rgba(4, 30, 32, .6)' } },
      { v: 'rose', swatch: 'linear-gradient(160deg, #14040f, #6b2149)', label: { zh: '玫瑰夜', en: 'Rose night' },
        vars: { '--night-1': '#14040f', '--night-2': '#3a0f2e', '--night-3': '#6b2149', '--glass': 'rgba(40, 8, 30, .6)' } },
      { v: 'black', swatch: 'linear-gradient(160deg, #000, #1b1b2b)', label: { zh: '纯黑', en: 'Pure black' },
        vars: { '--night-1': '#000', '--night-2': '#07070d', '--night-3': '#1b1b2b', '--glass': 'rgba(12, 12, 20, .65)' } },
    ]),
    { key: 'starColor', step: 'look', type: 'choice', preview: 'stars', label: { zh: '星星的颜色', en: 'Star colour' }, default: 'gold',
      options: [
        { v: 'gold', swatch: 'radial-gradient(circle, #fff8e0 0 25%, #ffe3a3 40%, #20184a 72%)', label: { zh: '金色', en: 'Gold' } },
        { v: 'silver', swatch: 'radial-gradient(circle, #fff 0 25%, #dfe7ff 40%, #20184a 72%)', label: { zh: '银白', en: 'Silver' },
          vars: { '--gold': '#e6ecff', '--gold-2': '#b8c6ef', '--star-lit': '#ffffff', '--star-glow': 'rgba(210, 225, 255, .95)', '--star-halo': 'rgba(160, 190, 255, .35)', '--glass-line': 'rgba(220, 230, 255, .3)' } },
        { v: 'pink', swatch: 'radial-gradient(circle, #fff0f6 0 25%, #ffb3d1 40%, #20184a 72%)', label: { zh: '粉色', en: 'Pink' },
          vars: { '--gold': '#ffc2da', '--gold-2': '#ff8fbd', '--star-lit': '#fff0f6', '--star-glow': 'rgba(255, 170, 205, .95)', '--star-halo': 'rgba(255, 120, 180, .38)', '--glass-line': 'rgba(255, 194, 218, .32)' } },
        { v: 'blue', swatch: 'radial-gradient(circle, #effaff 0 25%, #9fdcff 40%, #20184a 72%)', label: { zh: '冰蓝', en: 'Ice blue' },
          vars: { '--gold': '#a8e2ff', '--gold-2': '#6cc4f5', '--star-lit': '#effaff', '--star-glow': 'rgba(150, 220, 255, .95)', '--star-halo': 'rgba(90, 180, 255, .38)', '--glass-line': 'rgba(168, 226, 255, .32)' } },
      ] },
    { key: 'shape', step: 'look', type: 'choice', preview: 'stars', label: { zh: '星座连成什么', en: 'Constellation shape' }, default: 'heart',
      options: [
        { v: 'heart', icon: '❤️', label: { zh: '爱心', en: 'Heart' } },
        { v: 'star', icon: '⭐', label: { zh: '星星', en: 'Star' } },
        { v: 'infinity', icon: '♾️', label: { zh: '无限', en: 'Infinity' } },
        { v: 'ring', icon: '💍', label: { zh: '戒指', en: 'Ring' } },
        { v: 'moon', icon: '🌙', label: { zh: '月亮', en: 'Moon' } },
        { v: 'diamond', icon: '💎', label: { zh: '钻石', en: 'Diamond' } },
      ] },

    // ---- 序 ----
    { key: 'introLines', step: 'intro', type: 'lines',
      label: { zh: '一句一句浮现的话（一行一句）', en: 'Lines that fade in one by one' },
      hint: { zh: '3–5 句最好，每句短一点', en: '3–5 short lines work best' },
      default: {
        zh: ['今晚的星星很多', '我数了很久', '发现每一颗', '都和你有关'],
        en: ['There are so many stars tonight', 'I tried to count them', 'and somehow', 'every one of them is you'],
      } },
    { key: 'goLabel', step: 'intro', type: 'text', max: 12, label: { zh: '按钮文字', en: 'Button text' }, default: { zh: '陪我看看', en: 'Look with me' } },

    // ---- 点星星 ----
    { key: 'starsHint', step: 'stars', type: 'text', max: 30,
      label: { zh: '提示语', en: 'Hint' }, default: { zh: '点亮发光的那颗星', en: 'Tap the glowing star' } },
    { key: 'memories', step: 'stars', type: 'lines',
      label: { zh: '每颗星里的回忆（一行一颗，6–10 颗）', en: 'A memory in each star (one per line, 6–10)' },
      hint: { zh: '写几行就有几颗星，最后连成你选的形状；不够 6 行会用 ♥ 补上', en: 'One star per line; together they form the shape you picked. Fewer than 6 are filled with ♥' },
      default: {
        zh: ['第一次见面，你笑得好亮', '你记得我不吃香菜', '下雨天，你把伞往我这边歪', '凌晨两点还在聊天', '你说"到家了告诉我"', '每次想你的时候'],
        en: ['The first time you smiled at me', 'You remembered I hate coriander', 'You tilted the umbrella my way', 'Talking until 2am', '"Text me when you get home"', 'Every time I think of you'],
      } },

    // ---- 告白 ----
    { key: 'askEyebrow', step: 'ask', type: 'text', max: 14, label: { zh: '小标题', en: 'Small heading' }, default: { zh: '最后一颗星', en: 'The last star' } },
    { key: 'role', step: 'ask', type: 'text', max: 10, label: { zh: '想让对方做你的…', en: 'You want them to be your…' }, default: { she: { zh: '女朋友', en: 'girlfriend' }, he: { zh: '男朋友', en: 'boyfriend' }, they: { zh: '另一半', en: 'partner' } } },
    { key: 'question', step: 'ask', type: 'textarea',
      label: { zh: '那一句', en: 'The question' },
      hint: { zh: '{to} = 收到的人，{from} = 送的人，{role} = 上面那格；*星号* 包住的字会发光', en: '{to} = receiver, {from} = sender, {role} = the box above; *stars* make words glow' },
      default: { zh: '{to}，\n你愿意做我的*{role}*吗？', en: '{to},\nwill you be my *{role}*?' } },
    { key: 'yesLabel', step: 'ask', type: 'text', max: 10, label: { zh: '"愿意"按钮', en: '"Yes" button' }, default: { zh: '我愿意', en: 'Yes' } },
    { key: 'noLabel', step: 'ask', type: 'text', max: 10, label: { zh: '另一个按钮', en: 'Other button' }, default: { zh: '再想想', en: 'Not yet' } },
    { key: 'pleas', step: 'ask', type: 'lines',
      label: { zh: '按"再想想"后出现的话（一行一句）', en: 'Lines after pressing the other button' },
      hint: { zh: '每按一次，就有一颗星掉下来；说完以后两个按钮都会变成"愿意"', en: 'Each press makes a star fall; when these run out, both buttons say yes' },
      default: {
        zh: ['掉了一颗星…再想想好不好', '星星越来越少了', '最后一次机会哦', '那……我就当你答应了'],
        en: ['A star just fell… think again?', 'The sky is getting darker', 'Last chance', 'Then I\'ll take that as a yes'],
      } },

    // ---- 答应后 ----
    { key: 'photo', step: 'yes', type: 'image', label: { zh: '放进星座里的合照（可不放）', en: 'Photo inside the constellation (optional)' } },
    { key: 'yesTitle', step: 'yes', type: 'textarea',
      label: { zh: '大标题', en: 'Headline' }, hint: { zh: '*星号* 包住的字会发光', en: '*stars* make words glow' },
      default: { zh: '从今晚起，\n我们是*我们*。', en: 'From tonight,\nit\'s *us*.' } },
    { key: 'yesText', step: 'yes', type: 'textarea',
      label: { zh: '想说的话', en: 'Message' },
      default: { zh: '谢谢你，愿意做我的那颗星。\n以后每个晚上，都想和你一起看。', en: 'Thank you for being my star.\nI want to watch every night sky with you.' } },
  ],
});
