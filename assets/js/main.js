(function(){
  const params = new URLSearchParams(window.location.search);
  const utm = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content'];
  window.__leadContext = {
    site_origem: location.hostname,
    pagina_origem: location.href,
    utm: Object.fromEntries(utm.map(k=>[k, params.get(k)||'']).filter(([,v])=>v))
  };
  document.addEventListener('click', function(e){
    const a=e.target.closest('a'); if(!a) return;
    const href=a.getAttribute('href')||'';
    if(window.gtag){
      if(href.startsWith('mailto:')) gtag('event','email_click',{link_url:href});
      if(href.includes('wa.me')||href.includes('whatsapp')) gtag('event','whatsapp_click',{link_url:href});
      if(href==='#contato') gtag('event','contact_click',{site_origem:location.hostname});
      if(href==='#preco') gtag('event','pricing_interest_click',{site_origem:location.hostname});
    }
  });
})();
