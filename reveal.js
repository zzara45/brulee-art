// The aperture only clips the media. Its surrounding layout stays fixed.
(() => {
 const reduced = matchMedia('(prefers-reduced-motion: reduce)')
 const active = new WeakMap()
 const stills = document.querySelectorAll('.scene .relief img, figure img, #servicePhoto, .invitation img')
 const targets = '.photo, .relief img, figure img, #servicePhoto'
 const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  let order = 0
  for(const entry of entries){
   const el = entry.target
   if(!entry.isIntersecting){
    if(entry.boundingClientRect.top >= entry.rootBounds?.bottom || entry.boundingClientRect.bottom <= 0) el.removeAttribute('data-open')
    continue
   }
   if(entry.intersectionRatio < .14 || el.hasAttribute('data-open')) continue
   el.setAttribute('data-open','')
   reveal(el,Math.min(order++,3)*85)
  }
 },{threshold:[0,.14]}) : null

 // Irregular concentric strokes expand beneath the existing relief mask.
 function edge(radius,phase){
  const points=[]
  for(let i=0;i<80;i++){
   const a=i*Math.PI/40
   const r=radius*(1+.075*Math.sin(5*a+phase)+.045*Math.sin(11*a-phase)+.025*Math.cos(21*a))
   const x=r*Math.cos(a),y=r*Math.sin(a)
   points.push((50+x*1.07).toFixed(2)+'% '+(50+y-.17*x).toFixed(2)+'%')
  }
  return 'polygon('+points.join(',')+')'
 }
 const frames=[
  {clipPath:edge(8,0),scale:'.72',opacity:0},
  {clipPath:edge(28,1),scale:'.83',offset:.32,opacity:1},
  {clipPath:edge(50,2),scale:'.94',offset:.67,opacity:1},
  {clipPath:edge(98,3),scale:'1',opacity:1}
 ]
 function reveal(el,delay=0){
  if(reduced.matches || !el.animate) return
  const img=el.matches('img')?el:el.querySelector('img')
  if(!img.complete) return // the load listener starts it when the image is ready
  active.get(el)?.cancel()
  const anim=el.animate(frames,{duration:el.closest('#notes')?1330:1680,delay,fill:'backwards',easing:'cubic-bezier(.32,.08,.28,1)'})
  active.set(el,anim)
 }
 function observe(el){
  const img=el.matches('img')?el:el.querySelector('img')
  img.addEventListener('load',()=>{if(el.hasAttribute('data-open'))reveal(el)})
  if(observer){el.classList.add('aperture');observer.observe(el)}
 }
 document.querySelectorAll(targets).forEach(observe)
 // Trigger the birthday opening from scroll progress, not the sticky container's position.
 const birthday=document.querySelector('.cake')
 if(birthday){
  const img=birthday.querySelector('img')
  img.classList.add('aperture')
  function syncCake(){
   const open=birthday.hasAttribute('data-entered')
   img.toggleAttribute('data-open',open)
   if(open)reveal(img)
   else active.get(img)?.cancel()
  }
  new MutationObserver(syncCake).observe(birthday,{attributes:true,attributeFilter:['data-entered']})
  img.addEventListener('load',syncCake)
  syncCake()
 }
 // Album thumbnails are rebuilt when the selected format changes.
 const notes=document.getElementById('notes')
 if(notes)new MutationObserver(records=>{
  for(const record of records){
   for(const node of record.removedNodes)observer?.unobserve(node.querySelector('.photo'))
   for(const node of record.addedNodes)observe(node.querySelector('.photo'))
  }
 }).observe(notes,{childList:true})
 const preview=document.createElement('dialog')
 preview.className='enlarged'
 preview.setAttribute('aria-label','Просмотр фотографии')
 preview.innerHTML='<img alt=""><button class="close" aria-label="Закрыть">×</button>'
 const large=preview.querySelector('img')
 preview.onclick=e=>{if(e.target!==large)preview.close()}
 if(stills.length)document.body.append(preview)
 for(const img of stills){
  const link=img.closest('a')
  if(link)continue
  img.tabIndex=0
  img.setAttribute('role','button')
  img.setAttribute('aria-haspopup','dialog')
  img.onclick=()=>{
   large.src=img.currentSrc||img.src
   large.alt=img.alt
   preview.showModal()
  }
  img.onkeydown=e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click()}
  }
 }
})()
