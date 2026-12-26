// Original procedural city theme (Web Audio). No external files or licences.
(()=>{
const Ctx=window.AudioContext||window.webkitAudioContext,root=document.querySelector('main')
if(!Ctx||!root)return
const key='nightwatch-audio'
let on=true,ctx,gain,timer,next=0,step=0
try{on=localStorage.getItem(key)!=='off'}catch{}
// Am - F - C - G, plucked arpeggio with a soft bass and a sparse flute line
const chords=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],order=[0,1,2,1,0,2,1,2]
const flute=[76,0,0,74,72,0,0,0,72,0,76,0,74,0,0,0]
const beat=.34
function note(midi,at,len,type,vol,attack){
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.type=type;o.frequency.value=440*2**((midi-69)/12)
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+attack);g.gain.exponentialRampToValueAtTime(.001,at+len)
 o.connect(g).connect(gain);o.start(at);o.stop(at+len)
}
// Tavern jig: D - G - A - D, quicker and brighter than the city theme
const jig=[[62,66,69],[55,59,62],[57,61,64],[62,66,69]],tune=[74,78,81,78,76,74,79,0,81,85,83,81,78,0,74,0]
function tavernStep(){
 const c=jig[Math.floor(step/6)%4],i=step%6,m=tune[step%16]
 if(i%3===0)note(c[0]-12,next,.4,'triangle',.35,.01)
 else c.forEach(n=>note(n,next,.18,'triangle',.07,.01))
 if(step%96>=24&&m)note(m,next,.3,'sawtooth',.05,.03)
 next+=.2;step++
}
function schedule(){
 while(next<ctx.currentTime+.6){
  if(root.className.includes('tavern')){tavernStep();continue}
  const chord=chords[Math.floor(step/8)%4],i=step%8,f=flute[Math.floor(step/2)%16]
  note(chord[order[i]]+12,next,1.1,'triangle',.22,.01)
  if(!i)note(chord[0]-12,next,beat*8,'sine',.3,.2)
  if(step%64>=32&&!(step%2)&&f)note(f,next,beat*4,'sine',.12,.15)
  next+=beat;step++
 }
}
const wanted=()=>on&&!document.hidden&&root.className!=='fight'
function update(){
 btn.hidden=root.className==='fight'
 if(!ctx)return
 const t=ctx.currentTime
 gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(wanted()?.35:0,t,.25)
 if(wanted()){
  if(ctx.state==='suspended')ctx.resume()
  if(!timer){next=t+.05;timer=setInterval(schedule,200);schedule()}
 }else if(timer){clearInterval(timer);timer=0}
}
// Browsers allow sound only after a user gesture
function unlock(){
 if(!ctx){ctx=new Ctx();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination)}
 update()
}
const btn=document.createElement('button')
btn.type='button'
btn.style.cssText='position:fixed;z-index:20;inset-inline-end:10px;top:calc(172px + env(safe-area-inset-top,0px));width:44px;height:44px;min-height:0;padding:0;margin:0;border-radius:50%;font-size:20px'
function label(){btn.textContent=on?'🔊':'🔇';btn.setAttribute('aria-label',on?'השתקת מוזיקה':'הפעלת מוזיקה')}
btn.onclick=()=>{on=!on;try{localStorage.setItem(key,on?'on':'off')}catch{}label();unlock()}
label();document.body.append(btn)
document.addEventListener('click',unlock)
document.addEventListener('visibilitychange',update)
new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['class']})
})()
