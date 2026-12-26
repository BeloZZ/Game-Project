const heroes=[
{n:'קוסמת',hp:100,a:12,k:2.1,s:'כתב אש',col:'#d7bcff',why:'מסמנת אויבים למכה חזקה. מעט חיים, כל חסימה חשובה.',intro:'בספרייה המוצפת ילדה מקריאה את המילים שעוד לא אמרת. זאב דיו מזנק מהעמוד.',q:'״אם תוציאי אותי מכאן, מי יכתוב את המחר?״',options:['לשחרר את נים','להעתיק את העמוד'],echo:['נים לוחשת לך את שמו של הזאב.','הדף חתום בכתב ידך. לפני מאה שנה.'],weapon:'מטה הדיו'},
{n:'גמד',hp:116,a:10,k:2.2,s:'בקע',col:'#ffbd76',why:'שובר שריון ומקבל מחסום. המכות הרגילות חלשות יותר.',intro:'בהלוויה של אחיך נשמעות שלוש נקישות מתוך הפעמון. הקוד הסודי שלכם. זאב דיו חוסם את הדרך.',q:'ראש המשמר מגיש לך מסמר אחרון. ״סגור אותו. הבטחת לו.״',options:['לשבור את הפעמון','להשלים את החותם'],echo:['שני החצאים ממשיכים לצלצל.','מהפטיש בוקע קולו של אחיך. ״תודה.״'],weapon:'פטיש ההד'},
{n:'לוחם',hp:110,a:11,k:2.1,s:'חיתוך חוזר',col:'#95e6ed',why:'מכת נגד אדירה אחרי חסימה. דורש תזמון ושמירת מוקד.',intro:'בכיכר ניצב פסל לזכרך. התאריך הוא מחר. הצל שלך שולף חרב והופך לזאב דיו.',q:'סהר שולחת יד. ״כבר הרגת אותי פעמיים. הפעם תקשיב.״',options:['למסור את החרב','לדרוש הוכחה'],echo:['הצל שלך עדיין אוחז בחרב.','סהר מצביעה על שמך החקוק בלהב שלה.'],weapon:'להב המחר'}]
const names=[['קוסם','גמד','לוחם'],['קוסמת','גמדה','לוחמת']]
const skills=['חותם הכוכב','בקע הסדן','להב השחר']
const lands=['יער הלחשים','הר הגחלת','אגם הכפור']
const monsters=[
 ['זאב הטחב',70,6,0,'מזנק בכל תור רביעי. חסימה בזמן תציל חיים.','ניב ירוק'],
 ['לטאת המאגמה',98,7,0,'שורפת 3 חיים נוספים בהתקפה כבדה ללא חסימה.','קשקש אש'],
 ['נמר הקרח',116,8,10,'כבדה שלא נחסמה מקפיאה נקודת מוקד אחת.','שן כפור'],
 ['מלך השורשים',145,8,16,'מצמיח מחסום של 12 בחצי חיים.','כתר שורשים'],
 ['שד הלוע',175,9,12,'מתחת לחצי חיים עוצמת המכות עולה ב־3.','קרן בזלת'],
 ['ענק הקרחון',208,10,25,'מחדש 8 מגן בכל הכנה למכה כבדה.','לב הקרחון']]
const arms=[['מטה הדיו','שרביט הלהבה','ספר המשמר'],['פטיש ההד','גרזן הזעם','מגן הסדן'],['להב המחר','חרב כפולה','חרב ומגן']]
// [attack, health, gold price]
const armStats=[[0,0,0],[3,-12,60],[-2,20,60]]
const gear=s=>armStats[s.w||0]
const rank=s=>Math.min(6,1+Math.floor(s.xp/100))
const atk=s=>heroes[s.id].a+rank(s)-1+s.forge*2+(s.choice===1?2:0)+gear(s)[0]
const health=s=>heroes[s.id].hp+6*(rank(s)-1)+(s.choice===0?12:0)+gear(s)[1]
function spawn(s,i){
 let [,full,,shield]=monsters[i],max=health(s)
 return {i,max,hp:max,enemy:full,full,shield,bar:0,f:s.talent===0?1:0,turn:0,log:monsters[i][4]}
}
function intent(b){
 let power=monsters[b.i][2]+(b.i===4&&b.enemy*2<=b.full?3:0)
 return [power,power,0,3*power+(b.i===1?3:0)][b.turn%4]
}
function resolve(s,m){
 const b={...s.b},a=atk(s),id=s.id,h=heroes[id]
 if(!b.hp||!b.enemy||m===1&&b.f<2||m===3&&(!s.pots||b.hp===b.max||b.used))return
 let d=0,hit=intent(b),extra='',heal=0
 if(m===0){d=Math.floor(a*(b.mark?1.45:1));b.mark=0;b.f++}
 if(m===1){
 b.f-=2;d=Math.floor(a*(id===2&&b.counter?2.8:h.k))
 if(!id){b.mark=3;extra=' · סימון'}
 if(id===1){b.shield=0;b.bar+=3;extra=' · מחסום 3'}
 if(id===2&&b.counter)extra=' · מכת נגד'
 }
 if(m===2){if(hit)b.f++;hit=Math.floor((hit-(b.i===1&&b.turn%4===3?3:0))*(s.talent===1?.1:.2))}
 if(m===3){b.used=true;heal=Math.min(40,b.max-b.hp);b.hp+=heal}
 b.f=Math.min(3,b.f);b.counter=m===2&&!!intent(b);b.mark=Math.max(0,(b.mark||0)-1)
 let blocked=Math.min(b.shield,d);b.shield-=blocked;d-=blocked;b.enemy=Math.max(0,b.enemy-d)
 if(!b.enemy)hit=0
 else if(b.i===3&&!b.grew&&b.enemy*2<=b.full){b.grew=true;b.shield+=12;extra+=' · שורשים'}
 else if(b.i===5&&b.turn%4===2){b.shield+=8;extra+=' · קרחון'}
 else if(b.i===2&&b.turn%4===3&&m!==2){b.f=Math.max(0,b.f-1);extra+=' · כפור'}
 let absorbed=Math.min(hit,b.bar);b.bar-=absorbed;hit-=absorbed;b.hp=Math.max(0,b.hp-hit);b.turn++
 b.log=(m===2?'חסימה':m===1?skills[id]:m===3?'ריפוי +'+heal:'מכה')+' · '+d+' נזק ליריב · ספיגה '+hit+extra
 return b
}
