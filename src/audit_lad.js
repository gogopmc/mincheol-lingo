// 사다리 점검: node audit_lad.js ./scripts.js — 각 문장·대화 줄에서 아래 단계(자손 단어)로 덮이지 않은 부분을 찾는다. 남는 것은 동사 활용형뿐이어야 한다
global.window={};require(process.argv[2]);
const ML=window.__ML;let total=0;
for(const [L,units] of Object.entries(ML))for(const U of units){
  const all=[...U.W,...U.S,...U.D.filter(d=>d.r==='s')];const by={};all.forEach(x=>by[x.id]=x);
  const leaves=id=>{const x=by[id];if(!x)return[];if(!x.dn||!x.dn.length)return[x];return x.dn.flatMap(leaves).concat(x.f?[]:[]);};
  const desc=id=>{const x=by[id];if(!x||!x.dn)return[];return x.dn.flatMap(d=>[by[d],...desc(d)]).filter(Boolean);};
  for(const x of [...U.S,...U.D.filter(d=>d.r==='s')]){if(!x.dn)continue;
    const ds=desc(x.id);let left;
    if(L==='en'||L==='fr'){const tok=s=>s.toLowerCase().replace(/[’]/g,"'").split(/[^a-zà-ÿ'\-]+/).filter(Boolean);
      const have=new Set(ds.flatMap(d=>tok(d.ja)));left=tok(x.ja).filter(t=>!have.has(t));}
    else{let t=x.ja.replace(/[。、！？!?，,.\s「」…~～]/g,'');
      ds.map(d=>d.ja.replace(/[。、！？!?，,.\s「」…~～]/g,'')).sort((a,b)=>b.length-a.length).forEach(w=>{if(w)t=t.split(w).join('|');});
      left=t.split('|').filter(Boolean);}
    if(left.length){total++;console.log(`${L} ${U.id} ${x.id}\t${x.ja}\t→ 빠짐: ${left.join(' / ')}`);}
  }}
console.log('total',total);
