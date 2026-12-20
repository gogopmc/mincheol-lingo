# 민철링고 빌드: scripts.js → 음성 목록(tts/list.tsv) 추가, audmap.json 갱신, ../index.html 생성
import json,hashlib,subprocess,os
V={'ja':('ja-JP-MayuNeural','0%'),'en':('en-US-JennyNeural','0%'),'zh':('zh-CN-XiaoxiaoNeural','0%'),'fr':('fr-FR-DeniseNeural','0%'),'ko':('ko-KR-SunHiNeural','+12%')}
h=lambda l,v,r,t:hashlib.md5((l+v+r+'|'+t).encode()).hexdigest()[:12]
a=json.load(open('audmap.json')) if os.path.exists('audmap.json') else {}
for L in V: a.setdefault(L,{})
ml=json.loads(subprocess.check_output(['node','-e','global.window={};require("./scripts.js");console.log(JSON.stringify(window.__ML))']))
tp='../tts/list.tsv';tsv=open(tp,encoding='utf-8').read() if os.path.exists(tp) else ''
have=set(l.split('\t')[0] for l in tsv.splitlines());new=[]
def add(L,t):
  if not t or t in a[L]:return
  v,r=V[L]
  say=t.replace('~','').strip() if L=='ko' else t  # 한국어 음성은 물결표를 빼고 만든다(화면에는 그대로)
  i=h(L,v,r,say);a[L][t]=i
  if i not in have:new.append(f"{i}\t{L}\t{say}\t{r}\t{v}\t");have.add(i)
# 읽기가 틀리는 일본어 단어는 audmap에 히라가나 음성을 직접 지정한다(SAYAS). 신고: 関西人, 日
SAYAS={'ja':{'関西人':'かんさいじん','日':'ひ'}}
for L,mp in SAYAS.items():
  for t,say in mp.items():
    v,r=V[L];i=h(L,v,r,say)
    if a[L].get(t)!=i:
      a[L][t]=i
      if i not in have:new.append(f"{i}\t{L}\t{say}\t{r}\t{v}\t");have.add(i)
for L,units in ml.items():
  for U in units:
    for x in U['W']+U['S']+U['D']:
      add(L,x['ja']);add('ko',x['m'])
json.dump(a,open('audmap.json','w'),ensure_ascii=False)
if new:open(tp,'a',encoding='utf-8').write(('' if tsv.endswith('\n') or not tsv else '\n')+'\n'.join(new)+'\n')
print('new tts',len(new))
c=json.load(open('clips2.json'));clips={k:v for k,v in c.items() if k.startswith('__')}
s=open('ml.tpl.html',encoding='utf-8').read().replace('__CONTENT__',open('scripts.js',encoding='utf-8').read()).replace('__CLIPS__',json.dumps(clips)).replace('__AUD__',json.dumps(a,ensure_ascii=False))
open('../index.html','w',encoding='utf-8').write(s);print('built',len(s))
