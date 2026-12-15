"""Hand corrections for machine translations, applied after every translation run (idempotent):
Arabic/Urdu/Persian: no full stops on short labels, price "quote" and visa "application" wording, Urdu "free zone",
doubled words; other languages: "quote" is a price quote, not a citation; a visa application is not an app;
fixed price labels written by hand; the price label "from"."""
import json,re,os
os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
def save(lg,d): open(f'site/i18n/{lg}.json','w').write(json.dumps(d,ensure_ascii=False,separators=(',',':')))
ar=json.load(open('site/i18n/ar.json'));ur=json.load(open('site/i18n/ur.json'));fa=json.load(open('site/i18n/fa.json'))
n=dict(stop=0,quote=0,app=0,fz=0,dup=0)
# 1 full stops on labels the English has none on
for lg,d,dot in (('ar',ar,'.'),('ur',ur,'۔'),('fa',fa,'.')):
  for k,v in list(d.items()):
    ks=k.strip()
    if re.search(r'[.!?:;…)]\s*$',ks) or len(ks)>90: continue
    m=re.match(r'^(.*?)\s*'+re.escape(dot)+r'(\s*[→←↓↑›»]*)\s*$',v,re.S)
    if m and m.group(1) and not m.group(1).endswith(dot):
      d[k]=m.group(1)+((' '+m.group(2).strip()) if m.group(2).strip() else '');n['stop']+=1
# 2 quote = price quote, not citation
AR=[('للاقتباسات','لعروض الأسعار'),('بالاقتباسات','بعروض الأسعار'),('والاقتباسات','وعروض الأسعار'),('الاقتباسات','عروض الأسعار'),('اقتباسات','عروض أسعار'),('للاقتباس','لعرض السعر'),('بالاقتباس','بعرض السعر'),('والاقتباس','وعرض السعر'),('الاقتباس','عرض السعر'),('اقتباس','عرض سعر')]
UR=[('اقتباسات','کوٹیشنز'),('اقتباس','کوٹیشن')]
for d,rules in ((ar,AR),(ur,UR)):
  for k,v in list(d.items()):
    if not re.search(r'quot',k,re.I): continue
    nv=v
    for a,b in rules: nv=nv.replace(a,b)
    if nv!=v: d[k]=nv;n['quote']+=1
# 3 application = request, not phone app (Arabic)
AP=[('تطبيقاتك','طلباتك'),('التطبيقات','الطلبات'),('تطبيقات','طلبات'),('تطبيقك','طلبك'),('تطبيقكم','طلبكم'),('تطبيقها','طلبها'),('تطبيقه','طلبه'),('التطبيق','الطلب'),('تطبيق','طلب')]
for k,v in list(ar.items()):
  if not re.search(r'\bapplications?\b',k,re.I) or re.search(r'\bapp\b|mobile|software|application of|smart|online banking|apply|paperless',k,re.I): continue
  nv=v
  for a,b in AP: nv=nv.replace(a,b)
  if nv!=v: ar[k]=nv;n['app']+=1
# 4 free zone (Urdu)
for k,v in list(ur.items()):
  if re.search(r'free[ -]?zone',k,re.I) and 'مفت زون' in v: ur[k]=v.replace('مفت زون','فری زون');n['fz']+=1
# 5 doubled words
DA=[('التصديق والتصديق','التصديق والتوثيق'),('تصديق وتصديق','تصديق وتوثيق'),('المصدقة والمصدقة','المصدقة والموثقة'),('مصدقة ومصدقة','مصدقة وموثقة'),('التجارية والتجارية','التجارية وخدمات الأعمال'),('التجارة والتجارة','التداول والتجارة'),('التخزين والتخزين','المستودعات والتخزين'),('التوظيف والتوظيف','الاستقدام والتوظيف'),('الإيجار والإيجار','عقود الإيجار وإيجاري'),('رسوم ورسوم','رسوم ومصاريف'),('العقارات والعقارات','الممتلكات والعقارات'),('سلسة وسلسة','سلسة وميسّرة'),('السلع والسلع','البضائع والسلع'),('المرافق والمرافق','المرافق والخدمات')]
DU=[('جرمانے اور جرمانے','جرمانے اور سزائیں'),('تصدیق اور تصدیق','تصدیق اور توثیق'),('ہموار اور ہموار','ہموار اور آسان'),('تجارتی اور تجارتی','تجارتی اور کاروباری'),('رسیدیں اور رسیدیں','رسیدیں اور انوائسز'),('محفوظ اور محفوظ','محفوظ اور پرامن'),('ترقی اور ترقی','ترقی اور خوشحالی'),('معاہدے اور معاہدے','معاہدے اور کنٹریکٹس'),('مشاورتی اور مشاورتی','مشاورتی اور ایڈوائزری'),('رازداری اور رازداری','رازداری اور پرائیویسی'),('درست اور درست','درست اور غلطیوں سے پاک'),('جانے اور جانے','آنے اور جانے'),('تجارت اور تجارت','تجارت اور کاروبار')]
for d,rules in ((ar,DA),(ur,DU)):
  for k,v in list(d.items()):
    nv=v
    for a,b in rules: nv=nv.replace(a,b)
    if nv!=v: d[k]=nv;n['dup']+=1
# "Amer" (the government typing centres) is a name of a service, not the man's name عامر
for d in (ar,ur,fa):
    for k,v in list(d.items()):
        if 'Amer' in k and 'عامر' in v: d[k]=v.replace('العامر','آمر').replace('عامر','آمر')
# page-template placeholders ("{{ s.t }}") must never be translated (the page reads them as names)
for d in (ar,ur,fa):
    for k in [k for k in d if '{{' in k or '}}' in k]: del d[k]
save('ar',ar);save('ur',ur);save('fa',fa);LANGS='ru de es fr tr zh hi it pt nl pl id ja ko uk kk bn'.split()
FIX={ # hand translations of the price labels
'Fixed quote':{'ru':'Фиксированная смета','de':'Festes Angebot','es':'Cotización fija','fr':'Devis fixe','tr':'Sabit fiyat teklifi','zh':'固定报价','hi':'निश्चित कोटेशन','it':'Preventivo fisso','pt':'Orçamento fixo','nl':'Vaste offerte','pl':'Stały kosztorys','id':'Penawaran harga tetap','ja':'固定見積もり','ko':'고정 견적','uk':'Фіксована калькуляція','kk':'Тұрақты баға ұсынысы','bn':'নির্দিষ্ট কোটেশন'},
'Fixed written quote':{'ru':'Фиксированная письменная смета','de':'Festes schriftliches Angebot','es':'Cotización fija por escrito','fr':'Devis écrit fixe','tr':'Sabit yazılı fiyat teklifi','zh':'固定的书面报价','hi':'निश्चित लिखित कोटेशन','it':'Preventivo scritto fisso','pt':'Orçamento fixo por escrito','nl':'Vaste schriftelijke offerte','pl':'Stały pisemny kosztorys','id':'Penawaran harga tertulis tetap','ja':'固定の書面見積もり','ko':'고정 서면 견적','uk':'Фіксована письмова калькуляція','kk':'Тұрақты жазбаша баға ұсынысы','bn':'নির্দিষ্ট লিখিত কোটেশন'},
'Fixed, itemised fees':{'ru':'Фиксированные, детализированные сборы','de':'Feste, aufgeschlüsselte Gebühren','es':'Tarifas fijas y detalladas','fr':'Frais fixes et détaillés','tr':'Sabit, kalem kalem ücretler','zh':'固定且逐项列出的费用','hi':'निश्चित, मदवार शुल्क','it':'Tariffe fisse e dettagliate','pt':'Taxas fixas e discriminadas','nl':'Vaste, gespecificeerde kosten','pl':'Stałe, szczegółowe opłaty','id':'Biaya tetap dan terperinci','ja':'固定・明細付きの料金','ko':'고정된 항목별 수수료','uk':'Фіксовані, деталізовані збори','kk':'Тұрақты, тармақталған төлемдер','bn':'নির্দিষ্ট, বিস্তারিত ফি'},
}
Q={ # "quote" written as "citation": replacements, longest first
'ru':[('Цитат','Смет'),('цитат','смет')],
'uk':[('цитатою','калькуляцією'),('цитата','калькуляція'),('цитату','калькуляцію'),('цитати','калькуляції'),('цитаті','калькуляції'),('цитат','калькуляцій'),('Цитата','Калькуляція')],
'de':[('Zitat','Angebot'),('zitat','angebot')],
'tr':[('alıntılar','fiyat teklifleri'),('Alıntı','Fiyat teklifi'),('alıntı','fiyat teklifi')],
'hi':[('उद्धरणों','कोटेशनों'),('उद्धरण','कोटेशन')],
'it':[('Una citazione','Un preventivo'),('una citazione','un preventivo'),('La citazione','Il preventivo'),('la citazione','il preventivo'),('citazione scritta fissa','preventivo scritto fisso'),('citazione fissa','preventivo fisso'),('Citazione scritta fissa','Preventivo scritto fisso'),('Citazione fissa','Preventivo fisso'),('citazioni','preventivi'),('Citazioni','Preventivi'),('citazione','preventivo'),('Citazione','Preventivo')],
'pt':[('Citaç','Cotaç'),('citaç','cotaç')],
'pl':[('cytatów','kosztorysów'),('cytatem','kosztorysem'),('cytacie','kosztorysie'),('cytaty','kosztorysy'),('cytatu','kosztorysu'),('Cytat','Kosztorys'),('cytat','kosztorys')],
'id':[('Kutipan','Penawaran harga'),('kutipan','penawaran harga')],
'ko':[('인용문','견적'),('인용','견적')],
'kk':[('Дәйексөз','Баға ұсынысы'),('дәйексөз','баға ұсынысы')],
}
tot={}
for lg in LANGS:
  f=f'site/i18n/{lg}.json'
  try: d=json.load(open(f))
  except Exception: continue
  for k in [k for k in d if '{{' in k or '}}' in k]: del d[k]
  n=0
  for k,tr in FIX.items():
    if tr.get(lg) and d.get(k)!=tr[lg]: d[k]=tr[lg];n+=1
  for k,v in list(d.items()):
    if k in FIX or not re.search(r'quot',k,re.I): continue
    nv=v
    for a,b in Q.get(lg,[]): nv=nv.replace(a,b)
    if nv!=v: d[k]=nv;n+=1
  open(f,'w').write(json.dumps(d,ensure_ascii=False,separators=(',',':')));tot[lg]=n

# a visa application is a request, not a phone app
R_APP={
'ru':[('Приложени','Заявлени'),('приложени','заявлени')],
'uk':[('додатками','запитами'),('додатках','запитах'),('додаткам','запитам'),('додатків','запитів'),('додатком','запитом'),('додатку','запиту'),('додатки','запити'),('Додаток','Запит'),('додаток','запит')],
'de':[('Anwendungs','Antrags'),('anwendungs','antrags'),('Anwendungen','Anträge'),('Anwendung','Antragstellung')],
'es':[('Aplicaciones','Solicitudes'),('aplicaciones','solicitudes'),('Aplicación','Solicitud'),('aplicación','solicitud')],
'fr':[('Applications','Demandes'),('applications','demandes'),('Application','Demande'),('application','demande')],
'it':[('Applicazioni','Domande'),('applicazioni','domande'),('Applicazione','Domanda'),('applicazione','domanda')],
'pt':[('Aplicações','Candidaturas'),('aplicações','candidaturas'),('Aplicação','Candidatura'),('aplicação','candidatura')],
'tr':[('uygulamaları','başvuruları'),('uygulamalar','başvurular'),('uygulamanızın','başvurunuzun'),('uygulamanızı','başvurunuzu'),('uygulamanız','başvurunuz'),('uygulamasını','başvurusunu'),('uygulaması','başvurusu'),('uygulamayı','başvuruyu'),('uygulamanın','başvurunun'),('uygulamadan','başvurudan'),('uygulamada','başvuruda'),('uygulamaya','başvuruya'),('Uygulama','Başvuru'),('uygulama','başvuru')],
'id':[('Aplikasi','Permohonan'),('aplikasi','permohonan')],
'nl':[('Applicaties','Aanvragen'),('applicaties','aanvragen'),('Applicatie','Aanvraag'),('applicatie','aanvraag')],
'hi':[('एप्लिकेशन','आवेदन')],'ko':[('애플리케이션','신청서')],'ja':[('アプリケーション','申請')],'zh':[('应用程序','申请')],
}
for lg,rules in R_APP.items():
  f=f'site/i18n/{lg}.json'
  try: d=json.load(open(f))
  except Exception: continue
  for k,v in list(d.items()):
    if not re.search(r'\bapplications?\b',k,re.I) or re.search(r'\bapp\b|mobile|software|application of|smart|online banking|portal|platform|applicable',k,re.I): continue
    nv=v
    for x,y in rules: nv=nv.replace(x,y)
    if nv!=v: d[k]=nv
  if lg=='it':
    for k,v in list(d.items()):
      if not re.search(r'quot',k,re.I): continue
      nv=v
      for a_ in 'fiss scritt esatt dettagliat gratuit personalizzat chiar complet precis ufficial final'.split():
        nv=re.sub(r'\b(preventivo(?: \w+)?) %sa\b'%a_, r'\1 %so'%a_, nv); nv=re.sub(r'\b(preventivi(?: \w+)?) %se\b'%a_, r'\1 %si'%a_, nv)
      d[k]=nv
  open(f,'w').write(json.dumps(d,ensure_ascii=False,separators=(',',':')))

for lg,v in (('ar','ابتداءً من'),('ur','ابتدائی قیمت'),('fa','از')):
  p=f'site/i18n/{lg}.json';d=json.load(open(p));d['from']=v;open(p,'w').write(json.dumps(d,ensure_ascii=False,separators=(',',':')))
print('translation corrections applied')
