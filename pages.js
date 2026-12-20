const $=s=>document.querySelector(s)
const menu=$('#menu')
menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.setAttribute('aria-expanded','false')})
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.setAttribute('aria-expanded','false')})
const modal=$('.media')
if(modal){
 const screen=$('.screen'),caption=modal.querySelector('p')
 const photos=[...document.querySelectorAll('.photos button')]
 let current=0
 function show(i){
  current=(i+photos.length)%photos.length
  const image=photos[current].firstElementChild.cloneNode()
  image.loading='eager'
  screen.replaceChildren(image)
  caption.textContent=image.alt
  if(!modal.open)modal.showModal()
 }
 photos.forEach((b,i)=>b.onclick=()=>show(i))
 document.querySelectorAll('[data-film]').forEach((b,i)=>b.onclick=()=>{
  modal.classList.add('film')
  modal.classList.toggle('vertical',i!==0)
  const frame=document.createElement('iframe'),link=document.createElement('a')
  frame.src='https://kinescope.io/embed/'+b.dataset.film+'?autoplay=1'
  frame.title=b.textContent
  frame.allow='autoplay; fullscreen; picture-in-picture; encrypted-media'
  link.href='https://kinescope.io/'+b.dataset.film
  link.target='_blank';link.rel='noopener'
  link.textContent='Открыть в Kinescope ↗'
  screen.replaceChildren(frame)
  caption.replaceChildren(link)
  modal.showModal()
 })
 $('.close').onclick=()=>modal.close()
 $('.prev').onclick=()=>show(current-1)
 $('.next').onclick=()=>show(current+1)
 modal.onclick=e=>{if(e.target===modal)modal.close()}
 modal.onclose=()=>{screen.replaceChildren();modal.className='media'}
 modal.onkeydown=e=>{
  if(modal.classList.contains('film'))return
  if(e.key==='ArrowRight')show(current+1)
  if(e.key==='ArrowLeft')show(current-1)
 }
}
if($('form')){
 const selected=new URLSearchParams(location.search).get('event')
 if([...$('select').options].some(o=>o.value===selected))$('select').value=selected
const form=$('form')
function brief(){
 return 'Здравствуйте, Брюле́! Хочу обсудить событие.\n'+[...new FormData(form)].filter(([,v])=>v.trim()).map(([k,v])=>k+' — '+v.trim()).join('\n')
}
form.onsubmit=e=>{
 e.preventDefault()
 window.open('https://wa.me/79255330128?text='+encodeURIComponent(brief()),'_blank','noopener,noreferrer')
}
$('#save').onclick=()=>{
 if(!form.reportValidity())return
 let a=document.createElement('a')
 a.download='Brulee.txt';a.href=URL.createObjectURL(new Blob(['\ufeff',brief(),'\nhttps://wa.me/79255330128'],{type:'text/plain;charset=utf-8'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let stamp=0
 function drift(now){
  if(now-stamp>42){
   petals(now/1250+8,scrollY/innerHeight+2)
   stamp=now
  }
  requestAnimationFrame(drift)
 }
 requestAnimationFrame(drift)
}
