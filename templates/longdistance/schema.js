/* 异地恋倒计时 —— 字段定义 */
(function () {
  // 常用时区（马来西亚客人的另一半常在这些地方）
  const ZONES = [
    ['Asia/Kuala_Lumpur', '吉隆坡 / 马来西亚', 'Kuala Lumpur'], ['Asia/Singapore', '新加坡', 'Singapore'], ['Asia/Shanghai', '中国', 'China'],
    ['Asia/Hong_Kong', '香港', 'Hong Kong'], ['Asia/Taipei', '台北', 'Taipei'], ['Asia/Tokyo', '东京', 'Tokyo'], ['Asia/Seoul', '首尔', 'Seoul'],
    ['Asia/Bangkok', '曼谷', 'Bangkok'], ['Asia/Jakarta', '雅加达', 'Jakarta'], ['Asia/Manila', '马尼拉', 'Manila'], ['Asia/Kolkata', '印度', 'India'],
    ['Asia/Dubai', '迪拜', 'Dubai'], ['Australia/Perth', '珀斯', 'Perth'], ['Australia/Melbourne', '墨尔本', 'Melbourne'], ['Australia/Sydney', '悉尼', 'Sydney'],
    ['Pacific/Auckland', '奥克兰', 'Auckland'], ['Europe/London', '伦敦 / 英国', 'London'], ['Europe/Paris', '巴黎 / 法国', 'Paris'], ['Europe/Berlin', '德国', 'Germany'],
    ['America/Toronto', '多伦多', 'Toronto'], ['America/New_York', '纽约', 'New York'], ['America/Los_Angeles', '洛杉矶', 'Los Angeles'],
  ].map(([v, zh, en]) => ({ v, label: { zh, en } }));

  JTS.register({
    id: 'longdistance',
    version: 1,
    name: { zh: '异地恋倒计时', en: 'Miles Apart' },
    category: { zh: '异地恋', en: 'Long distance' },
  occasions: ['longdistance'],
    tagline: {
      zh: '一封航空信：登机牌上的小飞机从你的城市飞向 TA，倒数见面的那天，两地时间并排走，还能按"想你"丢纸飞机。',
      en: "An airmail letter: a boarding pass with a little plane flying between your cities, a countdown to the day you meet, both clocks side by side, and a 'miss you' button that throws paper planes.",
    },
    thumb: 'repeating-linear-gradient(-45deg, #d94b4b 0 10px, #fbf6ec 10px 20px, #2f5aa8 20px 30px, #fbf6ec 30px 40px)',
    music: 'box',
    steps: [
      { id: 'cover', label: { zh: '航空信', en: 'Airmail' } },
      { id: 'pass',  label: { zh: '登机牌 & 倒数', en: 'Pass & countdown' } },
      { id: 'letter', label: { zh: '信', en: 'Letter' } },
    ],
    fields: [
      ...JTS.couple('cover'),
      ...JTS.look([
        { v: 'airmail', swatch: 'repeating-linear-gradient(-45deg, #d94b4b 0 6px, #fffdf7 6px 10px, #2f5aa8 10px 16px, #fffdf7 16px 20px)', label: { zh: '经典航空信', en: 'Classic airmail' } },
      { v: 'love', swatch: 'repeating-linear-gradient(-45deg, #e2557a 0 6px, #fffafb 6px 10px, #f29bb4 10px 16px, #fffafb 16px 20px)', label: { zh: '粉红', en: 'Pink & red' },
        vars: { '--paper': '#f8ebee', '--card': '#fffafb', '--red': '#e2557a', '--blue': '#f29bb4', '--line': '#efd3db', '--stamp-a': '#ffd1dc', '--stamp-b': '#ff8fab' } },
      { v: 'mint', swatch: 'repeating-linear-gradient(-45deg, #2a9d8f 0 6px, #fbfffd 6px 10px, #264653 10px 16px, #fbfffd 16px 20px)', label: { zh: '薄荷', en: 'Mint & navy' },
        vars: { '--paper': '#eaf3ef', '--card': '#fbfffd', '--red': '#2a9d8f', '--blue': '#264653', '--line': '#d3e5dd', '--stamp-a': '#bfe8de', '--stamp-b': '#2a9d8f' } },
      { v: 'sunset', swatch: 'repeating-linear-gradient(-45deg, #f28c38 0 6px, #fffbf5 6px 10px, #8e44ad 10px 16px, #fffbf5 16px 20px)', label: { zh: '日落', en: 'Sunset' },
        vars: { '--paper': '#f9eee2', '--card': '#fffbf5', '--red': '#f28c38', '--blue': '#8e44ad', '--line': '#ecdcc8', '--stamp-a': '#ffd6a5', '--stamp-b': '#f28c38' } },
      { v: 'mono', swatch: 'repeating-linear-gradient(-45deg, #222222 0 6px, #ffffff 6px 10px, #9a9a9a 10px 16px, #ffffff 16px 20px)', label: { zh: '黑白', en: 'Black & white' },
        vars: { '--paper': '#efefef', '--card': '#ffffff', '--red': '#222222', '--blue': '#9a9a9a', '--line': '#dddddd', '--stamp-a': '#e5e5e5', '--stamp-b': '#555555' } },
      ]),
      { key: 'boyCity', step: 'pass', type: 'text', max: 14, label: { zh: '你在哪个城市', en: 'Your city' }, default: { zh: '吉隆坡', en: 'Kuala Lumpur' } },
      { key: 'boyZone', step: 'pass', type: 'select', label: { zh: '你那边的时区', en: 'Your time zone' }, options: ZONES, default: 'Asia/Kuala_Lumpur' },
      { key: 'girlCity', step: 'pass', type: 'text', max: 14, label: { zh: 'TA 在哪个城市', en: 'Their city' }, default: { zh: '墨尔本', en: 'Melbourne' } },
      { key: 'girlZone', step: 'pass', type: 'select', label: { zh: 'TA 那边的时区', en: 'Their time zone' }, options: ZONES, default: 'Australia/Melbourne' },
      { key: 'distance', step: 'pass', type: 'number', min: 0, max: 40000, label: { zh: '相隔多少公里（可不填）', en: 'Distance in km (optional)' }, default: 6340 },
      { key: 'meetDate', step: 'pass', type: 'date', label: { zh: '下次见面的日子', en: 'Next time you meet' }, default: '2026-12-20' },
      { key: 'countTitle', step: 'pass', type: 'text', max: 24, label: { zh: '倒数上面那句', en: 'Line above the countdown' }, default: { zh: '离见到你还有', en: 'Until I see you' } },
      { key: 'metText', step: 'pass', type: 'text', max: 30, label: { zh: '日子到了以后显示', en: 'Shown once the day arrives' }, default: { zh: '终于见到你啦！', en: 'Finally together!' } },
      { key: 'letter', step: 'letter', type: 'textarea', label: { zh: '信的内容', en: 'The letter' },
        default: {
          zh: '{to}：\n我们之间隔着好多公里、好几个小时的时差，\n可每天醒来第一件事，还是想跟你说早安。\n再等等我，\n下一次见面，换我飞去抱你。',
          en: "{to},\nThere are thousands of kilometres and a time difference between us,\nbut the first thing I want every morning is still to say good morning to you.\nWait for me a little longer.\nNext time, I'm flying over to hug you.",
        } },
      { key: 'missLabel', step: 'letter', type: 'text', max: 12, label: { zh: '"想你"按钮', en: '"Miss you" button' }, default: { zh: '想你了', en: 'Miss you' } },
    ],
  });
})();
