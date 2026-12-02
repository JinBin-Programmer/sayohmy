/* 我们的故事 · 电影章节 —— 字段定义 */
JTS.register({
  id: 'story',
  version: 1,
  name: { zh: '我们的电影', en: 'Our Love Story' },
  category: { zh: '照片故事', en: 'Photo story' },
  occasions: ['anniversary', 'birthday', 'confession'],
  tagline: {
    zh: '像看电影：老胶片 3-2-1 倒数开场，一章一张全屏照片慢慢推近，点左右翻页；最后滚动片尾字幕"主演：你们俩"。',
    en: 'Like a movie: a vintage 3-2-1 countdown, full-screen photo chapters with a slow zoom, tap to flip, and rolling end credits starring you two.',
  },
  thumb: 'linear-gradient(180deg, #000 0 14%, transparent 14% 86%, #000 86%), linear-gradient(135deg, #3a2f2a, #c99b6d)',
  music: 'box',
  steps: [
    { id: 'cover',    label: { zh: '片头', en: 'Opening' } },
    { id: 'chapters', label: { zh: '章节', en: 'Chapters' } },
    { id: 'credits',  label: { zh: '片尾', en: 'Credits' } },
  ],
  fields: [
    ...JTS.couple('cover'),
    ...JTS.look([
      { v: 'gold', swatch: 'linear-gradient(135deg, #000 50%, #e8c48a 50%)', label: { zh: '金色字幕', en: 'Gold titles' } },
      { v: 'silver', swatch: 'linear-gradient(135deg, #000 50%, #d9dde3 50%)', label: { zh: '银色字幕', en: 'Silver titles' }, vars: { '--gold': '#d9dde3' } },
      { v: 'rose', swatch: 'linear-gradient(135deg, #000 50%, #f2a7b8 50%)', label: { zh: '玫瑰字幕', en: 'Rose titles' }, vars: { '--gold': '#f2a7b8' } },
      { v: 'teal', swatch: 'linear-gradient(135deg, #000 50%, #8fd3c8 50%)', label: { zh: '青色字幕', en: 'Teal titles' }, vars: { '--gold': '#8fd3c8' } },
    ]),
    { key: 'film', step: 'look', type: 'choice', preview: 'chapters', label: { zh: '照片滤镜', en: 'Photo filter' }, default: 'natural',
      options: [
        { v: 'natural', icon: '🌈', label: { zh: '原色', en: 'Natural' } },
        { v: 'vintage', icon: '🎞️', label: { zh: '复古胶片', en: 'Vintage film' } },
        { v: 'bw', icon: '🖤', label: { zh: '黑白', en: 'Black & white' } },
        { v: 'dreamy', icon: '☁️', label: { zh: '梦幻柔光', en: 'Dreamy' } },
      ] },
    { key: 'filmTitle', step: 'cover', type: 'text', max: 20, label: { zh: '电影名', en: 'Film title' }, default: { zh: '我们', en: 'Us' } },
    { key: 'chapters', step: 'chapters', type: 'list', max: 30, min: 1, label: { zh: '章节', en: 'Chapters' }, itemLabel: { zh: '第', en: 'Chapter' },
      hint: { zh: '竖拍的照片或视频最好看；视频会静音播放，点一下开声音；没有照片会用柔和的颜色代替', en: 'Portrait photos or videos look best; videos play muted, tap for sound; without one, a soft colour is used' },
      item: [
        { key: 'photo', type: 'media', label: { zh: '照片或视频', en: 'Photo or video' } },
        { key: 'title', type: 'text', max: 16, label: { zh: '章节名', en: 'Chapter title' } },
        { key: 'date', type: 'text', max: 20, label: { zh: '时间（随便写，比如 2023 夏天）', en: 'When (anything, e.g. Summer 2023)' } },
        { key: 'text', type: 'textarea', label: { zh: '这一章的故事', en: 'The story' } },
      ],
      default: [
        { photo: '', title: { zh: '初见', en: 'Hello' }, date: { zh: '那年春天', en: 'That spring' }, text: { zh: '人群里，我第一眼就看到了你。', en: 'In a crowded room, I saw you first.' } },
        { photo: '', title: { zh: '心动', en: 'Butterflies' }, date: { zh: '第一次约会', en: 'First date' }, text: { zh: '你说话的时候，我一直在偷看你。', en: 'I kept stealing glances while you talked.' } },
        { photo: '', title: { zh: '在一起', en: 'Us' }, date: { zh: '那个晚上', en: 'That night' }, text: { zh: '原来喜欢一个人，是这么简单的事。', en: 'Turns out loving someone can be this simple.' } },
        { photo: '', title: { zh: '现在', en: 'Now' }, date: { zh: '今天', en: 'Today' }, text: { zh: '故事还很长，主角一直是我们。', en: 'The story goes on, starring us.' } },
      ] },
    { key: 'credits', step: 'credits', type: 'lines', label: { zh: '片尾字幕（一行一条，"职位：名字"）', en: 'End credits ("Role: Name", one per line)' },
      default: {
        zh: ['导演：命运', '摄影：每一个晚霞', '配乐：你的笑声', '特别鸣谢：那天的那场雨'],
        en: ['Directed by: Fate', 'Cinematography: Every sunset', 'Music: Your laugh', 'Special thanks: That rainy day'],
      } },
    { key: 'endTitle', step: 'credits', type: 'text', max: 20, label: { zh: '最后一句', en: 'Final line' }, default: { zh: '未完待续', en: 'To be continued' } },
  ],
});
