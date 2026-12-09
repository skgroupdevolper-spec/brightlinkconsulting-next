"""/dubai-neighbourhoods/ : Dubai living guide (client brief, Brightlink theme). Community explorer with filters, search
and a compare shortlist, a monthly budget tool (visitor's own figures) and a WhatsApp enquiry. Nothing is stored."""
import html as H
import json
from why_dubai import head

def e(t): return H.escape(t, quote=True)

DATA = [['Downtown Dubai', 'Urban', 'Apartments', 'Metro access varies by building', 'Central landmarks and retail', 'Premium high-rise living'],
        ['Dubai Marina', 'Waterfront', 'Apartments', 'Metro and tram connections', 'Marina promenade', 'Tower density and traffic'],
        ['Jumeirah Beach Residence', 'Waterfront', 'Apartments', 'Tram connections', 'Beachfront leisure', 'Seasonal visitor traffic'],
        ['Palm Jumeirah', 'Waterfront', 'Villas and apartments', 'Monorail and road access', 'Island waterfront living', 'Car and service costs'],
        ['Business Bay', 'Business', 'Apartments and offices', 'Metro access varies', 'Canal and office districts', 'Building-specific access'],
        ['DIFC', 'Business', 'Apartments and offices', 'Metro access nearby', 'Financial district and dining', 'Central urban costs'],
        ['Jumeirah Lakes Towers', 'Business', 'Apartments and offices', 'Metro connections', 'Lakeside clusters', 'Cluster-specific parking'],
        ['Dubai Hills Estate', 'Family', 'Villas and apartments', 'Mainly road access', 'Parks and community retail', 'Check the school commute'],
        ['Arabian Ranches', 'Family', 'Villas and townhouses', 'Mainly road access', 'Suburban community living', 'Longer journeys to the centre'],
        ['Jumeirah Village Circle', 'Family', 'Apartments and townhouses', 'Road and bus access', 'Neighbourhood retail and parks', 'Check building and road access'],
        ['Dubai Creek Harbour', 'Waterfront', 'Apartments', 'Check current transport options', 'Creekside promenades', 'Infrastructure still developing'],
        ['Al Barsha', 'Family', 'Villas and apartments', 'Metro access in some areas', 'Schools and everyday amenities', 'Access differs by sub-district'],
        ['Deira', 'Heritage', 'Apartments', 'Metro and bus connections', 'Traditional trading districts', 'Building age varies'],
        ['Bur Dubai', 'Heritage', 'Apartments', 'Metro and bus connections', 'Historic streets and markets', 'Parking and building age'],
        ['Mirdif', 'Family', 'Villas and apartments', 'Mainly road and bus access', 'Established residential streets', 'Check airport noise locally'],
        ['Dubai Silicon Oasis', 'Business', 'Apartments and villas', 'Road and bus access', 'Technology and residential district', 'Check the commute to work'],
        ['Al Quoz', 'Business', 'Mixed residential and commercial', 'Road and bus access', 'Creative and industrial spaces', 'Check land use and surroundings'],
        ['Dubai South', 'Family', 'Apartments and townhouses', 'Mainly road access', 'Growing residential districts', 'Check current amenities']]
FAQ = [('Which neighbourhood is best for families?', 'There is no single best choice. Compare school locations, space, parks, the commute and your housing budget.'),
       ('Can foreign nationals buy property?', 'Yes, in designated freehold areas, subject to the property and the rules that apply. Check the specific unit before you buy.'),
       ('Does buying property give me residency?', 'Not automatically. A separate application and eligibility check are needed. Qualifying property can support an investor or Golden Visa.'),
       ('Should I rent before buying?', 'Renting first helps you test daily travel and community amenities before you commit to a purchase.'),
       ('What do I need to rent a home in Dubai?', 'Usually a passport, residence visa and Emirates ID, a deposit and post-dated cheques or a payment plan. The tenancy is registered through Ejari.'),
       ('How is rent usually paid?', 'Often yearly, split into one or several cheques. The number of payments is agreed with the landlord.'),
       ('Which areas have Metro access?', 'Downtown, Business Bay, DIFC, Dubai Marina, JLT, Al Barsha, Deira and Bur Dubai have Metro access in parts. Check the walk from the specific building.'),
       ('Can Brightlink help with my move?', 'Yes. We handle residence and family visas, Emirates ID, document attestation and Ejari support, and can arrange property-related documents.')]
CAT_COL = {'Waterfront': ('#ff8c95', '#C4121F'), 'Family': ('#4a3d42', '#141012'), 'Business': ('#EB2433', '#6e0610'), 'Urban': ('#ff5c68', '#9E0C17'), 'Heritage': ('#c9a27a', '#6b4a2b')}


def body():
    pri = ''.join('<div class="wd-card"><b class="wd-num">%02d</b><h3>%s</h3><p>%s</p></div>' % (i + 1, e(t), e(p)) for i, (t, p) in enumerate(
        [('Waterfront living', 'Walkable promenades, coastal leisure and apartment communities.'), ('Family communities', 'Think about schools, parks, space and daily travel.'),
         ('Urban convenience', 'Central districts with offices, shops and transport links.')]))
    faq = ''.join('<details class="blc-acc"><summary>%s</summary><div class="blc-acc-b"><p>%s</p></div></details>' % (e(q), e(a)) for q, a in FAQ)
    inp = lambda i, l, v: '<label class="wd-f"><span>%s</span><input id="%s" type="number" min="0" step="100" value="%s" inputmode="numeric"></label>' % (e(l), i, v)
    return (
        '<section class="blc-sec wd-sec" id="nb-pri"><div class="blc-wrap">%s<div class="wd-grid3">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="nb-explore"><div class="blc-wrap">%s'
        '<div class="nb-bar"><input id="nb-search" type="search" aria-label="Search neighbourhoods" placeholder="Search Downtown, Marina, JVC…"><div class="wd-tabs nb-f" id="nb-filters" role="group" aria-label="Filter by lifestyle"></div></div>'
        '<p class="nb-count" id="nb-count" role="status"></p><div class="nb-grid" id="nb-cards"></div></div></section>'
        '<section class="blc-sec wd-sec" id="nb-compare-s"><div class="blc-wrap">%s<div id="nb-compare" aria-live="polite"></div><p class="wd-fine">General community characteristics, not property valuations or guaranteed travel times.</p></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="nb-plan"><div class="blc-wrap">%s<div class="wd-plan"><div class="wd-card wd-in">%s%s%s%s</div>'
        '<div class="wd-budget"><span class="blc-kicker">Estimated monthly budget</span><output id="nb-total"></output><div class="wd-bar" id="nb-barv" aria-hidden="true"></div><div id="nb-lines"></div>'
        '<small>Example figures you can change. Deposits, moving and other one-off costs are not included unless you add them.</small></div></div></div></section>'
        '<section class="wd-dark"><div class="blc-wrap"><span class="blc-kicker">Property &amp; residency</span><h2>More than finding a home</h2><div class="io-res">'
        '<div><h3>Property purchase</h3><p>Check ownership eligibility, developer records, service charges, title or off-plan registration and the contract terms before you commit.</p></div>'
        '<div><h3>Investor residency</h3><p>Qualifying property can support a residency application. Eligibility depends on the rules and your circumstances.</p></div>'
        '<div><h3>Family relocation</h3><p>Plan visa sponsorship, document attestation, school access and Emirates ID alongside your move.</p></div></div>'
        '<a class="wd-btn" href="/services/dependent-and-family-visas/">Family visa support</a></div></section>'
        '<section class="blc-sec wd-sec" id="faq"><div class="blc-wrap">%s<div class="blc-accs">%s</div></div></section>'
        '<section class="blc-sec wd-sec wd-soft" id="consult"><div class="blc-wrap wd-split"><div><span class="blc-kicker">Your next chapter</span><h2>Make your move with <em>Brightlink.</em></h2>'
        '<p>Talk to our team about your property, business and residency plans. Your shortlist is added to the message.</p></div>'
        '<form class="wd-card wd-form" id="nb-form" novalidate><h3>Plan your relocation</h3><div class="wd-fg">'
        '<label class="wd-f"><span>Full name *</span><input name="Name" autocomplete="name" required></label>'
        '<label class="wd-f"><span>Your objective</span><select name="Objective"><option>Relocate with family</option><option>Buy property</option><option>Rent a home</option><option>Business relocation</option><option>Residency consultation</option></select></label>'
        '<label class="wd-f wd-wide"><span>Additional requirements</span><textarea name="Requirements" rows="3"></textarea></label>'
        '<label class="wd-ok wd-wide"><input type="checkbox" name="ok"><span>I agree to send these details to Brightlink on WhatsApp.</span></label>'
        '<p class="wd-err wd-wide" role="alert" hidden></p><button type="submit" class="wd-btn wd-wide">Continue to WhatsApp ↗</button></div>'
        '<p class="wd-fine">This opens WhatsApp with your enquiry. Nothing is stored on this page.</p></form></div></section>'
    ) % (head('Start with your priorities', 'One city. <em>Different ways to live.</em>'), pri,
         head('Community explorer', 'Discover Dubai <em>neighbourhoods</em>', 'Filter by lifestyle or search for a community. Select up to three to compare.'),
         head('Your shortlist', 'Compare <em>communities</em>'),
         head('Cost of living planner', 'Build your <em>monthly budget</em>', 'Enter your own estimates to compare the cost of relocating. No live rental prices are assumed.'),
         inp('nb-rent', 'Annual rent (AED)', '96000'), inp('nb-util', 'Monthly utilities and internet (AED)', '1000'),
         inp('nb-travel', 'Monthly transport (AED)', '800'), inp('nb-other', 'Other monthly expenses (AED)', '3000'),
         head('Questions', 'Frequently asked <em>questions</em>'), faq)


SCRIPT = ('<script>(function(){var D=' + json.dumps(DATA) + ',C=' + json.dumps(CAT_COL) + r''';
var q=function(s){return document.querySelector(s)};if(!q('#nb-cards'))return;var f='All',sel=[];
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function art(i,cat){var c=C[cat],b='';for(var j=0;j<8;j++){var h=34+(i*17+j*29)%80;b+='<rect x="'+(j*46+4)+'" y="'+(132-h)+'" width="34" height="'+h+'" rx="3" fill="#fff" opacity=".'+(18+j%3*8)+'"/>'}
return '<svg class="nb-art" viewBox="0 0 368 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="nbg'+i+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c[0]+'"/><stop offset="1" stop-color="'+c[1]+'"/></linearGradient></defs><rect width="368" height="150" fill="url(#nbg'+i+')"/><circle cx="300" cy="38" r="20" fill="#fff" opacity=".35"/>'+b+'<rect y="132" width="368" height="18" fill="#141012" opacity=".35"/></svg>'}
function render(){q('#nb-filters').innerHTML=['All','Waterfront','Family','Business','Urban','Heritage'].map(function(x){return '<button type="button" data-f="'+x+'" aria-pressed="'+(f===x)+'">'+x+'</button>'}).join('');
var t=q('#nb-search').value.toLowerCase(),rows=D.map(function(d,i){return {d:d,i:i}}).filter(function(r){return (f==='All'||r.d[1]===f)&&r.d.join(' ').toLowerCase().indexOf(t)>-1});
q('#nb-count').textContent=rows.length+' communities';
q('#nb-cards').innerHTML=rows.map(function(r){var d=r.d,on=sel.indexOf(r.i)>-1;return '<article class="nb-card'+(on?' on':'')+'">'+art(r.i,d[1])+'<div class="nb-b"><span class="nb-tag">'+esc(d[1])+'</span><h3>'+esc(d[0])+'</h3><p>'+esc(d[4])+'.</p><p class="nb-m">'+esc(d[2])+' · '+esc(d[3])+'</p><details><summary>What to consider</summary><p>'+esc(d[5])+'.</p><a href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(d[0]+', Dubai, UAE')+'" target="_blank" rel="noopener noreferrer">View on map ↗</a></details><button type="button" class="nb-cmp" data-c="'+r.i+'" aria-pressed="'+on+'">'+(on?'Remove from comparison':'+ Compare')+'</button></div></article>'}).join('')||'<p>No community matches your search.</p>';
q('#nb-compare').innerHTML=sel.length?'<div class="wd-tw"><table class="wd-table"><thead><tr><th scope="col">Community</th>'+sel.map(function(i){return '<th scope="col">'+esc(D[i][0])+'</th>'}).join('')+'</tr></thead><tbody>'+['Lifestyle','Property types','Connectivity','Highlights','Considerations'].map(function(x,j){return '<tr><th scope="row">'+x+'</th>'+sel.map(function(i){return '<td>'+esc(D[i][j+1])+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div><button type="button" class="wd-btn wd-ghost" data-clear>Clear comparison</button>':'<div class="nb-empty">Select up to three communities in the explorer to compare them side by side.</div>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#nb-explore button,#nb-compare button');if(!b)return;
if(b.dataset.f){f=b.dataset.f;render()}else if(b.dataset.c!==undefined){var i=+b.dataset.c,k=sel.indexOf(i);if(k>-1)sel.splice(k,1);else if(sel.length<3)sel.push(i);else{q('#nb-count').textContent='You can compare up to three communities. Remove one first.';return}render()}else if(b.hasAttribute('data-clear')){sel=[];render()}});
q('#nb-search').addEventListener('input',render);
var ids=['nb-rent','nb-util','nb-travel','nb-other'],nm=['Rent','Utilities','Transport','Other'],cl=['#EB2433','#141012','#ff8c95','#e7b84c'],fm=function(n){return 'AED '+Math.round(n).toLocaleString('en-AE')};
function bud(){var v=ids.map(function(x,i){return Math.max(0,+q('#'+x).value||0)/(i===0?12:1)}),t=v.reduce(function(a,b){return a+b},0);q('#nb-total').textContent=fm(t);
q('#nb-barv').innerHTML=v.map(function(x,i){return '<span style="width:'+(t?x/t*100:0)+'%;background:'+cl[i]+'"></span>'}).join('');
q('#nb-lines').innerHTML=v.map(function(x,i){return '<div class="wd-line"><span><i style="background:'+cl[i]+'"></i>'+nm[i]+'</span><b>'+fm(x)+'</b></div>'}).join('')}
ids.forEach(function(x){q('#'+x).addEventListener('input',bud)});
var fo=q('#nb-form');fo.addEventListener('submit',function(ev){ev.preventDefault();var er=fo.querySelector('.wd-err'),n=fo.querySelector('[name=Name]');
if(!n.value.trim()){n.classList.add('bad');er.textContent='Please enter your name.';er.hidden=false;n.focus();return}n.classList.remove('bad');if(!fo.ok.checked){er.textContent='Please tick the consent box to continue.';er.hidden=false;return}er.hidden=true;
var m=['Hello Brightlink, I am planning a move to Dubai.','Name: '+n.value.trim(),'Objective: '+fo.querySelector('[name=Objective]').value];if(sel.length)m.push('Shortlist: '+sel.map(function(i){return D[i][0]}).join(', '));var r=fo.querySelector('[name=Requirements]').value.trim();if(r)m.push('Requirements: '+r);
window.open('https://wa.me/971566556645?text='+encodeURIComponent(m.join('\n')),'_blank','noopener')});
render();bud()})();</script>''')

PAGE = {
    'path': '/dubai-neighbourhoods/',
    'crumb': ('Live & Work', '/live-and-work-in-dubai/'),
    'title': 'Find your place in Dubai',
    'seo_title': 'Dubai Neighbourhoods | Compare Communities | Brightlink',
    'desc': 'Explore Dubai communities by lifestyle, property type and connectivity. Compare neighbourhoods, plan your monthly budget and your relocation with Brightlink.',
    'lead': 'From waterfront apartments to leafy villa communities and connected business districts, discover the neighbourhood that fits your next chapter.',
    'chips': ['18 communities', 'Compare side by side', 'Visa and Ejari support'],
    'blocks': [('raw', 'nb')],
}
