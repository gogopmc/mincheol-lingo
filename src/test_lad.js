// 사다리 학습 검사: node test_lad.js <언어> <단원id> <문제 수>  (index.html을 file:///home/claude/mincheol-lingo/index.html 에서 연다. 다른 단원은 이미 앎으로 두고 그 단원만 끝까지 푼다)
const [,,L,UID,N]=process.argv;
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();
await p.addInitScript(l=>{localStorage.setItem('mlingo-lang',JSON.stringify(l));localStorage.setItem('mlingo-last','"민철"');},L);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file:///home/claude/mincheol-lingo/index.html');await p.waitForTimeout(300);
await p.fill('#newName','민철');await p.click('#addBtn');await p.fill('#pin','1234');await p.click('#goBtn');await p.waitForTimeout(1500);
await p.evaluate(u=>{for(const it of ITEMS)if(!it.id.startsWith(u+'-'))S.st[it.id]={kn:1,eo:1,ok:3,due:Date.now()+1e10,ivl:1e6};},UID);
await p.evaluate(()=>{window.say=()=>Promise.resolve();maybeOffer=()=>false;});
const seq=[];let viol=[];const okSeen={};const seen=new Set();
for(let k=0;k<+N;k++){const c=await p.evaluate(()=>cur&&{id:cur.id,t:cur.type});if(!c||c.t==="done")break;
  const tag=c.id.replace(UID+'-','');seq.push(tag+(c.t==="intro"?"*":""));seen.add(c.id);
  if(c.t!=="intro"&&c.id.startsWith(UID+"-")){const anc=await p.evaluate(id=>ANC[id],c.id);const pkd=await p.evaluate(()=>window.__pk||[]);
    if(anc.some(a=>okSeen[a])&&!pkd.includes(c.id))viol.push(tag+"<"+anc.filter(a=>okSeen[a]).join("+")+"@"+k);
    // 처음 나오는 위 단계라면 아래 단계를 모두 본 적이 있어야 한다
    const unseen=await p.evaluate(([id,s])=>{const d=DESC[id]||[];return d.filter(x=>!s.includes(x));},[c.id,[...seen]]);if(unseen.length)viol.push(tag+" 안 배운 아래 단계:"+unseen.join(","));}
  const btn=await p.evaluate(()=>visBtns().map(b=>b.textContent).join(","));
  if(btn.includes('정답 듣기')){await p.evaluate(()=>findBtn(/정답 듣기/).click());await p.waitForTimeout(60);
    const two=await p.evaluate(()=>!!BY[cur.id].dn&&BY[cur.id].dn.length>1);
    if(two&&k%7===3){seq.push("[X]");await p.evaluate(()=>{findBtn(/틀렸어요/).click();const ch=document.querySelector('.wchip');window.__pk=(window.__pk||[]).concat(BY[cur.id].dn[0]);ch.click();findBtn(/선택 완료/).click();});}
    else{okSeen[c.id]=1;await p.evaluate(()=>findBtn(/맞았어요/).click());}}
  else if(btn.includes('따라 말했어요'))await p.evaluate(()=>findBtn(/따라 말했어요/).click());
  else if(await p.$('.choice')){await p.evaluate(()=>{const it=BY[cur.id];[...document.querySelectorAll('.choice')].find(x=>x.textContent===it.m).click();});await p.waitForTimeout(950);}
  else {await p.evaluate(()=>{const b=visBtns()[0];b&&b.click();});}
  await p.waitForTimeout(400);}
const tot=await p.evaluate(u=>ITEMS.filter(i=>i.id.startsWith(u+'-')).length,UID);
console.log(UID,'steps',seq.length,'items seen',[...seen].filter(x=>x.startsWith(UID+'-')).length+'/'+tot,'VIOL',viol.length,viol.slice(0,6).join(' | '),errs);await b.close();})();
