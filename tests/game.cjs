const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
let runs=0
for(let id=0;id<3;id++)for(let sex=0;sex<2;sex++){
 const storage={},root={style:{setProperty(){}},innerHTML:''}
 const context=vm.createContext({document:{querySelector:()=>root},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},window:{scrollTo(){}},matchMedia:()=>({matches:true})})
 for(const file of ['engine','effects','app'])vm.runInContext(fs.readFileSync(__dirname+'/../web/'+file+'.js','utf8'),context)
 const click=cmd=>{assert(root.innerHTML.includes('data-do="'+cmd+'"'),cmd);root.onclick({target:{closest:()=>({dataset:{do:cmd}})}})}
 const s=()=>JSON.parse(storage['nightwatch-v2'])
 for(let k of ['pick','sex'+sex,'id'+id,'start','bells','bell1','bell2','bell0','town','story','choose1','town','smith','forge','town','camp','talent0','town','market','buy','town','profile','swap','swap','town'])click(k)
 assert.equal(s().gold,30);assert.equal(s().sex,sex)
 for(let i=0;i<6;i++){
 for(let k of ['map','zone'+i%3,'foe'+i,'fight'])click(k)
 for(let t=0;t<60;t++){let b=s().b;if(!b.hp||!b.enemy)break;click('m'+(t%4===3?2:b.f>=2?1:0))}
 assert.equal(s().wins[i],1);click('leave');runs++
 }
}
console.log(runs,'victories')
