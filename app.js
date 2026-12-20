const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const video=$('video'),hero=$('.hero'),cake=$('.cake'),home=$('#home'),stage=$('.stage'),header=$('header'),menu=$('#menu')
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),portrait=matchMedia('(max-aspect-ratio:11/10)')
const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>clamp(t)**2*(3-2*clamp(t))
let freeze=reduced.matches,manual=false,pausedAway=false,progress=0,painted=-1,stamp=0,wind=0
function controls(){
 $('#pause').textContent=video.ended?'Повторить':freeze||video.paused?'Смотреть':'Пауза'
}
function play(){
 freeze=false
 video.play().catch(()=>{manual=true;freeze=true;controls();intro()})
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
if(!freeze)setTimeout(()=>{if(!manual&&progress<.9)play();else pausedAway=true},1800)
controls()
function closeNav(){menu.setAttribute('aria-expanded','false')}
menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNav()})
document.addEventListener('click',e=>{if(!header.contains(e.target))closeNav()})
function jump(id){
 const y=id==='#events'?stage.offsetHeight*1.1:id==='#home'?0:id==='#album'?home.offsetHeight-stage.offsetHeight:$(id).getBoundingClientRect().top+scrollY-header.offsetHeight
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
const W=720,H=405,sin=Math.sin,rnd=i=>Math.abs(sin(i*234.7+1)*73456.65)%1
paint.width=W;paint.height=H
const d=pc.createImageData(W,H),pix=d.data,F=new Float32Array(W*H)
for(let x=0;x<W;x++){
 const curve=43*sin(x*.01)+19*sin(x*.008+.7)+9*sin(x*.023+3)
 for(let y=0;y<H;y++){
  let i=y*W+x,u=y+curve+sin(x*.01+y*.021)*14-x*.23,j=Math.floor(u/122),s=u-j*122,m=j%2==0?x:W-x
  F[i]=1-(u+250)/810+.06*sin(s*.048+x*.004)+.031*sin(s*.15)+.018*rnd(Math.floor(u*1.3))+.047*m/W
  let v=241+sin(u*2)+sin(u*.52)*1.5+sin(.12*u)*3+16*Math.exp(-s*.22)-29*Math.exp((s-122)*.15)+rnd(i)*7
  pix[4*i]=v+6;pix[4*i+1]=v;pix[4*i+2]=v-6
 }
}
function transition(t){
 if(t===painted)return
 painted=t
 progress=t
 const next=t>1
 if(next)t-=1
 let f=(t-.14)*2.12-.25
 const spread=$('#album')
 const target=next?spread:cake
 if(next)cake.style.clipPath='none'
 else spread.style.clipPath='inset(100% 0 0)'
 if(reduced.matches){target.style.opacity=ease((t-.3)*2);if(next)cake.style.opacity=1;spread.style.clipPath=next?'none':'inset(100% 0 0)'}
 else{
  let path=[]
  for(let i=0;i<=80;i++){
   let x=i/80
   path.push((x*100)+'% '+(100*(1.015-f+.203*x+.057*sin(x*7.2)+.04*sin(x*5.76+.7)))+'%')
  }
  target.style.clipPath=f>=1.45?'none':'polygon(0 100%,'+path.join(',')+',100% 100%)'
  paint.hidden=t<.115||t>.94
  if(!paint.hidden){
   for(let i=0;i<F.length;i++)pix[4*i+3]=255*clamp((.36-Math.abs(f-F[i]))*17)*clamp((t-.115)*12)*clamp((.94-t)*14)
   pc.putImageData(d,0,0)
  }
 }
 cake.style.visibility=t>.14||next?'visible':'hidden'
 hero.inert=progress>.5;cake.inert=progress<=.65||progress>1.5;spread.inert=progress<1.8
 cake.style.setProperty('--progress',ease((progress-.7)/.3)*100+'%')
}
document.body.append(paint)
function onScroll(){
 const travel=home.offsetHeight-stage.offsetHeight
 progress=2*clamp(scrollY/travel)
 $('#album').style.transform='translateY('+Math.min(0,scrollY-travel)+'px)'
 transition(progress)
 if(progress>.9&&!video.paused){video.pause();pausedAway=true}
 else if(progress<.8&&pausedAway&&!manual){pausedAway=false;play()}
 intro()
}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll)
onScroll()
const g=$('#petals').getContext('2d')
function resizePetals(){
 g.canvas.width=Math.min(1680,innerWidth*1.35);g.canvas.height=Math.round(g.canvas.width*innerHeight/innerWidth)
}
resizePetals();addEventListener('resize',resizePetals)
function petals(time,depth){
 let now=time+.64*depth;let W=g.canvas.width,H=g.canvas.height;g.clearRect(0,0,W,H)
 const fade=Math.min(1,Math.max(0,(time-8)/2))
 if(!fade)return
 for(let j=1;j<=33;j++){
 let n=rnd(j+1),z=.5+n*.93,t=now*(.55+.52*z)+j*5
 let x=W*rnd(j*17)+66*Math.sin(.53*t)+45*Math.sin(.25*t),y=((H+180)*rnd(j*5)+now*(41+z*28))%(H+180)-90
 if(y< -55||y>H+55)continue
 let a=fade*(.46+.43*n)
 if(depth<.1&&x<765&&x>180&&y<420)a*=.1
 if(depth<.1&&x>790&&y<470)a*=.19
 if(depth>.65&&depth<1.53&&((x<445&&y<600)||(x>569&&y<345)))a*=.14
 if(depth>1.82&&((x>990)||(x<910&&y<135)||(x<703&&y<410)))a*=.17
 g.save();g.globalAlpha=a*.85;g.translate(x,y);g.rotate(t*.68+.51*Math.sin(t));g.scale(z*(.66+.23*Math.cos(j)),z*(.6+.38*sin(t*1.46)))
 let c=g.createLinearGradient(-18,-5,18,6)
 c.addColorStop(0,'#c89487');c.addColorStop(.24,'#edc0b5');c.addColorStop(.7,'#fff6ee');c.addColorStop(1,'#fffcf8')
 g.shadowColor='#853a293d';g.shadowBlur=6;g.shadowOffsetY=3
 g.fillStyle=c;g.beginPath();g.moveTo(-17,5);g.bezierCurveTo(-13,-3,-9,-18,5,-11);g.bezierCurveTo(22,-12,22,6,9,10);g.quadraticCurveTo(-1,15,-17,5);g.fill()
 g.shadowColor='transparent';g.beginPath();g.moveTo(-16,5);g.quadraticCurveTo(-3,6,12,-6);g.quadraticCurveTo(2,8,-16,5);g.fillStyle='#fffc';g.fill();g.restore()
 }
}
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
 el.src='assets/'+file+'.webp';el.alt=label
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
 if(!reduced.matches)$('.spread').animate([{opacity:.32,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:540})
}
tabs.forEach((b,i)=>b.onclick=()=>choose(i))
choose(1)
$('#mainPic').onclick=()=>openPic(0)
$('.close').onclick=()=>dialog.close()
$('.next').onclick=()=>openPic(slide+1)
$('.prev').onclick=()=>openPic(slide-1)
dialog.onclose=()=>scrollTo(0,Math.max(home.offsetHeight-stage.offsetHeight,Number(dialog.dataset.y)))
dialog.onkeydown=e=>{if(e.key==='ArrowRight')openPic(slide+1);if(e.key==='ArrowLeft')openPic(slide-1)}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
all('#services details').forEach(el=>el.ontoggle=()=>{
 if(!el.open)return
 all('#services details').forEach(other=>{if(other!==el)other.open=false})
 const pic=$('#servicePhoto')
 pic.src='assets/'+el.dataset.image+'.webp';pic.alt=el.querySelector('summary').textContent
 if(!reduced.matches)pic.animate([{opacity:.45},{opacity:1}],{duration:600})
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
