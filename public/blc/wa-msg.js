/* WhatsApp buttons: open the chat with a ready, friendly message in the visitor's language,
   naming the page they were reading. Links that already carry their own message keep it. */
(function () {
  var M = {
    en: ['Hello Brightlink! 👋', 'I am interested in: ', 'Could you please share the details, documents needed and the cost?', 'Page: '],
    ar: ['مرحباً برايتلينك! 👋', 'أنا مهتم بـ: ', 'هل يمكنكم إرسال التفاصيل والمستندات المطلوبة والتكلفة؟', 'الصفحة: '],
    ur: ['السلام علیکم برائٹ لنک! 👋', 'مجھے اس میں دلچسپی ہے: ', 'براہ کرم تفصیلات، درکار دستاویزات اور خرچ بتا دیں۔', 'صفحہ: '],
    fa: ['سلام برایت‌لینک! 👋', 'من به این مورد علاقه‌مندم: ', 'لطفاً جزئیات، مدارک لازم و هزینه را برایم بفرستید.', 'صفحه: '],
    hi: ['नमस्ते ब्राइटलिंक! 👋', 'मुझे इसमें रुचि है: ', 'कृपया विवरण, ज़रूरी दस्तावेज़ और खर्च बताइए।', 'पेज: '],
    bn: ['হ্যালো ব্রাইটলিংক! 👋', 'আমি এ বিষয়ে আগ্রহী: ', 'অনুগ্রহ করে বিস্তারিত, প্রয়োজনীয় কাগজপত্র ও খরচ জানাবেন?', 'পেজ: '],
    ru: ['Здравствуйте, Brightlink! 👋', 'Меня интересует: ', 'Пожалуйста, пришлите подробности, нужные документы и стоимость.', 'Страница: '],
    uk: ['Вітаю, Brightlink! 👋', 'Мене цікавить: ', 'Будь ласка, надішліть деталі, потрібні документи та вартість.', 'Сторінка: '],
    kk: ['Сәлеметсіз бе, Brightlink! 👋', 'Мені қызықтырады: ', 'Толық ақпаратты, қажетті құжаттарды және бағасын жібересіз бе?', 'Бет: '],
    zh: ['您好，Brightlink！👋', '我对以下内容感兴趣：', '请告诉我详细信息、所需文件和费用。', '页面：'],
    ja: ['こんにちは、Brightlinkさん！👋', '次の内容に興味があります：', '詳細、必要書類、費用を教えていただけますか？', 'ページ：'],
    ko: ['안녕하세요, Brightlink! 👋', '다음 내용에 관심이 있습니다: ', '자세한 내용, 필요한 서류와 비용을 알려주실 수 있나요?', '페이지: '],
    fr: ['Bonjour Brightlink ! 👋', 'Je suis intéressé(e) par : ', 'Pourriez-vous m’envoyer les détails, les documents nécessaires et le coût ?', 'Page : '],
    de: ['Hallo Brightlink! 👋', 'Ich interessiere mich für: ', 'Könnten Sie mir bitte Details, benötigte Unterlagen und Kosten senden?', 'Seite: '],
    es: ['¡Hola Brightlink! 👋', 'Me interesa: ', '¿Podrían enviarme los detalles, los documentos necesarios y el costo?', 'Página: '],
    it: ['Ciao Brightlink! 👋', 'Sono interessato/a a: ', 'Potreste inviarmi i dettagli, i documenti necessari e il costo?', 'Pagina: '],
    pt: ['Olá Brightlink! 👋', 'Tenho interesse em: ', 'Podem enviar os detalhes, os documentos necessários e o custo?', 'Página: '],
    nl: ['Hallo Brightlink! 👋', 'Ik heb interesse in: ', 'Kunt u mij de details, benodigde documenten en kosten sturen?', 'Pagina: '],
    pl: ['Dzień dobry, Brightlink! 👋', 'Interesuje mnie: ', 'Czy mogą Państwo przesłać szczegóły, wymagane dokumenty i koszt?', 'Strona: '],
    tr: ['Merhaba Brightlink! 👋', 'Şununla ilgileniyorum: ', 'Detayları, gerekli belgeleri ve ücreti paylaşabilir misiniz?', 'Sayfa: '],
    id: ['Halo Brightlink! 👋', 'Saya tertarik dengan: ', 'Mohon kirimkan detail, dokumen yang diperlukan, dan biayanya.', 'Halaman: ']
  };
  var lm = location.pathname.match(/^\/([a-z]{2})(?=\/)/);
  var lang = lm && M[lm[1]] ? lm[1] : 'en';
  function topic() {
    var h = document.querySelector('main h1, h1');
    var t = (h && h.textContent || document.title || '').replace(/\s+/g, ' ').trim();
    t = t.replace(/\s*[|–—-]\s*Brightlink.*$/i, '');
    return t.length > 110 ? t.slice(0, 107) + '…' : t;
  }
  function message() {
    var m = M[lang], t = topic();
    var home = /^\/([a-z]{2}\/)?$/.test(location.pathname);
    return m[0] + '\n' + (t && !home ? m[1] + t + '\n' : '') + m[2] + '\n\n' + m[3] + location.origin + location.pathname;
  }
  function fix(a) {
    var href = a.getAttribute('href') || '';
    if (!/wa\.me\/|api\.whatsapp\.com\/send|whatsapp\.com\/send/i.test(href)) return;
    var phone = (href.match(/wa\.me\/\+?(\d+)/i) || href.match(/phone=\+?(\d+)/i) || [])[1];
    if (!phone) return;
    var own = href.match(/[?&]text=([^&]+)/i);
    var text = own && decodeURIComponent(own[1].replace(/\+/g, ' ')).trim() ? decodeURIComponent(own[1].replace(/\+/g, ' ')) : message();
    a.setAttribute('href', 'https://wa.me/' + phone + '?text=' + encodeURIComponent(text));
    a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener');
  }
  // set at click time, so the page title is already translated and buttons added later are covered too
  document.addEventListener('click', function (e) { var a = e.target && e.target.closest && e.target.closest('a[href]'); if (a) fix(a); }, true);
  document.addEventListener('auxclick', function (e) { var a = e.target && e.target.closest && e.target.closest('a[href]'); if (a) fix(a); }, true);
})();
