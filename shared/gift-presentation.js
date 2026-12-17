/* Recipient gift presentation, also used by the editor. No external assets.
   This is a visual reveal, not a server-side access-control or delivery timer. */
(function (root) {
  'use strict';
  const palettes = Object.freeze({
    none: { bg:'#faf7f2', paper:'#fff', fold:'#e8d8d5', flap:'#f5e9e6', accent:'#79515e', ink:'#35292e', seal:'#b97b87', light:'#d8ba91' },
    rose: { bg:'#f8eae5', paper:'#fff9f3', fold:'#d7a2aa', flap:'#f0c9c9', accent:'#754354', ink:'#422c33', seal:'#a85c72', light:'#d2a36f' },
    ivory: { bg:'#f2ece1', paper:'#fffdf7', fold:'#c7b18d', flap:'#e8dbc0', accent:'#6a5030', ink:'#3e3427', seal:'#a78045', light:'#d5b77e' },
    midnight: { bg:'#25293a', paper:'#fff8e9', fold:'#454d65', flap:'#687085', accent:'#ecd2a5', ink:'#fff4e4', seal:'#bd985e', light:'#dbc18f' }
  });
  const styles = Object.keys(palettes);
  // All new visible text is available in the same eleven languages as the editor.
  const keys = 'wrap title help none rose ivory midnight note noteHint preview forName fromName defaultNote ready open opens days hours minutes seconds timeHint delivery shareNote shareHint copyMessage previewCard downloadCard cardStyle cardTitle cardLine cardHint previewOnly cardError copied cardReady shareDefault scan localTime'.split(' ');
  const strings = {
    en:['Gift wrapping','A surprise is waiting for you','Add an envelope before your surprise opens.','No wrap','Blush rose','Ivory & gold','Midnight satin','Envelope message','Optional short message on the envelope.','Preview wrapping','For {to}','From {from}','A little surprise, just for you.','Your surprise is ready','Open your surprise','Opens {when}','days','hrs','min','sec','The opening time is a visual reveal, based on the recipient’s device clock. Send the link yourself; it is not an automatic delivery or security lock.','Gift delivery','Sharing message','Optional message for WhatsApp or copying. The recipient link is added automatically. These delivery settings stay in your local project.','Copy message & link','Preview QR card','Download QR card','Card style','Card title','Card subtitle','Customize the printable card. Leave fields blank to use the template’s text.','Sample QR only · publish to get your real QR','Could not create the QR card. Try again.','Message and link copied','QR gift card downloaded','A little surprise for you. Open it here:','Scan to open your surprise','Time zone: {zone}'],
    zh:['礼物包装','有一个惊喜在等你','在惊喜网页之前，加入一个会打开的信封。','不包装','玫瑰粉','象牙金','午夜缎面','信封留言','可选：写一句简短的信封留言。','预览包装','给 {to}','来自 {from}','一份小小的惊喜，专门送给你。','惊喜准备好了','打开你的惊喜','{when} 打开','天','时','分','秒','开启时间是按照收件人设备时间显示的视觉倒数。请自行分享链接，不会自动发送，也不是安全锁。','礼物分享','分享留言','可选：用于 WhatsApp 或复制的留言，自动加入收件人链接。这些分享设置仅保存在本机项目。','复制留言和链接','预览二维码卡片','下载二维码卡片','卡片风格','卡片标题','卡片副标题','自定义可打印卡片，留空使用模板文字。','示例二维码 · 发布后生成真实二维码','无法生成二维码卡片，请重试。','已复制留言和链接','已下载二维码礼物卡片','给你一份小小的惊喜，打开看看：','扫一扫，打开你的惊喜','时区：{zone}'],
    'zh-Hant':['禮物包裝','有一個驚喜在等你','在驚喜網頁之前，加入一個會打開的信封。','不包裝','玫瑰粉','象牙金','午夜緞面','信封留言','可選：寫一句簡短的信封留言。','預覽包裝','給 {to}','來自 {from}','一份小小的驚喜，專門送給你。','驚喜準備好了','打開你的驚喜','{when} 開啟','天','時','分','秒','開啟時間是按照收件人裝置時間顯示的視覺倒數。請自行分享連結，不會自動發送，也不是安全鎖。','禮物分享','分享留言','可選：用於 WhatsApp 或複製的留言，自動加入收件人連結。這些分享設定僅儲存在本機專案。','複製留言和連結','預覽 QR 卡片','下載 QR 卡片','卡片風格','卡片標題','卡片副標題','自訂可列印卡片，留空使用模板文字。','範例 QR · 發布後產生真實 QR','無法產生 QR 卡片，請重試。','已複製留言和連結','已下載 QR 禮物卡片','給你一份小小的驚喜，打開看看：','掃描以開啟你的驚喜','時區：{zone}'],
    ms:['Balut hadiah','Kejutan sedang menanti anda','Tambah sampul sebelum kejutan dibuka.','Tanpa balutan','Ros merah jambu','Gading & emas','Satin tengah malam','Mesej sampul','Pilihan: mesej pendek pada sampul.','Pratonton balutan','Untuk {to}','Daripada {from}','Kejutan kecil, khas buat anda.','Kejutan anda sedia','Buka kejutan anda','Dibuka {when}','hari','jam','min','saat','Masa buka ialah paparan visual berdasarkan jam peranti penerima. Kongsi pautan sendiri; ia bukan penghantaran automatik atau kunci keselamatan.','Penghantaran hadiah','Mesej perkongsian','Mesej pilihan untuk WhatsApp atau disalin. Pautan penerima ditambah secara automatik. Tetapan ini kekal dalam projek peranti anda.','Salin mesej & pautan','Pratonton kad QR','Muat turun kad QR','Gaya kad','Tajuk kad','Sari kata kad','Sesuaikan kad cetak. Biarkan kosong untuk teks templat.','QR contoh sahaja · terbitkan untuk QR sebenar','Tidak dapat menghasilkan kad QR. Cuba lagi.','Mesej dan pautan disalin','Kad hadiah QR dimuat turun','Kejutan kecil buat anda. Buka di sini:','Imbas untuk buka kejutan','Zon masa: {zone}'],
    id:['Bungkus hadiah','Ada kejutan yang menantimu','Tambahkan amplop sebelum kejutan dibuka.','Tanpa bungkus','Mawar merah muda','Gading & emas','Satin tengah malam','Pesan amplop','Opsional: pesan singkat pada amplop.','Pratinjau bungkus','Untuk {to}','Dari {from}','Kejutan kecil, khusus untukmu.','Kejutanmu siap','Buka kejutanmu','Dibuka {when}','hari','jam','mnt','dtk','Waktu buka adalah tampilan visual berdasarkan jam perangkat penerima. Bagikan tautan sendiri; ini bukan pengiriman otomatis atau kunci keamanan.','Pengiriman hadiah','Pesan berbagi','Pesan opsional untuk WhatsApp atau disalin. Tautan penerima ditambahkan otomatis. Pengaturan ini hanya ada di proyek lokal.','Salin pesan & tautan','Pratinjau kartu QR','Unduh kartu QR','Gaya kartu','Judul kartu','Subjudul kartu','Sesuaikan kartu cetak. Biarkan kosong untuk teks templat.','QR contoh · terbitkan untuk QR asli','Gagal membuat kartu QR. Coba lagi.','Pesan dan tautan disalin','Kartu hadiah QR diunduh','Kejutan kecil untukmu. Buka di sini:','Pindai untuk buka kejutan','Zona waktu: {zone}'],
    es:['Envolver regalo','Hay una sorpresa para ti','Añade un sobre antes de abrir tu sorpresa.','Sin envoltorio','Rosa empolvado','Marfil y oro','Satén nocturno','Mensaje del sobre','Opcional: mensaje corto en el sobre.','Previsualizar envoltorio','Para {to}','De {from}','Una pequeña sorpresa, solo para ti.','Tu sorpresa está lista','Abrir sorpresa','Se abre {when}','días','h','min','s','La hora de apertura es visual y depende del reloj del destinatario. Comparte el enlace tú mismo; no es un envío automático ni un bloqueo de seguridad.','Entrega del regalo','Mensaje para compartir','Mensaje opcional para WhatsApp o copiar. El enlace del destinatario se añade automáticamente. Estos ajustes quedan en el proyecto local.','Copiar mensaje y enlace','Vista previa de tarjeta QR','Descargar tarjeta QR','Estilo de tarjeta','Título de tarjeta','Subtítulo de tarjeta','Personaliza la tarjeta imprimible. Deja en blanco para usar el texto de la plantilla.','QR de muestra · publica para obtener el real','No se pudo crear la tarjeta QR. Inténtalo de nuevo.','Mensaje y enlace copiados','Tarjeta de regalo QR descargada','Una pequeña sorpresa para ti. Ábrela aquí:','Escanea para abrir la sorpresa','Zona horaria: {zone}'],
    pt:['Embrulho de presente','Uma surpresa espera por você','Adicione um envelope antes de abrir a surpresa.','Sem embrulho','Rosa suave','Marfim e dourado','Cetim noturno','Mensagem do envelope','Opcional: mensagem curta no envelope.','Prévia do embrulho','Para {to}','De {from}','Uma pequena surpresa, só para você.','Sua surpresa está pronta','Abra sua surpresa','Abre em {when}','dias','h','min','s','A hora de abertura é visual e depende do relógio do destinatário. Compartilhe o link; não é envio automático nem bloqueio de segurança.','Entrega do presente','Mensagem de compartilhamento','Mensagem opcional para WhatsApp ou cópia. O link do destinatário é acrescentado automaticamente. Estas configurações ficam no projeto local.','Copiar mensagem e link','Prévia do cartão QR','Baixar cartão QR','Estilo do cartão','Título do cartão','Subtítulo do cartão','Personalize o cartão para impressão. Deixe em branco para usar o texto do modelo.','QR de exemplo · publique para obter o real','Não foi possível criar o cartão QR. Tente novamente.','Mensagem e link copiados','Cartão de presente QR baixado','Uma pequena surpresa para você. Abra aqui:','Escaneie para abrir a surpresa','Fuso horário: {zone}'],
    fr:['Emballage cadeau','Une surprise t’attend','Ajoutez une enveloppe avant d’ouvrir votre surprise.','Sans emballage','Rose poudré','Ivoire et or','Satin de minuit','Message de l’enveloppe','Facultatif : court message sur l’enveloppe.','Aperçu de l’emballage','Pour {to}','De {from}','Une petite surprise, rien que pour toi.','Ta surprise est prête','Ouvrir la surprise','Ouverture {when}','jours','h','min','s','L’heure d’ouverture est visuelle et dépend de l’horloge du destinataire. Partagez le lien vous-même ; ce n’est ni un envoi automatique ni un verrou de sécurité.','Remise du cadeau','Message de partage','Message facultatif pour WhatsApp ou à copier. Le lien du destinataire est ajouté automatiquement. Ces réglages restent dans le projet local.','Copier message et lien','Aperçu carte QR','Télécharger la carte QR','Style de carte','Titre de carte','Sous-titre de carte','Personnalisez la carte imprimable. Laissez vide pour utiliser le texte du modèle.','QR exemple · publiez pour obtenir le vrai QR','Impossible de créer la carte QR. Réessayez.','Message et lien copiés','Carte cadeau QR téléchargée','Une petite surprise pour toi. Ouvre-la ici :','Scanne pour ouvrir la surprise','Fuseau horaire : {zone}'],
    de:['Geschenkverpackung','Eine Überraschung wartet auf dich','Füge vor dem Öffnen deiner Überraschung einen Umschlag hinzu.','Ohne Verpackung','Rosé','Elfenbein und Gold','Mitternachtssatin','Umschlagbotschaft','Optional: kurze Nachricht auf dem Umschlag.','Verpackung ansehen','Für {to}','Von {from}','Eine kleine Überraschung, nur für dich.','Deine Überraschung ist bereit','Überraschung öffnen','Öffnet {when}','Tage','Std.','Min.','Sek.','Die Öffnungszeit ist eine visuelle Anzeige anhand der Geräteuhr des Empfängers. Teile den Link selbst; es ist kein automatischer Versand oder Sicherheitsschloss.','Geschenk überreichen','Nachricht zum Teilen','Optionale Nachricht für WhatsApp oder zum Kopieren. Der Empfängerlink wird automatisch ergänzt. Diese Einstellungen bleiben im lokalen Projekt.','Nachricht und Link kopieren','QR-Kartenvorschau','QR-Karte herunterladen','Kartenstil','Kartentitel','Kartenuntertitel','Gestalte die Druckkarte. Leer lassen für den Vorlagentext.','Beispiel-QR · veröffentliche für den echten QR','QR-Karte konnte nicht erstellt werden. Versuche es erneut.','Nachricht und Link kopiert','QR-Geschenkkarte heruntergeladen','Eine kleine Überraschung für dich. Öffne sie hier:','Scanne, um die Überraschung zu öffnen','Zeitzone: {zone}'],
    ja:['ギフト包装','サプライズが待っています','サプライズを開く前に封筒を追加します。','包装なし','ブラッシュローズ','アイボリー＆ゴールド','ミッドナイトサテン','封筒メッセージ','任意：封筒に短いメッセージを添えます。','包装をプレビュー','{to} へ','{from} より','あなたのための小さなサプライズ。','サプライズの準備ができました','サプライズを開く','{when} に開きます','日','時','分','秒','開封時刻は受取人の端末時計に基づく演出です。リンクは手動で共有してください。自動配信やセキュリティロックではありません。','ギフトを贈る','共有メッセージ','任意：WhatsApp やコピー用のメッセージ。受取人リンクは自動で追加されます。設定は端末内のプロジェクトに保存されます。','メッセージとリンクをコピー','QRカードのプレビュー','QRカードをダウンロード','カードのスタイル','カードタイトル','カードのサブタイトル','印刷用カードをカスタマイズします。空欄ならテンプレートの文を使用します。','サンプルQR · 公開後に本物のQRを取得','QRカードを作成できませんでした。再試行してください。','メッセージとリンクをコピーしました','QRギフトカードをダウンロードしました','あなたへの小さなサプライズ。こちらから開いてね：','スキャンしてサプライズを開く','タイムゾーン：{zone}'],
    ko:['선물 포장','서프라이즈가 기다리고 있어요','서프라이즈를 열기 전에 봉투를 추가하세요.','포장 없음','블러쉬 로즈','아이보리 & 골드','미드나이트 새틴','봉투 메시지','선택 사항: 봉투에 짧은 메시지를 작성하세요.','포장 미리보기','{to}에게','{from}이(가)','너만을 위한 작은 서프라이즈.','서프라이즈가 준비됐어요','서프라이즈 열기','{when}에 열립니다','일','시간','분','초','열리는 시간은 받는 사람의 기기 시계를 기준으로 하는 시각 효과입니다. 링크는 직접 공유하세요. 자동 전송이나 보안 잠금이 아닙니다.','선물 전달','공유 메시지','선택 사항: WhatsApp 또는 복사용 메시지. 받는 사람의 링크가 자동으로 추가됩니다. 이 설정은 기기 내 프로젝트에 저장됩니다.','메시지와 링크 복사','QR 카드 미리보기','QR 카드 다운로드','카드 스타일','카드 제목','카드 부제목','인쇄용 카드를 꾸며 보세요. 비워 두면 템플릿의 문구가 사용됩니다.','샘플 QR · 게시 후 실제 QR 받기','QR 카드를 만들지 못했습니다. 다시 시도하세요.','메시지와 링크가 복사되었습니다','QR 선물 카드를 다운로드했습니다','너를 위한 작은 서프라이즈야. 여기서 열어 봐:','스캔하여 서프라이즈 열기','시간대: {zone}']
  };
  const classic = {en:'Classic cream',zh:'经典奶油色','zh-Hant':'經典奶油色',ms:'Krim klasik',id:'Krem klasik',es:'Crema clásico',pt:'Creme clássico',fr:'Crème classique',de:'Klassisches Creme',ja:'クラシッククリーム',ko:'클래식 크림'};
  const copy = (lang,key,vars={}) => key==='classic' ? classic[lang]||classic.en : ((strings[lang] || strings.en)[keys.indexOf(key)] || key).replace(/\{(\w+)\}/g,(m,k)=>vars[k] == null ? m : String(vars[k]));
  function text(v,n) { return typeof v==='string' ? Array.from(v.trim()).slice(0,n).join('') : ''; }
  function wrap(raw) {
    raw=raw && typeof raw==='object' ? raw : {};
    return {style:styles.includes(raw.style)?raw.style:'none',message:text(raw.message,180)};
  }
  function delivery(raw) {
    raw=raw && typeof raw==='object' ? raw : {};
    return {style:styles.includes(raw.style)?raw.style:'none',message:text(raw.message,400),title:text(raw.title,80),subtitle:text(raw.subtitle,100)};
  }
  function validTime(v) {
    return typeof v==='number' && Number.isFinite(v) && v>0 && v<=8640000000000000 ? v : 0;
  }
  function countdown(at,now=Date.now()) {
    const seconds=Math.ceil(Math.max(0,validTime(at)-now)/1000);
    return {ready:seconds===0,days:Math.floor(seconds/86400),hours:Math.floor(seconds/3600)%24,minutes:Math.floor(seconds/60)%60,seconds:seconds%60};
  }
  function presentation(data, flags={}, now=Date.now()) {
    const cfg=wrap(data && data.giftWrap);
    if(cfg.style==='none' || flags.sign || !(flags.showWrap || flags.showLock || (!flags.editor && !flags.preview))) return null;
    const at=validTime(data.openAt);
    return {cfg, openAt:flags.showWrap&&!flags.showLock?0:flags.showLock?Math.max(at,now+9000000):at};
  }
  function recipientUrl(raw) {
    if(typeof raw!=='string'||raw.length>2048)return '';
    try {
      const u=new URL(raw);
      if(u.username||u.password||u.search||u.hash||u.pathname==='/'||
         (u.protocol!=='https:' && !(u.protocol==='http:' && ['localhost','127.0.0.1','[::1]'].includes(u.hostname))))return '';
      return u.href;
    } catch (_) { return ''; }
  }
  function recipientMessage(custom, fallback, url) {
    const message=text(custom,400);
    if(message) return message+'\n'+url;
    const base=typeof fallback==='string'?fallback:'';
    return base.includes('{url}')?base.replace(/\{url\}/g,()=>url):[base,url].filter(Boolean).join('\n');
  }
  const css = `
.som-gift-wrap { position:fixed; inset:0; z-index:2147482100; display:grid; place-items:center; isolation:isolate; overflow:auto; overscroll-behavior:contain; color:var(--gw-ink); background:radial-gradient(ellipse at 50% 20%,rgba(255,255,255,.15),transparent 68%),var(--gw-bg); font-family:system-ui,-apple-system,"Segoe UI",sans-serif; padding:calc(22px + env(safe-area-inset-top,0px)) 22px calc(22px + env(safe-area-inset-bottom,0px)); text-align:center; box-sizing:border-box; transition:opacity .28s ease; }
.som-gift-wrap * { box-sizing:border-box; }
.som-gift-wrap .gw-content { width:min(100%,420px); margin:auto; display:grid; justify-items:center; gap:15px; }
.som-gift-wrap .gw-address,.som-gift-wrap .gw-sign { color:var(--gw-accent); font-size:14px; margin:0; line-height:1.5; letter-spacing:.045em; overflow-wrap:anywhere; }
.som-gift-wrap .gw-title { color:var(--gw-ink); margin:0; font:600 clamp(25px,7vw,41px)/1.22 Georgia,"Noto Serif CJK SC",serif; text-wrap:balance; }
.som-gift-wrap .gw-note { color:var(--gw-ink); font-size:15px; line-height:1.55; margin:0; white-space:pre-wrap; overflow-wrap:anywhere; }
.som-gift-wrap .gw-envelope { position:relative; width:min(300px,82vw); aspect-ratio:1.55; margin:22px auto 18px; perspective:900px; filter:drop-shadow(0 14px 18px rgba(25,16,22,.18)); }
.som-gift-wrap .gw-back { position:absolute; inset:0; border-radius:10px; background:var(--gw-fold); box-shadow:inset 0 0 0 1px rgba(30,20,15,.1); }
.som-gift-wrap .gw-letter { position:absolute; inset:9% 8% 4%; border-radius:5px; background:var(--gw-paper); border:1px solid rgba(100,76,44,.13); display:grid; place-items:center; color:#794d52; transition:transform .55s cubic-bezier(.3,.7,.3,1); }
.som-gift-wrap .gw-letter::before { content:""; position:absolute; inset:9px; border:1px solid rgba(150,112,72,.3); border-radius:3px; }
.som-gift-wrap .gw-letter span { font:600 28px Georgia,serif; color:#936c48; }
.som-gift-wrap .gw-front { position:absolute; inset:0; border-radius:0 0 10px 10px; background:var(--gw-flap); clip-path:polygon(0 0,50% 58%,100% 0,100% 100%,0 100%); box-shadow:inset 0 -2px 4px rgba(40,25,20,.15); }
.som-gift-wrap .gw-front::after { content:""; position:absolute; inset:0; background:linear-gradient(150deg,transparent 49.5%,rgba(105,70,55,.14) 50%,transparent 50.5%),linear-gradient(210deg,transparent 49.5%,rgba(105,70,55,.14) 50%,transparent 50.5%); }
.som-gift-wrap .gw-flap { position:absolute; width:100%; height:61%; top:0; background:var(--gw-flap); clip-path:polygon(0 0,100% 0,50% 100%); transform-origin:50% 0; transition:transform .4s ease; border-radius:10px 10px 0 0; filter:drop-shadow(0 1px 0 rgba(80,48,35,.2)); }
.som-gift-wrap .gw-seal { position:absolute; z-index:3; top:59%; left:50%; transform:translate(-50%,-50%); border:2px solid var(--gw-light); border-radius:50%; width:49px; height:49px; display:grid; place-items:center; background:var(--gw-seal); color:#fff7e2; font:600 24px Georgia,serif; box-shadow:inset 0 0 0 3px rgba(255,255,255,.12),0 4px 10px #0002; transition:opacity .18s ease,transform .22s ease; }
.som-gift-wrap.gw-opening .gw-flap { transform:rotateX(178deg); z-index:0; }
.som-gift-wrap.gw-opening .gw-letter { transform:translateY(-62%); }
.som-gift-wrap.gw-opening .gw-seal { opacity:0; transform:translate(-50%,-50%) scale(1.25); }
.som-gift-wrap.gw-leaving { opacity:0; }
.som-gift-wrap .gw-count { display:flex; flex-wrap:wrap; justify-content:center; gap:7px; margin:0; }
.som-gift-wrap .gw-count[hidden],.som-gift-wrap button[hidden] { display:none!important; }
.som-gift-wrap .gw-unit { min-width:55px; border:1px solid var(--gw-accent); border-radius:9px; padding:6px 10px; color:var(--gw-ink); }
.som-gift-wrap .gw-unit b { font-size:24px; font-variant-numeric:tabular-nums; display:block; line-height:1.05; }
.som-gift-wrap .gw-unit span { font-size:11px; color:var(--gw-accent); }
.som-gift-wrap .gw-time { font-size:13px; color:var(--gw-accent); margin:0; line-height:1.45; }
.som-gift-wrap button.gw-open { margin:4px 0 0; min-height:48px; max-width:100%; padding:12px 24px; border:1px solid var(--gw-accent); border-radius:12px; color:var(--gw-paper); background:var(--gw-accent); font:700 15px/1.35 system-ui,sans-serif; cursor:pointer; white-space:normal; box-shadow:0 7px 18px #0002; }
.som-gift-wrap[data-style=midnight] button.gw-open { color:#25293a; }
.som-gift-wrap button.gw-open:focus-visible { outline:2px solid var(--gw-accent); outline-offset:4px; }
@media(max-height:580px){.som-gift-wrap .gw-content{gap:9px}.som-gift-wrap .gw-envelope{width:min(220px,68vw);margin:9px auto}.som-gift-wrap .gw-title{font-size:24px}}
@media(prefers-reduced-motion:reduce){.som-gift-wrap,.som-gift-wrap *{transition:none!important;animation:none!important}}
`;
  function mount({cfg,openAt,lang,fields,JTS,doc=root.document,now=()=>Date.now()}) {
    if (!doc || !doc.body || cfg.style==='none') return null;
    const box=doc.createElement('div');
    box.className='som-gift-wrap'; box.dataset.style=cfg.style; box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','gw-title');
    const palette=palettes[cfg.style];
    for(const [key,v] of Object.entries(palette)) box.style.setProperty('--gw-'+key,v);
    const st=doc.createElement('style'); st.textContent=css;
    box.innerHTML='<div class="gw-content"><p class="gw-address"></p><div class="gw-envelope" aria-hidden="true"><div class="gw-back"></div><div class="gw-letter"><span>♡</span></div><div class="gw-front"></div><div class="gw-flap"></div><div class="gw-seal">♡</div></div><h2 class="gw-title" id="gw-title" tabindex="-1"></h2><p class="gw-note"></p><p class="gw-sign"></p><div class="gw-count" aria-hidden="true"></div><p class="gw-time" role="status"></p><button type="button" class="gw-open" hidden></button></div>';
    box.prepend(st);
    const $=s=>box.querySelector(s), locale=key=>copy(lang,key);
    const heading=$('.gw-title'), trigger=$('.gw-open'), address=$('.gw-address'), sign=$('.gw-sign'), timer=$('.gw-time'), numbers=$('.gw-count');
    address.textContent=fields.to?copy(lang,'forName',{to:text(fields.to,80)}):'';
    sign.textContent=fields.from?copy(lang,'fromName',{from:text(fields.from,80)}):'';
    heading.textContent=locale('title'); heading.setAttribute('aria-live','polite');
    $('.gw-note').textContent=cfg.message||locale('defaultNote');
    trigger.textContent=locale('open');
    const units=['days','hours','minutes','seconds'].map(key=>{
      const unit=doc.createElement('div'), n=doc.createElement('b'), label=doc.createElement('span');
      unit.className='gw-unit';label.textContent=locale(key);unit.append(n,label);numbers.append(unit);return n;
    });
    const when=openAt?new Date(openAt).toLocaleString(JTS.langInfo(lang).html||lang,{dateStyle:'medium',timeStyle:'short'}):'';
    const oldOverflow=doc.documentElement.style.overflow, oldFocus=doc.activeElement, background=new Map();
    let interval, observer, closing=false, isReady=false;
    JTS.giftWrapped=true;
    function isolate(node) {
      if(node===box || node.nodeType!==1 || ['SCRIPT','STYLE','LINK'].includes(node.tagName) || background.has(node)) return;
      background.set(node,{inert:node.inert,aria:node.getAttribute('aria-hidden')});
      node.inert=true;node.setAttribute('aria-hidden','true');
    }
    doc.body.append(box);
    for(const node of doc.body.children) isolate(node);
    if(root.MutationObserver) {
      observer=new root.MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(isolate)));
      observer.observe(doc.body,{childList:true});
    }
    doc.documentElement.style.overflow='hidden';
    function tick() {
      const c=countdown(openAt,now());
      for(const [i,k] of ['days','hours','minutes','seconds'].entries()) units[i].textContent=i?String(c[k]).padStart(2,'0'):String(c[k]);
      if(c.ready&&!isReady) {
        isReady=true; numbers.hidden=true; trigger.hidden=false; timer.textContent=''; heading.textContent=locale('ready');
        clearInterval(interval);
        if(doc.activeElement===heading) trigger.focus({preventScroll:true});
      } else if(!c.ready) {
        numbers.hidden=false; trigger.hidden=true;
        if(!timer.textContent) timer.textContent=copy(lang,'opens',{when});
      }
    }
    tick(); if(!isReady) interval=setInterval(tick,500);
    (isReady?trigger:heading).focus({preventScroll:true});
    box.addEventListener('keydown',e=>{
      if(e.key==='Tab') { e.preventDefault(); (isReady&&!closing?trigger:heading).focus({preventScroll:true}); }
      e.stopPropagation();
    });
    box.addEventListener('click',e=>e.stopPropagation());
    function finish() {
      clearInterval(interval); observer?.disconnect(); JTS.giftWrapped=false; box.remove();
      doc.documentElement.style.overflow=oldOverflow;
      for(const [node,old] of background) { node.inert=old.inert; if(old.aria===null) node.removeAttribute('aria-hidden'); else node.setAttribute('aria-hidden',old.aria); }
      if(oldFocus && oldFocus.isConnected && oldFocus!==doc.body) oldFocus.focus({preventScroll:true});
      if(JTS.giftOpened) JTS.giftOpened();
    }
    trigger.addEventListener('click',()=>{
      if(closing||!countdown(openAt,now()).ready) return;
      closing=true;trigger.disabled=true;
      // Only a deliberate open gesture may start the existing soundtrack.
      if(JTS.music && JTS.music.has) { try { Promise.resolve(JTS.music.start()).catch(()=>{}); } catch (_) {} }
      if(JTS.reduce) { finish(); return; }
      box.classList.add('gw-opening');setTimeout(()=>box.classList.add('gw-leaving'),660);setTimeout(finish,950);
    });
    return box;
  }
  root.SOMGift = {palettes,styles,keys,strings,copy,wrap,delivery,validTime,countdown,presentation,recipientUrl,recipientMessage,mount};
})(globalThis);
