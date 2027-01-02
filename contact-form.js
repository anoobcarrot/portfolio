/* The contact form is independent of the rest of the portfolio. */
(() => {
  'use strict';
  const form=document.getElementById('portfolio-contact-form');
  if(!form)return;
  const category=document.getElementById('contact-subject');
  const custom=document.getElementById('contact-other-subject');
  const other=document.getElementById('contact-other-wrap');
  const submit=document.getElementById('contact-submit');
  const status=document.getElementById('contact-send-status');
  const fallback=document.getElementById('contact-fallback');
  const draftLink=document.getElementById('contact-email-draft');
  const gmailDraft=document.getElementById('contact-gmail-draft');
  const directEmail=document.getElementById('contact-direct-email');
  let pending=false,lastBody='',requestId='',draftBody='';
  function syncOther(){
    const show=category.value==='Other';
    other.hidden=!show;custom.disabled=!show;custom.required=show;
    if(!show)custom.value='';
  }
  category.addEventListener('change',syncOther);
  form.addEventListener('reset',()=>{requestAnimationFrame(()=>{syncOther();refreshDraft();});fallback.hidden=true;status.hidden=true;lastBody='';requestId='';});
  syncOther();submit.disabled=false;
  function showStatus(message,state=''){
    status.textContent=message;status.dataset.state=state;status.hidden=!message;
  }
  function newId(){
    return crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('');
  }
  function readContactData(){
    // Read the actual controls so draft links stay current even during a send.
    const get=id=>(document.getElementById(id).value||'').trim();
    return {
      name:get('contact-name'),email:get('contact-email'),message:get('contact-message'),
      subject_category:category.value.trim(),custom_subject:category.value==='Other'?custom.value.trim():'',
      website:get('contact-website')
    };
  }
  function updateDraft(data){
    const subject=(data.subject_category==='Other'?data.custom_subject:data.subject_category)||'Portfolio enquiry';
    const recipient='leylaflachs@gmail.com';
    draftBody='Name: '+data.name+'\nEmail: '+data.email+'\nSubject: '+subject+'\n\n'+data.message;
    // Native email apps expect CRLF line endings in the mailto body. Encode
    // values independently; ampersands, accents and line breaks stay content.
    const mailBody=draftBody.replace(/\r\n|\r|\n/g,'\r\n');
    draftLink.href='mailto:'+recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(mailBody);
    const gmail=new URL('https://mail.google.com/mail/');
    for(const [key,value] of Object.entries({view:'cm',fs:'1',to:recipient,su:subject,body:draftBody}))gmail.searchParams.set(key,value);
    gmailDraft.href=gmail.href;
    directEmail.href=gmail.href;
  }
  function refreshDraft(){updateDraft(readContactData());}
  // Real links, refreshed immediately on input and before navigation, so the
  // user gesture can open the email app (or Gmail) without a popup timer.
  form.addEventListener('input',refreshDraft);
  form.addEventListener('change',refreshDraft);
  for(const link of [draftLink,gmailDraft,directEmail])link.addEventListener('click',refreshDraft);
  refreshDraft();
  document.getElementById('contact-copy-message').addEventListener('click',async()=>{
    refreshDraft();
    try{
      await navigator.clipboard.writeText(draftBody);
      showStatus('Copied your message. You can paste it into an email.','');
    }catch{
      showStatus('Copy was unavailable. Your typed message is still in the form.','error');
    }
  });
  async function getEndpoint(){
    if(!/^https?:$/.test(location.protocol))throw new Error('Open the published portfolio to send a message.');
    const configResponse=await fetch(new URL('contact-config.json',document.baseURI),{cache:'no-store'});
    if(!configResponse.ok)throw new Error('Online messaging has not been connected yet.');
    const config=await configResponse.json();
    const url=typeof config.endpoint==='string'?config.endpoint.trim():'';
    if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url))throw new Error('Online messaging has not been connected yet.');
    return url;
  }
  // A standard form-encoded request avoids a cross-origin JSON preflight.
  async function sendJson(endpoint,data){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
    try{
      const response=await fetch(endpoint,{method:'POST',body:new URLSearchParams(data),redirect:'follow',credentials:'omit',signal:controller.signal});
      if(!response.ok)throw new Error('Contact server returned '+response.status);
      const result=await response.json();
      if(result?.type!=='portfolio-contact-result'||result.requestId!==data.requestId||typeof result.ok!=='boolean')throw new Error('Could not verify the reply.');
      return result;
    }finally{clearTimeout(timer);}
  }
  // Apps Script can redirect its response. If a browser blocks reading that
  // response, a same-ID form POST to a hidden frame is safe to retry. The
  // Apps Script acknowledges the write with a nonce-matched postMessage.
  function sendFrame(endpoint,data){
    return new Promise((resolve,reject)=>{
      const frame=document.createElement('iframe'),transport=document.createElement('form');
      const frameName='portfolio-contact-'+newId();
      frame.name=frameName;frame.title='Contact form response';frame.hidden=true;frame.style.display='none';
      transport.action=endpoint;transport.method='POST';transport.target=frameName;transport.hidden=true;
      const fields={...data,responseMode:'frame',replyOrigin:location.origin};
      for(const [name,value] of Object.entries(fields)){
        const input=document.createElement('input');input.type='hidden';input.name=name;input.value=value;transport.append(input);
      }
      const cleanup=()=>{clearTimeout(timer);window.removeEventListener('message',receive);transport.remove();frame.remove();};
      const receive=event=>{
        let origin;try{origin=new URL(event.origin)}catch{return;}
        if(origin.protocol!=='https:'||!(origin.hostname==='script.google.com'||origin.hostname==='script.googleusercontent.com'||origin.hostname.endsWith('.googleusercontent.com')))return;
        const result=event.data;
        if(result?.type!=='portfolio-contact-result'||result.requestId!==data.requestId||typeof result.ok!=='boolean')return;
        cleanup();resolve(result);
      };
      const timer=setTimeout(()=>{cleanup();reject(new Error('We could not confirm delivery.'));},20000);
      window.addEventListener('message',receive);
      document.body.append(frame,transport);HTMLFormElement.prototype.submit.call(transport);
    });
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(pending||!form.reportValidity())return;
    const data=readContactData();
    if(!data.name||!data.message||!data.subject_category||(data.subject_category==='Other'&&!data.custom_subject)){
      showStatus('Please fill in the name, subject and message.','error');return;
    }
    updateDraft(data);
    const body=JSON.stringify(data);
    if(body!==lastBody||!requestId){requestId=newId();lastBody=body;}
    data.requestId=requestId;
    pending=true;submit.disabled=true;form.setAttribute('aria-busy','true');fallback.hidden=true;
    showStatus('Sending your message…','pending');
    const controls=[...form.querySelectorAll('input,select,textarea')].filter(x=>!x.disabled);
    controls.forEach(x=>x.disabled=true);
    let sent=false;
    try{
      const endpoint=await getEndpoint();
      let result;
      try{result=await sendJson(endpoint,data)}catch{result=await sendFrame(endpoint,data)}
      if(!result.ok)throw new Error(result.message||'The message could not be saved.');
      sent=true;form.reset();showStatus('');
      // Success means the Google Sheet acknowledged a durable stored row.
      window.dispatchEvent(new CustomEvent('portfolio-contact-stored'));
    }catch(error){
      showStatus(error?.message||'We could not confirm delivery. Please try again.','error');
      fallback.hidden=false;
    }finally{
      controls.forEach(x=>x.disabled=false);pending=false;submit.disabled=false;form.removeAttribute('aria-busy');syncOther();
      if(sent){lastBody='';requestId='';}
    }
  });
})();
