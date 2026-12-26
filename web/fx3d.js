// The city tilts toward the pointer or finger.
document.addEventListener('pointermove',e=>{
 const map=document.querySelector('.map');if(!map)return
 map.style.setProperty('--ry',((e.clientX/innerWidth-.5)*9).toFixed(2)+'deg')
 map.style.setProperty('--rx',((.5-e.clientY/innerHeight)*6).toFixed(2)+'deg')
},{passive:true})
