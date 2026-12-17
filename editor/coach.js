/* Mochi's writing starters and a non-blocking sharing review.
   Everything runs locally; no generative AI, external API, or project upload. */
(function (root) {
  'use strict';
  const groups = {
    love: ['confession','chat','date','anniversary','jar','polaroid','vinyl','quiz','proposal','reasons','letter'],
    distance: ['longdistance'],
    birthday: ['birthday','balloons'],
    apology: ['apology'],
    thanks: ['thanks'],
    congrats: ['congrats'],
    farewell: ['farewell'],
    group: ['groupcard'],
    invite: ['wedding','engagement','party'],
    news: ['reveal','baby'],
    wish: ['festival','packet','wheel','jigsaw','openwhen','story']
  };
  const category = Object.fromEntries(Object.entries(groups).flatMap(([group, ids]) => ids.map(id => [id, group])));
  // Deliberately excludes factual details, questions, headlines, list items, and button labels.
  const messageKeys = new Set(['message','note','body','letter','endText','yesText','sorryText','thanksText','invite','partyText','closing']);
  const isMessage = f => !!f && f.type === 'textarea' && !!f.step && messageKeys.has(f.key);

  // Each pair is an independently editable short / heartfelt starter, not generated text.
  // English, Malay and both Chinese variants are the primary launch markets; all
  // existing recipient languages have their own bank so a page never mixes languages.
  const bank = {
    en: {
      love: ['You make the ordinary days feel a little more extraordinary.', 'I may not always find the perfect words, but I hope you know how much you mean to me. I would love to keep making little memories with you.'],
      distance: ['Different places, same heart. I miss you.', "Some days the distance feels longer than others. Until we can be together again, I hope these words remind you how close you are to my heart."],
      birthday: ['Happy birthday! May this year bring you more joy than you can count.', 'Today is all about you. I hope the year ahead is filled with gentle days, big dreams, and many little reasons to smile.'],
      apology: ['I’m sorry for hurting you. You deserve to be heard.', 'I’m sorry for my part in what happened. I want to listen, understand and do better, without rushing you to forgive me.'],
      thanks: ['Thank you for making a difference in my life.', 'The kindness you give means more than you may realise. I wanted to take a moment to tell you how much I appreciate you.'],
      congrats: ['You did it! I hope you feel proud of yourself today.', 'Take a moment to celebrate how far you have come. I hope this achievement opens the door to even more wonderful things.'],
      farewell: ['Wishing you a beautiful new chapter. You will be missed.', 'Goodbyes are never easy, but I’m grateful that our paths crossed. May your next chapter be filled with wonderful people and new opportunities.'],
      group: ['A little love from all of us, just for you.', 'We wanted to come together and remind you how much you mean to us. May this little surprise bring a smile to your day.'],
      invite: ['We would love to celebrate this special day with you!', 'The day will be even more meaningful with the people we care about by our side. We hope you can join us and make some beautiful memories together.'],
      news: ['A little piece of happy news, from our family to yours.', 'We are so grateful to share this special moment with you. Thank you for being part of our joy as we begin this new chapter.'],
      wish: ['A little reminder that you deserve good things and happy days.', 'Whatever this season brings, I hope you find moments of peace, joy and kindness. Sending you a little warmth today.']
    },
    ms: {
      love: ['Kehadiran awak menjadikan hari biasa terasa istimewa.', 'Mungkin saya tak selalu pandai meluahkan perasaan, tetapi saya harap awak tahu betapa bermaknanya awak dalam hidup saya. Semoga kita terus mencipta kenangan indah bersama.'],
      distance: ['Walaupun berjauhan, hati tetap dekat. Saya rindukan awak.', 'Ada hari jarak ini terasa begitu jauh. Sementara menanti saat kita bertemu lagi, semoga kata-kata ini mengingatkan awak bahawa awak sentiasa dekat di hati saya.'],
      birthday: ['Selamat hari lahir! Semoga tahun ini dipenuhi kegembiraan.', 'Hari ini hari istimewa awak. Semoga tahun yang mendatang dipenuhi ketenangan, impian yang tercapai dan banyak sebab untuk tersenyum.'],
      apology: ['Maaf kerana telah melukakan hati awak. Perasaan awak penting.', 'Saya minta maaf atas kesilapan saya. Saya mahu mendengar, memahami dan menjadi lebih baik, tanpa mendesak awak untuk memaafkan saya.'],
      thanks: ['Terima kasih kerana membawa kebaikan dalam hidup saya.', 'Kebaikan awak amat bermakna buat saya. Saya ingin mengambil kesempatan ini untuk menyatakan betapa saya menghargai awak.'],
      congrats: ['Tahniah! Semoga awak berbangga dengan pencapaian ini.', 'Raikan segala usaha dan perjalanan awak hingga ke hari ini. Semoga pencapaian ini membuka pintu kepada lebih banyak perkara yang indah.'],
      farewell: ['Semoga perjalanan baharu awak penuh kebahagiaan. Kami akan merindui awak.', 'Perpisahan bukan mudah, namun saya bersyukur kerana kita pernah bertemu. Semoga langkah seterusnya membawa sahabat baik dan peluang baharu.'],
      group: ['Sedikit kasih daripada kami semua, khas untuk awak.', 'Kami ingin mengingatkan awak betapa bermaknanya awak buat kami semua. Semoga kejutan kecil ini menceriakan hari awak.'],
      invite: ['Kami teringin meraikan hari istimewa ini bersama anda!', 'Hari ini pasti lebih bermakna dengan kehadiran insan yang kami sayangi. Kami amat berharap anda dapat hadir dan mencipta kenangan indah bersama kami.'],
      news: ['Sedikit berita gembira daripada keluarga kami untuk anda.', 'Kami bersyukur dapat berkongsi detik istimewa ini. Terima kasih kerana turut meraikan kebahagiaan kami dalam memulakan perjalanan baharu.'],
      wish: ['Semoga hari awak dipenuhi perkara yang baik dan membahagiakan.', 'Apa pun yang mendatang, semoga awak menemui ketenangan, kegembiraan dan kebaikan. Mengirimkan sedikit kehangatan buat awak hari ini.']
    },
    zh: {
      love: ['因为有你，连平凡的日子都变得特别。', '我或许不总是懂得怎样表达，但你对我来说真的很重要。希望我们可以继续慢慢地收集属于我们的美好回忆。'],
      distance: ['距离很远，心却很近。想你了。', '有些日子特别想念你。在下一次见面之前，希望这几句话能让你知道，无论相隔多远，你始终在我心里。'],
      birthday: ['生日快乐！愿新的一岁有数不完的小幸福。', '今天是属于你的特别日子。愿新的一岁有温柔的日常、实现的梦想，还有很多值得你微笑的瞬间。'],
      apology: ['对不起，让你受伤了。你的感受很重要。', '为这件事里我做得不好的地方，我真心道歉。我想认真听你说、努力理解并改正，不会催你原谅我。'],
      thanks: ['谢谢你，给我的生活带来了温暖。', '你给予的善意，比你想象中更珍贵。我想借这个小小的机会，认真告诉你，我真的很感谢你。'],
      congrats: ['恭喜你！今天值得为自己好好骄傲一下。', '请好好庆祝自己一路走来的努力。愿这份成就为你打开新的门，迎接更多美好与可能。'],
      farewell: ['愿你的新旅程充满美好，我们会想念你。', '告别总是不容易，但我很庆幸曾与你相遇。愿你的下一段旅程有温暖的人，也有值得期待的新机会。'],
      group: ['来自我们大家的一点心意，专属于你。', '我们想用这个小小的惊喜告诉你，你对我们来说有多么重要。希望今天的你，也能因为这份心意而微笑。'],
      invite: ['期待你和我们一起庆祝这个特别的日子！', '如果有我们在乎的人陪伴，这一天一定会更加有意义。诚挚期待你的到来，一起留下美好的回忆。'],
      news: ['把我们家的一点小小喜悦分享给你。', '很感恩能够与你分享这个特别的时刻。谢谢你陪我们一起迎接人生新的篇章、分享这份快乐。'],
      wish: ['愿你今天遇见更多美好，收获更多快乐。', '无论往后的日子如何，愿你总能找到平静、快乐和温柔。今天，把一点暖暖的心意送给你。']
    },
    'zh-Hant': {
      love: ['因為有你，連平凡的日子都變得特別。', '我或許不總是懂得怎樣表達，但你對我來說真的很重要。希望我們可以繼續慢慢地收集屬於我們的美好回憶。'],
      distance: ['距離很遠，心卻很近。想你了。', '有些日子特別想念你。在下一次見面之前，希望這幾句話能讓你知道，無論相隔多遠，你始終在我心裡。'],
      birthday: ['生日快樂！願新的一歲有數不完的小幸福。', '今天是屬於你的特別日子。願新的一歲有溫柔的日常、實現的夢想，還有很多值得你微笑的瞬間。'],
      apology: ['對不起，讓你受傷了。你的感受很重要。', '為這件事裡我做得不好的地方，我真心道歉。我想認真聽你說、努力理解並改正，不會催你原諒我。'],
      thanks: ['謝謝你，給我的生活帶來了溫暖。', '你給予的善意，比你想像中更珍貴。我想藉這個小小的機會，認真告訴你，我真的很感謝你。'],
      congrats: ['恭喜你！今天值得為自己好好驕傲一下。', '請好好慶祝自己一路走來的努力。願這份成就為你打開新的門，迎接更多美好與可能。'],
      farewell: ['願你的新旅程充滿美好，我們會想念你。', '告別總是不容易，但我很慶幸曾與你相遇。願你的下一段旅程有溫暖的人，也有值得期待的新機會。'],
      group: ['來自我們大家的一點心意，專屬於你。', '我們想用這個小小的驚喜告訴你，你對我們來說有多麼重要。希望今天的你，也能因為這份心意而微笑。'],
      invite: ['期待你和我們一起慶祝這個特別的日子！', '如果有我們在乎的人陪伴，這一天一定會更加有意義。誠摯期待你的到來，一起留下美好的回憶。'],
      news: ['把我們家的一點小小喜悅分享給你。', '很感恩能夠與你分享這個特別的時刻。謝謝你陪我們一起迎接人生新的篇章、分享這份快樂。'],
      wish: ['願你今天遇見更多美好，收穫更多快樂。', '無論往後的日子如何，願你總能找到平靜、快樂和溫柔。今天，把一點暖暖的心意送給你。']
    },
    id: {
      love: ['Kehadiranmu membuat hari biasa terasa istimewa.', 'Aku mungkin tak selalu pandai mengungkapkan perasaan, tetapi kamu sangat berarti bagiku. Semoga kita terus membuat kenangan indah bersama.'],
      distance: ['Jauh di mata, dekat di hati. Aku merindukanmu.', 'Sambil menunggu kita bertemu lagi, semoga pesan kecil ini mengingatkanmu bahwa kamu selalu dekat di hatiku.'],
      birthday: ['Selamat ulang tahun! Semoga bahagia selalu.', 'Semoga tahun yang baru membawa ketenangan, impian yang tercapai, dan banyak alasan untuk tersenyum.'],
      apology: ['Maaf sudah menyakiti hatimu. Perasaanmu penting.', 'Aku minta maaf atas kesalahanku. Aku ingin mendengarkan, memahami, dan memperbaiki diri tanpa mendesakmu memaafkanku.'],
      thanks: ['Terima kasih sudah membawa kebaikan dalam hidupku.', 'Kebaikanmu sangat berarti bagiku. Aku ingin meluangkan waktu untuk mengatakan betapa aku menghargaimu.'],
      congrats: ['Selamat! Kamu patut bangga pada dirimu sendiri.', 'Rayakan semua usaha yang membawamu sampai di sini. Semoga pencapaian ini membuka pintu bagi banyak hal indah.'],
      farewell: ['Semoga babak barumu penuh kebahagiaan.', 'Perpisahan memang tidak mudah, tetapi aku bersyukur kita pernah bertemu. Semoga perjalananmu berikutnya penuh kesempatan baik.'],
      group: ['Sedikit kasih dari kami semua, khusus untukmu.', 'Kami ingin mengingatkanmu betapa berartinya dirimu bagi kami. Semoga kejutan kecil ini membuatmu tersenyum.'],
      invite: ['Kami ingin merayakan hari istimewa ini bersamamu!', 'Hari ini akan lebih bermakna dengan kehadiran orang-orang yang kami sayangi. Kami berharap kamu bisa hadir dan membuat kenangan indah bersama.'],
      news: ['Sedikit kabar bahagia dari keluarga kami untukmu.', 'Kami bersyukur bisa berbagi momen istimewa ini. Terima kasih sudah turut merayakan kebahagiaan kami.'],
      wish: ['Semoga harimu penuh hal baik dan kebahagiaan.', 'Apa pun yang akan datang, semoga kamu menemukan kedamaian, kebahagiaan, dan kebaikan di setiap langkah.']
    },
    es: {
      love: ['Contigo, hasta los días normales se sienten especiales.', 'No siempre encuentro las palabras perfectas, pero quiero que sepas cuánto significas para mí. Ojalá sigamos creando recuerdos juntos.'],
      distance: ['Lejos en kilómetros, cerca en el corazón. Te extraño.', 'Hasta que podamos volver a vernos, espero que estas palabras te recuerden lo cerca que estás de mi corazón.'],
      birthday: ['¡Feliz cumpleaños! Que este año te traiga mucha alegría.', 'Que esta nueva etapa esté llena de días tranquilos, sueños cumplidos y pequeños motivos para sonreír.'],
      apology: ['Lo siento por haberte hecho daño. Tus sentimientos importan.', 'Lamento mi parte en lo ocurrido. Quiero escuchar, entender y hacerlo mejor, sin presionarte para que me perdones.'],
      thanks: ['Gracias por traer tanta bondad a mi vida.', 'Tu amabilidad significa mucho para mí. Quería tomarme un momento para decirte cuánto te agradezco.'],
      congrats: ['¡Lo lograste! Hoy mereces celebrar tu esfuerzo.', 'Celebra todo lo que has conseguido. Que este logro abra la puerta a muchas cosas maravillosas.'],
      farewell: ['Te deseo un nuevo capítulo lleno de alegría.', 'Despedirse no es fácil, pero agradezco que nuestros caminos se hayan cruzado. Que tu nueva etapa traiga buenas personas y oportunidades.'],
      group: ['Un poquito de cariño de parte de todos nosotros.', 'Queríamos recordarte cuánto significas para todos. Esperamos que esta pequeña sorpresa te dibuje una sonrisa.'],
      invite: ['¡Nos encantaría celebrar este día especial contigo!', 'Este día será aún más significativo con las personas que queremos a nuestro lado. Esperamos que puedas acompañarnos.'],
      news: ['Una pequeña noticia feliz, de nuestra familia a la tuya.', 'Nos alegra compartir este momento tan especial contigo. Gracias por acompañarnos en esta nueva etapa.'],
      wish: ['Que hoy encuentres muchos motivos para sonreír.', 'Sea lo que sea que traiga esta etapa, deseo que encuentres paz, alegría y momentos de ternura.']
    },
    pt: {
      love: ['Com você, até os dias comuns ficam especiais.', 'Nem sempre encontro as palavras certas, mas quero que saiba o quanto você significa para mim. Espero criar muitas lembranças ao seu lado.'],
      distance: ['Longe nos quilômetros, perto no coração. Sinto sua falta.', 'Até o nosso próximo encontro, espero que estas palavras lembrem você de como está perto do meu coração.'],
      birthday: ['Feliz aniversário! Que este ano traga muita alegria.', 'Que este novo ciclo seja cheio de dias tranquilos, sonhos realizados e pequenos motivos para sorrir.'],
      apology: ['Sinto muito por ter magoado você. Seus sentimentos importam.', 'Lamento a minha parte no que aconteceu. Quero ouvir, compreender e melhorar, sem pressionar você a me perdoar.'],
      thanks: ['Obrigado por trazer tanta bondade à minha vida.', 'Sua gentileza significa muito para mim. Queria aproveitar este momento para dizer o quanto você é importante.'],
      congrats: ['Parabéns! Hoje você merece celebrar sua conquista.', 'Celebre tudo o que fez para chegar até aqui. Que essa conquista abra as portas para muitas coisas boas.'],
      farewell: ['Desejo um novo capítulo cheio de felicidade.', 'Despedidas não são fáceis, mas fico feliz por nossos caminhos terem se cruzado. Que sua próxima etapa traga boas pessoas e oportunidades.'],
      group: ['Um pouco de carinho de todos nós, só para você.', 'Queremos lembrar o quanto você significa para todos nós. Esperamos que esta pequena surpresa ilumine seu dia.'],
      invite: ['Adoraríamos celebrar este dia especial com você!', 'Este dia será ainda mais significativo com pessoas queridas ao nosso lado. Esperamos que você possa estar conosco.'],
      news: ['Uma pequena notícia feliz da nossa família para a sua.', 'Estamos felizes por compartilhar este momento especial com você. Agradecemos por fazer parte da nossa alegria.'],
      wish: ['Que seu dia seja cheio de coisas boas e sorrisos.', 'Seja o que for que esta fase traga, desejo que encontre paz, alegria e carinho pelo caminho.']
    },
    fr: {
      love: ['Avec toi, même les jours ordinaires deviennent précieux.', 'Je ne trouve pas toujours les mots justes, mais je veux que tu saches combien tu comptes pour moi. J’espère que nous créerons encore de beaux souvenirs ensemble.'],
      distance: ['Loin des yeux, près du cœur. Tu me manques.', 'En attendant de nous retrouver, j’espère que ces mots te rappelleront combien tu es proche de mon cœur.'],
      birthday: ['Joyeux anniversaire ! Que cette année soit pleine de joie.', 'Que cette nouvelle année t’apporte des jours paisibles, des rêves qui se réalisent et mille petites raisons de sourire.'],
      apology: ['Je suis désolé de t’avoir fait du mal. Tes sentiments comptent.', 'Je regrette ma part dans ce qui s’est passé. Je veux écouter, comprendre et faire mieux, sans te presser de me pardonner.'],
      thanks: ['Merci d’apporter tant de douceur dans ma vie.', 'Ta gentillesse compte énormément pour moi. Je voulais prendre un moment pour te dire combien je t’apprécie.'],
      congrats: ['Bravo ! Tu mérites de célébrer cette réussite.', 'Prends le temps de célébrer tout le chemin parcouru. Que cette réussite ouvre la porte à de nouvelles possibilités.'],
      farewell: ['Je te souhaite un nouveau chapitre rempli de bonheur.', 'Les adieux sont difficiles, mais je suis heureux que nos chemins se soient croisés. Que la suite t’apporte de belles rencontres et de nouvelles chances.'],
      group: ['Un peu de tendresse de notre part, rien que pour toi.', 'Nous voulions te rappeler combien tu comptes pour nous tous. Que cette petite surprise illumine ta journée.'],
      invite: ['Nous serions ravis de célébrer ce jour avec toi !', 'Cette journée sera encore plus belle avec les personnes qui nous sont chères. Nous espérons que tu pourras être à nos côtés.'],
      news: ['Une petite nouvelle heureuse de notre famille à la tienne.', 'Nous sommes heureux de partager ce moment spécial avec toi. Merci de faire partie de notre joie.'],
      wish: ['Que cette journée t’apporte de belles choses.', 'Quoi que cette période te réserve, je te souhaite des moments de paix, de joie et de douceur.']
    },
    de: {
      love: ['Mit dir werden selbst gewöhnliche Tage besonders.', 'Ich finde nicht immer die richtigen Worte, aber du bedeutest mir sehr viel. Ich hoffe, wir sammeln noch viele schöne Erinnerungen zusammen.'],
      distance: ['Weit entfernt und doch ganz nah am Herzen. Ich vermisse dich.', 'Bis wir uns wiedersehen, sollen dich diese Worte daran erinnern, wie nah du meinem Herzen bist.'],
      birthday: ['Alles Gute zum Geburtstag! Möge dieses Jahr dir viel Freude bringen.', 'Ich wünsche dir für dein neues Lebensjahr ruhige Tage, erfüllte Träume und viele kleine Gründe zum Lächeln.'],
      apology: ['Es tut mir leid, dass ich dich verletzt habe. Deine Gefühle zählen.', 'Ich bedauere meinen Anteil an dem, was passiert ist. Ich möchte zuhören, verstehen und es besser machen, ohne dich zum Verzeihen zu drängen.'],
      thanks: ['Danke, dass du so viel Wärme in mein Leben bringst.', 'Deine Freundlichkeit bedeutet mir sehr viel. Ich wollte mir einen Moment nehmen, um dir zu sagen, wie sehr ich dich schätze.'],
      congrats: ['Geschafft! Du darfst heute stolz auf dich sein.', 'Feiere den ganzen Weg, den du bis hierher gegangen bist. Möge dieser Erfolg die Tür zu vielen schönen Möglichkeiten öffnen.'],
      farewell: ['Ich wünsche dir ein wunderschönes neues Kapitel.', 'Abschiede sind nicht leicht, aber ich bin froh, dass sich unsere Wege gekreuzt haben. Für deinen nächsten Abschnitt wünsche ich dir gute Menschen und Chancen.'],
      group: ['Ein bisschen Liebe von uns allen, nur für dich.', 'Wir wollten dich daran erinnern, wie viel du uns allen bedeutest. Hoffentlich zaubert dir diese kleine Überraschung ein Lächeln ins Gesicht.'],
      invite: ['Wir würden diesen besonderen Tag gern mit dir feiern!', 'Dieser Tag wird mit den Menschen, die uns wichtig sind, noch schöner. Wir hoffen, du kannst dabei sein.'],
      news: ['Eine kleine freudige Nachricht von unserer Familie für dich.', 'Wir freuen uns, diesen besonderen Moment mit dir zu teilen. Danke, dass du Teil unserer Freude bist.'],
      wish: ['Möge dein Tag voller schöner Dinge sein.', 'Was auch immer diese Zeit bringt, ich wünsche dir Momente der Ruhe, Freude und Wärme.']
    },
    ja: {
      love: ['あなたがいるだけで、何気ない日々が特別になります。', 'いつも上手に気持ちを伝えられるわけではないけれど、あなたは私にとって本当に大切な存在です。これからも一緒に素敵な思い出を作れたら嬉しいです。'],
      distance: ['離れていても、心はそばに。会いたいです。', '次に会える日まで、この小さなメッセージが、あなたをいつも大切に思っていることを伝えてくれますように。'],
      birthday: ['お誕生日おめでとう！笑顔いっぱいの一年になりますように。', '新しい一年が、穏やかな日々と叶う夢、そしてたくさんの小さな幸せに包まれますように。'],
      apology: ['傷つけてしまってごめんなさい。あなたの気持ちを大切にしたいです。', '私の至らなかったところを心から謝りたいです。許しを急かさず、話を聞き、理解して、少しずつ改めていきたいです。'],
      thanks: ['私の日々に温かさを届けてくれてありがとう。', 'あなたの優しさは、私にとってとても大きな意味があります。この機会に、心から感謝していることを伝えたいです。'],
      congrats: ['おめでとう！今日は自分をたくさん褒めてあげてください。', 'ここまでの歩みをぜひお祝いしてください。この成果が、さらに素敵な可能性への扉になりますように。'],
      farewell: ['新しい旅が幸せに満ちていますように。', 'お別れは寂しいですが、出会えたことに感謝しています。これからの道に素敵な出会いと新しい機会がありますように。'],
      group: ['みんなから、あなたへ小さな贈り物です。', 'あなたが私たちにとってどれほど大切な存在か伝えたくて、この小さなサプライズを用意しました。笑顔になってくれたら嬉しいです。'],
      invite: ['この特別な日を、ぜひ一緒にお祝いしましょう！', '大切な人たちと共に過ごせたら、この日がさらに素敵なものになります。お会いできることを楽しみにしています。'],
      news: ['私たちの家族から、小さな嬉しいお知らせです。', 'この特別な瞬間を一緒に分かち合えることを嬉しく思います。私たちの新しい一歩を温かく見守ってくれてありがとう。'],
      wish: ['今日もあなたにたくさんの幸せが訪れますように。', 'これからの日々に、穏やかな時間と喜び、そして優しさがたくさんありますように。']
    },
    ko: {
      love: ['네가 있어서 평범한 하루도 특별해져.', '늘 마음을 완벽하게 표현하지는 못하지만, 네가 내게 얼마나 소중한 사람인지 알아줬으면 좋겠어. 앞으로도 함께 좋은 추억을 만들고 싶어.'],
      distance: ['멀리 있어도 마음은 가까이. 보고 싶어.', '다시 만나는 날까지, 이 작은 메시지가 네가 늘 내 마음 가까이에 있다는 걸 전해 주면 좋겠어.'],
      birthday: ['생일 축하해! 웃음 가득한 한 해가 되길 바라.', '새로운 한 해에 평온한 날들, 이루어지는 꿈, 그리고 미소 지을 작은 이유들이 가득하길 바라.'],
      apology: ['상처 줘서 미안해. 네 마음은 정말 중요해.', '이번 일에서 내가 잘못한 부분을 진심으로 사과하고 싶어. 용서를 재촉하지 않고 네 이야기를 듣고 이해하며 더 나아질게.'],
      thanks: ['내 일상에 따뜻함을 더해 줘서 고마워.', '네가 보여 준 따뜻한 마음은 내게 큰 의미가 있어. 이 기회에 얼마나 고마운지 꼭 전하고 싶어.'],
      congrats: ['축하해! 오늘은 스스로를 마음껏 자랑스러워해도 돼.', '여기까지 걸어온 모든 노력을 함께 축하하고 싶어. 이번 성취가 더 멋진 기회로 이어지기를 바라.'],
      farewell: ['새로운 시작에 행복이 가득하길 바라.', '작별은 아쉽지만 우리 인연에 감사해. 앞으로의 길에 좋은 사람들과 새로운 기회가 가득하길 바라.'],
      group: ['우리 모두의 작은 마음을 너에게 전해.', '네가 우리 모두에게 얼마나 소중한 사람인지 알려 주고 싶었어. 이 작은 선물이 네 하루에 미소를 더해 주길 바라.'],
      invite: ['이 특별한 날을 함께 축하하고 싶어요!', '소중한 사람들과 함께라면 더욱 뜻깊은 날이 될 거예요. 함께 좋은 추억을 만들 수 있기를 기대합니다.'],
      news: ['우리 가족의 작은 기쁜 소식을 전해요.', '이 특별한 순간을 함께 나눌 수 있어 기뻐요. 새로운 시작에 함께해 주셔서 감사합니다.'],
      wish: ['오늘도 좋은 일과 행복이 가득하길 바라.', '앞으로 어떤 날들이 찾아오더라도 평온함과 기쁨, 따뜻한 순간들을 만날 수 있기를 바라.']
    }
  };

  function suggestions(template, field, lang) {
    if (!isMessage(field) || !bank[lang] || !category[template]) return [];
    const group = field.key === 'thanksText' ? 'thanks' : category[template];
    return bank[lang][group].map((text, i) => ({ tone: i ? 'heartfelt' : 'short', text }))
      .filter(item => !field.max || item.text.length <= field.max);
  }

  const keys = ['helper','short','heartfelt','apply','undo','replace','review','reminders','clear','sample','empty','past','musicFile','musicYt','media','scheduled','anytime','preview','edit','manual','music','soundNone','soundBox','soundFile','soundYt'];
  const words = {
    en: ['Mochi’s writing ideas','Short & sweet','Heartfelt','Use this wording','Undo','Replace the current wording with this suggestion?','Before you share','{n} to review','No automatic reminders','Matches the template example','Currently blank','The scheduled opening time has passed','No audio file selected','YouTube link is missing or invalid','Photos / videos added: {n}','Opens: {date}','Opens: any time','Preview from the beginning','Edit','Check the names, dates, wording, photos and sound in the full preview. These reminders are optional.','Music','None','Music box','Uploaded audio','YouTube'],
    zh: ['Mochi 文案灵感','简短甜蜜','真挚走心','使用这段文案','撤销','用这段文案替换现有文字？','分享前检查','{n} 项待检查','没有自动提醒','与模板示例相同','目前为空','定时打开的时间已经过了','还没有选择音频文件','YouTube 链接为空或不正确','已添加照片／视频：{n}','打开时间：{date}','随时可打开','从头预览','编辑','请在完整预览中确认名字、日期、文字、照片和音乐。这些提醒不会阻止分享。','音乐','无','音乐盒','上传音频','YouTube'],
    'zh-Hant': ['Mochi 文案靈感','簡短甜蜜','真摯走心','使用這段文案','復原','用這段文案替換現有文字？','分享前檢查','{n} 項待檢查','沒有自動提醒','與範本示例相同','目前為空','定時開啟的時間已經過了','尚未選擇音訊檔案','YouTube 連結為空或不正確','已新增照片／影片：{n}','開啟時間：{date}','隨時可開啟','從頭預覽','編輯','請在完整預覽中確認姓名、日期、文字、照片和音樂。這些提醒不會阻止分享。','音樂','無','音樂盒','上傳音訊','YouTube'],
    ms: ['Idea penulisan Mochi','Ringkas dan manis','Ikhlas dari hati','Gunakan ayat ini','Buat asal','Gantikan ayat semasa dengan cadangan ini?','Sebelum berkongsi','{n} untuk disemak','Tiada peringatan automatik','Sama seperti contoh templat','Masih kosong','Masa buka yang dijadualkan telah berlalu','Tiada fail audio dipilih','Pautan YouTube tiada atau tidak sah','Foto / video ditambah: {n}','Dibuka: {date}','Boleh dibuka bila-bila masa','Pratonton dari awal','Edit','Semak nama, tarikh, ayat, foto dan bunyi dalam pratonton penuh. Peringatan ini tidak wajib.','Muzik','Tiada','Kotak muzik','Audio dimuat naik','YouTube'],
    id: ['Ide tulisan Mochi','Singkat dan manis','Dari hati','Gunakan kalimat ini','Urungkan','Ganti kalimat saat ini dengan saran ini?','Sebelum berbagi','{n} untuk diperiksa','Tidak ada pengingat otomatis','Sama seperti contoh templat','Masih kosong','Waktu buka terjadwal sudah berlalu','Belum memilih file audio','Tautan YouTube kosong atau tidak valid','Foto / video ditambahkan: {n}','Dibuka: {date}','Dapat dibuka kapan saja','Pratinjau dari awal','Edit','Periksa nama, tanggal, tulisan, foto, dan suara di pratinjau lengkap. Pengingat ini bersifat opsional.','Musik','Tidak ada','Kotak musik','Audio unggahan','YouTube'],
    es: ['Ideas para escribir de Mochi','Breve y dulce','De corazón','Usar este texto','Deshacer','¿Reemplazar el texto actual por esta sugerencia?','Antes de compartir','{n} para revisar','Sin avisos automáticos','Coincide con el ejemplo de la plantilla','Actualmente vacío','La hora de apertura programada ya pasó','No se ha elegido un archivo de audio','Falta el enlace de YouTube o no es válido','Fotos / vídeos añadidos: {n}','Se abre: {date}','Se abre en cualquier momento','Vista previa desde el inicio','Editar','Comprueba los nombres, fechas, textos, fotos y sonido en la vista previa completa. Estos avisos son opcionales.','Música','Ninguna','Caja de música','Audio subido','YouTube'],
    pt: ['Ideias de escrita do Mochi','Curto e carinhoso','De coração','Usar este texto','Desfazer','Substituir o texto atual por esta sugestão?','Antes de compartilhar','{n} para revisar','Sem avisos automáticos','Igual ao exemplo do modelo','Está em branco','O horário de abertura agendado já passou','Nenhum arquivo de áudio selecionado','Link do YouTube ausente ou inválido','Fotos / vídeos adicionados: {n}','Abre: {date}','Abre a qualquer momento','Prévia desde o início','Editar','Confira nomes, datas, textos, fotos e som na prévia completa. Estes avisos são opcionais.','Música','Nenhuma','Caixa de música','Áudio enviado','YouTube'],
    fr: ['Idées de rédaction de Mochi','Court et doux','Du cœur','Utiliser ce texte','Annuler','Remplacer le texte actuel par cette suggestion ?','Avant de partager','{n} à vérifier','Aucun rappel automatique','Identique à l’exemple du modèle','Actuellement vide','L’heure d’ouverture prévue est passée','Aucun fichier audio sélectionné','Lien YouTube manquant ou invalide','Photos / vidéos ajoutées : {n}','Ouverture : {date}','Ouverture à tout moment','Aperçu depuis le début','Modifier','Vérifiez les noms, dates, textes, photos et le son dans l’aperçu complet. Ces rappels sont facultatifs.','Musique','Aucune','Boîte à musique','Audio importé','YouTube'],
    de: ['Mochis Schreibideen','Kurz und lieb','Von Herzen','Diesen Text verwenden','Rückgängig','Den aktuellen Text durch diesen Vorschlag ersetzen?','Vor dem Teilen','{n} zu prüfen','Keine automatischen Hinweise','Entspricht dem Vorlagenbeispiel','Derzeit leer','Die geplante Öffnungszeit ist vorbei','Keine Audiodatei ausgewählt','YouTube-Link fehlt oder ist ungültig','Fotos / Videos hinzugefügt: {n}','Öffnet: {date}','Jederzeit zu öffnen','Vorschau von Anfang an','Bearbeiten','Prüfe Namen, Daten, Texte, Fotos und Ton in der vollständigen Vorschau. Die Hinweise sind optional.','Musik','Keine','Spieluhr','Hochgeladene Audiodatei','YouTube'],
    ja: ['Mochi の文章アイデア','短くやさしく','心を込めて','この文章を使う','元に戻す','現在の文章をこの提案で置き換えますか？','共有前の確認','確認項目：{n} 件','自動リマインダーなし','テンプレートの例文と同じです','未入力です','設定した公開時刻を過ぎています','音声ファイル未選択','YouTube リンクが未入力または無効です','追加した写真・動画：{n}','開く日時：{date}','いつでも開けます','最初からプレビュー','編集','全体のプレビューで名前、日時、文章、写真、音を確認してください。これらは任意の確認項目です。','音楽','なし','オルゴール','アップロード音声','YouTube'],
    ko: ['Mochi의 문구 아이디어','짧고 다정하게','진심을 담아','이 문구 사용','되돌리기','현재 문구를 이 제안으로 바꿀까요?','공유하기 전 확인','확인할 항목 {n}개','자동 알림 없음','템플릿 예시와 같습니다','현재 비어 있습니다','예약한 열람 시간이 지났습니다','오디오 파일을 선택하지 않았습니다','YouTube 링크가 없거나 올바르지 않습니다','추가한 사진/동영상: {n}','열리는 시간: {date}','언제든 열 수 있음','처음부터 미리보기','편집','전체 미리보기에서 이름, 날짜, 문구, 사진 및 소리를 확인하세요. 이 알림은 선택 사항입니다.','음악','없음','오르골','업로드 오디오','YouTube']
  };
  const sampleItemCopy = {
    en: 'Contains an item that matches a template example',
    zh: '仍有内容与模板的示例项目相同',
    'zh-Hant': '仍有內容與範本的示例項目相同',
    ms: 'Mengandungi item yang sama seperti contoh templat',
    id: 'Berisi item yang sama seperti contoh templat',
    es: 'Contiene un elemento que coincide con un ejemplo de la plantilla',
    pt: 'Contém um item igual a um exemplo do modelo',
    fr: 'Contient un élément identique à un exemple du modèle',
    de: 'Enthält einen Eintrag, der einem Vorlagenbeispiel entspricht',
    ja: 'テンプレートの例と同じ項目が含まれています',
    ko: '템플릿 예시와 같은 항목이 포함되어 있습니다'
  };
  function copy(lang, key, vars) {
    if (key === 'sampleItems') return sampleItemCopy[lang] || sampleItemCopy.en;
    const index = keys.indexOf(key);
    const value = (words[lang] || words.en)[index] || key;
    return value.replace(/\{(\w+)\}/g, (match, name) => vars && name in vars ? vars[name] : match);
  }

  const meaningful = value => Array.isArray(value) ? value.some(meaningful) : typeof value === 'string' ? !!value.trim() : value !== undefined && value !== null && value !== '';
  const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const nameKeys = new Set(['boy','girl']);
  const detailKeys = new Set(['date','time','venue','address','born','startDate','meetDate','age','rsvpBy','proposedOn','due']);
  const reviewMessageKeys = new Set(['question','introLines','storyLines','memories','reasons','what','story','signHint','prizes','schedule']);
  const eventKeys = new Set(['date','time','venue','address']);
  function hasExampleItem(field, value, example) {
    if (field.type !== 'list' || !Array.isArray(value) || !Array.isArray(example) || !Array.isArray(field.item)) return false;
    const textKeys = field.item.filter(sub => ['text','textarea','lines','date','time'].includes(sub.type)).map(sub => sub.key);
    const extract = item => textKeys.map(key => item && item[key]);
    const signature = item => JSON.stringify(extract(item));
    const examples = new Set(example.filter(item => extract(item).some(meaningful)).map(signature));
    return value.some(item => examples.has(signature(item)));
  }
  function review(schema, draft, defaults, now, validYoutube) {
    const fields = draft.fields || {}, warnings = [];
    let mediaCount = 0, hasMedia = false;
    const media = (f, value) => {
      if (f.type === 'image' || f.type === 'media') {
        hasMedia = true;
        if (typeof value === 'string' && value.trim()) mediaCount++;
      } else if (f.type === 'list' && Array.isArray(f.item)) {
        if (f.item.some(sub => sub.type === 'image' || sub.type === 'media')) hasMedia = true;
        if (Array.isArray(value)) for (const item of value) if (item && typeof item === 'object') for (const sub of f.item) media(sub, item[sub.key]);
      }
    };
    for (const f of schema.fields || []) {
      const value = fields[f.key], example = (defaults || {})[f.key];
      media(f, value);
      if (hasExampleItem(f, value, example)) warnings.push({ kind: 'sampleItems', key: f.key });
      if (!nameKeys.has(f.key) && !detailKeys.has(f.key) && !isMessage(f) && !reviewMessageKeys.has(f.key)) continue;
      // Blank optional messages/dates are legitimate. Core invitation details and names
      // receive a non-blocking reminder when empty.
      if ((nameKeys.has(f.key) || (schema.tier === 'invite' && eventKeys.has(f.key))) && !meaningful(value)) warnings.push({ kind: 'empty', key: f.key });
      else if (meaningful(example) && equal(value, example)) warnings.push({ kind: 'sample', key: f.key });
    }
    const music = draft.music || {}, mode = ['box','file','youtube'].includes(music.mode) ? music.mode : 'none';
    if (mode === 'file' && !meaningful(music.src)) warnings.push({ kind: 'musicFile', setting: 'music' });
    if (mode === 'youtube' && !validYoutube(music.yt)) warnings.push({ kind: 'musicYt', setting: 'music' });
    const openAt = Number(draft.openAt);
    const schedule = Number.isFinite(openAt) && Number.isFinite(new Date(openAt).getTime()) && openAt > 0 ? openAt : null;
    if (schedule !== null && schedule <= now) warnings.push({ kind: 'past', setting: 'openAt' });
    return { warnings, mediaCount, hasMedia, mode, schedule };
  }

  root.SOMEditorCoach = { suggestions, copy, review, isMessage };
})(globalThis);
