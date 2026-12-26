const button=(text,cmd,css='',disabled=false)=>`<button class="${css}" data-do="${cmd}" ${disabled?'disabled':''}>${text}</button>`
function persist(){try{localStorage.setItem(key,JSON.stringify(save))}catch{local=false}}
function show(cls,html){root.className=cls;root.innerHTML=html+(local?'':'<small>שמירה אינה זמינה בדפדפן הזה</small>');window.scrollTo(0,0)}
function home(){
show('home',`<div class="brand"><svg class="crest" viewBox="0 0 80 80" fill="none" stroke="#ffdb8c" stroke-width="2"><path d="M40 2L73 40 40 78 7 40Z M40 12V30M40 50V68M16 40H30M50 40H64"/><path fill="#ffe4a7" d="M40 20Q52 37 52 44A12 12 0 0 1 28 44Q28 38 35 30L37 42Z"/></svg><h1>NIGHTWATCH</h1><b>משמר הגחלת</b></div>
<footer><p>הלילה מישהו בעיר ישכח את שמך.</p>${button(save?'המשך המסע  ‹':'פתחו את השער  ‹',save?'resume':'pick','cta')}
${save?button('התחלת מסע חדש','new','plain'):'<p class="soft">כניסה כאורח · ההתקדמות נשמרת בדפדפן הזה</p>'}
<div class="tag">NIGHTWATCH  ·  0.2</div></footer>${Array.from({length:16},(_,i)=>`<span aria-hidden="true" class="spark" style="left:calc(50% + ${i*17-128}px);bottom:${22+i%6*4}%;animation-delay:-${i*.73}s">·</span>`).join('')}`)}
const root=document.querySelector('main'),key='nightwatch-v2'
let save,id=0,sex=1,local=true,busy=false,zone=0,foe=0,notes=[],msg=''
function fresh(id,sex){return {id,sex,xp:0,gold:40,pots:1,forge:0,wins:[0,0,0,0,0,0],choice:null,talent:null}}
try{
 save=JSON.parse(localStorage.getItem(key))
 const old=JSON.parse(localStorage.getItem('nightwatch-v1'))
 if(!save&&old&&heroes[old.id]){
 save={...fresh(old.id,+!old.id),choice:old.choice??null,xp:old.done?200:old.choice!=null||old.b?.enemy===0?100:0,forge:old.equip?1:0,legacy:true}
 persist()
 }
}catch{local=false}
const art=(i,enemy=false)=>`<span aria-hidden="true" class="sprite ${enemy?'monster':''}" style="--x:${i%3*50}%;--y:${Math.floor(i/3)*100}%"></span>`
const title=()=>names[save.sex][save.id]
const ability=['הטכניקה מסמנת את האויב. המכה הבאה חזקה ב־45%.','הטכניקה מנפצת מגן ובונה מחסום של 3 חיים.','טכניקה מיד אחרי חסימה מוצלחת גורמת 280% במקום 210%.']
const intro=[
 'בספרייה המוצפת ילדה מקריאה את המילים שעוד לא אמרת. היא עוצרת בעמוד האחרון. ״אם אצא מכאן, מי יכתוב את המחר?״',
 'בהלוויה של אחיך נשמעות שלוש נקישות מתוך הפעמון. זה הקוד הסודי שלכם. ראש המשמר מגיש לך מסמר אחרון. ״הבטחת לו.״',
 'בכיכר מתנשא פסל לזכרך. התאריך הוא מחר. סהר שולחת יד. ״כבר הרגת אותי פעמיים. הפעם יש לנו הזדמנות לעצור את זה.״']
function pick(){
 let h=heroes[id]
 root.style.setProperty('--ink',h.col)
 show('choose',`<header>${button('→ לשער','home','plain')}<b>בריאת דמות</b></header>
 <div class="row sexes">${['זכר','נקבה'].map((x,i)=>button(x,'sex'+i,i===sex?'on':'')).join('')}</div>
 <div class="portrait">${art(id+sex*3)}</div>
 <div class="row">${names[sex].map((g,i)=>button(g,'id'+i,i===id?'on':'')).join('')}</div>
 <h2>${skills[id]}</h2><b>${h.hp} חיים · ${h.a} התקפה</b><p>${ability[id]}</p>
 <small>${['מעט חיים. כדאי לשמור על תזמון ההגנה.','עמידות גבוהה, מכה רגילה חלשה יותר.','מכת נגד חזקה שדורשת ניהול מוקד.'][id]}</small>
 ${button('כניסה לתל־פעמון','start','cta')}<small>ניתן להחליף מראה בעיר ללא עלות</small>`)
}
const svg=body=>`<svg viewBox="0 0 32 32" aria-hidden="true" class="ico">${body}</svg>`
const coin=(c1,c2,mark)=>svg(`<circle cx="16" cy="16" r="14" fill="${c2}"/><circle cx="16" cy="15" r="11" fill="${c1}" stroke="#fff8" stroke-width="1.5"/><path d="${mark}" fill="${c2}"/>`)
const icons={
 gold:coin('#ffd34d','#a86a10','M16 7l2.4 5.4 5.6.6-4.2 3.8 1.2 5.7-5-3-5 3 1.2-5.7L8 13l5.6-.6z'),
 silver:coin('#e3ebf5','#6c7a91','M18 7a8 8 0 1 0 5 13 7 7 0 0 1-5-13z'),
 gem:svg('<path d="M8 4h16l6 9-14 16L2 13z" fill="#38c6f4"/><path d="M8 4l3 9H2zM24 4l-3 9h9zM11 13h10l-5 16z" fill="#a9ecff"/><path d="M8 4h16l-3 9H11z" fill="#6fdcff"/>'),
 potion:svg('<path d="M12 3h8v3h-1v6a10 10 0 1 1-6 0V6h-1z" fill="#cfe8ff55" stroke="#cfe8ff"/><path d="M8 19h16a8 8 0 0 1-16 0z" fill="#ff4f6d"/>'),
 loot:svg('<path d="M11 9L9 3h14l-2 6c7 4 9 20 0 20H11C2 29 4 13 11 9z" fill="#b9773a"/><path d="M10 10h12" stroke="#ffd34d" stroke-width="3"/>')}
function hud(){
const gems=save.wins.slice(3).filter(Boolean).length,loot=save.wins.reduce((a,b)=>a+b,0)
const chip=(icon,value,label,cmd)=>`<button class="res" data-do="${cmd}" aria-label="${label} ${value}"><i aria-hidden="true">${icon}</i><b>${value}</b><small>${label}</small></button>`
return `<header class="hud"><div class="hudtop"><button class="avatar" data-do="profile">${art(save.id+3*save.sex)}<span>${title()}<small>דרגה ${rank(save)}</small><em class="xp"><u style="width:${rank(save)<6?save.xp%100:100}%"></u></em></span></button>${button('שער','home','plain')}</div>
<div class="wallet">${chip(icons.gold,save.gold,'זהב','market')+chip(icons.silver,save.silver||0,'כסף','market')+chip(icons.gem,gems,'יהלומים','quests')+chip(icons.potion,save.pots,'שיקויים','market')+chip(icons.loot,loot,'שלל','bag')}</div></header>`}
const places=[['מגדל הסודות','story'],['שער הציד','map'],['מגדל הפעמון','bells'],['שוק הלילה','market'],['נפחייה','smith'],['מדורה','camp'],['הפונדק','tavern']]
function town(){
 let hint=save.legacy?'השמירה הועברה לעיר. קרבות מהגרסה הקודמת הסתיימו.':save.choice==null?'התחלה מומלצת · במגדל הסודות מחכה זיכרון אישי.':!save.forge?'בארי הנפח מוכן לשדרג את הנשק שלך.':!save.wins.some(Boolean)?'שער הציד פתוח. אפשר גם להישאר ולחקור את העיר.':'שלל הציד והיכולות מחכים בתיק ובספר הדמות.'
 show('mapview',hud()+`<div class="map"><h2>תל־פעמון</h2>${Array.from({length:14},(_,i)=>`<span aria-hidden="true" class="fly" style="left:${8+i*37%85}%;top:${15+i*53%78}%;animation-delay:-${i*.9}s"></span>`).join('')}${places.map(([n,k],i)=>button(n,k,'pin p'+i)).join('')}</div>
 <div class="guide">${hint}</div><div class="row nav">${button('דמות','profile')+button('תיק','bag')+button('משימות','quests')+button('לציד','map','active')}</div>`)
}
function page(name,body){show('inner',`<header>${button('→ לעיר','town','plain')}<b>${save.gold} זהב</b></header><h2>${name}</h2>${msg?'<p class="notice" role="status">'+msg+'</p>':''}${body}${button('חזרה לעיר','town','plain')}`);msg=''}
const weapon=()=>arms[save.id][save.w||0]+' +'+save.forge
const owns=i=>!i||(save.own||[]).includes(save.id*3+i)
function visit(k){
 let s=save,h=heroes[s.id],cost=(s.forge+1)*25
 switch(k){
 case 'town':return town()
 case 'profile':return page(title(),`<div class="portrait">${art(s.id+3*s.sex)}</div><b>דרגה ${rank(s)} · ${s.xp} XP</b><p>חיים ${health(s)} · התקפה ${atk(s)}</p><h3>${skills[s.id]}</h3>${ability[s.id]}<p>${weapon()}</p>${button('שינוי מראה ל'+names[1-s.sex][s.id],'swap')}`)
 case 'story':return page('מגדל הסודות','<h3>'+['העמוד האחרון','שלוש נקישות','הפסל של מחר'][s.id]+'</h3><p>'+intro[s.id]+'</p>'+(s.choice==null?'<small>הבחירה נשמרת ומשפיעה על הקרבות הבאים.</small>'+h.options.map((v,i)=>button(v+'<br><b>'+(i?'תוספת 2 התקפה':'תוספת 12 חיים')+'</b>','choose'+i)).join(''):'<article class="box">'+h.options[s.choice]+'<p>'+h.echo[s.choice]+'</p><b>'+(s.choice?'2+ התקפה':'12+ חיים')+'</b></article>'))
 case 'market':return page('שוק הלילה','<h3>שיקוי גחלת</h3><p>מרפא עד 40 חיים במקום פעולה. אפשר לשתות פעם אחת בכל קרב. האויב עדיין יתקוף.</p><p>בתיק · '+s.pots+'</p>'+button('קנייה · 15 זהב','buy','cta',s.gold<15)+'<h3>חלפן הכסף</h3><p>כסף נופל ממפלצות. בתיק · '+(s.silver||0)+'</p>'+button('להמיר 50 כסף ל־10 זהב','coin','',(s.silver||0)<50))
 case 'smith':return page('הנפחייה','<h3>'+weapon()+'</h3><p>״הקול במתכת שייך לך. אני רק מגביר אותו.״</p><p>התקפה נוכחית · '+atk(s)+'</p>'+(s.forge<5?button('שיפור ב־2 התקפה · '+cost+' זהב','forge','cta',s.gold<cost):'<b>הנשק הגיע לדרגה המרבית</b>'))
 case 'tavern':return tavern()
 case 'camp':return page('מדורת המשמר','<p>בכל יציאה מתחילים עם חיים מלאים. בחרו ברכה אחת שתלווה אתכם בציד. אפשר להחליף כאן בכל עת.</p>'+['ניצוץ · מוקד אחד בתחילת הקרב','ביצור · הגנה חוסמת 90% במקום 80%'].map((t,i)=>button((s.talent===i?'✓ ':'')+t,'talent'+i,s.talent===i?'active':'')).join(''))
 case 'bells':return page('מגדל הפעמון',s.bell?'<p>הפעמון זוכר את הנגינה שלך. בתחתיתו חקוקה שמש שנייה.</p>':'<p>״תחילה להבה, אחריה הגאות, ולבסוף מה שנשאר מהאש.״</p><b>פתרון החידה יעניק 30 זהב</b><p>'+ (notes.join(' · ')||'◇ ◇ ◇')+'</p><div class="row">'+['אפר','אש','ים'].map((n,i)=>button(n,'bell'+i)).join('')+'</div>'+button('ניסיון מחדש','clear','plain'))
 case 'bag':return page('תיק המסע','<h3>בחרו נשק</h3><p>התקפה '+atk(s)+' · חיים '+health(s)+'</p>'+armStats.map(([da,dh,c],i)=>{const on=(s.w||0)===i,info=arms[s.id][i]+'<br><small>'+(i?(da>0?'+':'')+da+' התקפה · '+(dh>0?'+':'')+dh+' חיים':'מאוזן')+'</small><br>';return button(info+(on?'✓ בשימוש':owns(i)?'לצייד':'קנייה · '+c+' זהב'),(owns(i)?'equip':'buyw')+i,on?'active':'',!owns(i)&&s.gold<c)}).join('')+'<small>שדרוג הנפח חל על כל הנשקים.</small><p>שיקויי גחלת · '+s.pots+'</p>'+s.wins.map((n,i)=>n?'<p>'+monsters[i][5]+' × '+n+'</p>':'').join('')+'<small>כל ניצחון מעניק מזכרת מהאויב. המזכרות הן פריטי אוסף.</small>')
 case 'quests':return page('יומן המשמר',[['בחירה במגדל הסודות',s.choice!=null],['פתרון חידת הפעמון',s.bell],['שיפור נשק ראשון',s.forge],['בחירת ברכת מדורה',s.talent!=null],...monsters.map((v,i)=>['ניצחון על '+v[0],s.wins[i]])].map(([n,v])=>'<div class="quest">'+(v?'✓':'◇')+'　'+n+'</div>').join('')+'<p>ניצחון ראשון בכל ציד מעניק 100 XP. בדרגה 6 מגיעים לתקרת הפרק.</p>')
 case 'map':return page('לאן נצא הלילה?',lands.map((n,i)=>button(n+'<br><small>'+monsters[i][0]+' · '+monsters[i+3][0]+'</small>','zone'+i,'zone z'+i)).join(''))
 case 'hunt':return page(lands[zone],'<div class="row">'+[zone,zone+3].map(i=>button(art(i,true)+monsters[i][0],'foe'+i,foe===i?'active':'')).join('')+'</div><div class="box"><b>'+monsters[foe][1]+' חיים · '+monsters[foe][2]+' התקפה</b><p>'+monsters[foe][4]+'</p>שלל · '+monsters[foe][5]+' · '+prize(foe)+' זהב</div>'+button('להתחיל קרב','fight','cta')+button('בחירת אזור אחר','map','plain'))
 }
}
const prize=i=>20+5*i
function battle(){
 const s=save,b=s.b,i=b.i,z=i%3,h=heroes[s.id],danger=b.turn%4===3
 const meter=(a,max)=>`<div class="bar"><i style="width:${a/max*100}%"></i></div><bdi dir="ltr">${a} / ${max}</bdi>`
 if(!b.enemy||!b.hp){
 const won=!!b.hp,drop=(icon,n,label,k)=>`<div class="drop" style="animation-delay:${.5+k*.25}s">${icon}<b dir="ltr">${n}</b><small>${label}</small></div>`
 show('inner end'+(won?' won':''),(won?Array.from({length:18},(_,k)=>`<span aria-hidden="true" class="rain" style="left:${k*53%100}%;animation-delay:${k*37%20/10}s">${k%3?icons.gold:icons.silver}</span>`).join(''):'')+'<div class="portrait">'+art(won?s.id+s.sex*3:i,!won)+'</div><h2>'+(won?'הניצחון שלך':'הפעם נסוגים')+'</h2><p>'+b.log+'</p>'+(won?'<div class="drops">'+drop(icons.gold,'+'+prize(i),'זהב',0)+drop(icons.silver,'+'+(b.silver||0),'כסף',1)+drop(icons.loot,'×1',monsters[i][5],2)+(b.gem?drop(icons.gem,'+1','יהלום',3):'')+'</div><p>'+b.reward+' XP · דרגה '+rank(s)+'</p>':'<p>נסו לחסום את המכה הכבדה, או להתחזק בנפחייה.</p>')+button('לאסוף ולחזור לעיר','leave','cta')+button('קרב נוסף','again'))
 return
 }
 const advice=danger?'מכה כבדה! הגנה תחסום '+(s.talent===1?90:80)+'% מהנזק.':b.mark?'האויב מסומן. עכשיו הזמן למכה מוגברת.':b.f>=2?ability[s.id]:'כל מכה מעניקה מוקד אחד. שניים מפעילים טכניקה.'
 show('fight',`<header>${button('→ נסיגה','retreat','plain')}<b>${lands[z]}</b><small>תור ${b.turn+1}</small></header>
 <div class="duel"><div>${monsters[i][0]}${meter(b.enemy,b.full)}${b.shield?' ◈ '+b.shield:''}</div><div>${title()}${meter(b.hp,b.max)}${b.bar?' ◈ '+b.bar:''}</div></div>
 <div class="field z${z}"><div class="unit friend">${art(s.id+3*s.sex)}</div><div class="unit rival">${art(i,true)}</div><canvas width="960" height="640"></canvas></div>
 <div class="stats"><header><b class="${danger?'alert':''}">${intent(b)?'איום · '+intent(b)+' נזק':'הכנה למכה כבדה'}</b><span>מוקד ${'◆'.repeat(b.f)+'◇'.repeat(3-b.f)}</span></header>
 <div class="box" aria-live="polite">${b.log}</div><div class="hint">${advice}</div>
 <div class="row actions">${button('מכה<small>מוקד 1+</small>','m0')+button(skills[s.id]+'<small>2 מוקד</small>','m1',b.f>=2?'active':'',b.f<2)+button('הגנה<small>חסימה</small>','m2',danger?'active':'')}</div>
 ${button('שיקוי · '+s.pots+' בתיק · במקום פעולה','m3','plain',!s.pots||b.used||b.hp===b.max)}</div>`)
}
function move(m){
 const b=save.b,next=resolve(save,m)
 if(!next)return
 busy=true
 if(m===3)save.pots--
 if(!next.enemy){next.silver=12+6*b.i;next.gem=b.i>2&&!save.wins[b.i];save.silver=(save.silver||0)+next.silver;next.reward=save.wins[b.i]?25:100;save.xp+=next.reward;save.gold+=prize(b.i);save.wins[b.i]++}
 save.b=next;persist()
 effects(save.id,m,b,next,()=>{busy=false;battle()})
}
root.onclick=e=>{
 const k=e.target.closest('button')?.dataset.do;if(busy||!k)return
 const v=Number(k.slice(-1))
 if(k==='home')return home()
 if(k==='resume')return save.b?battle():town()
 if(k==='new')return show('','<h2>מסע חדש?</h2><p>יצירת גיבור חדש תחליף את השמירה הנוכחית רק בכניסה לעיר.</p>'+button('בחירת דמות','pick','cta')+button('ביטול','home'))
 if(k==='pick')return pick()
 if(k.startsWith('sex')){sex=v;return pick()}
 if(k.startsWith('id')){id=v;return pick()}
 if(k==='start'){save=fresh(id,sex);notes=[];persist();return town()}
 if(/^m[0-3]$/.test(k))return move(v)
 let s=save,p=k;s.legacy=false
 if(k==='swap'){s.sex=1-s.sex;p='profile'}
 if(k.startsWith('choose')&&s.choice==null){s.choice=v;p='story'}
 if(k==='buy'){if(s.gold>=15){s.gold-=15;s.pots++;msg='השיקוי נוסף לתיק'}p='market'}
 if(k==='forge'){const cost=25*(s.forge+1);if(s.gold>=cost&&s.forge<5){s.gold-=cost;s.forge++;msg='הנשק שופר'}p='smith'}
 if(k.startsWith('buyw')&&!owns(v)&&s.gold>=armStats[v][2]){s.gold-=armStats[v][2];(s.own=s.own||[]).push(s.id*3+v);s.w=v;msg='הנשק נרכש';p='bag'}
 if(k.startsWith('equip')&&owns(v)){s.w=v;p='bag'}
 if(k.startsWith('tv')){tavernAct(k,s);p='tavern'}
 if(k==='coin'){if((s.silver||0)>=50){s.silver-=50;s.gold+=10;msg='הומרו 50 כסף ל־10 זהב'}p='market'}
 if(k.startsWith('talent')){s.talent=v;p='camp'}
 if(k==='clear'||k==='bells'){notes=[];p='bells'}
 if(/^bell\d$/.test(k)&&!s.bell){
 notes.push(['אפר','אש','ים'][v]);p='bells'
 if(notes.length===3){if(notes.join('')==='אשיםאפר'){s.bell=true;s.gold+=30;msg='הפעמון נפתח · 30 זהב נוספו'}else msg='הצלילים לא התאימו. אפשר לנסות שוב.';notes=[]}
 }
 if(k.startsWith('zone')){zone=v;foe=v;p='hunt'}
 if(k.startsWith('foe')){foe=v;p='hunt'}
 if(k==='fight'||k==='again'){s.b=spawn(s,k==='again'?s.b.i:foe);persist();return battle()}
 if(k==='retreat')return show('','<h2>לסגת?</h2><p>בקרב הבא מתחילים מחדש. שיקוי שנשתה לא יוחזר.</p>'+button('המשך הקרב','resume','cta')+button('נסיגה לעיר','leave'))
 if(k==='leave'){delete s.b;p='town'}
 persist();visit(p)
}
home()
