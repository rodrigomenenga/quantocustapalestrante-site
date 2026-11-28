(function(){
  const params = new URLSearchParams(window.location.search);
  const utm = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content'];
  window.__leadContext = {
    site_origem: location.hostname,
    pagina_origem: location.href,
    utm: Object.fromEntries(utm.map(k=>[k, params.get(k)||'']).filter(([,v])=>v))
  };
  document.querySelectorAll('input[type=hidden]').forEach(function(input){
    if(input.name === 'site_origem') input.value = location.hostname;
    if(input.name === 'pagina_origem') input.value = location.href;
    if(params.has(input.name)) input.value = params.get(input.name) || '';
  });
  document.addEventListener('submit', function(e){
    const form=e.target.closest('form[data-lead-form], .lead-form'); if(!form) return;
    e.preventDefault();
    const data=Object.fromEntries(new FormData(form).entries());
    const box=form.closest('.form-embed');
    const prefix=(box && box.dataset.subjectPrefix) || ('[Lead '+(data.site_origem||location.hostname)+']');
    const subject=prefix+' '+(data.name||'Pedido de proposta')+' — '+(data.city_state||'cidade/UF não informado');
    const labels=[
      ['Nome',data.name],['E-mail',data.email],['WhatsApp',data.whatsapp],['Cidade/UF',data.city_state],['Data prevista',data.event_date_text],['Mensagem/contexto',data.message_context],
      ['Origem',data.site_origem],['Página',data.pagina_origem],['UTM source',data.utm_source],['UTM medium',data.utm_medium],['UTM campaign',data.utm_campaign],['UTM term',data.utm_term],['UTM content',data.utm_content]
    ];
    const body=labels.map(function(row){ return row[0]+': '+(row[1]||''); }).join('\n');
    if(window.gtag) gtag('event','generate_lead_email',{site_origem:location.hostname});
    location.href='mailto:contrate@porexemplo.pe?cc=kennethcorrea@gmail.com&subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  });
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
