// The tavern: rumours that follow progress, a hidden quest and a dice table.
const tav=s=>s.tav||(s.tav={heard:false,chest:false,day:'',games:0,say:'',dice:''})
function rumour(s){
 if(!s.wins.some(Boolean))return '״חדש בעיר? זאב הטחב מזנק בכל תור רביעי. מי שמרים מגן בזמן, חוזר לשתות אצלי.״'
 if(!s.forge)return '״בארי הנפח טוען שלהב לא משופר הוא סכין מטבח. והוא צודק.״'
 if(!s.bell)return '״הפעמון שותק. סבתי אמרה: קודם האש, אחריה הים, ובסוף האפר.״'
 if(!s.tav.chest)return '״הדייגים נשבעים שבלילה זורחת שמש מתחת לקרח של אגם הכפור.״ היא מציצה אל האיש בברדס.'
 return '״מאז שמצאת את התיבה, האיש בברדס מחייך. זה מדאיג אותי יותר מהזאבים.״'
}
function tavern(){
 const s=save,t=tav(s),left=t.day===new Date().toDateString()?5-t.games:5
 const stranger=!s.bell?'<p>הוא לא מרים את מבטו. ״תחזור כשהפעמון ידבר.״</p>':
  t.chest?'<p>״השמש השנייה שלך עכשיו. שמור עליה.״</p>':
  !t.heard?'<p>״שמעת את הפעמון. קודם תקשיב לתמר, ואז נדבר.״</p>':
  '<p>״מתחת לפעמון חקוקה שמש שנייה. <b>איפה היא זורחת?</b>״</p>'+['מעל הר הגחלת','מתחת לקרח באגם','בתוך המדורה'].map((x,i)=>button(x,'tva'+i)).join('')
 page('הפונדק ״הגחלת האחרונה״',`<div class="hearth" aria-hidden="true">${'<i></i>'.repeat(7)}</div>
 ${t.say?'<p class="notice" role="status">'+t.say+'</p>':''}
 <article class="box npc"><h3>🍺 תמר, המוזגת</h3><p>${t.heard?rumour(s):'״שב, התחממ. שמועה טובה באה עם כוס.״'}</p>${button('כוס סיידר ושמועה · 5 זהב','tvdrink','',s.gold<5)}</article>
 <article class="box npc"><h3>🕯️ האיש בברדס</h3>${stranger}</article>
 <article class="box npc"><h3>🎲 שולחן הקוביות</h3><p>הימור 10 זהב. סכום גבוה זוכה ב־10, תיקו מחזיר את ההימור. נותרו היום: ${left}</p><p class="dice">${t.dice}</p>${button('להטיל קוביות','tvdice','cta',left<1||s.gold<10)}</article>`)
 root.className='inner tavern';t.say=''
}
function tavernAct(k,s){
 const t=tav(s)
 if(k==='tvdrink'&&s.gold>=5){s.gold-=5;t.heard=true}
 if(k.startsWith('tva')&&s.bell&&t.heard&&!t.chest){
  if(k==='tva1'){t.chest=true;s.gold+=50;t.say='מתחת לקרח נמצאה תיבה. 50 זהב!'}
  else{t.heard=false;t.say='״לא. תקנה כוס ותקשיב טוב יותר.״'}
 }
 if(k==='tvdice'&&s.gold>=10){
  const today=new Date().toDateString()
  if(t.day!==today){t.day=today;t.games=0}
  if(t.games>=5)return
  t.games++
  const roll=()=>1+Math.floor(Math.random()*6),me=[roll(),roll()],him=[roll(),roll()],d=me[0]+me[1]-him[0]-him[1],face=a=>a.map(n=>'⚀⚁⚂⚃⚄⚅'[n-1]).join(' ')
  s.gold+=d>0?10:d<0?-10:0
  t.dice='אתם '+face(me)+'　מולכם '+face(him)+'<br><b>'+(d>0?'ניצחתם! +10':d<0?'הפסדתם · 10−':'תיקו')+'</b>'
 }
}
