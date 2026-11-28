(function(){
  const params = new URLSearchParams(window.location.search);
  const utm = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content'];
  const EMAIL_TO = 'contrate@porexemplo.pe';
  const EMAIL_CC = 'kennethcorrea@gmail.com';

  function escapeHtml(value){
    return String(value || '').replace(/[&<>"']/g, function(ch){
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch];
    });
  }

  function buildMailto(to, cc, subject, body){
    return 'mailto:' + encodeURIComponent(to)
      + '?cc=' + encodeURIComponent(cc)
      + '&subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(body);
  }

  function ensureLeadOutput(form){
    let output = form.parentElement && form.parentElement.querySelector('[data-lead-output]');
    if(!output){
      output = document.createElement('div');
      output.className = 'lead-form-output';
      output.setAttribute('data-lead-output','');
      form.insertAdjacentElement('afterend', output);
    }
    return output;
  }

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
    const mailto=buildMailto(EMAIL_TO, EMAIL_CC, subject, body);
    const output=ensureLeadOutput(form);
    output.innerHTML = '<strong>E-mail de proposta preparado.</strong>'
      + '<p>Se o cliente de e-mail não abrir automaticamente, envie manualmente para <a href="mailto:'+escapeHtml(EMAIL_TO)+'">'+escapeHtml(EMAIL_TO)+'</a> com cópia para <a href="mailto:'+escapeHtml(EMAIL_CC)+'">'+escapeHtml(EMAIL_CC)+'</a>.</p>'
      + '<p><strong>Assunto:</strong> <code>'+escapeHtml(subject)+'</code></p>'
      + '<textarea readonly rows="9" aria-label="Mensagem do lead para copiar">'+escapeHtml(body)+'</textarea>'
      + '<div class="lead-output-actions"><a class="button primary" href="'+escapeHtml(mailto)+'">Abrir e-mail</a><button class="button ghost" type="button" data-copy-lead>Copiar mensagem</button></div>';
    output.scrollIntoView({behavior:'smooth', block:'nearest'});
    if(window.gtag) gtag('event','generate_lead_email',{site_origem:location.hostname});
    // Keep the interim fallback frictionless, but expose the manual copy block first.
    setTimeout(function(){ location.href=mailto; }, 120);
  });

  document.addEventListener('click', function(e){
    const copyButton=e.target.closest('[data-copy-lead]');
    if(copyButton){
      const box=copyButton.closest('[data-lead-output]');
      const textarea=box && box.querySelector('textarea');
      if(textarea){
        textarea.focus(); textarea.select();
        try { document.execCommand('copy'); copyButton.textContent='Copiado'; }
        catch(_) { copyButton.textContent='Selecione e copie'; }
      }
      return;
    }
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
