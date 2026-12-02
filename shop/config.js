/* =========================================================
   购买页的设置 —— 只要改这个文件
   ========================================================= */
window.SHOP = {
  // 你的 WhatsApp 号码：国家码开头，不要 + 号、空格、横线。例：60123456789
  whatsapp: '60167172768',

  // 你的 TNG / DuitNow 收款码：截图存成 shop/duitnow-qr.png 放进这个文件夹
  qr: 'shop/duitnow-qr.png',

  // 收款人名字（客人扫码时会看到，写在这里让他们核对）
  payee: 'JIN TECH SOLUTION',

  // 你的 SSM 注册号码（会显示在购买页最下面，让客人放心）。留空就不显示
  ssm: '202403294675 (JM101439-V)',

  // 套餐和价格（RM）。现在每一款模板都是 RM10（邀请函也是）；hidden: true 的不放在"价格"那一区，只给下单表、编辑器用
  // tier：这个套餐对哪一类模板（link = 一般网页；invite = 邀请函、宣布）。改价钱的话 lib/server.js 的 PLANS（或 Cloudflare 的 PRICE / PRICE_INVITE / PRICE_RSVP）也要改
  // 一个订单码只用在一款模板上：RM10 的码哪一款都可以（第一次用就固定）；RM49 的出席名单只给邀请函
  plans: [
    {
      id: 'link', price: 10, popular: true,
      name: { zh: '一个网页 + 专属链接', en: 'One page + private link' },
      features: {
        zh: ['每一款模板都可以选：告白、生日、纪念日、感谢、告别、恭喜、婚礼邀请函……', '去掉水印', '专属私人链接 + 二维码卡片', 'TA 打开了、答应了，你都会知道', '链接保留 1 年，之后想改随时改', '净价，没有隐藏收费'],
        en: ['Any template: confession, birthday, anniversary, thank-you, farewell, congrats, wedding invitation…', 'Watermark removed', 'Your own private link + a QR code card', 'See when they open it and say yes', 'Link kept for 1 year, edit any time', 'Nett price, no hidden fees'],
      },
    },
    {
      // 套装：3 个码（每个码一个网页，还没绑模板），自己用或送人。在线付款的价钱在 lib/server.js 的 BUNDLES（PRICE_BUNDLE3）
      id: 'bundle3', price: 25, bundle: 3,
      name: { zh: '3 个网页套装', en: '3-page bundle' },
      features: {
        zh: ['3 个订单码，每个码做一个网页，哪一款模板都可以', '自己用，或者当礼物送给朋友', '平均一个网页 RM8.33，省 RM5', '码不会过期，想用的时候再用'],
        en: ['3 order codes, one page each, any template', 'Use them yourself or give them as gifts', 'About RM8.33 a page, save RM5', 'Codes never expire: use them whenever you like'],
      },
    },
    {
      // 大家一起签的卡：放上网后有一条签名链接（RM10 也能用这款，只是要自己填大家的话）
      id: 'group', price: 19, hidden: true, only: ['groupcard'],
      name: { zh: '一起签的卡（朋友自己来签）', en: 'Group card with signing link' },
      features: { zh: [], en: [] },
    },
    {
      id: 'invite', price: 10, tier: 'invite', hidden: true,
      name: { zh: '邀请函 / 宣布', en: 'Invitation / announcement' },
      features: { zh: [], en: [] },
    },
    {
      id: 'rsvp', price: 49, tier: 'invite', hidden: true,
      name: { zh: '邀请函 + 出席回复名单', en: 'Invitation + RSVP list' },
      features: { zh: [], en: [] },
    },
  ],

  // 全定制：私讯报价。现在不做，留 null（购买页那一区、菜单的"全定制"都会藏起来）；以后要做就照这个格式填回来：
  // custom: { priceLabel: { zh: '私讯报价', en: 'PM for a quote' }, name: { zh: '全定制', en: 'Full custom' }, features: { zh: [...], en: [...] } },
  custom: null,

  // 客人的反应（真的客人、问过对方同意才放）。留空 [] 就不显示这一块
  // 例：{ name: '阿杰 & 小雯', text: { zh: '她看到最后一页哭了…', en: 'She cried at the last page…' }, img: 'shop/review-1.jpg' }
  reviews: [],

  // 节日横幅：日期到了自动出现（MM-DD 每年都用；YYYY-MM-DD 只用那一年）
  seasons: [
    { from: '01-20', to: '02-14', text: { zh: '💝 情人节快到了，现在做最来得及', en: "💝 Valentine's Day is coming. Make yours now" } },
    { from: '04-25', to: '05-20', text: { zh: '💕 520 我爱你，用一个网页说出来', en: '💕 520 is coming: say it with a page' } },
    { from: '2027-07-15', to: '2027-08-08', text: { zh: '🌌 七夕快到了，给 TA 一片星空', en: '🌌 Qixi is coming. Give them a sky full of stars' } },
    { from: '2028-08-02', to: '2028-08-26', text: { zh: '🌌 七夕快到了，给 TA 一片星空', en: '🌌 Qixi is coming. Give them a sky full of stars' } },
    { from: '12-01', to: '12-25', text: { zh: '🎄 圣诞节的惊喜，从一条链接开始', en: '🎄 A Christmas surprise, in one link' } },
  ],

  // 1 美元大约多少马币：价钱下面会多显示"约 US$x"给外国客人看（马来文界面不显示）。设 0 就不显示
  usdRate: 4.3,

  // 联络电邮（政策页会显示）。留空就只显示 WhatsApp
  email: '',
};
