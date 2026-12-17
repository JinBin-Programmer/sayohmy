/* =========================================================
   Say Oh My!（JIN TECH SOLUTION）· 编辑器
   选模板 → 改字、换照片、配音乐 → 右边实时预览 → 导出一个 HTML
   草稿自动存在浏览器（IndexedDB）里；也能存成项目文件带走
   ========================================================= */
(function () {
  const $ = (id) => document.getElementById(id);
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const mascot = window.JTSMascot;

  // ---------------- 界面文字 ----------------
  const T = {
    zh: {
      voice: '语音留言（可不录）', voiceRec: '🎤 录一段语音', voiceRedo: '🎤 重新录', voiceStop: '● 录音中 {s} 秒 / {max} 秒 · 点一下停止', voiceHint: '用你的声音说几句话（最长 60 秒）。网页左下角会出现一个按钮，TA 点了就听得到。', voiceDone: '录好了 ♥ 可以先听听看', voiceNo: '这个浏览器不能录音，请用 Chrome 或 Safari', voiceDenied: '没有麦克风权限：请在浏览器设置里允许使用麦克风',
      repliesTitle: '💬 TA 回你的话', showcaseLabel: '🌟 同意让 Say Oh My! 把这个网页当作品展示（名字会遮住）', showcaseOn: '谢谢你 ♥ 我们展示前会把名字遮住', showcaseOff: '好的，不会展示', replyNew: 'TA 回你了：{msg}',
      openAt: '定时打开（可不填）', openAtHint: '比如生日当天 00:00。之前对方打开链接，只会看到一个倒数；时间到了才能打开。留空就是随时可以打开。', openAtClear: '清除', openAtPreview: '👀 预览倒数画面', creditLabel: '网页最后显示一个小小的"用 Say Oh My! 做的"链接（帮我们让更多人知道 ♥，可以关掉）', openAtPast: '这个时间已经过了，对方会直接打开网页',
      subtitle: '心意网页编辑器', guide: '❓ 使用教程', open: '打开项目', save: '保存项目', export: '导出 HTML',
      pick: '选择模板', pickChange: '换模板 ▾', pickClose: '收起 ▴', settings: '页面设置', content: '内容', pageLang: '页面语言',
      pageLangHint: '决定页面上按钮、提示这些固定文字用哪种语言；你自己写的字用什么语言都可以。',
      tuneHint: '选一首（点一下先听听）：', tune_dream: '梦幻', tune_twinkle: '小星星', tune_canon: '卡农', tune_birthday: '生日快乐', tune_waltz: '甜蜜华尔兹',
      listCount: '已有 {n} 个，最多可以放 {max} 个', listFull: '已经 {n} 个，满了', font: '字体', fontHint: '整页的字都会换成这一款（中文、英文都会换）。点一下，右边马上看到。',
      font_default: '模板原本的', font_hand: '手写', font_script: '浪漫草书', font_serif: '经典', font_elegant: '优雅', font_clean: '简洁', font_round: '可爱圆体', font_typewriter: '打字机',
      music: '背景音乐', musicNone: '不要', musicBox: '音乐盒', musicFile: '上传歌曲', musicYt: 'YouTube 歌曲', musicPick: '选择音乐文件',
      ytPlaceholder: '贴上 YouTube 链接', ytOk: '✓ 已选好这首歌', ytBad: '这不像 YouTube 链接，请从 YouTube 复制分享链接',
      ytHint: '歌会用 YouTube 官方的小播放器在网页上播（YouTube 规定要看得到播放器，可能会有广告），需要网络。想用流行歌的话，这通常是比较稳妥的做法。',
      musicHint: '浏览器不允许自动出声，对方碰一下屏幕音乐才会开始。"音乐盒"是页面自己实时合成的，没有版权问题。',
      reset: '恢复这个模板的默认内容', replay: '▶ 从头播放', tabEdit: '编辑', tabPreview: '预览', tabMore: '导出 / 保存', close: '关闭',
      choosePhoto: '选择照片', change: '换一张', remove: '移除', add: '＋ 添加', up: '上移', down: '下移', del: '删除',
      saved: '已自动保存', saving: '保存中…', exported: '已导出：', tooBig: '文件有点大（{size}），手机打开会慢。可以少放几张照片或换短一点的歌。',
      confirmReset: '确定把这个模板的所有内容恢复成默认吗？照片和文字都会清掉。',
      badProject: '这个文件打不开：', loadedProject: '项目已打开', imgFail: '这张图读不出来（iPhone 的 HEIC 请先转成 JPG）',
      audioBig: '这首歌超过 12MB，导出的文件会很大。建议先压缩成 128kbps 的 mp3。', needServer: '预览需要用网址打开编辑器（不能直接双击文件）。请看 README 里的"本地运行"。',
      chars: '字', size: '导出大小约 {size}',
      lockTitle: '导出前先解锁 ♥', lockText: '做网页、预览都是免费的。要导出送出去，需要先解锁：RM{price}，含专属链接，没有水印。', lockBuy: '去购买（RM{price}）', lockHave: '我有订单码',
      allOcc: '全部', devPhone: '📱 手机', devTablet: '平板', devDesktop: '💻 电脑',
      chooseMedia: '选择照片 / 视频', video: '视频',
      vidTooLong: '视频太长了：最长 60 秒。请先在手机相册里剪短一点。',
      vidUnplayable: '这个视频在这台设备上打不开（可能是 iPhone 的 HEVC 格式）。可以用手机打开编辑器上传，或 WhatsApp 发给我们处理。',
      vidCannot: '这个视频需要压缩，但这个浏览器不支持。请用 Chrome 或 Safari 打开编辑器。',
      vidNeed: '这段视频 {size}，要先压缩才放得进网页。大约要 {sec} 秒，压缩时请别关掉页面。', vidStart: '开始压缩', vidWorking: '压缩中… {p}%',
      vidDone: '压缩好了：{size}', vidFail: '压缩失败了，换一段视频试试，或 WhatsApp 发给我们处理。',
      vidWebm: '提醒：这个浏览器只能压成 WebM，部分 iPhone 可能放不了。建议用 Chrome 或 Safari。',
      tooBigCF: '整个网页有 {size}，超过 25MB 放不上网。请删掉一段视频，或换短一点的。',
      shop: '价格 / 购买', unlockTitle: '解锁 · 订单码', unlockBtn: '解锁', howToBuy: '还没有订单码？看看怎么购买 →',
      unlockOff: '做网页、预览都是免费的。按「存草稿」拿你的订单码，付款后把码 WhatsApp 给我们，我们确认后就会自动解锁。已经有码？在下面输入。',
      unlockWait: 'DuitNow / TNG 的付款是我们人工确认的，通常几个小时内。确认以后，这里会自动解锁：没有水印，还可以「一键放上网」拿专属链接和二维码。等的时候可以继续改。', waitFast: '赶时间？改用在线付款，付完马上解锁。',
      unlockOn: '已解锁！按「一键放上网」，作品就会存进订单码，换手机也找得回来。',
      unlockOk: '解锁成功 ♥', badgeOff: '预览版', badgeOn: '已解锁', badgeWait: '等付款',
      needNames: '请先填好两个名字',
      payNow: '立即付款 RM{price} · 马上解锁', payOther: 'DuitNow / TNG 扫码付款（人工确认，几个小时内）', paying: '正在打开付款页…',
      payErr: '付款页打不开，请稍后再试，或用 WhatsApp 下单。', payChecking: '正在确认付款…',
     
      payPending: '还没收到付款确认。付好了的话，等一下再按「我已付款，再检查」，或 WhatsApp 我们。',
      payFailed: '这次付款没有完成，可以再试一次。', payRecheck: '我已付款，再检查',
      payDoneHost: '付款成功，已解锁 ♥ 订单码在下面，记得存好。再按「一键放上网」拿专属链接。',
      hostHint: '已解锁 ✓ 一键放上网，拿到专属链接直接发给 TA。之后改了内容，再按一次就会更新，链接不变。',
     
      payRsvp: '立即付款 RM{price} · 含出席回复名单', planRsvpOn: '含出席回复名单',
      payGroup: '立即付款 RM{price} · 朋友可以一起签', planGroupOn: '朋友可以一起签',
      signsTitle: '✍️ 大家的签名', signsHelp: '把这条签名链接丢进群组（先别给收卡的人）：每个人点开就能自己写一句、放张照片。', signsCopy: '复制签名链接', signsWa: '用 WhatsApp 发',
      signsWaText: '我们一起给 {to} 签一张卡吧 ✍️ 点这里写一句话（先别跟 TA 说）：{url}', signsNone: '还没有人签。把签名链接发出去，签名会自动出现在这里。',
      signsSum: '已经有 {n} 个人签了', signsDel: '删掉', signsDelAsk: '删掉 {name} 的签名？删了就找不回来。', signsNew: '{name} 签了卡 ✍️', signsPhoto: '📷 有照片',
      signsUpgrade: '这张卡是你自己填大家的话（RM10）。想要签名链接、让朋友自己来签，要买 RM{price} 的"一起签"。', signsFirst: '先放上网，就会有签名链接。',
      guestsTitle: '📋 出席回复', guestsNone: '还没有人回复。把链接发出去，回复会自动出现在这里。',
      guestsSum: '{yes} 笔会来（共 {people} 人）· {no} 笔不能来', guestsCsv: '下载名单（Excel）', guestsGoing: '会来', guestsNot: '不能来',
      guestsNew: '有新的出席回复：{name}', guestsUpgrade: '这张邀请函没有出席回复名单（RM{price} 的套餐才有），客人会改用 WhatsApp 回复你。',
      paidLine: '✅ 已付款 · {names}', paidUntil: '链接有效到 {date}', paidNotOnline: '还没放上网',
      keyTitle: '🔑 你的订单码',
      keyHint: '你放上网的作品存在这个码里。换手机、换电脑，打开下面的链接（或输入码）就能继续改。别给别人，拿到的人可以改你的网页。',
      keyCopy: '复制我的链接', keyWa: '发到我的 WhatsApp', keyWaText: '我的 Say Oh My! 订单码（别转发）：{code}\n{url}', keyCopied: '复制好了，记得存起来 ♥',
     
     
     
      hostBtn: '🌐 一键放上网', hostUpdate: '🌐 更新网上的版本', hostUploading: '上传中，请别关掉页面…', hostDone: '放上网了 ♥ 链接在下面',
      hostCopy: '复制链接', hostCopied: '链接已复制', hostWa: 'WhatsApp 发给 TA', hostWaText: '给你的 ♥ {url}',
      hostErr: '上传失败了，请再试一次，或 WhatsApp 我们。',
      payLost: '找不到这次付款的资料（可能换了浏览器）。请把付款收据 WhatsApp 给我们，我们马上发订单码给你。',
      unlockOffPay: '免费可以做、可以预览。按下面「立即付款」，付完马上自动解锁；也可以输入我们发给你的订单码。',
      lockTextPay: '做网页、预览都是免费的。要去掉水印：在线付 RM{price}，马上自动解锁；或者用 DuitNow / TNG 扫码付款，我们人工确认，通常几个小时内解锁。',
      hostOpen: '打开看看', hostQr: '🖨 二维码卡片',
      hostWait: '还没打开 · 发给 TA 以后，这里会显示 TA 什么时候打开', hostSeen: '💌 TA 打开了（{at}）', hostYes: '💍 TA 答应了！（{at}）',
      qrFor: '给{to}的惊喜', qrScan: '扫一扫，打开我给你的网页', qrSaved: '二维码卡片已下载，可以打印出来放进礼物里 ♥',
      codeBad: '找不到这个码，请检查一下（格式像 ABC-DEF-GHJ）',
      codeErr: '暂时连不上，请过一会儿再试',
      codeOffline: '订单码要在网站上用（sayohmy.com/editor），本地预览用不了。',
      bindConfirm: '把这个码用在「{name}」？\n\n一个码解锁一个网页。之后想改几次都可以，但码不能再换到别的模板。',
      codeForLove: '这个码是情侣网页用的（告白、生日、纪念日……）。请先打开那一类模板，再输入码。',
      codeForInvite: '这个码是邀请函 / 宣布用的（婚礼、派对、性别揭晓、宝宝报喜）。请先打开那一类模板，再输入码。',
      codeElsewhere: '你的码 {code} 已经用在「{name}」。一个码只解锁一个网页，这一款要另外买一个码。',
      openMine: '打开「{name}」→',
      codeMoved: '这个码是「{name}」的，已经帮你打开 ♥',
      codeRestored: '欢迎回来 ♥ 已解锁，你的作品也拿回来了',
      cloudSaved: '☁ 网上的版本已存进订单码 · {at}',
      cloudNot: '☁ 有修改还没存：按「更新网上的版本」才会存进订单码',
      cloudFirst: '☁ 还没存：按「一键放上网」，作品才会存进订单码',
      draftFirst: '💾 存草稿，拿我的订单码', draftSave: '💾 存草稿', draftPay: '💬 DuitNow / TNG：付 RM{price}，把码 WhatsApp 给我们',
      draftLine: '草稿已存 · 等你付款（RM{price}）', draftOk: '草稿已存 ♥', draftNew: '你的订单码：{code} ♥ 付款后把码 WhatsApp 给我们。DuitNow / TNG 是人工确认的，通常几个小时内解锁',
      draftSaved: '☁ 草稿已存 · {at}', draftNot: '☁ 有修改还没存：按「存草稿」', draftNoMedia: '（文字和选项会存；照片、视频要付款放上网后才会存）',
      draftTooMany: '今天开的码太多了，请明天再试，或直接 WhatsApp 我们', paidNow: '收到付款啦，已解锁 ♥ 按「一键放上网」拿专属链接',
      cloudErr: '☁ 暂时存不上网，稍后会再试。草稿还在这台机器上。',
      cloudPulled: '已载入你在别的设备改的最新版本 ♥',
    },
    en: {
      voice: 'Voice message (optional)', voiceRec: '🎤 Record a voice message', voiceRedo: '🎤 Record again', voiceStop: '● Recording {s}s / {max}s · tap to stop', voiceHint: 'Say a few words in your own voice (up to 60 seconds). A button appears at the bottom left of the page; they tap it to listen.', voiceDone: 'Recorded ♥ Have a listen', voiceNo: "This browser can't record. Please use Chrome or Safari", voiceDenied: 'No microphone permission: allow the microphone in your browser settings',
      repliesTitle: '💬 Their replies', showcaseLabel: '🌟 Let Say Oh My! show this page as an example (names hidden)', showcaseOn: 'Thank you ♥ We will hide the names before showing it', showcaseOff: 'OK, we won\'t show it', replyNew: 'They replied: {msg}',
      openAt: 'Opens at (optional)', openAtHint: 'For example 12:00 am on their birthday. Before that, the link only shows a countdown; it opens when the time comes. Leave empty to open any time.', openAtClear: 'Clear', openAtPreview: '👀 Preview the countdown', creditLabel: 'Show a small "Made with Say Oh My!" link at the end (helps us grow ♥, you can turn it off)', openAtPast: 'That time has already passed, so the page will open straight away',
      subtitle: 'Page editor', guide: '❓ How to use', open: 'Open project', save: 'Save project', export: 'Export HTML',
      pick: 'Choose a template', pickChange: 'Change ▾', pickClose: 'Close ▴', settings: 'Page settings', content: 'Content', pageLang: 'Page language',
      pageLangHint: 'Sets the language of the built-in buttons and hints on the page. Write your own text in any language.',
      tuneHint: 'Pick a tune (tap to listen):', tune_dream: 'Dreamy', tune_twinkle: 'Little Star', tune_canon: 'Canon', tune_birthday: 'Happy Birthday', tune_waltz: 'Sweet Waltz',
      listCount: '{n} of {max}, you can add more', listFull: '{n} of {max}, that\'s the maximum', font: 'Font', fontHint: 'Changes the lettering on the whole page. Tap one to see it on the right.',
      font_default: 'Template default', font_hand: 'Handwritten', font_script: 'Romantic script', font_serif: 'Classic', font_elegant: 'Elegant', font_clean: 'Clean & modern', font_round: 'Cute & round', font_typewriter: 'Typewriter',
      music: 'Background music', musicNone: 'None', musicBox: 'Music box', musicFile: 'Upload song', musicYt: 'YouTube song', musicPick: 'Choose audio file',
      ytPlaceholder: 'Paste a YouTube link', ytOk: '✓ Song selected', ytBad: "That doesn't look like a YouTube link. Copy the Share link from YouTube",
      ytHint: "Plays in YouTube's own small player on the page (YouTube requires the player to be visible and may show ads). Needs internet. This is usually the safest way to use a popular song.",
      musicHint: 'Browsers block autoplay, so music starts on their first tap. "Music box" is generated live by the page, so there are no copyright issues.',
      reset: 'Reset this template to defaults', replay: '▶ Play from start', tabEdit: 'Edit', tabPreview: 'Preview', tabMore: 'Export / Save', close: 'Close',
      choosePhoto: 'Choose photo', change: 'Change', remove: 'Remove', add: '+ Add', up: 'Move up', down: 'Move down', del: 'Delete',
      saved: 'Draft saved', saving: 'Saving…', exported: 'Exported: ', tooBig: 'The file is large ({size}) and may load slowly on phones. Try fewer photos or a shorter song.',
      confirmReset: 'Reset everything in this template to defaults? Photos and text will be cleared.',
      badProject: "Couldn't open this file: ", loadedProject: 'Project opened', imgFail: "Couldn't read this image (convert iPhone HEIC to JPG first)",
      audioBig: 'This song is over 12MB, so the exported file will be large. Consider compressing it to a 128kbps mp3.', needServer: 'Preview needs the editor opened via a URL, not by double-clicking the file. See "Run locally" in the README.',
      chars: 'chars', size: 'Export size ≈ {size}',
      lockTitle: 'Unlock to export ♥', lockText: 'Making and previewing is free. To export and send it, unlock it first: RM{price}, with a private link and no watermark.', lockBuy: 'Buy (RM{price})', lockHave: 'I have an order code',
      allOcc: 'All', devPhone: '📱 Phone', devTablet: 'Tablet', devDesktop: '💻 Desktop',
      chooseMedia: 'Choose photo / video', video: 'Video',
      vidTooLong: 'That video is too long: 60 seconds max. Please trim it in your gallery first.',
      vidUnplayable: "This video can't be opened on this device (maybe iPhone HEVC). Try uploading from your phone, or WhatsApp it to us.",
      vidCannot: "This video needs compressing, but this browser can't do it. Please use Chrome or Safari.",
      vidNeed: 'This video is {size} and needs compressing to fit. It takes about {sec}s; please keep this page open.', vidStart: 'Compress', vidWorking: 'Compressing… {p}%',
      vidDone: 'Compressed: {size}', vidFail: 'Compression failed. Try another video, or WhatsApp it to us.',
      vidWebm: 'Note: this browser can only make WebM, which some iPhones may not play. Chrome or Safari is recommended.',
      tooBigCF: 'This page is {size}, over the 25MB hosting limit. Please remove a video or use a shorter one.',
      shop: 'Pricing', unlockTitle: 'Unlock · order code', unlockBtn: 'Unlock', howToBuy: 'No code yet? See how to buy →',
      unlockOff: 'Making and previewing is free. Tap "Save draft" to get your order code, then pay and WhatsApp us the code; it unlocks automatically once we confirm. Already have a code? Enter it below.',
      unlockWait: 'We check DuitNow / TNG payments by hand, usually within a few hours. Once confirmed, this unlocks automatically: no watermark, and "Put it online" for your private link and QR code. Keep editing while you wait.', waitFast: 'In a hurry? Pay online instead and it unlocks right away.',
      unlockOn: 'Unlocked! Tap "Put it online" to save your page to your order code, so you can pick it up on any phone.',
      unlockOk: 'Unlocked ♥', badgeOff: 'Preview', badgeOn: 'Unlocked', badgeWait: 'Awaiting payment',
      needNames: 'Please fill in both names first',
      payNow: 'Pay RM{price} now · instant unlock', payOther: 'DuitNow / TNG QR (we confirm by hand, within a few hours)', paying: 'Opening the payment page…',
      payErr: "Couldn't open the payment page. Try again later, or order on WhatsApp.", payChecking: 'Checking your payment…',
     
      payPending: "We haven't received the payment confirmation yet. If you paid, wait a moment and tap \"I paid, check again\", or WhatsApp us.",
      payFailed: "This payment didn't go through. You can try again.", payRecheck: 'I paid, check again',
      payDoneHost: 'Paid and unlocked ♥ Your order code is below, keep it safe. Then tap "Put it online" for the link to send.',
      hostHint: 'Unlocked ✓ Put it online in one tap and send the private link. If you edit it later, tap again to update; the link stays the same.',
     
      payRsvp: 'Pay RM{price} now · with RSVP list', planRsvpOn: 'with RSVP list',
      payGroup: 'Pay RM{price} now · friends sign too', planGroupOn: 'friends can sign',
      signsTitle: '✍️ Signatures', signsHelp: 'Drop this signing link in the group chat (not to the person getting the card): everyone taps it, writes a line and adds a photo.', signsCopy: 'Copy signing link', signsWa: 'Send on WhatsApp',
      signsWaText: "Let's all sign a card for {to} ✍️ Tap here to write something (keep it a secret): {url}", signsNone: 'No one has signed yet. Send the signing link out and signatures will show up here.',
      signsSum: 'Signatures so far: {n}', signsDel: 'Remove', signsDelAsk: "Remove {name}'s message? This can't be undone.", signsNew: '{name} signed the card ✍️', signsPhoto: '📷 photo',
      signsUpgrade: "You're writing everyone's messages yourself (RM10). For a signing link so friends sign on their own, get group signing (RM{price}).", signsFirst: 'Put the page online and your signing link will appear here.',
      guestsTitle: '📋 RSVPs', guestsNone: 'No replies yet. Send the link out and replies will show up here.',
      guestsSum: '{yes} coming ({people} people) · {no} can\'t come', guestsCsv: 'Download list (Excel)', guestsGoing: 'Coming', guestsNot: "Can't come",
      guestsNew: 'New RSVP: {name}', guestsUpgrade: "This invitation doesn't include the RSVP list (that's the RM{price} plan), so guests will reply to you on WhatsApp.",
      paidLine: '✅ Paid · {names}', paidUntil: 'link active until {date}', paidNotOnline: 'not online yet',
      keyTitle: '🔑 Your order code',
      keyHint: 'Your published page is saved with this code. On a new phone or computer, open the link below (or enter the code) to keep editing. Keep it private: anyone with it can edit your page.',
      keyCopy: 'Copy my link', keyWa: 'Send to my WhatsApp', keyWaText: 'My Say Oh My! order code (keep private): {code}\n{url}', keyCopied: 'Copied. Keep it somewhere safe ♥',
     
     
     
      hostBtn: '🌐 Put it online', hostUpdate: '🌐 Update the online version', hostUploading: 'Uploading, please keep this page open…', hostDone: "It's online ♥ Your link is below",
      hostCopy: 'Copy link', hostCopied: 'Link copied', hostWa: 'Send on WhatsApp', hostWaText: 'For you ♥ {url}',
      hostErr: 'Upload failed. Please try again, or WhatsApp us.',
      payLost: 'Can\'t find this payment (maybe a different browser). WhatsApp us your receipt and we\'ll send your order code right away.',
      unlockOffPay: 'Making and previewing is free. Tap "Pay now" below and it unlocks automatically, or enter the order code we sent you.',
      lockTextPay: 'Making and previewing is free. To remove the watermark, pay RM{price} online and it unlocks instantly. Or pay by DuitNow / TNG QR and we unlock it by hand, usually within a few hours.',
      hostOpen: 'Open it', hostQr: '🖨 QR card',
      hostWait: 'Not opened yet · once you send it, this shows when they open it', hostSeen: '💌 They opened it ({at})', hostYes: '💍 They said yes! ({at})',
      qrFor: 'A surprise for {to}', qrScan: 'Scan to open the page I made for you', qrSaved: 'QR card downloaded. Print it and tuck it into a gift ♥',
      codeBad: 'We couldn\'t find this code. Please check it (it looks like ABC-DEF-GHJ).',
      codeErr: 'Couldn\'t connect. Please try again in a moment.',
      codeOffline: 'Order codes work on the website (sayohmy.com/editor), not in a local preview.',
      bindConfirm: 'Use this code for "{name}"?\n\nOne code unlocks one page. You can edit it as often as you like afterwards, but the code can\'t be moved to another template.',
      codeForLove: 'This code is for a love page (confession, birthday, anniversary…). Open one of those templates, then enter the code.',
      codeForInvite: 'This code is for an invitation or announcement (wedding, party, gender reveal, baby). Open one of those templates, then enter the code.',
      codeElsewhere: 'Your code {code} is used for "{name}". One code unlocks one page, so this template needs its own code.',
      openMine: 'Open "{name}" →',
      codeMoved: 'This code belongs to "{name}", so we opened it for you ♥',
      codeRestored: 'Welcome back ♥ Unlocked, and your work is restored',
      cloudSaved: '☁ Online version saved to your code · {at}',
      cloudNot: '☁ Changes not saved yet: tap "Update the online version" to save them to your code',
      cloudFirst: '☁ Not saved yet: tap "Put it online" to save your page to this code',
      draftFirst: '💾 Save draft & get my order code', draftSave: '💾 Save draft', draftPay: '💬 DuitNow / TNG: pay RM{price} & WhatsApp us the code',
      draftLine: 'Draft saved · waiting for payment (RM{price})', draftOk: 'Draft saved ♥', draftNew: 'Your order code: {code} ♥ Pay, then WhatsApp us the code. We confirm DuitNow / TNG payments by hand, usually within a few hours',
      draftSaved: '☁ Draft saved · {at}', draftNot: '☁ Unsaved changes: tap "Save draft"', draftNoMedia: '(Words and choices are saved; photos and videos are saved once you pay and put it online)',
      draftTooMany: 'Too many codes today. Please try tomorrow, or WhatsApp us', paidNow: 'Payment confirmed, unlocked ♥ Tap "Put it online" for your private link',
      cloudErr: '☁ Couldn\'t save online, will retry. Your draft is still on this device.',
      cloudPulled: 'Loaded the latest version you edited on another device ♥',
    },
  };
  // 界面语言：上次选的 > 浏览器的语言。中文、英文写在上面；其他语言用 i18n/<语言>.ui.js 翻英文那份
  let ui = JTS.guessLang();
  try { ui = JTS.langOk(localStorage.getItem('jts-ui')) || ui; } catch (e) {}
  // 店主发的链接可以带 ?lang=（Shopee / TikTok 的客人）：照那个语言开，并记住
  const qLang = JTS.langOk(new URLSearchParams(location.search).get('lang'));
  if (qLang) { ui = qLang; try { localStorage.setItem('jts-ui', ui); } catch (e) {} }
  const t = (k, vars) => (JTS.pick(T.zh[k], T.en[k], ui) || k).replace(/\{(\w+)\}/g, (m, v) => (vars && v in vars ? vars[v] : m));
  const loadUiDicts = (l) => Promise.all([JTS.loadDict(l, 'ui'), JTS.loadDict(l, 'page')]);
  const tx = (v) => JTS.resolve(v, ui);   // schema 里的 { zh, en }
  function paintUi() {
    document.documentElement.lang = JTS.langInfo(ui).html || ui;
    document.title = 'Say Oh My! · ' + t('subtitle');   // 浏览器分页上的名字跟着界面语言
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
    document.querySelectorAll('[data-gift]').forEach(el => { el.textContent = SOMGift.copy(ui, el.dataset.gift); });
    document.querySelectorAll('[data-tp]').forEach((el) => { el.placeholder = t(el.dataset.tp); });
    $('uiLang').value = ui;
    $('mySurprises').textContent = SOMSurprisesCopy.copy(ui, 'title');
  }

  // ---------------- 草稿存储（IndexedDB：照片太大，localStorage 装不下） ----------------
  const db = SOMLocalDrafts.createStore(window.indexedDB);
  const localCopy = (key) => SOMLocalDrafts.copy(ui, key);
  let localState = 'idle', localSeq = 0, saveTimer = null, replaceBusy = false, switchBusy = false;
  let hasBackup = false;
  function paintLocal() {
    $('localDraft').hidden = !data;
    $('localDraft').dataset.state = localState;
    $('localDraftTitle').textContent = localCopy('title');
    const status = localState === 'idle' ? '' : localCopy(localState);
    if ($('localDraftStatus').textContent !== status) $('localDraftStatus').textContent = status;
    $('localDraftHint').textContent = localCopy('idle');
    $('localSave').textContent = localCopy('save');
    $('localDownload').textContent = localCopy('download');
    $('localRestore').textContent = localCopy('restore');
    $('localRestore').hidden = !hasBackup;
  }
  function setLocalState(state) { localState = state; paintLocal(); }
  async function refreshBackup() {
    const id = tplId, current = data;
    const backup = await db.get('backup:' + id);
    if (id !== tplId || current !== data) return;
    hasBackup = !!(backup && backup.template === id && backup.fields && typeof backup.fields === 'object');
    paintLocal();
  }
  function cancelLocalTimer() { clearTimeout(saveTimer); saveTimer = null; ++localSeq; }
  async function flushLocal() {
    if (!data) return false;
    cancelLocalTimer();
    const seq = localSeq, id = tplId, current = data;
    setLocalState('saving');
    const ok = await db.save(id, current);
    if (seq === localSeq && id === tplId && current === data) setLocalState(ok ? 'saved' : 'failed');
    return ok;
  }
  $('mySurprises').addEventListener('click', async e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !data || localState === 'saved' || localState === 'idle') return;
    e.preventDefault();
    if (await flushLocal()) location.href = 'my-surprises.html';
    else toast(localCopy('failed'));
  });
  function queueLocalSave() {
    cancelLocalTimer();
    setLocalState('saving');
    saveTimer = setTimeout(flushLocal, 250);
  }
  // A hidden tab may be suspended before a debounce timer executes.
  const flushPending = () => { if (saveTimer !== null) flushLocal(); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushPending(); });
  window.addEventListener('pagehide', flushPending);
  window.addEventListener('beforeunload', e => {
    if (localState === 'saving' || localState === 'failed') { e.preventDefault(); e.returnValue = ''; }
  });
  // Replace local content only after the full prior project and replacement commit together.
  async function replaceLocal(next, previous) {
    if (replaceBusy || switchBusy) return false;
    replaceBusy = true;
    cancelLocalTimer();
    $('panel').inert = true;
    setLocalState('saving');
    try {
      const id = next.template;
      if (!await db.replace(id, previous, next)) { setLocalState('failed'); toast(localCopy('failed')); return false; }
      clearGiftPreview(); tplId = id; data = next;
      hasBackup = !!previous;
      focus = { step: null, index: null };
      setLocalState('saved');
      return true;
    } finally { replaceBusy = false; $('panel').inert = false; }
  }

  // ---------------- 状态 ----------------
  const templates = window.JTS_TEMPLATES.slice();
  let tplId = null, data = null;
  let focus = { step: null, index: null };     // 预览跳到哪一步
  const schema = () => JTS.schemas[tplId];
  const themOf = (d) => (d && d.fields && d.fields.them) || 'they';
  // 换模板时把名字带过去，不用重打
  // 音乐盒默认放哪一首（没写的就是 dream 梦幻）：生日类放生日快乐，求婚、婚礼放卡农
  const TUNE_FOR = { birthday: 'birthday', balloons: 'birthday', party: 'birthday', proposal: 'canon', wedding: 'canon', engagement: 'canon', vinyl: 'waltz', quiz: 'twinkle' };
  function fresh(id, lang, keep) {
    const s = JTS.schemas[id], them = themOf(keep);
    const fields = JTS.defaults(s, lang, them);
    if (keep) for (const k of ['boy', 'girl', 'them']) if (k in fields && keep.fields[k]) fields[k] = keep.fields[k];
    const music = { mode: s.music || 'none' };
    if (TUNE_FOR[id]) music.tune = TUNE_FOR[id];
    return { template: id, version: s.version || 1, lang, music, fields };
  }
  // 旧草稿缺了新加的字段：补上默认值
  function normalize(d) {
    const s = JTS.schemas[d.template];
    d.lang = JTS.langOk(d.lang) || 'zh';
    JTS.migrate(d.fields);                       // 旧草稿：男生 / 女生 → 送的人 / 收到的人
    const def = JTS.defaults(s, d.lang, themOf(d));
    // 模板改版了（version 变了）：旧的文字多半对不上，只留名字，其余用新默认值
    if ((d.version || 1) !== (s.version || 1)) {
      const old = d.fields || {};
      d.fields = {};
      for (const k of ['boy', 'girl', 'them']) if (old[k]) d.fields[k] = old[k];
      d.version = s.version || 1;
    }
    d.fields = Object.assign(def, d.fields || {});
    for (const k of Object.keys(d.fields)) if (!s.fields.some((f) => f.key === k)) delete d.fields[k];   // 去掉已经没有的字段
    if (d.giftWrap) d.giftWrap = SOMGift.wrap(d.giftWrap);
    if (d.delivery) d.delivery = SOMGift.delivery(d.delivery);
    d.music = d.music || { mode: s.music || 'none' };
    if (d.music.mode === 'piano') d.music.mode = 'box';
    return d;
  }

  // ---------------- 加载 schema ----------------
  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error(src)); document.head.appendChild(s); });
  }

  // ---------------- 模板卡 ----------------
  let occ = 'all';
  // 模板列表开着还是收着：已经在做某一款时收起来（只显示那一款 + "换模板"），免得 21 款占满整个画面
  let pickOpen = false;
  // 模板卡片上的图：模板最精彩那一刻的真截图（中文、马来文、英文三种；其他语言用英文）；载入前先显示原本的颜色
  const thumbBg = (id, s) => "url('shop/thumbs/" + (/^zh/.test(ui) ? 'zh' : ui === 'ms' ? 'ms' : 'en') + '/' + id + ".jpg') center / cover no-repeat, " + s.thumb;
  function paintPicker() {
    const cur = JTS.schemas[tplId];
    $('pickBlock').classList.toggle('open', pickOpen);
    $('pickToggle').textContent = t(pickOpen ? 'pickClose' : 'pickChange');
    $('pickToggle').setAttribute('aria-expanded', String(pickOpen));
    if (cur) {
      $('pickSw').style.background = thumbBg(tplId, cur);
      $('pickName').textContent = tx(cur.name);
      $('pickSub').textContent = tx(cur.category) + (codes.forTpl(tplId) ? ' · ✓ ' + t('badgeOn') : '');
    }
    // 场合小标签：只列出有模板的场合
    const occBox = $('occ'), occs = (window.JTS_OCCASIONS || []).filter((o) => templates.some((id) => JTS.schemas[id] && (JTS.schemas[id].occasions || []).includes(o.id)));
    occBox.innerHTML = '';
    [{ id: 'all', zh: t('allOcc'), en: t('allOcc') }].concat(occs).forEach((o) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = JTS.pick(o.zh, o.en, ui); b.className = o.id === occ ? 'on' : '';
      b.addEventListener('click', () => { occ = o.id; paintPicker(); });
      occBox.appendChild(b);
    });
    const box = $('tpls');
    box.innerHTML = '';
    for (const id of templates) {
      const s = JTS.schemas[id];
      if (!s) continue;
      if (occ !== 'all' && !(s.occasions || []).includes(occ) && id !== tplId) continue;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tpl' + (id === tplId ? ' on' : '');
      b.innerHTML = '<div class="sw" style="background:' + thumbBg(id, s) + '"><i></i></div><b></b><small></small>';
      b.querySelector('i').textContent = tx(s.category);
      b.querySelector('b').textContent = tx(s.name);
      b.querySelector('small').textContent = tx(s.tagline);
      // 这台机器上有码的模板：卡片角上打个勾
      if (codes.forTpl(id)) { b.classList.add('paid'); const k = document.createElement('em'); k.className = 'paidTag'; k.textContent = '✓ ' + t('badgeOn'); b.appendChild(k); }
      b.addEventListener('click', () => switchTemplate(id));
      box.appendChild(b);
    }
  }
  const setPick = (open) => { pickOpen = open; paintPicker(); };
  $('pickToggle').addEventListener('click', () => setPick(!pickOpen));
  $('pickNow').addEventListener('click', () => setPick(true));
  // quiet：用码切过来的（不用再问一次云端，useCode 自己会处理）
  async function switchTemplate(id, quiet) {
    pickOpen = false;   // 选好了就收起来
    if (id === tplId) { paintPicker(); return true; }
    if (switchBusy || replaceBusy) return false;
    switchBusy = true;
    $('panel').inert = true;
    try {
      const needsSave = localState === 'saving' || localState === 'failed';
      if (data && (needsSave || localState === 'idle')) {
        const ok = await flushLocal();
        if (!ok && needsSave) { toast(localCopy('failed')); return false; }
      }
      const saved = await db.get('draft:' + id);
      await JTS.loadDict(saved ? (JTS.langOk(saved.lang) || 'zh') : data.lang, 'page');
      const next = saved ? normalize(saved) : fresh(id, data ? data.lang : ui, data);
      cancelLocalTimer();
      clearGiftPreview(); tplId = id; data = next; hasBackup = false;
      focus = { step: null, index: null };
      db.set('last', id);
      localState = saved ? 'saved' : 'idle';
      paintAll();
      mascot.template(tx(schema().name));
    } finally { switchBusy = false; $('panel').inert = false; }
    if (!quiet) syncOrder();
    return true;
  }

  // ---------------- 页面设置 ----------------
  let fontsLoaded = false;   // 字体按钮要用的字，第一次画设定时才下载
  // 定时打开：存成毫秒（按送的人手机的时区算），对方那边倒数到这个时刻
  const pad2 = (n) => String(n).padStart(2, '0');
  const toLocalInput = (ms) => { const d = new Date(ms); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + 'T' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };
  let lockPreview = false, wrapPreview = false, lockTimer = null;
  function clearGiftPreview() { clearTimeout(lockTimer); lockTimer = null; lockPreview = wrapPreview = false; }
  // ---- 语音留言：用麦克风录一段（最长 60 秒），存成 data:audio，网页左下角会有播放按钮 ----
  const VOICE_MAX = 60;
  let rec = null, recChunks = [], recT0 = 0, recTimer = 0;
  function paintVoice() {
    const v = data.voice && data.voice.src ? data.voice : null, recording = !!rec;   // 草稿存在网上时不带声音（跟照片一样）
    $('voiceRec').textContent = recording ? t('voiceStop', { s: Math.floor((Date.now() - recT0) / 1000), max: VOICE_MAX }) : t(v ? 'voiceRedo' : 'voiceRec');
    $('voiceRec').classList.toggle('rec', recording);
    $('voiceDel').hidden = !v || recording;
    const a = $('voicePreview');
    a.hidden = !v || recording;
    if (v && a.dataset.src !== String(v.at)) { a.src = v.src; a.dataset.src = String(v.at); }
  }
  async function startRec() {
    if (!navigator.mediaDevices || !window.MediaRecorder) { toast(t('voiceNo')); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { toast(t('voiceDenied')); return; }
    // iPhone 录成 mp4（各家都播得了），Chrome / 安卓录成 webm
    const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((x) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)) || '';
    rec = new MediaRecorder(stream, Object.assign({ audioBitsPerSecond: 48000 }, type ? { mimeType: type } : {}));
    recChunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) recChunks.push(e.data); };
    rec.onstop = () => {
      stream.getTracks().forEach((tr) => tr.stop());
      clearInterval(recTimer);
      const sec = Math.min(VOICE_MAX, (Date.now() - recT0) / 1000), blob = new Blob(recChunks, { type: rec.mimeType || type || 'audio/webm' });
      rec = null;
      if (sec < 1 || !blob.size) { paintVoice(); return; }
      const fr = new FileReader();
      fr.onload = () => { data.voice = { src: fr.result, sec: Math.round(sec), at: Date.now() }; paintVoice(); changed(); toast(t('voiceDone')); };
      fr.readAsDataURL(blob);
    };
    rec.start();
    recT0 = Date.now();
    recTimer = setInterval(() => { if (Date.now() - recT0 >= VOICE_MAX * 1000) rec.stop(); else paintVoice(); }, 250);
    paintVoice();
  }
  $('voiceRec').addEventListener('click', () => { if (rec) rec.stop(); else startRec(); });
  $('voiceDel').addEventListener('click', () => { data.voice = null; paintVoice(); changed(); });
  function paintSettings() {
    paintVoice(); paintGiftSettings();
    $('pageLang').value = data.lang;
    if (document.activeElement !== $('openAt')) $('openAt').value = data.openAt ? toLocalInput(data.openAt) : '';
    $('openAtClear').hidden = $('openAtPreview').hidden = !data.openAt;
    $('credit').checked = data.credit !== false;
    $('musicMode').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === data.music.mode));
    $('musicFileRow').hidden = data.music.mode !== 'file';
    $('musicTunes').hidden = data.music.mode !== 'box';
    const cur = data.music.tune || 'dream';
    $('tuneList').innerHTML = JTS.TUNES.map((id) => '<button type="button" data-tune="' + id + '"' + (id === cur ? ' class="on"' : '') + '>♪ ' + JTS.esc(t('tune_' + id)) + '</button>').join('');
    // 字体：每个按钮用自己那款字写，一看就知道长什么样
    if (!fontsLoaded) { fontsLoaded = true; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = JTS.fontCss(Object.keys(JTS.FONTS)); document.head.appendChild(l); }
    const fcur = JTS.FONTS[data.font] ? data.font : '';
    $('fontList').innerHTML = [''].concat(Object.keys(JTS.FONTS)).map((id) => '<button type="button" data-font="' + id + '"' + (id === fcur ? ' class="on"' : '') +
      (id ? ' style="font-family:' + JTS.esc(JTS.FONTS[id].stack) + '"' : '') + '>' + JTS.esc(t('font_' + (id || 'default'))) + '</button>').join('');
    $('musicYtRow').hidden = data.music.mode !== 'youtube';
    const yid = JTS.ytId(data.music.yt);
    if (document.activeElement !== $('ytInput')) $('ytInput').value = yid ? 'https://youtu.be/' + yid : '';
    $('ytPrev').hidden = !yid;
    if (yid) { $('ytThumb').src = 'https://i.ytimg.com/vi/' + yid + '/mqdefault.jpg'; $('ytOk').textContent = t('ytOk'); }
    $('musicName').textContent = data.music.name || '';
    const a = $('musicPreview');
    if (data.music.mode === 'file' && data.music.src) { if (a.dataset.src !== data.music.name) { a.src = data.music.src; a.dataset.src = data.music.name; } a.hidden = false; }
    else { a.hidden = true; a.pause(); }
  }
  // ----- Gift presentation and delivery (delivery fields never enter recipient HTML) -----
  const giftCopy = (key, vars) => SOMGift.copy(ui, key, vars);
  function paintGiftSettings() {
    const cfg = SOMGift.wrap(data.giftWrap), delivery = SOMGift.delivery(data.delivery);
    $('giftWrapStyles').querySelectorAll('button[data-style]').forEach(b => {
      const theme = b.dataset.style, p = SOMGift.palettes[theme];
      b.setAttribute('aria-pressed', String(theme === cfg.style));
      for (const [k,v] of Object.entries(p)) b.style.setProperty('--gw-' + k, v);
    });
    $('giftWrapOptions').hidden = cfg.style === 'none';
    for (const [id,value] of [['giftWrapMessage',cfg.message],['giftShareMessage',delivery.message],['giftCardStyle',delivery.style],['giftCardTitle',delivery.title],['giftCardLine',delivery.subtitle]]) {
      const el = $(id); if (document.activeElement !== el) el.value = value;
    }
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    $('giftTimeZone').textContent = giftCopy('localTime', { zone });
  }
  $('giftWrapStyles').addEventListener('click', e => {
    const b = e.target.closest('button[data-style]'); if (!b) return;
    data.giftWrap = SOMGift.wrap({ ...SOMGift.wrap(data.giftWrap), style:b.dataset.style });
    clearGiftPreview(); paintGiftSettings(); changed();
  });
  $('giftWrapMessage').addEventListener('input', e => {
    data.giftWrap = SOMGift.wrap({ ...SOMGift.wrap(data.giftWrap), message:e.target.value });
    changed();
  });
  function showGiftPreview(countdown) {
    clearGiftPreview(); focus = { step:null, index:null }; paintSteps();
    if (countdown) {
      lockPreview = true;
      lockTimer = setTimeout(() => { clearGiftPreview(); schedulePreview(0); }, 10000);
    } else wrapPreview = true;
    if (window.innerWidth <= 900) document.querySelector('.mobilebar button[data-view="preview"]').click();
    else { schedulePreview(0); $('frame').focus({ preventScroll:true }); }
  }
  $('giftWrapPreview').addEventListener('click', () => showGiftPreview(false));
  for (const [id,key,event] of [['giftShareMessage','message','input'],['giftCardStyle','style','change'],['giftCardTitle','title','input'],['giftCardLine','subtitle','input']]) {
    $(id).addEventListener(event, e => {
      data.delivery = SOMGift.delivery({ ...SOMGift.delivery(data.delivery), [key]:e.target.value });
      // QR and sharing settings are local only: they should not mark the hosted webpage dirty.
      paintHostSharing(); queueLocalSave();
    });
  }
  $('openAt').addEventListener('change', () => {
    const ms = new Date($('openAt').value).getTime();
    data.openAt = ms > 0 ? ms : null;
    if (data.openAt && data.openAt < Date.now()) toast(t('openAtPast'));
    paintSettings(); changed();
  });
  $('credit').addEventListener('change', () => { data.credit = $('credit').checked; changed(); });
  $('openAtClear').addEventListener('click', () => { data.openAt = null; paintSettings(); changed(); });
  // 预览倒数：这一次预览把倒数画面挡上去，10 秒后换回来
  $('openAtPreview').addEventListener('click', () => showGiftPreview(true));
  $('pageLang').addEventListener('change', async (e) => {
    const v = JTS.langOk(e.target.value);
    if (!v || v === data.lang) return;
    await JTS.loadDict(v, 'page');               // 先拿到翻译表，默认的字才换得过去
    swapDefaults(v, themOf(data));
    data.lang = v;
    paintSettings(); paintForm(); changed();
  });
  // 语言或"谁送给谁"变了：还没改过的字（等于旧的默认值）换成新的默认值；改过的保留
  function swapDefaults(lang, them) {
    const s = schema(), oldDef = JTS.defaults(s, data.lang, themOf(data)), newDef = JTS.defaults(s, lang, them);
    for (const f of s.fields) {
      const k = f.key, cur = data.fields[k];
      if (k === 'them') continue;
      if (same(cur, oldDef[k])) data.fields[k] = clone(newDef[k]);
      else if (f.type === 'list' && Array.isArray(cur)) {
        cur.forEach((item, i) => {
          const o = oldDef[k][i], n = newDef[k][i];
          if (!o || !n) return;
          for (const sub of f.item) if (same(item[sub.key], o[sub.key])) item[sub.key] = clone(n[sub.key]);
        });
      }
    }
  }
  $('musicMode').addEventListener('click', (e) => {
    const v = e.target.dataset && e.target.dataset.v;
    if (!v) return;
    data.music.mode = v;
    paintSettings(); changed();
    if (v === 'file' && !data.music.src) $('musicInput').click();
    if (v === 'youtube' && !data.music.yt) setTimeout(() => $('ytInput').focus(), 50);
  });
  // 点曲子：换成这一首，并且试听几秒
  $('tuneList').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tune]');
    if (!b) return;
    data.music.tune = b.dataset.tune;
    paintSettings(); changed();
    JTS.music.demo(b.dataset.tune, 9);
  });
  $('fontList').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-font]');
    if (!b) return;
    if (b.dataset.font) data.font = b.dataset.font; else delete data.font;
    paintSettings(); changed();
  });
  // YouTube 链接：贴上就认，认不出来就提示
  $('ytInput').addEventListener('change', () => {
    const raw = $('ytInput').value.trim(), id = JTS.ytId(raw);
    if (raw && !id) { toast(t('ytBad')); return; }
    if (id) data.music.yt = id; else delete data.music.yt;
    paintSettings(); changed();
  });
  $('ytInput').addEventListener('paste', () => setTimeout(() => $('ytInput').dispatchEvent(new Event('change')), 0));
  $('musicPick').addEventListener('click', () => $('musicInput').click());
  $('musicInput').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > 12 * 1024 * 1024) toast(t('audioBig'));
    data.music = { mode: 'file', src: await readAsDataURL(f), name: f.name };
    paintSettings(); changed();
  });

  // ---------------- 表单 ----------------
  const openGroups = new Set();
  function paintForm() {
    const s = schema(), form = $('form');
    form.innerHTML = '';
    // 外观（配色、蛋糕口味……）那组排在第一组后面；它不是网页里的一步，预览停在开头，或跳到字段写的 preview 那步
    const groups = s.steps.slice();
    if (s.fields.some((f) => f.step === 'look')) groups.splice(1, 0, { id: 'look', label: { zh: '🎨 外观', en: '🎨 Look & style' }, look: true });
    const jump = $('sectionJumpSelect');
    jump.replaceChildren();
    $('sectionJumpLabel').textContent = localCopy('jump');
    const placeholder = document.createElement('option');
    placeholder.value = ''; placeholder.textContent = '—'; jump.append(placeholder);
    $('sectionJump').hidden = groups.filter(st => s.fields.some(f => f.step === st.id)).length < 2;
    groups.forEach((st, k) => {
      const fields = s.fields.filter((f) => f.step === st.id);
      if (!fields.length) return;
      const g = document.createElement('details');
      g.className = 'group';
      g.dataset.section = st.id;
      const option = document.createElement('option');
      option.value = st.id; option.textContent = tx(st.label); jump.append(option);
      g.open = openGroups.size ? openGroups.has(st.id) : k === 0;
      g.innerHTML = '<summary><span></span><span class="peek"></span></summary>';
      g.querySelector('summary span').textContent = tx(st.label);
      g.addEventListener('toggle', () => { if (g.open) openGroups.add(st.id); else openGroups.delete(st.id); });
      // 只有她自己点开一组时才跳预览（程序设 open 也会触发 toggle，不算）
      g.querySelector('summary').addEventListener('click', () => { if (!g.open && !st.look) setFocus(st.id, null); });
      if (!st.look) g.addEventListener('focusin', (e) => {
        const it = e.target.closest('.item');
        setFocus(st.id, it ? +it.dataset.index : null);
      });
      for (const f of fields) {
        g.appendChild(control(f, data.fields[f.key], (v) => {
          if (f.key === 'them') { swapDefaults(data.lang, v); data.fields.them = v; paintForm(); changed(f); return; }
          data.fields[f.key] = v; changed(f);
          if (f.preview) setFocus(f.preview, null);
        }));
      }
      form.appendChild(g);
    });
  }

  $('sectionJumpSelect').addEventListener('change', e => {
    const g = Array.from($('form').querySelectorAll('.group')).find(el => el.dataset.section === e.target.value);
    if (!g) return;
    g.open = true;
    g.querySelector('summary').focus({ preventScroll: true });
    if (g.dataset.section !== 'look') setFocus(g.dataset.section, null);
    g.scrollIntoView({ block: 'start', behavior: 'auto' });
    e.target.value = '';
  });

  function fieldShell(f) {
    const wrap = document.createElement('div');
    wrap.className = 'field';
    if (f.step) wrap.dataset.fieldKey = f.key;
    const lab = document.createElement('label');
    lab.innerHTML = '<span></span>';
    lab.firstChild.textContent = tx(f.label);
    wrap.appendChild(lab);
    return { wrap, lab };
  }
  function addHint(wrap, f) {
    if (!f.hint) return;
    const p = document.createElement('p');
    p.className = 'hint'; p.textContent = tx(f.hint);
    wrap.appendChild(p);
  }
  // 根据字段类型造出输入框；onChange(新值)
  function control(f, value, onChange) {
    const { wrap, lab } = fieldShell(f);
    const id = 'f' + Math.random().toString(36).slice(2, 9);
    lab.htmlFor = id;
    if (f.type === 'text' || f.type === 'textarea' || f.type === 'lines') {
      const multi = f.type !== 'text';
      const el = document.createElement(multi ? 'textarea' : 'input');
      if (!multi) el.type = 'text';
      el.id = id;
      el.value = f.type === 'lines' ? (value || []).join('\n') : (value || '');
      if (f.max) {
        el.maxLength = f.max;
        const c = document.createElement('span');
        c.className = 'count';
        const paint = () => { c.textContent = Array.from(el.value).length + ' / ' + f.max; };
        paint(); lab.appendChild(c);
        el.addEventListener('input', paint);
      }
      if (multi) { el.rows = Math.min(8, Math.max(3, el.value.split('\n').length + 1)); }
      el.addEventListener('input', () => {
        onChange(f.type === 'lines' ? el.value.split('\n').map((s) => s.trim()).filter(Boolean) : el.value);
      });
      wrap.appendChild(el);
      addWritingIdeas(wrap, f, el);
    } else if (f.type === 'date' || f.type === 'time') {
      const el = document.createElement('input');
      el.type = f.type; el.id = id; el.value = value || '';
      el.addEventListener('input', () => onChange(el.value));
      wrap.appendChild(el);
    } else if (f.type === 'select' && f.options.length > 3) {
      const el = document.createElement('select');
      el.id = id;
      for (const o of f.options) {
        const op = document.createElement('option');
        op.value = o.v; op.textContent = tx(o.label);
        if (o.v === value) op.selected = true;
        el.appendChild(op);
      }
      el.addEventListener('change', () => onChange(el.value));
      wrap.appendChild(el);
    } else if (f.type === 'select') {
      const seg = document.createElement('div');
      seg.className = 'seg';
      for (const o of f.options) {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = tx(o.label);
        b.classList.toggle('on', o.v === value);
        b.addEventListener('click', () => { seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); onChange(o.v); });
        seg.appendChild(b);
      }
      wrap.appendChild(seg);
    } else if (f.type === 'choice') {
      // 一格一格的选项：色块（swatch = CSS 背景）或图标
      const grid = document.createElement('div');
      grid.className = 'choices';
      for (const o of f.options) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'choice';
        b.classList.toggle('on', o.v === value);
        const ic = document.createElement('span');
        ic.className = 'ic';
        if (o.swatch) { ic.classList.add('sw'); ic.style.background = o.swatch; } else ic.textContent = o.icon || '';
        const tl = document.createElement('span');
        tl.className = 'tl'; tl.textContent = tx(o.label);
        b.append(ic, tl);
        b.addEventListener('click', () => { grid.querySelectorAll('.choice').forEach((x) => x.classList.toggle('on', x === b)); onChange(o.v); });
        grid.appendChild(b);
      }
      wrap.appendChild(grid);
    } else if (f.type === 'number') {
      const el = document.createElement('input');
      el.type = 'number'; el.id = id; el.inputMode = 'numeric'; el.value = value === '' || value == null ? '' : value;
      if (f.min != null) el.min = f.min;
      if (f.max != null) el.max = f.max;
      el.addEventListener('input', () => onChange(el.value === '' ? '' : Math.max(f.min != null ? f.min : -Infinity, Math.min(f.max != null ? f.max : Infinity, +el.value))));
      wrap.appendChild(el);
    } else if (f.type === 'image') {
      wrap.appendChild(imageControl(value, onChange));
    } else if (f.type === 'media') {
      wrap.appendChild(mediaControl(value, onChange));
    } else if (f.type === 'list') {
      wrap.appendChild(listControl(f, value || [], onChange));
    }
    addHint(wrap, f);
    return wrap;
  }

  const coachCopy = (key, vars) => SOMEditorCoach.copy(ui, key, vars);
  function addWritingIdeas(wrap, field, input) {
    const ideas = SOMEditorCoach.suggestions(tplId, field, data.lang);
    if (!ideas.length) return;
    const owner = data;
    const box = document.createElement('details');
    box.className = 'writing-ideas';
    const summary = document.createElement('summary');
    summary.textContent = '✧ ' + coachCopy('helper');
    summary.setAttribute('aria-label', coachCopy('helper') + ': ' + tx(field.label));
    const body = document.createElement('div'); body.className = 'writing-body';
    const tones = document.createElement('div'); tones.className = 'writing-tones';
    const example = document.createElement('p'); example.className = 'writing-example';
    example.setAttribute('aria-live', 'polite');
    example.lang = JTS.langInfo(data.lang).html;
    const actions = document.createElement('div'); actions.className = 'writing-actions';
    const apply = document.createElement('button'); apply.type = 'button'; apply.className = 'ghost';
    apply.textContent = coachCopy('apply');
    const undo = document.createElement('button'); undo.type = 'button'; undo.className = 'ghost';
    undo.textContent = coachCopy('undo'); undo.hidden = true;
    let selected = 0, previous = null, applying = false;
    function paint() {
      Array.from(tones.children).forEach((b, i) => {
        b.setAttribute('aria-pressed', String(i === selected));
        b.classList.toggle('on', i === selected);
      });
      example.textContent = ideas[selected].text;
      apply.disabled = input.value === ideas[selected].text;
      undo.hidden = !previous || input.value !== previous.applied;
    }
    ideas.forEach((idea, i) => {
      const b = document.createElement('button'); b.type = 'button';
      b.textContent = coachCopy(idea.tone);
      b.addEventListener('click', () => { selected = i; paint(); });
      tones.append(b);
    });
    function setText(value) {
      applying = true;
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      applying = false;
      paint();
    }
    apply.addEventListener('click', () => {
      if (owner !== data || !input.isConnected || input.value === ideas[selected].text) return;
      if (input.value.trim() && !confirm(coachCopy('replace'))) return;
      previous = { text: input.value, applied: ideas[selected].text };
      setText(previous.applied);
    });
    undo.addEventListener('click', () => {
      if (owner !== data || !input.isConnected || !previous || input.value !== previous.applied) return;
      const old = previous.text; previous = null;
      setText(old);
    });
    input.addEventListener('input', () => {
      if (!applying) previous = null;
      paint();
    });
    actions.append(apply, undo); body.append(tones, example, actions);
    box.append(summary, body); wrap.append(box); paint();
  }

  // Non-blocking review before sharing: examples are reminders, not required fields.
  function editReviewItem(item) {
    let target;
    if (item.setting === 'openAt') target = $('openAt');
    else if (item.setting === 'music') target = item.kind === 'musicYt' ? $('ytInput') : $('musicPick');
    else {
      const field = Array.from($('form').querySelectorAll('[data-field-key]')).find(el => el.dataset.fieldKey === item.key);
      if (!field) return;
      const group = field.closest('.group');
      if (group) group.open = true;
      target = field.querySelector('input:not([hidden]):not([type="file"]):not([disabled]), textarea:not([disabled]), select:not([disabled])')
        || field.querySelector('button:not([disabled])') || (group && group.querySelector('summary'));
    }
    if (target) {
      target.scrollIntoView({ block: 'center', behavior: 'auto' });
      target.focus({ preventScroll: true });
    }
  }
  function paintReview() {
    if (!data) return;
    const s = schema(), review = SOMEditorCoach.review(s, data, JTS.defaults(s, data.lang, themOf(data)), Date.now(), JTS.ytId);
    const block = $('reviewBlock');
    block.hidden = false;
    $('reviewTitle').textContent = coachCopy('review');
    $('reviewCount').textContent = coachCopy(review.warnings.length ? 'reminders' : 'clear', { n: review.warnings.length });
    block.dataset.attention = String(!!review.warnings.length);
    if (!block.open) return;
    const list = $('reviewWarnings');
    list.replaceChildren();
    list.hidden = !review.warnings.length;
    for (const item of review.warnings) {
      const row = document.createElement('li');
      const description = document.createElement('div');
      const field = s.fields.find(f => f.key === item.key);
      if (field) {
        const title = document.createElement('b'); title.textContent = tx(field.label); description.append(title);
      }
      const hint = document.createElement('span'); hint.textContent = coachCopy(item.kind);
      description.append(hint);
      const edit = document.createElement('button');
      edit.type = 'button'; edit.className = 'ghost'; edit.textContent = coachCopy('edit');
      edit.setAttribute('aria-label', coachCopy('edit') + ': ' + (field ? tx(field.label) : hint.textContent));
      edit.addEventListener('click', () => editReviewItem(item));
      row.append(description, edit); list.append(row);
    }
    const facts = $('reviewFacts'); facts.replaceChildren();
    const addFact = text => { const p = document.createElement('p'); p.textContent = text; facts.append(p); };
    if (review.hasMedia) addFact(coachCopy('media', { n: review.mediaCount }));
    const sound = { none: 'soundNone', box: 'soundBox', file: 'soundFile', youtube: 'soundYt' };
    addFact(coachCopy('music') + ': ' + coachCopy(sound[review.mode]));
    const date = review.schedule ? new Date(review.schedule) : null;
    addFact(date ? coachCopy('scheduled', { date: date.toLocaleString(JTS.langInfo(ui).html, { dateStyle: 'medium', timeStyle: 'short' }) }) : coachCopy('anytime'));
    $('reviewManual').textContent = coachCopy('manual');
    $('reviewPreview').textContent = coachCopy('preview');
  }
  $('reviewBlock').addEventListener('toggle', () => { if ($('reviewBlock').open) paintReview(); });
  $('reviewPreview').addEventListener('click', () => {
    clearGiftPreview(); wrapPreview = SOMGift.wrap(data.giftWrap).style !== 'none';
    focus = { step: null, index: null }; paintSteps();
    if (window.innerWidth <= 900) document.querySelector('.mobilebar button[data-view="preview"]').click();
    else { schedulePreview(0); $('frame').focus({ preventScroll: true }); }
  });

  const photoEditor = SOMPhotoEditor.mount($('photoDialog'), () => ui, toast);
  // The previous image stays in memory until the next upload/removal or a form
  // rebuild. Cancel never changes the field, and Undo uses the same save path.
  function photoActions(box, getImage, commit, revision, live, busy) {
    const buttons = box.querySelector('.btns'), remove = buttons.querySelector('.rm');
    const adjust = document.createElement('button'), undo = document.createElement('button');
    adjust.type = undo.type = 'button';
    adjust.className = 'ghost photo-adjust'; undo.className = 'ghost photo-undo';
    adjust.textContent = SOMPhotoEditor.copy(ui, 'adjust'); undo.textContent = SOMPhotoEditor.copy(ui, 'undo');
    buttons.insertBefore(adjust, remove); buttons.insertBefore(undo, remove);
    let previous = null, editing = false;
    function paint() {
      adjust.hidden = !SOMPhotoEditor.isPhoto(getImage());
      undo.hidden = previous === null || adjust.hidden;
      adjust.disabled = undo.disabled = editing || busy();
    }
    adjust.addEventListener('click', async () => {
      const original = getImage(), token = revision();
      if (editing || busy() || !live(token)) return;
      editing = true; paint();
      try {
        const result = await photoEditor.open(original);
        if (result && result !== original) {
          if (live(token) && getImage() === original) {
            previous = original;
            commit(result);
          } else toast(SOMPhotoEditor.copy(ui, 'stale'));
        }
      } finally { editing = false; paint(); }
    });
    undo.addEventListener('click', () => {
      if (previous === null || editing || busy() || !live(revision())) return;
      const original = previous; previous = null;
      commit(original); paint();
    });
    return { paint, clear() { previous = null; } };
  }
  function imageControl(value, onChange) {
    const box = document.createElement('div');
    box.className = 'img';
    box.innerHTML = '<div class="thumb">＋</div><div class="btns"><button type="button" class="ghost pick"></button><button type="button" class="ghost danger rm"></button><span class="meta"></span></div><input type="file" accept="image/*" hidden>';
    const thumb = box.querySelector('.thumb'), pick = box.querySelector('.pick'), rm = box.querySelector('.rm'), input = box.querySelector('input'), meta = box.querySelector('.meta');
    const owner = data;
    let cur = value || '', serial = 0, pending = false;
    const live = token => token === serial && owner === data && box.isConnected;
    const tools = photoActions(box, () => cur, v => set(v, true), () => serial, live, () => pending);
    function paint() {
      thumb.classList.toggle('has', !!cur);
      thumb.style.backgroundImage = cur ? 'url("' + cur + '")' : '';
      pick.textContent = cur ? t('change') : t('choosePhoto');
      rm.textContent = t('remove'); rm.hidden = !cur;
      meta.textContent = cur ? fmtSize(cur.length * 0.75) : '';
      tools.paint();
    }
    function set(v, keepUndo) {
      serial++; pending = false;
      if (!keepUndo) tools.clear();
      cur = v; paint(); onChange(v);
    }
    paint();
    thumb.addEventListener('click', () => input.click());
    pick.addEventListener('click', () => input.click());
    rm.addEventListener('click', () => set(''));
    input.addEventListener('change', async () => {
      const file = input.files && input.files[0];
      input.value = '';
      if (!file) return;
      const token = ++serial; pending = true; paint();
      try {
        const src = await compressImage(file);
        if (live(token)) { set(src); mascot.photo(); }
      } catch (e) { if (live(token)) { pending = false; paint(); toast(t('imgFail')); } }
    });
    return box;
  }

  function listControl(f, arr, onChange) {
    const box = document.createElement('div');
    box.className = 'list';
    const emptyItem = () => { const o = {}; for (const sub of f.item) o[sub.key] = sub.default !== undefined ? JTS.resolve(sub.default, data.lang, themOf(data)) : ''; return o; };
    const firstText = f.item.find((x) => x.type === 'text');
    // 加一个：放到最后，跳过去
    const addOne = () => {
      arr.push(emptyItem()); paint(); onChange(arr);
      setFocus(f.step, arr.length - 1);
      const last = box.querySelectorAll('.item');
      last[last.length - 1].scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    const addBtn = (cls) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = cls;
      b.textContent = t('add') + ' ' + tx(f.itemLabel || f.label);
      b.disabled = f.max && arr.length >= f.max;
      b.addEventListener('click', addOne);
      return b;
    };
    function paint() {
      box.innerHTML = '';
      // 最上面：有几个、最多几个，再一个"加"的按钮（不用滑到最下面才知道可以加）
      if (f.max && arr.length >= 2) {
        const top = document.createElement('div');
        top.className = 'list-top';
        top.innerHTML = '<span></span>';
        top.firstChild.textContent = t(arr.length >= f.max ? 'listFull' : 'listCount', { n: arr.length, max: f.max });
        top.appendChild(addBtn('add small'));
        box.appendChild(top);
      }
      arr.forEach((item, i) => {
        const it = document.createElement('div');
        it.className = 'item'; it.dataset.index = i;
        const head = document.createElement('div');
        head.className = 'item-head';
        head.innerHTML = '<b></b><button type="button" class="up">↑</button><button type="button" class="down">↓</button><button type="button" class="del">✕</button>';
        const title = head.querySelector('b');
        const label = () => { title.textContent = tx(f.itemLabel || f.label) + ' ' + (i + 1) + (firstText && item[firstText.key] ? ' · ' + item[firstText.key] : ''); };
        label();
        head.querySelector('.up').title = t('up'); head.querySelector('.down').title = t('down'); head.querySelector('.del').title = t('del');
        head.querySelector('.up').disabled = i === 0;
        head.querySelector('.down').disabled = i === arr.length - 1;
        head.querySelector('.del').disabled = arr.length <= (f.min || 0);
        head.querySelector('.up').addEventListener('click', () => { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; paint(); setFocus(f.step, i - 1); onChange(arr); });
        head.querySelector('.down').addEventListener('click', () => { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; paint(); setFocus(f.step, i + 1); onChange(arr); });
        head.querySelector('.del').addEventListener('click', () => { arr.splice(i, 1); paint(); onChange(arr); });
        it.appendChild(head);
        for (const sub of f.item) {
          it.appendChild(control(sub, item[sub.key], (v) => { item[sub.key] = v; if (sub === firstText) label(); onChange(arr); }));
        }
        box.appendChild(it);
      });
      box.appendChild(addBtn('add'));
    }
    paint();
    return box;
  }

  // 照片或视频：照片照样压；视频太大或格式不保险，就在浏览器里压一遍
  function mediaControl(value, onChange) {
    const box = document.createElement('div');
    box.className = 'media';
    box.innerHTML = '<div class="img"><div class="thumb">＋</div><div class="btns"><button type="button" class="ghost pick"></button><button type="button" class="ghost danger rm"></button><span class="meta"></span></div></div>' +
      '<div class="vjob" hidden><p></p><div class="bar"><i></i></div><button type="button" class="primary go"></button></div><input type="file" accept="image/*,video/*" hidden>';
    const thumb = box.querySelector('.thumb'), pick = box.querySelector('.pick'), rm = box.querySelector('.rm'), meta = box.querySelector('.meta');
    const input = box.querySelector('input'), job = box.querySelector('.vjob'), jobText = job.querySelector('p'), bar = job.querySelector('.bar i'), go = job.querySelector('.go');
    const owner = data;
    let cur = value || '', serial = 0, pending = false;
    const live = token => token === serial && owner === data && box.isConnected;
    const tools = photoActions(box, () => cur, v => { job.hidden = true; set(v, true); }, () => serial, live, () => pending);
    function paint() {
      const value = cur, vid = JTS.isVideo(value);
      thumb.classList.toggle('has', !!value);
      thumb.classList.toggle('vid', vid);
      thumb.style.backgroundImage = value && !vid ? 'url("' + value + '")' : '';
      thumb.innerHTML = value ? (vid ? '<video muted playsinline preload="metadata"></video><b>▶</b>' : '') : '＋';
      if (vid) {
        const video = thumb.querySelector('video');
        videoUrl(value).then(url => {
          if (value === cur && video === thumb.querySelector('video')) video.src = url.replace(/#jts-video$/, '') + '#t=0.1';
        }).catch(() => {});
      }
      pick.textContent = value ? t('change') : t('chooseMedia');
      rm.textContent = t('remove'); rm.hidden = !value;
      meta.textContent = value ? (vid ? t('video') + ' · ' : '') + fmtSize(value.length * 0.75) : '';
      tools.paint();
    }
    function set(v, keepUndo) {
      serial++; pending = false;
      if (!keepUndo) tools.clear();
      cur = v; paint(); onChange(v);
    }
    function fail(token, key) {
      if (!live(token)) return;
      pending = false; paint(); toast(t(key));
    }
    paint();
    thumb.addEventListener('click', () => input.click());
    pick.addEventListener('click', () => input.click());
    rm.addEventListener('click', () => { job.hidden = true; set(''); });
    input.addEventListener('change', async () => {
      const file = input.files && input.files[0];
      input.value = '';
      if (!file) return;
      const token = ++serial; pending = true;
      job.hidden = true; paint();
      if (/^image\//.test(file.type)) {
        try {
          const src = await compressImage(file);
          if (live(token)) { set(src); mascot.photo(); }
        } catch (e) { fail(token, 'imgFail'); }
        return;
      }
      let plan;
      try { plan = await JTSVideo.plan(file); } catch (e) { fail(token, 'vidUnplayable'); return; }
      if (!live(token)) return;
      if (plan.action === 'tooLong') { fail(token, 'vidTooLong'); return; }
      if (plan.action === 'cannot') { fail(token, 'vidCannot'); return; }
      if (plan.action === 'keep') {
        try {
          const src = await readAsDataURL(file);
          if (live(token)) { set(src); mascot.photo(); }
        } catch (e) { fail(token, 'vidUnplayable'); }
        return;
      }
      // 要压：先说清楚要多久，等她按按钮（浏览器要有手势才能带声音录）
      pending = false; tools.paint();
      job.hidden = false; bar.style.width = '0';
      jobText.textContent = t('vidNeed', { size: fmtSize(file.size), sec: Math.ceil(plan.info.duration) }) + (JTSVideo.webmOnly() ? ' ' + t('vidWebm') : '');
      go.hidden = false; go.textContent = t('vidStart');
      go.onclick = async () => {
        if (!live(token)) return;
        go.hidden = true; pending = true; tools.paint();
        try {
          const blob = await JTSVideo.compress(file, (p) => {
            if (!live(token)) return;
            bar.style.width = (p * 100).toFixed(1) + '%'; jobText.textContent = t('vidWorking', { p: Math.round(p * 100) });
          });
          if (!live(token)) return;
          const src = await readAsDataURL(blob);
          if (!live(token)) return;
          jobText.textContent = t('vidDone', { size: fmtSize(blob.size) });
          bar.style.width = '100%';
          set(src); mascot.photo();
          const done = serial;
          setTimeout(() => { if (live(done)) job.hidden = true; }, 2500);
        } catch (e) {
          if (!live(token)) return;
          console.error(e); pending = false; tools.paint(); jobText.textContent = t('vidFail'); go.hidden = false;
        }
      };
    });
    return box;
  }

  // ---------------- 图片 / 音乐 ----------------
  function readAsDataURL(file) {
    return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(file); });
  }
  // 手机拍的照片动辄 4–8MB：缩到长边 1600、转成 JPG，一张大约 200–400KB
  async function compressImage(file) {
    if (file.type === 'image/gif' && file.size < 2e6) return readAsDataURL(file);   // 动图原样保留
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const max = 1600, k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      const keepAlpha = file.type === 'image/png' && file.size < 600e3;
      if (keepAlpha) return readAsDataURL(file);   // 小的透明 PNG（贴纸之类）不动
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      return c.toDataURL('image/jpeg', 0.84);
    } finally { URL.revokeObjectURL(url); }
  }
  const fmtSize = (n) => (n > 1024 * 1024 ? (n / 1024 / 1024).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');

  // ---------------- 预览 ----------------
  function paintSteps() {
    const box = $('steps');
    box.innerHTML = '';
    for (const st of schema().steps) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = tx(st.label);
      b.className = focus.step === st.id ? 'on' : '';
      b.addEventListener('click', () => setFocus(st.id, null, true));
      box.appendChild(b);
    }
  }
  function setFocus(step, index, force) {
    if (!force && !lockPreview && !wrapPreview && focus.step === step && focus.index === index) return;
    clearGiftPreview(); focus = { step, index };
    paintSteps();
    schedulePreview(force ? 0 : 150);
  }
  let pvTimer = null, pvSeq = 0;
  function schedulePreview(ms) { clearTimeout(pvTimer); pvTimer = setTimeout(renderPreview, ms == null ? 350 : ms); }
  const vidUrls = new Map();
  function videoUrl(dataUrl) {
    if (!vidUrls.has(dataUrl)) vidUrls.set(dataUrl, fetch(dataUrl).then((r) => r.blob()).then((b) => URL.createObjectURL(b) + '#jts-video'));
    return vidUrls.get(dataUrl);
  }
  let videoChars = 0;
  async function mapVideos(v) {
    if (typeof v === 'string') { if (/^data:video\//.test(v)) { videoChars += v.length; return videoUrl(v); } return v; }
    if (Array.isArray(v)) return Promise.all(v.map(mapVideos));
    if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = await mapVideos(v[k]); return o; }
    return v;
  }
  async function renderPreview() {
    const seq = ++pvSeq;
    try {
      videoChars = 0;
      const pdata = Object.assign({}, data, { fields: await mapVideos(data.fields) });
      const html = await JTSBuild.build(tplId, pdata, focus.step ? { step: focus.step, index: focus.index } : null, { licensed: licensed(), ribbonOnly: true, editor: true, showLock: lockPreview, showWrap: wrapPreview });
      if (seq !== pvSeq) return;
      $('frame').srcdoc = html;
      const bytes = new Blob([html]).size + videoChars;
      $('sizeInfo').textContent = t('size', { size: fmtSize(bytes) });
      $('sizeInfo').classList.toggle('warn', bytes > 24 * 1024 * 1024);
    } catch (e) {
      console.error(e);
      $('sizeInfo').textContent = location.protocol === 'file:' ? t('needServer') : String(e.message || e);
    }
  }
  $('replay').addEventListener('click', () => { clearGiftPreview(); wrapPreview = SOMGift.wrap(data.giftWrap).style !== 'none'; focus = { step: null, index: null }; paintSteps(); schedulePreview(0); });
  // 桌面上把手机框按比例缩到放得下
  // 预览可以切成手机 / 平板 / 电脑的尺寸（外框大小，跟 CSS 里的 .dev-xxx 一致）
  const DEVICES = { phone: [390, 800], tablet: [860, 1200], desktop: [1440, 936] };
  let device = 'phone';
  try { device = localStorage.getItem('jts-device') || 'phone'; } catch (e) {}
  if (!DEVICES[device]) device = 'phone';
  function fitPhone() {
    const area = $('phoneArea'), phone = $('phone');
    phone.className = 'phone dev-' + device;
    $('devices').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.d === device));
    if (window.innerWidth <= 900 && device === 'phone') { phone.style.transform = ''; return; }
    const [w, h] = DEVICES[device];
    const k = Math.min(1, (area.clientWidth - 24) / w, (area.clientHeight - 16) / h);
    phone.style.transform = 'translate(-50%, -50%) scale(' + k.toFixed(3) + ')';
  }
  $('devices').addEventListener('click', (e) => {
    const d = e.target.dataset && e.target.dataset.d;
    if (!d) return;
    device = d;
    try { localStorage.setItem('jts-device', d); } catch (e2) {}
    fitPhone();
  });
  window.addEventListener('resize', fitPhone);
  if (window.ResizeObserver) new ResizeObserver(fitPhone).observe($('phoneArea'));

  // ---------------- 保存 ----------------
  // ---------------- 订单码 ----------------
  // 一张单一个码（ABC-DEF-GHJ），一个码只解锁一个网页：第一次输入时绑上当时开着的模板，之后不能换。
  // 码就是钥匙：作品存在码底下（云端），换手机、换浏览器，输入码就全部回来；放上网、看 TA 打开了没有也靠它。
  // 这台机器用过的码记在 localStorage（jts-codes）：{ 码: { code, plan, tpl, at, url, until, status, cloud, sync, dirty } }
  //   cloud = 云端作品的时间；sync = 这台机器最后一次跟云端同步的时间；dirty = 这台机器有还没存上去的修改
  let srv = null;   // /api/pay 的回答 { orders, enabled, prices, view }；本地 ./serve.sh 预览时没有
  let pay = null;   // 在线付款开着的话：{ price, prices }
  // 模板分两类：link = 一般网页；invite = 邀请函、宣布。都是 RM10；邀请函可以加出席回复名单（RM49）
  const PRICE_DEF = { link: 10, invite: 10, rsvp: 49, group: 19 };
  const tierOf = () => (schema() && schema().tier) || 'link';
  const priceOf = (plan) => +((srv && srv.prices && srv.prices[plan]) || PRICE_DEF[plan]);
  const basePlan = () => (tierOf() === 'invite' ? 'invite' : 'link');
  // 模板收不收出席回复：schema.rsvp 可以是 true，也可以看字段决定（订婚选"只宣布"就不收）
  const hasRsvp = () => { const r = schema() && schema().rsvp; return typeof r === 'function' ? !!r(data.fields) : !!r; };
  // 一起签的卡：schema.group = true；RM19 的 group 套餐才有签名链接
  const hasGroup = () => !!(schema() && schema().group);
  // 比 RM10 多一样东西的套餐（第二个付款按钮）：出席名单 RM49 / 一起签 RM19
  const extraPlan = () => (hasRsvp() ? 'rsvp' : hasGroup() ? 'group' : null);
  const online = () => !!(srv && srv.orders);
  const cleanCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const showCode = (c) => { c = cleanCode(c); return c.slice(0, 3) + '-' + c.slice(3, 6) + '-' + c.slice(6); };
  const tplName = (id) => (JTS.schemas[id] ? tx(JTS.schemas[id].name) : id);
  const codes = {
    all() { try { return JSON.parse(localStorage.getItem('jts-codes') || '{}') || {}; } catch (e) { return {}; } },
    put(o) {
      const a = this.all(), k = cleanCode(o.code);
      a[k] = Object.assign(a[k] || {}, o, { code: k });
      try { localStorage.setItem('jts-codes', JSON.stringify(a)); } catch (e) {}
      return a[k];
    },
    drop(code) { const a = this.all(); delete a[cleanCode(code)]; try { localStorage.setItem('jts-codes', JSON.stringify(a)); } catch (e) {} },
    forTpl(id) { return Object.values(this.all()).filter((o) => o.tpl === id).sort((x, y) => (y.at || 0) - (x.at || 0))[0] || null; },
  };
  const order = () => (data ? codes.forTpl(tplId) : null);   // 开着的这个模板的单
  // 解锁 = 有这个模板的码、套餐对得上、而且已经付款（客人自己"存草稿"拿到的码要等店主在后台确认）
  // 码能不能用在这款：RM10 的码哪一款都可以（一个码固定一款），RM49（出席名单）只给邀请函
  const planFits = (p) => (p === 'rsvp' ? tierOf() === 'invite' : p === 'group' ? hasGroup() : true);
  const licensed = () => { const o = order(); return !!o && planFits(o.plan) && o.paid !== false; };
  const waiting = () => { const o = order(); return !!o && o.paid === false; };   // 有码、还没付款
  // 服务器回来的整张单 → 记在这台机器上
  const absorb = (j) => codes.put({ code: j.order.code, plan: j.order.plan, tpl: j.order.tpl, at: j.order.at, paid: j.order.paid !== false, url: j.url, until: j.until, status: j.status,
    cloud: j.project && j.project.at, dcloud: j.draft && j.draft.at, showcase: !!j.order.showcase, replies: j.replies || [], sign: j.sign || null });

  let wasLicensed = null;
  function paintUnlock() {
    const ok = licensed();
    $('unlockBlock').classList.toggle('on', ok);
    $('unlockBadge').textContent = ok ? t('badgeOn') : waiting() ? t('badgeWait') : t('badgeOff');
    // 这台机器上的码用在别的模板：讲清楚一个码一个网页，给个按钮打开那个
    const mine = ok || waiting() ? null : Object.values(codes.all()).filter((o) => o.tpl && o.tpl !== tplId && JTS.schemas[o.tpl]).sort((x, y) => (y.at || 0) - (x.at || 0))[0];
    $('unlockHint').textContent = ok ? t('unlockOn') : waiting() ? t('unlockWait') + (pay ? ' ' + t('waitFast') : '') : mine ? t('codeElsewhere', { code: showCode(mine.code), name: tplName(mine.tpl) }) : t(pay ? 'unlockOffPay' : 'unlockOff');
    $('unlockMine').hidden = !mine;
    if (mine) { $('unlockMine').textContent = t('openMine', { name: tplName(mine.tpl) }); $('unlockMine').dataset.tpl = mine.tpl; }
    $('unlockRow').hidden = ok || waiting();
    paintDraft();
    paintPay();
    // 解锁状态变了：预览马上换（有没有"预览版"缎带）
    if (wasLicensed !== null && wasLicensed !== ok) schedulePreview(0);
    wasLicensed = ok;
  }
  function paintPay() {
    const ok = licensed(), rec = payRec.get();
    $('lockPay').hidden = !pay;
    $('unlockPay').hidden = !pay || ok;
    const extra = pay ? extraPlan() : null;   // 有出席回复的邀请函 / 一起签的卡：多一个 RM49 / RM19 的按钮
    $('unlockPayRsvp').hidden = !extra || ok; $('lockPayRsvp').hidden = !extra;
    if (extra) $('lockPayRsvp').textContent = $('unlockPayRsvp').textContent = t(extra === 'rsvp' ? 'payRsvp' : 'payGroup', { price: priceOf(extra) });
    $('unlockRecheck').hidden = !pay || ok || !rec;
    const price = priceOf(basePlan());
    if (pay) $('lockPay').textContent = $('unlockPay').textContent = t('payNow', { price });
    // 还没付款的客人：先"存草稿"拿订单码，再去付款（下单讯息里就会带着码）
    $('lockDraft').hidden = !online() || licensed();
    $('lockDraft').textContent = t(order() ? 'draftSave' : 'draftFirst');
    $('lockBuy').className = pay || online() ? 'ghost' : 'primary';
    $('lockBuy').textContent = t(pay ? 'payOther' : 'lockBuy', { price });
    $('lockText').textContent = pay ? t('lockTextPay', { price }) : t('lockText', { price });
    paintHost();
  }
  // 已付款 · 模板 · 链接有效到哪天；订单码 + 换手机用的链接；云端存了没有
  const fmtDay = (ms) => new Date(ms).toLocaleDateString(JTS.langInfo(ui).html || ui, { year: 'numeric', month: 'short', day: 'numeric' });
  const codeUrl = (c) => location.origin + location.pathname + '?c=' + showCode(c);
  function paintPaid() {
    const o = licensed() || waiting() ? order() : null;
    $('paidBox').hidden = !o;
    $('unlockBlock').classList.toggle('paid', !!o && licensed());
    if (!o) return;
    $('paidLine').textContent = waiting() ? t('draftLine', { price: priceOf(basePlan()) }) : t('paidLine', { names: tplName(o.tpl) }) + (o.plan === 'rsvp' ? ' · ' + t('planRsvpOn') : o.plan === 'group' ? ' · ' + t('planGroupOn') : '') + (online() ? ' · ' + (o.url && o.until ? t('paidUntil', { date: fmtDay(o.until) }) : t('paidNotOnline')) : '');
    $('myCode').textContent = showCode(o.code);
    $('keyUrl').textContent = codeUrl(o.code);
    $('keyWa').href = 'https://wa.me/?text=' + encodeURIComponent(t('keyWaText', { code: showCode(o.code), url: codeUrl(o.code) }));
    paintCloud();
  }
  function paintCloud(err) {
    const o = order();
    if (!o || !online()) { $('cloudLine').textContent = ''; return; }
    if (o.paid === false) {   // 还没付款：只有草稿（文字、选项）
      $('cloudLine').textContent = (o.ddirty || !o.dsync ? t('draftNot') : t('draftSaved', { at: fmtAt(o.dsync) })) + ' ' + t('draftNoMedia');
      $('cloudLine').classList.toggle('warn', !!o.ddirty || !o.dsync);
      return;
    }
    $('cloudLine').textContent = err ? t('cloudErr') : !o.url ? t('cloudFirst') : o.dirty ? t('cloudNot') : t('cloudSaved', { at: fmtAt(o.sync || o.cloud) });
    $('cloudLine').classList.toggle('warn', !!err || !o.url || !!o.dirty);
  }
  function activeRecipientLink() {
    const o = order();
    if (!o || !licensed() || !o.url || (o.until && o.until <= Date.now())) return '';
    return SOMGift.recipientUrl(o.url);
  }
  function pageGiftText(key, vars) { return SOMGift.copy(data.lang, key, vars); }
  function shareMessage(url) {
    const share = schema().share || {};
    const fallback = share.wa ? JTS.resolve(share.wa,data.lang) : pageGiftText('shareDefault');
    return SOMGift.recipientMessage(SOMGift.delivery(data.delivery).message, fallback, url);
  }
  function paintHostSharing() {
    const url = activeRecipientLink();
    $('hostCopyMessage').hidden = $('hostWa').hidden = !url;
    if (url) $('hostWa').href = 'https://wa.me/?text=' + encodeURIComponent(shareMessage(url));
    else $('hostWa').removeAttribute('href');
  }
  function paintHost() {
    paintPaid();
    const o = online() && licensed() ? order() : null;
    $('host').hidden = !o;
    if (!o) return;
    $('hostBtn').textContent = t(o.url ? 'hostUpdate' : 'hostBtn');
    $('hostLink').hidden = !o.url;
    if (o.url) {
      $('hostUrl').href = $('hostOpen').href = o.url + '?me';   // ?me：自己打开不算"TA 打开了"
      $('hostUrl').textContent = o.url;
      paintHostSharing();
      $('guests').hidden = o.plan !== 'rsvp' && !hasRsvp();
      if (o.plan !== 'rsvp' && hasRsvp()) { $('guestsBody').textContent = t('guestsUpgrade', { price: priceOf('rsvp') }); $('guestsCsv').hidden = true; }
      else if (o.plan === 'rsvp') { if (guestCode === o.code) paintGuests(); else { guestList = null; $('guestsBody').textContent = t('guestsNone'); $('guestsCsv').hidden = true; loadGuests(); } }
      paintSeen(o);
    }
    paintSigns(o);
  }
  // ---------------- TA 打开了没有、答应了没有 ----------------
  const fmtAt = (ms) => new Date(ms).toLocaleString(JTS.langInfo(ui).html || ui, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  function paintSeen(o) {
    const st = o.status || {};
    $('hostStatus').textContent = st.yes ? t('hostYes', { at: fmtAt(st.yes) }) : st.seen ? t('hostSeen', { at: fmtAt(st.seen) }) : t('hostWait');
    $('hostStatus').classList.toggle('on', !!(st.seen || st.yes));
    // TA 回的话：最新的在上面
    const rs = (o.replies || []).slice().reverse();
    $('replies').hidden = !rs.length;
    $('replyList').innerHTML = rs.map((r) => '<li><span>' + JTS.esc(r.e || '💬') + '</span><p>' + JTS.esc(r.m || '') + '<small>' + JTS.esc(fmtAt(r.t)) + '</small></p></li>').join('');
    $('showcase').checked = !!o.showcase;
  }
  // 同意让我们当作品展示（名字会遮住）：存在订单上，店主后台看得到
  $('showcase').addEventListener('change', async () => {
    const o = order(), on = $('showcase').checked;
    if (!o) return;
    try { absorb(await api('order', { code: o.code, showcase: on })); toast(t(on ? 'showcaseOn' : 'showcaseOff')); }
    catch (e) { $('showcase').checked = !on; toast(t('codeErr')); }
  });
  let seenBusy = false;
  async function checkSeen() {
    const o = order();
    if (seenBusy || !o || !o.url || document.hidden || $('host').hidden) return;
    seenBusy = true;
    try {
      const was = o.status || {}, wasR = (o.replies || []).length, n = absorb(await api('order', { code: o.code })), st = n.status || {};
      if ((n.replies || []).length > wasR) { const r = n.replies[n.replies.length - 1]; toast(t('replyNew', { msg: ((r.e || '') + ' ' + (r.m || '')).trim() })); mascot.unlocked(); }
      paintSeen(n);
      if (n.plan === 'rsvp') loadGuests();
      paintSigns(n);   // 第一次放上网后才拿到签名链接
      if (n.plan === 'group') loadSigns();
      if (st.yes && !was.yes) { toast(t('hostYes', { at: fmtAt(st.yes) })); mascot.unlocked(); }
      else if (st.seen && !was.seen) toast(t('hostSeen', { at: fmtAt(st.seen) }));
    } catch (e) {} finally { seenBusy = false; }
  }
  setInterval(checkSeen, 30000);
  document.addEventListener('visibilitychange', checkSeen);
  // ---------------- 二维码卡片：打印出来放进花束、礼物里 ----------------
  // Creator-only 2:3 printable gift card. The sample has no scannable code;
  // a real card always encodes the published recipient link, never the order key.
  let cardLink = '';
  function qrCard() {
    if (!data) return;
    const url = activeRecipientLink(), F = data.fields, share = schema().share || {}, lang = data.lang;
    const fill = v => String(JTS.resolve(v,lang)||'').replace(/\{(boy|girl|to|from)\}/g,(_,k)=>String(F[k==='to'?'girl':k==='from'?'boy':k]||''));
    const opts = {
      delivery:SOMGift.delivery(data.delivery), url,
      title:share.qrTitle ? fill(share.qrTitle) : F.girl ? pageGiftText('forName',{to:F.girl}) : pageGiftText('title'),
      subtitle:share.qrLine ? fill(share.qrLine) : F.boy ? pageGiftText('fromName',{from:F.boy}) : '',
      scan:share.qrScan ? fill(share.qrScan) : pageGiftText('scan'),
      sampleLabel:giftCopy('previewOnly')
    };
    try {
      SOMGiftDelivery.draw($('giftCardCanvas'),opts,window.qrcode);
      cardLink = url;
      $('giftCardSample').hidden = !!url;
      $('giftCardDownload').hidden = !url;
      $('giftCardDialog').showModal();
    } catch (_) { cardLink = ''; toast(giftCopy('cardError')); }
  }
  $('giftCardPreview').addEventListener('click', qrCard);
  $('giftCardClose').addEventListener('click', () => $('giftCardDialog').close());
  $('giftCardDownload').addEventListener('click', () => {
    if (!cardLink || cardLink !== activeRecipientLink()) { toast(giftCopy('cardError')); return; }
    $('giftCardCanvas').toBlob(blob => {
      if (!blob) { toast(giftCopy('cardError')); return; }
      download('sayohmy-gift-card.png', blob); toast(giftCopy('cardReady'));
    }, 'image/png');
  });
  $('hostCopyMessage').addEventListener('click', async () => {
    const url = activeRecipientLink(); if (!url) return;
    try { await navigator.clipboard.writeText(shareMessage(url)); toast(giftCopy('copied')); }
    catch (_) { toast(SOMSurprisesCopy.copy(ui,'copyFailed')); }
  });
  // ---------------- 用订单码解锁 / 找回 ----------------
  // 第一次用：绑上现在开着的模板。码是别的模板的：切过去。云端的作品比这台机器的新：拿回来（这台机器原来的草稿先备份）
  let codeBusy = false;
  async function useCode(raw) {
    const code = cleanCode(raw);
    if (code.length !== 9) { toast(t('codeBad')); return; }
    if (!online()) { toast(t('codeOffline')); return; }
    if (codeBusy) return;
    codeBusy = true;
    $('unlockBtn').disabled = true;
    try {
      let j;
      try { j = await api('order', { code }); } catch (e) { toast(t(e.code === 'not_found' ? 'codeBad' : 'codeErr')); return; }
      const fresh = !j.order.tpl;
      if (fresh) {
        if (!planFits(j.order.plan)) { toast(t('codeForInvite')); return; }
        if (!confirm(t('bindConfirm', { name: tplName(tplId) }))) return;
        try { j = await api('order', { code, bind: tplId }); } catch (e) { toast(t('codeErr')); return; }
      }
      const known = codes.all()[code];
      const o = absorb(j);
      const moved = o.tpl !== tplId;
      if (moved && !await switchTemplate(o.tpl, true)) return;
      // 这台机器没用过这个码，或者云端比上次同步的新：拿云端的
      let got = false;
      if (j.project && j.project.at && (!known || (known.sync || 0) < j.project.at)) got = await pullProject(o);
      else if (!j.project && j.draft && j.draft.at && (!known || (known.dsync || 0) < j.draft.at)) got = await pullDraft(o);
      $('unlockInput').value = '';
      try { sessionStorage.removeItem('jts-pending-code'); } catch (e) {}
      paintAll();
      toast(fresh ? t('unlockOk') : got ? t('codeRestored') : moved ? t('codeMoved', { name: tplName(o.tpl) }) : t('unlockOk'));
      mascot.unlocked();
    } finally { codeBusy = false; $('unlockBtn').disabled = false; }
  }
  // 放上网的网页 → 编辑器：网页里的 window.JTS_DATA 就是完整的作品（文字、照片、视频、音乐、外观）
  function dataFromPage(html) {
    const at = html.indexOf('window.JTS_DATA=');
    let i = html.indexOf('{', at), depth = 0, q = false;
    if (at < 0 || i < 0) return null;
    for (let j = i; j < html.length; j++) {
      const c = html[j];
      if (q) { if (c === '\\') j++; else if (c === '"') q = false; continue; }
      if (c === '"') q = true;
      else if (c === '{') depth++;
      else if (c === '}' && --depth === 0) return JSON.parse(html.slice(i, j + 1));
    }
    return null;
  }
  function keepMedia(srv, local) {
    if (typeof srv === 'string') return srv === '' && typeof local === 'string' && /^data:/i.test(local) ? local : srv;
    if (Array.isArray(srv)) return srv.map((v, i) => keepMedia(v, Array.isArray(local) ? local[i] : undefined));
    if (srv && typeof srv === 'object') return Object.fromEntries(Object.entries(srv).map(([k, v]) => [k, keepMedia(v, local && typeof local === 'object' ? local[k] : undefined)]));
    return srv;
  }
  async function pullDraft(o) {
    try {
      const res = await fetch('api/draft?c=' + o.code, { cache: 'no-store' });
      if (!res.ok) return false;
      const d = await res.json();
      if (!d || d.template !== o.tpl || o.tpl !== tplId || !JTS.schemas[d.template] || typeof d.fields !== 'object') return false;
      const local = data && data.template === d.template ? data : null;
      const merged = local ? keepMedia(d, local) : d;
      delete merged.delivery;
      if (local && local.delivery && (o.sync || o.dsync) && Object.values(codes.all()).filter(v => v.tpl === o.tpl).length === 1) merged.delivery = SOMGift.delivery(local.delivery);
      if (local && local.music && local.music.mode === 'file' && local.music.src) merged.music = local.music;   // 这台机器上传过的歌也留着
      const seq = localSeq;
      if (!local || !same(local, merged)) {
        await JTS.loadDict(JTS.langOk(merged.lang) || 'zh', 'page');
        if (data !== local || seq !== localSeq || !await replaceLocal(normalize(clone(merged)), local)) return false;
      }
      codes.put({ code: o.code, dsync: o.dcloud, ddirty: false });
      focus = { step: null, index: null };
      return true;
    } catch (e) { return false; }
  }
  async function pullProject(o) {
    try {
      const res = await fetch('api/project?c=' + o.code, { cache: 'no-store' });
      if (!res.ok) return false;
      const d = dataFromPage(await res.text());
      if (!d || d.template !== o.tpl || o.tpl !== tplId || !JTS.schemas[d.template] || typeof d.fields !== 'object') return false;
      const local = data, seq = localSeq;
      delete d.delivery;
      if (local && local.delivery && (o.sync || o.dsync) && Object.values(codes.all()).filter(v => v.tpl === o.tpl).length === 1) d.delivery = SOMGift.delivery(local.delivery);
      if (!local || !same(local, d)) {
        await JTS.loadDict(JTS.langOk(d.lang) || 'zh', 'page');
        if (data !== local || seq !== localSeq || !await replaceLocal(normalize(d), local)) return false;
      }
      codes.put({ code: o.code, sync: o.cloud, dirty: false });
      focus = { step: null, index: null };
      return true;
    } catch (e) { return false; }
  }
  // 作品只在"放上网"时存进订单码（存的就是那个网页，不另外存草稿，省一半空间）。
  // 平常改的只存在这台机器上；这里只记一下"有修改还没放上网"，提醒客人按"更新网上的版本"
  const gzip = async (text) => (window.CompressionStream ? new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).blob() : new Blob([text]));
  function cloudLater() {
    const o = online() ? order() : null;
    if (!o) return;
    const up = {};
    if (!o.ddirty) up.ddirty = true;                   // 草稿还没存
    if (licensed() && !o.dirty) up.dirty = true;       // 网上的版本还没更新
    if (Object.keys(up).length) { codes.put(Object.assign({ code: o.code }, up)); paintCloud(); }
  }
  // ---------------- 存草稿：还没付款也拿得到订单码；只存文字和选项，照片、视频、上传的歌不存 ----------------
  function paintDraft() {
    const o = order();
    $('draftRow').hidden = !online() || !!(licensed() && o && o.url);   // 已经放上网了：放上网就是存
    $('saveDraft').textContent = t(o ? 'draftSave' : 'draftFirst');
    $('draftPay').hidden = !waiting();
    $('draftPayNow').hidden = !(pay && waiting());   // 在线付款开着：还没付款的码直接去 Stripe 付
    if (pay) $('draftPayNow').textContent = t('payNow', { price: priceOf(basePlan()) });
    $('draftPay').className = pay ? 'ghost pay' : 'primary pay';
    if (waiting()) { $('draftPay').textContent = t('draftPay', { price: priceOf(basePlan()) }); $('draftPay').href = buyHref(); }
  }
  // 照片、视频、歌都是 data: 开头的一长串：拿掉（服务器那边也会再拿一次）
  function stripMedia(d) {
    const walk = (v) => (typeof v === 'string' ? (/^data:/i.test(v) ? '' : v) : Array.isArray(v) ? v.map(walk) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)])) : v);
    const c = walk(d);
    delete c.delivery;
    if (d.music && d.music.mode === 'file') c.music = { mode: (schema() && schema().music) || 'none' };
    return c;
  }
  let draftBusy = false;
  async function saveDraft() {
    if (!online()) { toast(t('codeOffline')); return; }
    if (draftBusy) return;
    draftBusy = true; $('saveDraft').disabled = true;
    const o = order();
    try {
      const j = await api('draft', { code: o ? showCode(o.code) : undefined, tpl: tplId, names: (data.fields.boy || '') + ' ♥ ' + (data.fields.girl || ''), data: stripMedia(data), src: window.JTS_REF ? JTS_REF() : '' });
      codes.put({ code: j.code, tpl: j.tpl, plan: j.plan, paid: j.paid, at: o ? o.at : Date.now(), dsync: j.at, dcloud: j.at, ddirty: false });
      paintUnlock();
      toast(o ? t('draftOk') : t('draftNew', { code: j.code }), 9000);
      if (!o) mascot.unlocked();
    } catch (e) { toast(t(e.code === 'too_many' ? 'draftTooMany' : 'codeErr')); }
    finally { draftBusy = false; $('saveDraft').disabled = false; }
  }
  $('saveDraft').addEventListener('click', saveDraft);
  $('lockDraft').addEventListener('click', async () => { await saveDraft(); openLock(); });   // 存好以后"去购买"的链接就带着码
  // "去购买"：还没有订单码的话先存草稿拿码，下单讯息里才会有码（店主好对帐）
  $('lockBuy').addEventListener('click', async (e) => {
    if (order() || !online()) return;
    e.preventDefault();
    await saveDraft();
    if (order()) location.href = buyHref();
  });
  // 还没付款的码：每 30 秒问一下，店主在后台按了"确认已付款"就马上解锁
  setInterval(async () => {
    const o = order();
    if (!o || o.paid !== false || !online() || document.hidden) return;
    try { const n = absorb(await api('order', { code: o.code })); if (n.paid) { paintUnlock(); toast(t('paidNow')); mascot.unlocked(); } } catch (e) {}
  }, 30000);
  const cloudSave = () => Promise.resolve();   // 以前会自动上传草稿；现在不用了，换模板、导出、放上网那几处还会调用，留着当空函数
  // 打开编辑器、换到有码的模板时：问一下这张单（还在不在、网址、TA 打开了没有），云端比较新就拿回来
  async function syncOrder() {
    const o = order();
    if (!o || !online()) return;
    try {
      const j = await api('order', { code: o.code });
      if (j.order.tpl !== tplId) return;
      const n = absorb(j);
      // 网上的版本比这台机器上次拿的新（在别的设备放上网过），而且这台机器没有还没放上网的修改：拿回来
      if (!n.dirty && j.project && j.project.at > (n.sync || 0)) { if (await pullProject(n)) { paintAll(); toast(t('cloudPulled')); } }
      else if (!n.ddirty && !j.project && j.draft && j.draft.at > (n.dsync || 0)) { if (await pullDraft(n)) { paintAll(); toast(t('cloudPulled')); } }
      paintUnlock();
    } catch (e) { if (e.code === 'not_found') { codes.drop(o.code); paintUnlock(); } }   // 单被作废了（退款）
  }
  // 购买页的下单表：模板、名字、套餐先填好；有订单码（存过草稿）就一起带过去，客人 WhatsApp 的讯息里会有码
  const buyHref = () => {
    const o = order(), q = new URLSearchParams({ t: tplId, boy: data.fields.boy || '', girl: data.fields.girl || '', plan: basePlan() });
    if (o) q.set('c', showCode(o.code));
    return 'index.html?' + q.toString() + '#order';
  };
  function openLock() {
    $('lockBuy').href = buyHref();
    $('lock').hidden = false;
    $('lockHave').focus();
  }
  const closeLock = () => { $('lock').hidden = true; };
  $('lockClose').addEventListener('click', closeLock);
  $('lock').addEventListener('click', (e) => { if (e.target === $('lock')) closeLock(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLock(); });
  $('lockHave').addEventListener('click', () => {
    closeLock();
    document.body.classList.remove('view-preview');
    document.querySelectorAll('.mobilebar button').forEach((x) => x.classList.toggle('on', x.dataset.view === 'edit'));
    $('unlockBlock').scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => $('unlockInput').focus(), 400);
  });
  // ---------------- 在线付款（Stripe）：先存草稿拿码，再去 Stripe 付；付完回来马上解锁 ----------------
  // 只有放在 Cloudflare 上、而且设置好 Stripe 才会出现；本地 ./serve.sh 预览时没有这个按钮
  // jts-pay = { code, plan }：按了"立即付款"还没确认的那一单（"我已付款，再检查"用）
  const payRec = {
    get() { try { return JSON.parse(localStorage.getItem('jts-pay') || 'null'); } catch (e) { return null; } },
    set(v) { try { if (v) localStorage.setItem('jts-pay', JSON.stringify(v)); else localStorage.removeItem('jts-pay'); } catch (e) {} },
  };
  async function api(path, body) {
    const res = await fetch('api/' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store' });
    if (!/json/.test(res.headers.get('content-type') || '')) throw new Error('no api');
    const j = await res.json();
    if (!res.ok) throw Object.assign(new Error(j.error || res.status), { code: j.error });
    return j;
  }
  const payBusy = (on) => { ['lockPay', 'unlockPay', 'lockPayRsvp', 'unlockPayRsvp', 'unlockRecheck', 'draftPayNow'].forEach((id) => { $(id).disabled = on; }); };
  async function startPay(plan) {
    plan = plan === 'rsvp' || plan === 'group' ? plan : basePlan();
    payBusy(true);
    try {
      // 先存草稿拿订单码（Stripe 那一单就是这个码）；照片、视频留在这台机器上，付完回来都还在
      if (!await flushLocal()) { toast(localCopy('failed')); payBusy(false); return; }
      if (!order()) await saveDraft();
      const o = order();
      if (!o) { payBusy(false); return; }   // 存不了草稿（saveDraft 已经提示了）
      toast(t('paying'));
      const j = await api('checkout', { code: showCode(o.code), plan });
      payRec.set({ code: o.code, plan, tpl: tplId });
      location.href = j.url;
    } catch (e) {
      payBusy(false);
      if (e.code === 'already_paid') { await syncOrder(); paintAll(); toast(t('paidNow')); } else toast(t('payErr'));
    }
  }
  // 付完回来（sid = Stripe 付款单）或按"我已付款，再检查"：问服务器付了没有。网银有时要几秒才确认，所以多问几次
  async function checkPay(tries, sid) {
    const rec = payRec.get(), code = rec ? rec.code : order() && order().code;
    if (!sid && !code) { toast(t('payLost')); return; }
    payBusy(true);
    toast(t('payChecking'));
    let msg = 'payPending';
    for (let i = 0; i < tries; i++) {
      try {
        const j = sid ? await api('checkout?sid=' + encodeURIComponent(sid)) : await api('order', { code: showCode(code) });
        if (j.order && (j.pay === 'paid' || (!sid && j.order.paid !== false))) {
          const o = absorb(j);
          payRec.set(null);
          if (o.tpl && o.tpl !== tplId) await switchTemplate(o.tpl, true);
          payBusy(false); paintAll(); toast(t('payDoneHost')); mascot.unlocked();
          return;
        }
        if (j.pay === 'failed') { msg = 'payFailed'; payRec.set(null); break; }
      } catch (e) { if (/not_found|bad_request|tier/.test(e.code || '')) { msg = 'payLost'; break; } }   // 网络或 Stripe 一时出错就再试
      if (i < tries - 1) await new Promise((r) => setTimeout(r, 2500));
    }
    payBusy(false); paintUnlock(); toast(t(msg));
  }
  // ---------------- 一键放上网（有码的单才可以） ----------------
  // WhatsApp / IG 分享时的预览卡：不写名字，只说"有人给你准备了惊喜"（邀请函、宣布类按模板的 share.og 换一句）
  const OG = {
    love: ['💌 Someone made you a surprise · 有人给你准备了一个惊喜', 'Tap to open, sound on ♪ · 点开看看，记得开声音 · Say Oh My!'],
    invite: ['💌 You\'re invited · 你收到一份邀请', 'Tap to open ♪ · 点开看看 · Say Oh My!'],
    news: ['💌 Some happy news · 有个好消息想跟你分享', 'Tap to open ♪ · 点开看看 · Say Oh My!'],
  };
  function ogTags() {
    const [title, desc] = OG[(schema().share && schema().share.og) || 'love'] || OG.love;
    const img = ((srv && srv.view) || location.origin) + '/og.png';
    return '\n<meta property="og:title" content="' + title + '"><meta property="og:description" content="' + desc + '">' +
      '<meta property="og:image" content="' + img + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' +
      '<meta name="twitter:card" content="summary_large_image">';
  }
  async function hostPage() {
    const o = order();
    if (!o || !licensed()) return;
    $('hostBtn').disabled = true;
    toast(t('hostUploading'));
    try {
      cloudSave();
      const html = (await JTSBuild.build(tplId, data, null, { licensed: true })).replace(/<head>/i, (m) => m + ogTags());
      const body = await gzip(html);
      if (body.size > 24 * 1024 * 1024) { toast(t('tooBigCF', { size: fmtSize(body.size) })); return; }
      const fd = new FormData();
      fd.append('code', o.code);
      fd.append('tpl', tplId);
      fd.append('names', (data.fields.boy || '') + ' ♥ ' + (data.fields.girl || ''));
      fd.append('html', body, 'page.html');
      const res = await fetch('api/publish', { method: 'POST', body: fd });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.url) throw new Error(j.error || res.status);
      codes.put({ code: o.code, url: j.url, until: j.until || null, sync: j.at || Date.now(), cloud: j.at || Date.now(), dirty: false });   // 放上网 = 存进订单码
      paintHost(); checkSeen();
      toast(t('hostDone'));
      mascot.exported();
    } catch (e) { toast(t(/too_big/.test(e.message) ? 'tooBigCF' : 'hostErr', { size: '25MB+' })); }
    finally { $('hostBtn').disabled = false; }
  }
  $('hostBtn').addEventListener('click', hostPage);
  const copyText = (text, msg) => navigator.clipboard.writeText(text).then(() => toast(msg), () => toast(text));
  $('keyCopy').addEventListener('click', () => { const o = order(); if (o) copyText(codeUrl(o.code), t('keyCopied')); });
  $('myCode').addEventListener('click', () => { const o = order(); if (o) copyText(showCode(o.code), t('keyCopied')); });
  $('unlockMine').addEventListener('click', () => { const id = $('unlockMine').dataset.tpl; if (id) switchTemplate(id); });

  // ---------------- 邀请函的出席回复名单（买了 RM49 那个套餐才有） ----------------
  let guestsBusy = false, guestList = null, guestCode = null;
  async function loadGuests() {
    const o = order();
    if (guestsBusy || !o || o.plan !== 'rsvp' || !o.url) return;
    guestsBusy = true;
    try {
      const j = await api('guests', { code: o.code });
      const before = guestList && guestCode === o.code ? new Set(guestList.map((g) => g.id + g.t)) : null;
      guestList = j.guests || []; guestCode = o.code;
      const fresh = before && guestList.find((g) => !before.has(g.id + g.t));
      if (fresh) toast(t('guestsNew', { name: fresh.n }));
      paintGuests();
    } catch (e) {} finally { guestsBusy = false; }
  }
  function paintGuests() {
    const list = guestList || [], yes = list.filter((g) => g.g === 'yes');
    $('guestsCsv').hidden = !list.length;
    if (!list.length) { $('guestsBody').textContent = t('guestsNone'); return; }
    const row = (g) => '<li class="' + (g.g === 'yes' ? 'y' : 'n') + '"><b>' + JTS.esc(g.n) + '</b><span>' + (g.g === 'yes' ? t('guestsGoing') + ' · ' + g.c : t('guestsNot')) + '</span>' + (g.m ? '<em>' + JTS.esc(g.m) + '</em>' : '') + '</li>';
    $('guestsBody').innerHTML = '<p class="guestsSum">' + JTS.esc(t('guestsSum', { yes: yes.length, people: yes.reduce((n, g) => n + (g.c || 1), 0), no: list.length - yes.length })) + '</p><ul class="guestList">' + list.slice().reverse().map(row).join('') + '</ul>';
  }
  $('guestsCsv').addEventListener('click', () => {
    const list = guestList || [], q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const csv = '\ufeff' + ['Name', 'Coming', 'People', 'Note', 'Time'].join(',') + '\n' +
      list.map((g) => [g.n, g.g === 'yes' ? 'yes' : 'no', g.c, g.m, new Date(g.t).toLocaleString()].map(q).join(',')).join('\n');
    download('rsvp-' + slug(data.fields.boy) + '-' + slug(data.fields.girl) + '.csv', new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  });

  // ---------------- 一起签的卡：签名链接 + 收到的签名（RM19 的 group 套餐） ----------------
  let signsBusy = false, signList = null, signCode = null;
  function paintSigns(o) {
    const on = hasGroup();
    $('signs').hidden = !on;
    if (!on) return;
    const group = o.plan === 'group';
    $('signsLink').hidden = !(group && o.sign);
    if (!group) { $('signsBody').textContent = t('signsUpgrade', { price: priceOf('group') }); return; }
    if (!o.sign) { $('signsBody').textContent = t('signsFirst'); return; }
    $('signsUrl').textContent = o.sign;
    $('signsWa').href = 'https://wa.me/?text=' + encodeURIComponent(t('signsWaText', { to: data.fields.girl || '', url: o.sign }));
    if (signCode === o.code && signList) paintSignList(); else { signList = null; $('signsBody').textContent = t('signsNone'); loadSigns(); }
  }
  async function loadSigns(del) {
    const o = order();
    if ((signsBusy && !del) || !o || o.plan !== 'group' || !o.url) return;
    signsBusy = true;
    try {
      const j = await api('signs', del ? { code: o.code, del } : { code: o.code });
      const before = signList && signCode === o.code ? new Set(signList.map((s) => s.id)) : null;
      signList = j.signs || []; signCode = o.code;
      const fresh = before && !del && signList.find((s) => !before.has(s.id));
      if (fresh) toast(t('signsNew', { name: fresh.n }));
      paintSignList();
    } catch (e) { if (del) toast(t('codeErr')); } finally { signsBusy = false; }
  }
  function paintSignList() {
    const list = signList || [];
    if (!list.length) { $('signsBody').textContent = t('signsNone'); return; }
    $('signsBody').innerHTML = '<p class="guestsSum">' + JTS.esc(t('signsSum', { n: list.length })) + '</p><ul class="guestList">' + list.slice().reverse().map((s) =>
      '<li><b>' + JTS.esc(s.n) + '</b><button type="button" data-del="' + s.id + '" data-name="' + JTS.esc(s.n) + '">' + JTS.esc(t('signsDel')) + '</button><em>' + JTS.esc(s.m) + (s.img ? ' · ' + JTS.esc(t('signsPhoto')) : '') + '</em></li>').join('') + '</ul>';
  }
  $('signsBody').addEventListener('click', (e) => {
    const b = e.target.closest('[data-del]');
    if (b && confirm(t('signsDelAsk', { name: b.dataset.name }))) loadSigns(b.dataset.del);
  });
  $('signsCopy').addEventListener('click', () => { const o = order(); if (o && o.sign) copyText(o.sign, t('hostCopied')); });

  $('hostQr').addEventListener('click', qrCard);
  $('hostCopy').addEventListener('click', () => { const o = order(); if (o && o.url) copyText(o.url, t('hostCopied')); });

  $('lockPay').addEventListener('click', () => startPay());
  $('unlockPay').addEventListener('click', () => startPay());
  $('lockPayRsvp').addEventListener('click', () => startPay(extraPlan()));
  $('unlockPayRsvp').addEventListener('click', () => startPay(extraPlan()));
  $('unlockRecheck').addEventListener('click', () => checkPay(3));
  $('draftPayNow').addEventListener('click', () => startPay());

  $('unlockBtn').addEventListener('click', () => useCode($('unlockInput').value));
  $('unlockInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') useCode($('unlockInput').value); });

  function changed(f) {
    paintUnlock();
    paintReview();
    cloudLater();
    mascot.react(f);
    schedulePreview();
    queueLocalSave();
  }
  function download(name, blob) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  const slug = (s) => String(s || '').trim().replace(/[\\/:*?"<>|#%\s]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
  async function exportHtml() {
    closeSheet();
    // 没解锁不给导出：只能在编辑器里免费预览
    if (!licensed()) { openLock(); return; }
    cloudSave();
    try {
      const ok = licensed();
      const html = await JTSBuild.build(tplId, data, null, { licensed: ok });
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const name = [tplId, slug(data.fields.boy), slug(data.fields.girl)].filter(Boolean).join('-') + '.html';
      download(name, blob);
      mascot.exported();
      toast(blob.size > 24 * 1024 * 1024 ? t('tooBigCF', { size: fmtSize(blob.size) }) : blob.size > 15 * 1024 * 1024 ? t('tooBig', { size: fmtSize(blob.size) }) : t('exported') + name + ' (' + fmtSize(blob.size) + ')');
    } catch (e) { toast(location.protocol === 'file:' ? t('needServer') : String(e.message || e)); }
  }
  function saveProject() {
    closeSheet();
    const blob = new Blob([JSON.stringify(Object.assign({ app: 'jts-editor' }, data))], { type: 'application/json' });
    download([tplId, slug(data.fields.boy), slug(data.fields.girl), new Date().toISOString().slice(0, 10)].filter(Boolean).join('-') + '.jts.json', blob);
  }
  $('projFile').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (!d || !JTS.schemas[d.template] || !d.fields || typeof d.fields !== 'object' || Array.isArray(d.fields)) throw new Error('template?');
      delete d.app;
      await JTS.loadDict(JTS.langOk(d.lang) || 'zh', 'page');
      const next = normalize(d);
      if (switchBusy || replaceBusy) return;
      const current = data;
      if (data && next.template !== tplId && !await flushLocal()) { toast(localCopy('failed')); return; }
      const seq = localSeq;
      // A failed read must not be treated as an empty target draft.
      const previous = next.template === tplId ? data : await db.read('draft:' + next.template);
      if (data !== current || seq !== localSeq || !await replaceLocal(next, previous)) return;
      paintAll(); changed(); toast(t('loadedProject'));
    } catch (err) { toast(t('badProject') + (err.message || err)); }
  });
  const openProject = () => { closeSheet(); $('projFile').click(); };
  $('exportBtn').addEventListener('click', exportHtml);
  $('exportBtn2').addEventListener('click', exportHtml);
  $('saveProj').addEventListener('click', saveProject);
  $('saveProj2').addEventListener('click', saveProject);
  $('openProj').addEventListener('click', openProject);
  $('openProj2').addEventListener('click', openProject);
  $('reset').addEventListener('click', async () => {
    if (!confirm(t('confirmReset'))) return;
    if (await replaceLocal(fresh(tplId, data.lang), data)) { paintAll(); changed(); }
  });
  $('localSave').addEventListener('click', flushLocal);
  $('localDownload').addEventListener('click', saveProject);
  $('localRestore').addEventListener('click', async () => {
    if (replaceBusy || switchBusy) return;
    const current = data, id = tplId;
    const previous = await db.get('backup:' + id);
    if (!previous || previous.template !== id || !previous.fields || current !== data) return;
    if (!confirm(localCopy('confirm'))) return;
    await JTS.loadDict(JTS.langOk(previous.lang) || 'zh', 'page');
    if (current !== data || !await replaceLocal(normalize(previous), current)) return;
    paintAll(); changed(); toast(localCopy('recovered'));
  });
  $('uiLang').innerHTML = JTS.LANGS.map((l) => '<option value="' + l.id + '">' + l.name + '</option>').join('');
  $('pageLang').innerHTML = $('uiLang').innerHTML;
  $('uiLang').addEventListener('change', async (e) => {
    ui = JTS.langOk(e.target.value) || 'en';
    try { localStorage.setItem('jts-ui', ui); } catch (e2) {}
    await loadUiDicts(ui);
    paintUi(); paintPicker(); paintSettings(); paintForm(); paintSteps(); paintUnlock(); paintLocal(); paintReview();
  });

  // ---------------- 手机：分页 ----------------
  function closeSheet() { $('sheet').hidden = true; }
  $('sheetClose').addEventListener('click', closeSheet);
  $('sheet').addEventListener('click', (e) => { if (e.target === $('sheet')) closeSheet(); });
  document.querySelectorAll('.mobilebar button').forEach((b) => b.addEventListener('click', () => {
    const v = b.dataset.view;
    if (v === 'more') { $('sheet').hidden = false; return; }
    document.querySelectorAll('.mobilebar button').forEach((x) => x.classList.toggle('on', x === b));
    document.body.classList.toggle('view-preview', v === 'preview');
    if (v === 'preview') schedulePreview(0);
    window.scrollTo(0, 0);
  }));

  let toastTimer = null;
  function toast(msg, ms) {
    const el = $('toast');
    el.textContent = msg; el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, ms || 4200);
  }

  function paintAll() { paintUi(); paintPicker(); paintSettings(); paintForm(); paintSteps(); paintUnlock(); paintLocal(); paintReview(); refreshBackup(); fitPhone(); schedulePreview(0); }

  // ---------------- 启动 ----------------
  (async function boot() {
    await loadUiDicts(ui);
    paintUi();
    await Promise.all(templates.map((id) => loadScript('templates/' + id + '/schema.js').catch((e) => console.error(e))));
    const last = await db.get('last');
    const qs = new URLSearchParams(location.search);
    const want = qs.get('t');   // 从购买页点"用这个做"过来
    const id = [want, last].find((x) => templates.includes(x) && JTS.schemas[x]) || templates.find((x) => JTS.schemas[x]);
    pickOpen = id !== want && id !== last;   // 第一次来、还没选过模板：列表先打开
    tplId = id;
    const saved = await db.get('draft:' + id);
    data = saved ? normalize(saved) : fresh(id, ui);
    // 节日专页点过来的：网址带着外观选项（?fest=christmas、?occasion=valentine），直接套上
    if (id === want) for (const f of schema().fields) {
      const v = qs.get(f.key);
      if (v && (f.type === 'choice' || f.type === 'select') && (f.options || []).some((o) => o.v === v)) data.fields[f.key] = v;
    }
    await JTS.loadDict(data.lang, 'page');
    paintAll();
    localState = saved ? 'saved' : 'idle'; paintLocal();
    mascot.init({ ui: () => ui, data: () => data });
    srv = await api('pay').catch(() => null);
    if (srv && srv.enabled) pay = { price: srv.price, prices: srv.prices };
    paintUnlock();
    // 订单码的链接：?c=码（从网址拿掉，免得截图、转发出去）
    const code = qs.get('c');
    if (code) {
      history.replaceState(null, '', location.pathname);
      await useCode(code);
    } else { await syncOrder(); checkSeen(); }
    // 从 Stripe 付款页回来：?paid=stripe&sid=付款单（Stripe 填的）
    const sid = qs.get('sid');
    if (qs.get('paid') && sid) {
      history.replaceState(null, '', location.pathname + (want ? '?t=' + encodeURIComponent(want) : ''));
      checkPay(8, sid);
    }
  })();
})();

