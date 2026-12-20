const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const video=$('video'),hero=$('.hero'),cake=$('.cake'),stage=$('.stage'),header=$('header'),menu=$('#menu')
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),portrait=matchMedia('(max-aspect-ratio:11/10)')
const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>clamp(t)**2*(3-2*clamp(t))
let freeze=reduced.matches,manual=false,pausedAway=false,progress=0,painted=-1,stamp=0,wind=0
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
function candleStop(){return stage.offsetHeight*.95}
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
 words.style.opacity=1-ease((progress-.14)/.34)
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
const paint=$('#paint'),pc=paint.getContext('2d')
const W=360,H=203,sin=Math.sin,rnd=i=>Math.abs(sin(i*234.7+1)*73456.65)%1
paint.width=W;paint.height=H
const d=pc.createImageData(W,H),pix=d.data,F=new Float32Array(W*H)
let paintReady=false
function preparePaint(){
 if(paintReady)return
 paintReady=true
 for(let col=0;col<W;col++){
 const x=col*2
 const curve=43*sin(x*.01)+19*sin(x*.008+.7)+9*sin(x*.023+3)
 for(let row=0;row<H;row++){
  const y=row*2
  let i=row*W+col,u=y+curve+sin(x*.01+y*.021)*14-x*.23,j=Math.floor(u/122),s=u-j*122,m=j%2==0?col:W-col
  F[i]=1-(u+250)/810+.06*sin(s*.048+x*.004)+.031*sin(s*.15)+.018*rnd(Math.floor(u*1.3))+.047*m/W
  let v=241+sin(u*2)+sin(u*.52)*1.5+sin(.12*u)*3+16*Math.exp(-s*.22)-29*Math.exp((s-122)*.15)+rnd(i)*7
  pix[4*i]=v+6;pix[4*i+1]=v;pix[4*i+2]=v-6
 }
}
}
if(!reduced.matches && 'requestIdleCallback' in window)requestIdleCallback(preparePaint)
// Keep the translucent train inside the opening scene. The album scrolls normally.
let fadeTimer
function transition(t){
 if(t===painted)return
 painted=t
 const still=reduced.matches
 const reveal=ease((t-.18)/.68)
 cake.style.opacity=still?reveal:1
 cake.style.visibility=t<=.18?'hidden':'visible'
 cake.style.maskImage=still||reveal===1?'none':
  `linear-gradient(171deg,transparent ${116*reveal-16}%,black ${116*reveal}%)`
 paint.hidden=still||t<=.17||t>=.88
 clearTimeout(fadeTimer)
 if(!paint.hidden){
  preparePaint()
  const f=(t-.14)*2.12-.25
  const strength=33*ease((t-.17)/.15)*ease((.88-t)/.15)
  for(let i=0;i<F.length;i++)pix[4*i+3]=strength*ease(1-Math.abs(f-F[i])/.31)
  pc.putImageData(d,0,0)
  paint.style.opacity=1
  fadeTimer=setTimeout(()=>{paint.style.opacity=0},100)
 }else paint.style.opacity=0
 hero.inert=t>.5
 cake.inert=t<=.65
 cake.style.setProperty('--progress',ease((t-.7)/.3)*100+'%')
}
// The scene stays pinned during the first wipe. Its own photo should open
// only after the wipe reaches it, and re-arm once it scrolls past the header.
const candlePhoto=cake.querySelector('img')
function syncCandleWindow(){
 const height=candlePhoto.offsetHeight
 const visible=stage.getBoundingClientRect().top+candlePhoto.offsetTop+height-header.offsetHeight
 if(progress<.52 || visible<=0){
  cake.removeAttribute('data-entered')
 }else if(progress>=.7 && visible>=height*.32 && !cake.hasAttribute('data-entered')){
  cake.setAttribute('data-entered','')
 }
}
function onScroll(){
 // Some WebViews ignore snap-stop during a high velocity fling.
 if(touchFromAbove&&scrollY>candleStop()+2){
  endSwipe()
  scrollTo({top:candleStop(),behavior:'instant'})
 }
 progress=clamp(scrollY/candleStop())
 header.style.setProperty("--backing",ease((progress-.8)/.2))
 syncCandleWindow()
 transition(progress)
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
