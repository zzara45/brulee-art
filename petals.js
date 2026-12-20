const petals=(()=>{
const sin=Math.sin,rnd=i=>Math.abs(sin(i*234.7+1)*73456.65)%1
const g=document.querySelector('#petals').getContext('2d')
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
return petals
})()
