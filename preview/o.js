/* Shared by the four redesign options: Staten Island clock and a soft pointer drift (sets --mx / --my on the hero). */
(function(){
var d=document;
function tick(){var t='';try{t=new Date().toLocaleTimeString('en-US',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}catch(e){}
  [].forEach.call(d.querySelectorAll('[data-clock]'),function(e){e.textContent=t})}
tick();setInterval(tick,15000);
var hero=d.querySelector('.hero');
if(hero&&matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  var tx=0,ty=0,x=0,y=0,raf=0;
  function step(){x+=(tx-x)*.07;y+=(ty-y)*.07;hero.style.setProperty('--mx',x.toFixed(3));hero.style.setProperty('--my',y.toFixed(3));
    raf=(Math.abs(tx-x)+Math.abs(ty-y)>.003)?requestAnimationFrame(step):0}
  addEventListener('pointermove',function(e){tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;if(!raf)raf=requestAnimationFrame(step)},{passive:true});
}
})();
