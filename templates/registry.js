/* 编辑器和购买页里能选的模板，按显示顺序。新模板做好以后在这里加一行 */
window.JTS_TEMPLATES = [
  'confession',     // 告白 · 星空
  'chat',           // 告白 · 聊天记录
  'date',           // 约会邀请 · 一起排约会行程
  'anniversary',    // 纪念日 · 时间线
  'jar',            // 纪念日 · 回忆罐
  'polaroid',       // 纪念日 · 拍立得回忆墙
  'vinyl',          // 纪念日 · 我们的唱片（每首歌一段回忆）
  'quiz',           // 纪念日 · 恋爱小测验
  'proposal',       // 求婚 · 戒指盒
  'birthday',       // 生日 · 拆礼物吹蜡烛
  'balloons',       // 生日 · 气球派对
  'apology',        // 道歉 · 小乌云
  'longdistance',   // 异地恋倒计时
  'reasons',        // 爱你的理由
  'story',          // 我们的电影
  'festival',       // 节日刮刮卡（情人节 / 520 / 七夕）
  'packet',         // 节日红包（新年红包 / 开斋节 / 屠妖节 / 圣诞）
  'letter',         // 情书
  'openwhen',       // 当你……时打开（一叠信）
  'wheel',          // 幸运转盘（转到礼物券）
  'jigsaw',         // 照片拼图（拼好才看到话）
  // ---- 不只是情侣：同事、老师、家人、朋友（RM10，跟情侣网页同一个价钱）----
  'farewell',       // 告别留言板（同事最后一天、朋友出国、退休）
  'thanks',         // 感谢花束（老师、爸妈、上司、医护、朋友）
  'congrats',       // 恭喜！（毕业、新工作、升职、考试、新家、开业）
  'groupcard',      // 大家一起签的卡（RM19 可以丢签名链接进群组，每个人自己写）
  // ---- 邀请函、宣布（RM29 起）----
  'wedding',        // 婚礼邀请函（可收出席回复）
  'engagement',     // 订婚宣布 / 订婚派对邀请（可收出席回复）
  'party',          // 生日派对邀请函（可收出席回复）
  'reveal',         // 性别揭晓（宾客先猜）
  'baby',           // 宝宝报喜
];

/* 场合：用来分类筛选。模板的 schema 里写 occasions: ['birthday', ...]，一个模板可以属于好几个场合 */
window.JTS_OCCASIONS = [
  { id: 'confession',   zh: '告白',   en: 'Confession' },
  { id: 'anniversary',  zh: '纪念日', en: 'Anniversary' },
  { id: 'birthday',     zh: '生日',   en: 'Birthday' },
  { id: 'proposal',     zh: '求婚',   en: 'Proposal' },
  { id: 'apology',      zh: '道歉',   en: 'Apology' },
  { id: 'longdistance', zh: '异地恋', en: 'Long distance' },
  { id: 'festival',     zh: '节日',   en: 'Festivals' },
  { id: 'letter',       zh: '情书',   en: 'Love letter' },
  { id: 'farewell',     zh: '告别',   en: 'Farewell' },
  { id: 'thanks',       zh: '感谢',   en: 'Thank you' },
  { id: 'congrats',     zh: '恭喜',   en: 'Congrats' },
  { id: 'invite',       zh: '邀请函', en: 'Invitations' },
  { id: 'wedding',      zh: '婚礼',   en: 'Wedding' },
  { id: 'baby',         zh: '宝宝',   en: 'Baby' },
];
