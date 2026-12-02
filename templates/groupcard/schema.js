/* 大家一起签的卡 —— 字段定义
   RM10：送的人自己把大家的话填进去；RM19（group 套餐）：放上网后多一条签名链接，丢进群组，每个人自己来写 */
JTS.register({
  id: 'groupcard',
  version: 1,
  group: true,
  name: { zh: '大家一起签的卡', en: 'The Group Card' },
  category: { zh: '一起签', en: 'Group card' },
  occasions: ['birthday', 'farewell', 'thanks', 'congrats'],
  tagline: {
    zh: '像办公室传来传去的那张大卡片：生日、告别、感谢、恭喜。把签名链接丢进群组，每个人用自己的笔迹颜色写一句、放张照片，最后整张卡一起送给 TA。',
    en: 'Like the big card that goes around the office: birthdays, farewells, thank-yous, congrats. Drop the signing link in the group chat, everyone writes a line in their own pen colour, then the whole card goes to them.',
  },
  thumb: 'linear-gradient(160deg, #ff6b8b 0 45%, #fffaf2 45%)',
  music: 'box',
  share: {
    wa: { zh: '大家一起给你签了一张卡 💌 点开看看：{url}', en: 'We all signed a card for you 💌 Open it here: {url}' },
    qrTitle: { zh: '给 {girl} 的卡', en: 'A card for {girl}' },
    qrLine: { zh: '来自 {boy}', en: 'From {boy}' },
    qrScan: { zh: '扫一扫，打开大家的卡', en: 'Scan to open the card' },
  },
  steps: [
    { id: 'cover', label: { zh: '封面', en: 'Cover' } },
    { id: 'inside', label: { zh: '卡里面', en: 'Inside' } },
    { id: 'sign', label: { zh: '朋友签名的页面', en: 'Signing page' } },
  ],
  fields: [
    ...JTS.names('cover',
      { label: { zh: '谁送的（例：市场部全体、305 班）', en: 'From (e.g. The Marketing Team, Class 5B)' }, default: { zh: '市场部全体', en: 'The Marketing Team' } },
      { label: { zh: '卡是给谁的', en: 'Who the card is for' }, default: { zh: '小雨', en: 'Amy' } }),
    { key: 'occasion', step: 'look', type: 'choice', label: { zh: '什么场合', en: 'Occasion' }, default: 'birthday',
      options: [
        { v: 'birthday', icon: '🎂', label: { zh: '生日', en: 'Birthday' } },
        { v: 'farewell', icon: '👋', label: { zh: '告别', en: 'Farewell' } },
        { v: 'thanks', icon: '💐', label: { zh: '感谢', en: 'Thank you' } },
        { v: 'congrats', icon: '🎉', label: { zh: '恭喜', en: 'Congrats' } },
        { v: 'getwell', icon: '🌷', label: { zh: '早日康复', en: 'Get well' } },
      ] },
    ...JTS.look(null, 'confetti'),
    { key: 'headline', step: 'cover', type: 'text', max: 24, label: { zh: '封面大字（留空跟着场合自动）', en: 'Cover headline (empty = automatic)' }, default: '' },
    { key: 'message', step: 'inside', type: 'textarea', label: { zh: '最上面那段话（代表大家）', en: 'The main message at the top (from everyone)' },
      default: {
        zh: '这一年有你在，上班都变得好玩了。\n大家有好多话想跟你说，都写在下面了 ↓',
        en: 'Work is so much more fun with you around.\nEveryone had something to say, so here it is ↓',
      } },
    { key: 'notes', step: 'inside', type: 'list', max: 40, min: 0, label: { zh: '你先帮大家写的话（朋友自己签的会自动加在后面）', en: 'Messages you add yourself (friends who sign are added after these)' },
      itemLabel: { zh: '一句', en: 'Message' },
      item: [
        { key: 'name', type: 'text', max: 30, label: { zh: '名字', en: 'Name' } },
        { key: 'text', type: 'textarea', label: { zh: '想说的话', en: 'Message' } },
        { key: 'photo', type: 'image', label: { zh: '照片（可不放）', en: 'Photo (optional)' } },
      ],
      default: {
        zh: [
          { name: '阿明', text: '生日快乐！谢谢你每次都帮我 cover 🙏 今晚的蛋糕我请！', photo: '' },
          { name: 'Siti', text: '最可爱的同事，新的一岁继续发光 ✨', photo: '' },
          { name: '老陈', text: '祝你天天开心，少加班，多放假。', photo: '' },
          { name: 'Priya', text: '没有你，我们的午餐群组就不完整了 😂 生日快乐！', photo: '' },
        ],
        en: [
          { name: 'Ben', text: 'Happy birthday! Thanks for always covering for me 🙏 Cake tonight is on me!', photo: '' },
          { name: 'Siti', text: 'To the sweetest colleague: keep shining this year ✨', photo: '' },
          { name: 'Mr. Tan', text: 'Wishing you more holidays and less overtime.', photo: '' },
          { name: 'Priya', text: "Our lunch group isn't the same without you 😂 Happy birthday!", photo: '' },
        ],
      } },
    { key: 'signHint', step: 'sign', type: 'textarea', label: { zh: '签名页上给朋友看的话', en: 'Note for friends on the signing page' },
      hint: { zh: '买了"一起签"（RM19），放上网后会有一条签名链接，丢进群组就可以', en: 'With group signing (RM19) you get a signing link after the page is online. Drop it in the group chat.' },
      default: { zh: '给 TA 写几句话吧！\n星期五我们会一起把卡送给 TA，先别说出去 🤫', en: "Write a few words!\nWe're giving the card on Friday, so keep it a secret 🤫" } },
  ],
});
