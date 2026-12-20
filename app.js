const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const video=$('video'),hero=$('.hero'),cake=$('.cake'),stage=$('.stage'),header=$('header'),menu=$('#menu')
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),portrait=matchMedia('(max-aspect-ratio:11/10)')
const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>clamp(t)**2*(3-2*clamp(t))
let freeze=reduced.matches,manual=false,pausedAway=false,progress=0,stamp=0,wind=0
function controls(){
 $('#pause').textContent=video.ended?'Повторить':freeze||video.paused?'Смотреть':'Пауза'
}
function play(){
 freeze=false
 video.play().catch(error=>{if(error.name==='AbortError')return;manual=true;freeze=true;controls();intro()})
}
$('#pause').onclick=()=>{
 if(video.ended){
   start=performance.now();video.currentTime=0;manual=false;intro()
   setTimeout(()=>{if(!manual&&progress<.9)play();else pausedAway=true},1800)
 }
 else if(video.paused){manual=false;play()}
 else{manual=true;video.pause()}
 controls()
}
video.onseeked=()=>intro()
video.onplaying=video.onpause=controls
video.onended=()=>{controls();intro()}
let start=performance.now()
const canvasTexture=new Image()
canvasTexture.src='assets/canvas.webp'
canvasTexture.decode().catch(()=>{}).then(()=>hero.classList.add('textured'))
const cover=new Image()
cover.src=video.poster
cover.decode().catch(()=>{}).then(()=>hero.classList.add('painted'))
video.addEventListener('playing',()=>hero.classList.add('painted'),{once:true})
// Give the poster and logo priority over downloading the film.
if(!freeze)setTimeout(()=>{
 if(manual||progress>=.9){pausedAway=true;return}
 play()
},1800)
controls()
function closeNav(){menu.setAttribute('aria-expanded','false')}
menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNav()})
document.addEventListener('click',e=>{if(!header.contains(e.target))closeNav()})
// Only the gesture that approaches the candles from above should pause here.
function candleStop(){return stage.offsetHeight}
let lastWheel=-Infinity,landingUntil=0,touchFromAbove=false
function endSwipe(){
 touchFromAbove=false
 document.documentElement.classList.remove('candle-swipe')
}
addEventListener('wheel',e=>{
 if(touchFromAbove)endSwipe()
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.deltaY<=0||Math.abs(e.deltaX)>e.deltaY||
    menu.getAttribute('aria-expanded')==='true'||document.querySelector('dialog[open]')){
  landingUntil=0
  return
 }
 const now=performance.now()
 if(now-lastWheel>160)landingUntil=0
 lastWheel=now
 const stop=candleStop()
 if(now<landingUntil){
  if(e.cancelable)e.preventDefault()
  return
 }
 if(scrollY>=stop-1)return
 const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
 if(scrollY+pixels<stop*.78||!e.cancelable)return
 e.preventDefault()
 landingUntil=now+1650
 jump('#events')
},{passive:false})
addEventListener('touchstart',e=>{
 landingUntil=0
 touchFromAbove=e.touches.length===1&&scrollY<candleStop()-2&&menu.getAttribute('aria-expanded')!=='true'&&!document.querySelector('dialog[open]')
 document.documentElement.classList.toggle('candle-swipe',touchFromAbove)
},{passive:true})
addEventListener('touchcancel',endSwipe,{passive:true})
addEventListener('scrollend',endSwipe)
function jump(id){
 endSwipe()
 const y=id==='#events'?candleStop():id==='#home'?0:id==='#album'?$('#fold').getBoundingClientRect().top+scrollY:$(id).getBoundingClientRect().top+scrollY-header.offsetHeight
 scrollTo({top:y,behavior:reduced.matches?'instant':'smooth'})
}
all('a[href^="#"]').forEach(a=>a.onclick=e=>{
 e.preventDefault();closeNav()
 if(a.dataset.format)$('select').value=a.dataset.format
 jump(a.hash)
})
const mark=$('.brand'),words=$('.words')
function intro(){
 const T=video.currentTime,M=portrait.matches
 const z=freeze||video.error?1:Math.max(ease((performance.now()-start-1250)/1840),ease(progress*8))
 const w=document.documentElement.clientWidth,h=stage.offsetHeight
 const small=Math.min(w<396?89:170,Math.max(105,w*.1))
 const big=M?Math.min(w*.8,h*.51):Math.min(w*.47,h*.92)
 const travel=(x,y)=>x+(y-x)*z
 mark.style.width=travel(big,small)+'px'
 mark.style.left=travel(w*.5,w*.04+small*.5)+'px'
 mark.style.top=(travel(h*.46,header.offsetHeight*.49)-Math.sin(z*Math.PI)*h*.07)+'px'
 document.body.classList.toggle('intro',z<.99)
 header.inert=z<.99
 hero.style.setProperty('--intro',1-ease(z*2.6))
 // The return follows the same frames, so the portrait crop tracks her both ways.
 const frameTime=Math.min(T,502/24-T)
 const u=ease((frameTime-5.62)/3.35)
 video.style.objectPosition=(M?91-51*u:74-36*u)+'% top'
 const finish=freeze||video.error?1:ease((T-15.6)/3.55)
 const side=M?50:22+56*u
 const y=M?76-13*finish:51+24*Math.sin(Math.PI*u)**2
 words.style.left=travel(50,side+(50-side)*finish)+'%'
 words.style.top=travel(h*.46+big*.235,h*y/100)+'px'
 words.style.setProperty('--move',z)
 words.style.setProperty('--end',finish)
 words.style.setProperty('--show',freeze||video.error?1:ease((T-.96)/1.32))
 words.style.opacity=1-ease((progress-.32)/.32)
 $('.foot').style.opacity=1-ease(progress/.16)
}
const lines=[
 'Свадьба, в которой узнают вас двоих',
 'День рождения за одним длинным столом',
 'Ужин с теми, кого давно не видели',
 'Годовщина в месте вашей первой встречи'
]
const typed=$('.typing')
let phrase=0,count=0,back=false
function typeLine(){
 if(reduced.matches){typed.textContent=lines[0];return}
 if((video.currentTime<17.5&&!freeze&&!video.error)||progress>.45||document.hidden){
   setTimeout(typeLine,300);return
 }
 const line=lines[phrase]
 count+=back?-1:1
 typed.textContent=line.slice(0,count)
 let wait=back?33:77
 if(count===line.length){back=true;wait=2550}
 if(count===0){back=false;phrase=(phrase+1)%lines.length;wait=340}
 setTimeout(typeLine,wait)
}
typeLine()
// Follow the photo in document flow, including when returning from the album.
const candlePhoto=cake.querySelector('img')
function syncCandleWindow(){
 const height=candlePhoto.offsetHeight
 const visible=cake.getBoundingClientRect().top+candlePhoto.offsetTop+height-header.offsetHeight
 if(progress<.12 || visible<=0){
  cake.removeAttribute('data-entered')
 }else if(progress>=.32 && visible>=height*.32 && !cake.hasAttribute('data-entered')){
  cake.setAttribute('data-entered','')
 }
}
function onScroll(){
 progress=clamp(scrollY/candleStop())
 header.style.setProperty("--backing",ease((progress-.8)/.2))
 syncCandleWindow()
 hero.inert=progress>=.98
 cake.inert=progress<.25
 cake.style.setProperty('--progress',ease((progress-.7)/.3)*100+'%')
 if(progress>.9&&!video.paused){video.pause();pausedAway=true}
 else if(progress<.8&&pausedAway&&!manual){pausedAway=false;play()}
 intro()
}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll)
onScroll()
function animate(now){
 if(!stamp)stamp=now
 if(now-stamp>=30){
  if(progress<.95&&(!video.paused||document.body.classList.contains('intro')||performance.now()-start<3250))intro()
  if(!reduced.matches&&(video.currentTime>8||scrollY>35)){
   wind+=Math.min(.08,(now-stamp)/1000)
   petals(wind+8,scrollY/stage.offsetHeight)
  }
  stamp=now
 }
 requestAnimationFrame(animate)
}
requestAnimationFrame(animate)
const collections=[
 {name:'Свадьба',images:[
 ['dance','Первый танец'],['letter','Приглашение','Бумага с тиснением и шёлковая лента'],['rings','Кольца','Тёплый блеск на тонкой вуали'],['table','Ужин','Свет свечей и драпировки над столом']]},
 {name:'День рождения',images:[
 ['album','Вечер на веранде'],['album','Цветы','Пионы в оттенках пудры'],['album','Сервировка','Хрусталь и шёлк'],['album','Торт','Свечи для желания']]},
 {name:'Частный ужин',images:[
 ['family','В кругу близких'],['salon','Площадка','Камерный зал с роялем'],['piano','Музыка','Живое выступление для гостей'],['celebration','Десерт','Шоколадный торт и серебряные акценты']]}
]
const dialog=$('dialog'),tabs=all('.tabs button')
let current,slide
function setPhoto(el,i){
 const [file,label]=current.images[i]
 const url='assets/'+file+'.webp'
 if(file==='album'&&!$('#album').classList.contains('ready')&&!el.closest('dialog')){
  el.dataset.pending=url
 }else{
  delete el.dataset.pending
  el.src=url
 }
 el.alt=label
 el.parentElement.dataset.crop=file==='album'?i:''
}
function openPic(i){
 slide=(i+4)%4
 const [file,title,desc]=current.images[slide]
 setPhoto($('dialog img'),slide)
 $('dialog p').textContent=desc?title+' · '+desc:title
 if(!dialog.open){dialog.dataset.y=scrollY;dialog.showModal()}
}
function choose(index){
 current=collections[index]
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
 $('#albumTitle').textContent=current.name
 $('.albumAsk').dataset.format=current.name
 setPhoto($('#mainPic img'),0)
 $('#notes').replaceChildren()
 current.images.slice(1).forEach(([,title,desc],j)=>{
  const div=document.createElement('div')
  div.innerHTML='<button class="photo"><img alt=""></button><p><em>'+title+'</em>'+desc+'</p>'
  setPhoto(div.querySelector('img'),j+1)
  div.querySelector('button').onclick=()=>openPic(j+1)
  $('#notes').append(div)
 })
}
tabs.forEach((b,i)=>b.onclick=()=>choose(i))
choose(1)
function loadAlbum(){
 const album=$('#album')
 album.classList.add('ready')
 album.querySelectorAll('img[data-pending]').forEach(img=>{
  img.src=img.dataset.pending
  delete img.dataset.pending
 })
}
// Warm the album after playback starts or as soon as the visitor scrolls.
video.addEventListener('playing',loadAlbum,{once:true})
if('IntersectionObserver' in window){
 const upcoming=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting){loadAlbum();upcoming.disconnect()}
 },{rootMargin:'0px 0px '+Math.round(innerHeight*.95)+'px'})
 upcoming.observe($('#album'))
}else loadAlbum()
$('#mainPic').onclick=()=>openPic(0)
$('.close').onclick=()=>dialog.close()
$('.next').onclick=()=>openPic(slide+1)
$('.prev').onclick=()=>openPic(slide-1)
dialog.onclose=()=>scrollTo(0,Number(dialog.dataset.y))
dialog.onkeydown=e=>{if(e.key==='ArrowRight')openPic(slide+1);if(e.key==='ArrowLeft')openPic(slide-1)}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
all('#services details').forEach(el=>el.ontoggle=()=>{
 if(!el.open)return
 all('#services details').forEach(other=>{if(other!==el)other.open=false})
 const pic=$('#servicePhoto')
 pic.src='assets/'+el.dataset.image+'.webp';pic.alt=el.querySelector('summary').textContent
})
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
