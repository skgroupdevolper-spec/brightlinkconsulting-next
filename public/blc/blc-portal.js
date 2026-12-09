/* External government portal notice: shown before leaving for an approved official website. No data is collected. */
(function(){
  var OK = new Set(['u.ae','www.u.ae','www.visitdubai.com','visitdubai.com','www.gdrfad.gov.ae','gdrfad.gov.ae','icp.gov.ae','www.icp.gov.ae','smartservices.icp.gov.ae','www.mohre.gov.ae','mohre.gov.ae','dubailand.gov.ae','www.dubailand.gov.ae','www.mofa.gov.ae','mofa.gov.ae','www.dubaidet.gov.ae','dubaidet.gov.ae','www.dc.gov.ae','dc.gov.ae','www.difccourts.ae','difccourts.ae','www.dubaipolice.gov.ae','www.rta.ae','www.dha.gov.ae','www.dubaiairports.ae']);
  function ok(u){return u.protocol==='https:'&&OK.has(u.hostname)&&!u.username&&!u.password}
  var main=document.querySelector('main')||document.body;
  main.querySelectorAll('a[href^="https://"]').forEach(function(a){
    if(a.closest('footer,.bl-footer,header,.nv2')) return;
    try{ if(ok(new URL(a.href))) a.setAttribute('data-government-portal','') }catch(e){}
  });
  var d=document.createElement('dialog'); d.id='portalNotice'; d.className='gpn';
  d.setAttribute('aria-labelledby','gpnT'); d.setAttribute('aria-describedby','gpnD');
  d.innerHTML='<div class="gpn-top"><span class="gpn-sym"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 5h6v6m0-6-9 9M19 13v6H5V5h6"/></svg></span><button type="button" class="gpn-x" aria-label="Close notice">×</button></div>'+
    '<h2 id="gpnT">You are leaving the Brightlink website</h2><div id="gpnD"><p>You are about to be redirected to an external government portal.</p><p>Brightlink Management Consultancy L.L.C is not responsible for the content, availability, privacy policies or security practices of external websites.</p></div>'+
    '<div class="gpn-note"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6zM8 12l3 3 5-6"/></svg><span>Please ensure you are visiting the official government website before entering any personal information or making a payment.</span></div>'+
    '<p class="gpn-dest"></p><div class="gpn-act"><a class="gpn-go" target="_blank" rel="noopener noreferrer">Continue to Government Portal <span aria-hidden="true">↗</span></a><button type="button" class="gpn-stay">Stay on Brightlink</button></div><p class="gpn-small">External website notice</p>';
  document.body.appendChild(d);
  var go=d.querySelector('.gpn-go'), trig=null;
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[data-government-portal]'); if(!a) return;
    var u; try{u=new URL(a.href)}catch(x){return}
    if(!ok(u)) return;
    e.preventDefault(); trig=a; go.href=u.href;
    d.querySelector('.gpn-dest').textContent='Destination: '+u.hostname;
    if(d.showModal) d.showModal(); else window.open(u.href,'_blank','noopener,noreferrer');
    setTimeout(function(){var s=d.querySelector('.gpn-stay'); s&&s.focus()},30);
  });
  d.querySelector('.gpn-stay').onclick=function(){d.close()};
  d.querySelector('.gpn-x').onclick=function(){d.close()};
  d.addEventListener('click',function(e){if(e.target===d) d.close()});
  go.addEventListener('click',function(){setTimeout(function(){d.close()},0)});
  d.addEventListener('close',function(){go.removeAttribute('href'); trig&&trig.focus&&trig.focus()});
})();
