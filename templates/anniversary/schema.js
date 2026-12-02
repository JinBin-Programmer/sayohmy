/* 纪念日时间线 —— 字段定义 */
JTS.register({
  id: 'anniversary',
  version: 2,
  name: { zh: '纪念日时间线', en: 'Anniversary Timeline' },
  category: { zh: '纪念日', en: 'Anniversary' },
  occasions: ['anniversary'],
  tagline: {
    zh: '撕开一张电影票，看在一起的天数一秒一秒跳，往下滑，每张拍立得慢慢显影。',
    en: 'Tear open a ticket, watch your days-together count tick, then scroll as each polaroid slowly develops.',
  },
  thumb: 'linear-gradient(160deg, #f6efe3 0%, #efd9c3 55%, #c8553d 140%)',
  music: 'box',
  steps: [
    { id: 'cover',    label: { zh: '票根', en: 'Ticket' } },
    { id: 'hero',     label: { zh: '天数', en: 'Counter' } },
    { id: 'timeline', label: { zh: '时间线', en: 'Timeline' } },
    { id: 'ending',   label: { zh: '结尾', en: 'Ending' } },
  ],
  fields: [
    // ---- 票根 ----
    ...JTS.couple('cover'),
    ...JTS.look([
      { v: 'vintage', swatch: 'linear-gradient(135deg, #f6efe3 50%, #c8553d 50%)', label: { zh: '复古纸张', en: 'Vintage paper' } },
      { v: 'blush', swatch: 'linear-gradient(135deg, #f8ebec 50%, #c2456b 50%)', label: { zh: '玫瑰粉', en: 'Blush' },
        vars: { '--paper': '#f8ebec', '--paper-2': '#f1dde0', '--card': '#fffafa', '--ink': '#4a2a33', '--ink-soft': '#8d6a73', '--line': '#e6c8cf', '--accent': '#c2456b', '--accent-soft': '#f3c6d3', '--gold': '#c99a3a', '--music-line': '#e6c8cf' } },
      { v: 'sage', swatch: 'linear-gradient(135deg, #eef0e6 50%, #4f7a5a 50%)', label: { zh: '鼠尾草绿', en: 'Sage' },
        vars: { '--paper': '#eef0e6', '--paper-2': '#e1e6d6', '--card': '#fbfcf7', '--ink': '#2f3a2c', '--ink-soft': '#6f7a68', '--line': '#cfd8c2', '--accent': '#4f7a5a', '--accent-soft': '#c9dccb', '--gold': '#b39a3c', '--music-line': '#cfd8c2' } },
      { v: 'ocean', swatch: 'linear-gradient(135deg, #eaf0f5 50%, #2f6aa3 50%)', label: { zh: '海蓝', en: 'Ocean' },
        vars: { '--paper': '#eaf0f5', '--paper-2': '#dbe5ee', '--card': '#f9fbfd', '--ink': '#1f2f44', '--ink-soft': '#64748a', '--line': '#c8d5e2', '--accent': '#2f6aa3', '--accent-soft': '#c4d9ee', '--gold': '#c9a227', '--music-line': '#c8d5e2' } },
      { v: 'lilac', swatch: 'linear-gradient(135deg, #f1edf6 50%, #7a5bb5 50%)', label: { zh: '丁香紫', en: 'Lilac' },
        vars: { '--paper': '#f1edf6', '--paper-2': '#e5def0', '--card': '#fcfaff', '--ink': '#33294a', '--ink-soft': '#776d8f', '--line': '#d8cde8', '--accent': '#7a5bb5', '--accent-soft': '#dcd0f2', '--gold': '#c9a227', '--music-line': '#d8cde8' } },
    ]),
    { key: 'startDate', step: 'cover', type: 'date', label: { zh: '在一起的那天', en: 'The day it started' }, default: '2023-05-20' },
    { key: 'coverTitle', step: 'cover', type: 'text', max: 14, label: { zh: '票上的片名', en: 'Title on the ticket' }, default: { zh: '我们的故事', en: 'Our Story' } },

    // ---- 天数 ----
    { key: 'heroLine', step: 'hero', type: 'text', max: 24, label: { zh: '数字上面那句', en: 'Line above the number' }, default: { zh: '我们已经在一起', en: "We've been together for" } },
    { key: 'heroAfter', step: 'hero', type: 'text', max: 30, label: { zh: '数字下面那句', en: 'Line below the number' }, default: { zh: '每一天，都算数。', en: 'and every single one counts.' } },

    // ---- 时间线 ----
    { key: 'moments', step: 'timeline', type: 'list', max: 40, min: 1,
      label: { zh: '我们的时刻', en: 'Our moments' },
      hint: { zh: '按时间顺序写；照片可以不放', en: 'In date order; photos are optional' },
      itemLabel: { zh: '时刻', en: 'Moment' },
      item: [
        { key: 'date', type: 'date', label: { zh: '日期', en: 'Date' } },
        { key: 'title', type: 'text', max: 20, label: { zh: '标题', en: 'Title' } },
        { key: 'text', type: 'textarea', label: { zh: '那天的事', en: 'What happened' } },
        { key: 'photo', type: 'media', label: { zh: '照片或视频', en: 'Photo or video' } },
      ],
      default: [
        { date: '2023-05-20', photo: '', title: { zh: '第一次见面', en: 'The day we met' },
          text: { zh: '那天你迟到了十分钟，\n可我一点都不想走。', en: 'You were ten minutes late,\nand I didn\'t want to leave at all.' } },
        { date: '2023-06-14', photo: '', title: { zh: '第一次约会', en: 'First date' },
          text: { zh: '电影演了什么我全忘了，\n只记得你笑起来的样子。', en: "I can't remember the movie.\nI only remember your laugh." } },
        { date: '2023-09-01', photo: '', title: { zh: '第一次旅行', en: 'First trip' },
          text: { zh: '坐了好久的车，\n你靠在我肩上睡着了。', en: 'A long ride,\nand you fell asleep on my shoulder.' } },
        { date: '2024-02-14', photo: '', title: { zh: '第一个情人节', en: 'First Valentine\'s' },
          text: { zh: '你说花不重要，\n可还是偷偷拍了好多张。', en: 'You said flowers didn\'t matter,\nthen took a hundred photos of them.' } },
        { date: '2025-05-20', photo: '', title: { zh: '两周年', en: 'Two years' },
          text: { zh: '还是那家店，\n还是你最爱的那道菜。', en: 'Same little place,\nsame favourite dish.' } },
      ] },

    // ---- 结尾 ----
    { key: 'noteTitle', step: 'ending', type: 'text', max: 16, label: { zh: '信的标题', en: 'Note title' }, default: { zh: '写给你', en: 'To you' } },
    { key: 'note', step: 'ending', type: 'textarea', label: { zh: '想对 TA 说的话', en: 'Your message' },
      default: {
        zh: '谢谢你陪我走过这么多个普通的日子，\n是你让它们都变得值得纪念。\n以后的路还很长，\n我想每一天都牵着你的手。',
        en: 'Thank you for all the ordinary days,\nyou made every one of them worth remembering.\nThere\'s a long road ahead,\nand I want to hold your hand the whole way.',
      } },
    { key: 'signoff', step: 'ending', type: 'text', max: 20, label: { zh: '落款前那句', en: 'Sign-off' }, default: { zh: '永远爱你的', en: 'Forever yours,' } },
  ],
});
