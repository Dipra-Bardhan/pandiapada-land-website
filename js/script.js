document.getElementById('year').textContent=new Date().getFullYear();

// Capture campaign attribution without using cookies or third-party trackers.
(function(){
 const params=new URLSearchParams(window.location.search);
 const map={'utm-source':'utm_source','utm-medium':'utm_medium','utm-campaign':'utm_campaign','utm-content':'utm_content','utm-term':'utm_term'};
 Object.keys(map).forEach(function(id){const el=document.getElementById(id);if(el)el.value=(params.get(map[id])||'').slice(0,200);});
 const landing=document.getElementById('landing-page');if(landing)landing.value=window.location.href.slice(0,1000);
 const source=document.getElementById('lead-source');if(source)source.value=params.get('utm_source')?'campaign':'website';
})();


document.querySelectorAll('[data-site-visit]').forEach(function(link){link.addEventListener('click',function(){const message=document.getElementById('buyer-message');if(message&&!message.value.trim())message.value='I would like to arrange a site visit. Please let me know the available dates and times.';});});
const form=document.getElementById('land-enquiry-form'),frame=document.getElementById('enquiry-response-frame'),phone=document.getElementById('buyer-phone'),phoneE164=document.getElementById('buyer-phone-e164');
let sending=false;
phone.addEventListener('input',function(){let d=this.value.replace(/\D/g,'');if(d.length===12&&d.startsWith('91'))d=d.slice(2);this.value=d.slice(0,10);this.setCustomValidity('');phoneE164.value='';});
form.addEventListener('submit',function(e){
 const status=document.getElementById('formStatus'),button=form.querySelector('button[type="submit"]'),captcha=form.querySelector('[name="cf-turnstile-response"]')?.value||'';
 if(!captcha){e.preventDefault();status.textContent='Please complete the human verification before submitting.';return;}
 if(!/^[6-9]\d{9}$/.test(phone.value)){e.preventDefault();phone.setCustomValidity('Enter a valid 10-digit Indian mobile number.');phone.reportValidity();return;}
 phone.setCustomValidity('');phoneE164.value='+91'+phone.value;
 if(sending){e.preventDefault();return;}sending=true;status.textContent='Sending your enquiry securely…';button.disabled=true;button.textContent='Sending…';
});
window.addEventListener('message',function(event){
 if(event.source!==frame.contentWindow)return;
 const data=event.data||{};
 if(data.type!=='bardhans-lead-result')return;
 sending=false;
 const status=document.getElementById('formStatus'),button=form.querySelector('button[type="submit"]');
 button.disabled=false;button.textContent='Submit Enquiry';
 status.textContent=data.message||(data.ok?'Enquiry received.':'Submission failed. Please try again.');
 if(!data.ok&&window.turnstile)window.turnstile.reset();
 if(data.ok){
  document.getElementById('enquiry-success').hidden=false;
  document.body.style.overflow='hidden';
  form.reset();
  if(window.turnstile)window.turnstile.reset();
 }
});

const gallery=document.getElementById('property-gallery'),lightbox=document.getElementById('gallery-lightbox'),lightboxImage=document.getElementById('lightbox-image'),lightboxCaption=document.getElementById('lightbox-caption'),lightboxClose=document.getElementById('lightbox-close'),lightboxPrev=document.getElementById('lightbox-prev'),lightboxNext=document.getElementById('lightbox-next');
const galleryFigures=Array.from(gallery.querySelectorAll('figure'));
// Portal the lightbox to body so it escapes section/container clipping and spans the viewport.
document.body.appendChild(lightbox);
let activeGalleryIndex=0,touchStartX=0,touchStartY=0;
function showGalleryPhoto(index){
 activeGalleryIndex=(index+galleryFigures.length)%galleryFigures.length;
 const img=galleryFigures[activeGalleryIndex].querySelector('img');
 if(!img)return;
 lightboxImage.src=img.currentSrc||img.src;
 lightboxImage.alt=img.alt;
 lightboxCaption.textContent='Property photograph '+(activeGalleryIndex+1)+' of '+galleryFigures.length;
 lightboxPrev.disabled=galleryFigures.length<2;
 lightboxNext.disabled=galleryFigures.length<2;
}
function openGalleryPhoto(figure){
 const index=galleryFigures.indexOf(figure);
 if(index<0)return;
 showGalleryPhoto(index);
 lightbox.hidden=false;
 // Re-assert viewport geometry when opened to avoid stale layout positioning.
 lightbox.style.setProperty('position','fixed','important');
 lightbox.style.setProperty('inset','0','important');
 lightbox.style.setProperty('top','0','important');
 lightbox.style.setProperty('left','0','important');
 lightbox.style.setProperty('width','100vw','important');
 lightbox.style.setProperty('height','100dvh','important');
 document.body.style.overflow='hidden';
 lightboxClose.focus();
}
function closeGalleryPhoto(){
 lightbox.hidden=true;
 lightboxImage.removeAttribute('src');
 document.body.style.overflow='';
}
function previousGalleryPhoto(){showGalleryPhoto(activeGalleryIndex-1);}
function nextGalleryPhoto(){showGalleryPhoto(activeGalleryIndex+1);}
gallery.addEventListener('click',function(e){const figure=e.target.closest('figure');if(figure)openGalleryPhoto(figure);});
gallery.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.matches('figure')){e.preventDefault();openGalleryPhoto(e.target);}});
lightboxPrev.addEventListener('click',previousGalleryPhoto);
lightboxNext.addEventListener('click',nextGalleryPhoto);
lightboxClose.addEventListener('click',closeGalleryPhoto);
lightbox.addEventListener('click',function(e){if(e.target===lightbox)closeGalleryPhoto();});
lightbox.addEventListener('touchstart',function(e){if(e.touches.length!==1)return;touchStartX=e.touches[0].clientX;touchStartY=e.touches[0].clientY;},{passive:true});
lightbox.addEventListener('touchend',function(e){
 if(!touchStartX&&!touchStartY)return;
 const dx=e.changedTouches[0].clientX-touchStartX,dy=e.changedTouches[0].clientY-touchStartY;
 touchStartX=0;touchStartY=0;
 if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.2){if(dx<0)nextGalleryPhoto();else previousGalleryPhoto();}
},{passive:true});
document.addEventListener('keydown',function(e){
 if(lightbox.hidden)return;
 if(e.key==='Escape')closeGalleryPhoto();
 else if(e.key==='ArrowLeft')previousGalleryPhoto();
 else if(e.key==='ArrowRight')nextGalleryPhoto();
});

;

(function(){
 const launcher=document.getElementById('dip-launcher'),panel=document.getElementById('dip-window'),messages=document.getElementById('dip-messages'),form=document.getElementById('dip-form'),input=document.getElementById('dip-input');
 if(!launcher||!panel||!messages||!form||!input)return;
 function openChat(){panel.hidden=false;launcher.hidden=true;launcher.setAttribute('aria-expanded','true');input.focus();}
 function closeChat(){panel.hidden=true;launcher.hidden=false;launcher.setAttribute('aria-expanded','false');launcher.focus();}
 launcher.addEventListener('click',openChat);
 document.getElementById('dip-minimise').addEventListener('click',closeChat);
 document.getElementById('dip-close').addEventListener('click',closeChat);
 function addMessage(text,who){const node=document.createElement('div');node.className='dip-message '+who;node.textContent=text;messages.appendChild(node);messages.scrollTop=messages.scrollHeight;}
 function answer(topic){
  const replies={
   details:'The land measures 2,400 sq. ft. It is located at 6Q62+27F, Pandiapada, Khordha, Odisha 752054. The website lists the price as “Price on request.”',
   location:'The supplied location is 6Q62+27F, Pandiapada, Odisha 752054. You can open the location in Google Maps here: https://www.google.com/maps/search/?api=1&query=6Q62%2B27F%2C%20Pandiapada%2C%20Odisha%20752054',
   price:'The land price is available on request. Please use the enquiry form to contact the owner for the current price and further details.',
   photos:'You can view all six property photographs in the Photo Gallery section. I can take you there now.',
   nearby:'The website links to official Khordha district, NITI Aayog and PIB resources for regional context. It does not verify specific nearby projects or facilities. Please confirm local details independently.',
   contact:'You can contact the owner using the enquiry form. Please share your name, 10-digit Indian mobile number and address at the Enquire section.'
  };
  if(topic==='photos'){location.hash='gallery';}
  if(topic==='location'){window.open('https://www.google.com/maps/search/?api=1&query=6Q62%2B27F%2C%20Pandiapada%2C%20Odisha%20752054','_blank','noopener');}
  if(topic==='contact'||topic==='price'){location.hash='enquire';}
  addMessage(replies[topic]||'I can help with the land area, location, price enquiry, photographs or contacting the owner. Please choose one of the topics below.','bot');
 }
 document.getElementById('dip-quick').addEventListener('click',function(e){const button=e.target.closest('button[data-topic]');if(!button)return;addMessage(button.textContent.trim(),'user');answer(button.dataset.topic);});
 form.addEventListener('submit',function(e){e.preventDefault();const value=input.value.trim();if(!value)return;addMessage(value,'user');input.value='';const q=value.toLowerCase();let topic='help';
  if(/photo|picture|image|gallery/.test(q))topic='photos';
  else if(/where|location|address|map|direction|route/.test(q))topic='location';
  else if(/price|cost|rate|how much/.test(q))topic='price';
  else if(/area|size|sq|plot|land detail|property/.test(q))topic='details';
  else if(/near|project|development|facility|school|hospital|road/.test(q))topic='nearby';
  else if(/contact|phone|owner|enquir|visit|call/.test(q))topic='contact';
  if(topic==='help'){addMessage('I can answer questions using the information on this website. Try asking about the 2,400 sq. ft. land, its location, price enquiry or photographs. For anything not listed, please contact the owner through the enquiry form.','bot');}
  else answer(topic);
 });
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden)closeChat();});
})();

;

/* Keep only one Location Advantages accordion open at a time. */
(function(){
  const groups=document.querySelectorAll('.location-advantages details.location-accordion');
  groups.forEach(function(item){
    item.addEventListener('toggle',function(){
      if(!item.open)return;
      groups.forEach(function(other){if(other!==item)other.open=false;});
    });
  });
})();

/* Prefill enquiry when a buyer requests document details. */
document.querySelectorAll('[data-document-request]').forEach(function(link){
 link.addEventListener('click',function(){
  const message=document.getElementById('buyer-message');
  if(message&&!message.value.trim())message.value='I would like to know which property documents are available for review.';
 });
});

/* Add a glass-like translucent treatment to the sticky navbar after scrolling. */
(function(){
 const header=document.querySelector('header');
 if(!header)return;
 function updateHeader(){header.classList.toggle('is-scrolled',window.scrollY>24);}
 updateHeader();
 window.addEventListener('scroll',updateHeader,{passive:true});
})();


/* Responsive fixed-header hamburger navigation */
(function(){
 const nav=document.querySelector('.nav');
 const toggle=document.querySelector('.nav-toggle');
 const links=document.getElementById('site-navigation');
 if(!nav||!toggle||!links)return;
 function closeMenu(){
  nav.classList.remove('menu-open');
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-label','Open navigation menu');
 }
 toggle.addEventListener('click',function(){
  const opening=toggle.getAttribute('aria-expanded')!=='true';
  nav.classList.toggle('menu-open',opening);
  toggle.setAttribute('aria-expanded',String(opening));
  toggle.setAttribute('aria-label',opening?'Close navigation menu':'Open navigation menu');
 });
 links.addEventListener('click',function(event){
  if(event.target.closest('a'))closeMenu();
 });
 document.addEventListener('keydown',function(event){
  if(event.key==='Escape'&&nav.classList.contains('menu-open')){
   closeMenu();toggle.focus();
  }
 });
 window.addEventListener('resize',function(){
  if(window.innerWidth>950)closeMenu();
 });
 document.addEventListener('click',function(event){
  if(nav.classList.contains('menu-open')&&!nav.contains(event.target))closeMenu();
 });
})();

/* Touch and keyboard support for the buyer due-diligence flip card. */
(function(){
 const card=document.getElementById('buyer-diligence-card');
 if(!card)return;
 function toggleCard(){
  const flipped=card.classList.toggle('is-flipped');
  card.setAttribute('aria-pressed',String(flipped));
  const back=card.querySelector('.documentation-assurance-back');
  if(back)back.setAttribute('aria-hidden',String(!flipped));
 }
 card.addEventListener('click',function(event){
  if(window.matchMedia('(hover: none), (pointer: coarse)').matches){
   event.preventDefault();toggleCard();
  }
 });
 card.addEventListener('keydown',function(event){
  if(event.key==='Enter'||event.key===' '){
   event.preventDefault();toggleCard();
  }
 });
 card.addEventListener('mouseleave',function(){
  if(!window.matchMedia('(hover: none), (pointer: coarse)').matches){
   card.classList.remove('is-flipped');
   card.setAttribute('aria-pressed','false');
   const back=card.querySelector('.documentation-assurance-back');
   if(back)back.setAttribute('aria-hidden','true');
  }
 });
})();