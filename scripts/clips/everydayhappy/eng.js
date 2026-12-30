// tiny deterministic director: a generator script adds tweens at "now", the recorder steps frames
const M=gsap.timeline({paused:true});let T=0,W=0,G=null,DONE=false,cx=0,cy=0;
const $=s=>typeof s=='string'?document.querySelector(s):s,$$=s=>[...document.querySelectorAll(s)];
const to=(t,v,at=0)=>M.to(t,{duration:.5,ease:'power3.out',overwrite:false,...v},T+at),ft=(t,a,b,at=0)=>M.fromTo(t,a,{duration:.5,ease:'power3.out',immediateRender:false,...b},T+at),set=(t,v,at=0)=>M.set(t,v,T+at),call=(f,at=0)=>M.call(f,null,T+at);
const pos=s=>{const r=$(s).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
function move(s,d=.8,dx=0,dy=0){let p=Array.isArray(s)?s:pos(s);cx=p[0]+dx;cy=p[1]+dy;M.to('#cur',{x:cx,y:cy,duration:d,ease:'power2.inOut'},T);return d}
function tap(el){M.fromTo('#ring',{x:cx,y:cy,scale:.3,opacity:1},{scale:1.25,opacity:0,duration:.5,ease:'power2.out',immediateRender:false},T);if(el){M.to(el,{scale:.965,duration:.09},T);M.to(el,{scale:1,duration:.22,ease:'back.out(3)'},T+.09)}return .16}
function start(x,y,f){cx=x;cy=y;gsap.set('#cur',{x,y});G=f();step(0)}
function step(dt){T+=dt;M.time(T);let g=0;while(!DONE&&T>=W-1e-6&&g++<50){const r=G.next();if(r.done)DONE=true;else W+=r.value}M.time(T+1e-7);return DONE}
