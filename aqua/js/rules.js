import {DECOS,F,baseOf} from './data.js';
/* 遊びのルール。画面と切りはなしてあるので、数字はここだけ直せばよい */
export const DAY_MIN=15;          /* 1匹目のあみがもらえる練習時間（分） */
export const MORE_MIN=25;         /* 2匹目: 時間でがんばる道（分） */
export const MORE_RATE=.8;        /* 2匹目: 正かいでがんばる道 */
export const MORE_SCORED=4;       /* 正かい率を見るのに必要な、答えのある練習の数 */
export const NETS_DAY=2;          /* 1日につかまえられる数 */
export const DIVES_DAY=3;         /* 1日にもぐれる回数（はじめ） */
export const DIVES_MAX=5,EXTRA_DIVE_MIN=25; /* 追加の10分で+1回。タイムアタックの新記録でも+1回。1日5回まで */
export const divesDay=S=>Math.min(DIVES_MAX,DIVES_DAY+(S.today.sec>=EXTRA_DIVE_MIN*60?1:0)+(S.today.bonus||0));
export const STEP_MIN=5,STEP_COIN=30; /* 15分までの間、5分ごとのごほうび */
export const RANK_MAX=99;

/* ランク: もぐった深さ(m)がそのまま経験値。上がるほど次が少しずつ遠くなる */
export const rankCost=r=>600+(r-1)*60;
export function rankOf(xp){let r=1;while(r<RANK_MAX&&xp>=rankCost(r)){xp-=rankCost(r);r++}return{rank:r,next:r<RANK_MAX?rankCost(r)-xp:0,rate:r<RANK_MAX?xp/rankCost(r):1}}
/* ランクが上がるほど、海にいられる時間(秒)がのびる */
export const seaTime=rank=>Math.min(300,60+(rank-1)*3);

/* 級が上がるほど、深くもぐれる。-1:まだ級なし 0:10級 … 9:1級 10以上:だん */
export const DEPTH=[70,110,150,190,240,290,340,400,460,530,600,700];
export const levelOf=(kyu,exam)=>Math.min(10,Math.max(-1,kyu??-1,exam??-1));
export const maxDepth=lv=>DEPTH[lv+1];
export const kyuName=lv=>lv<0?'級なし':lv>=10?'だん':(10-lv)+'級';
export const needLevel=depth=>DEPTH.findIndex(d=>depth<=d)-1;

export const newToday=date=>({date,sec:0,ok:0,scored:0,got:0,caught:[],dives:0,bonus:0,course:false});
/* 2匹目の条件。どちらか一つでよい */
export function extra(t){const min=t.sec/60,rate=t.scored?t.ok/t.scored:0;
 return{time:min>=MORE_MIN,rate:min>=DAY_MIN&&t.scored>=MORE_SCORED&&rate>=MORE_RATE,pct:Math.round(rate*100)}}
export function netsEarned(t){if(t.sec<DAY_MIN*60)return 0;const e=extra(t);return e.time||e.rate?2:1}

/* かざりの人気: 高いかざりほど、お客さんがよろこぶ */
export const decoPop=id=>Math.max(2,Math.round((DECOS.find(x=>x[0]===id)?.[2]||0)/100));
/* 水族館の人気。魚・しゅるい・めずらしい魚・かざり・広さで、お客さんがふえる */
export function appeal(S){const f=[...(S.back||[]),...(S.tanks||[]).flatMap(t=>t.fish)];return 5+(S.yard?.have.length||0)*8+f.length*3+new Set(f).size*2+f.filter(k=>/@[cg]$/.test(k)).length*5+(S.decos||[]).reduce((n,d)=>n+decoPop(d.id),0)+(S.tanks||[]).reduce((n,t)=>n+(t.decor||[]).length*2,0)+((S.hall||1)-1)*10}
/* ランクが上がるほど深くもぐれる（級が上がると、もっと早く行ける） */
export const rankDepth=r=>Math.min(700,70+(r-1)*10);
export const rankFor=d=>Math.max(1,Math.ceil((d-70)/10)+1);

/* 練習1つぶん。もらえた物を返す */
export function credit(S,e){const t=S.today,before=rankOf(S.xp).rank,out={coins:0,nets:0,rank:0,reached:false};
 const was=netsEarned(t),sec0=t.sec,step=()=>Math.min(DAY_MIN/STEP_MIN,Math.floor(t.sec/60/STEP_MIN)),st=step();
 if(e.t==='done'){t.sec+=Math.max(0,Math.min(1200,e.sec||0));if(e.score!=null){t.scored++;t.ok+=e.score}S.xp+=e.m||0;S.total=(S.total||0)+1;out.guests=appeal(S);S.guests=(S.guests||0)+out.guests;out.coins=Math.round((e.m||0)/4)}
 else if(e.t==='rest')t.sec+=Math.min(20,e.sec||0);
 else if(e.t==='course'){
  /* 15分コースを最後までやったら、数十秒足りなくても15分とみなす */
  if(e.sec>=DAY_MIN*60&&e.spent>=e.sec*.85)t.sec=Math.max(t.sec,DAY_MIN*60);
  if(!t.course&&e.spent>=e.sec*.5){t.course=true;out.coins+=100}}
 /* 毎日のごほうび: 5分以上の日が続くほど、コインと珍しい魚がふえる */
 if(t.sec>=300&&S.streak?.last!==t.date){const[y,m,d]=t.date.split('-').map(Number),p=new Date(y,m-1,d-1),prev=`${p.getFullYear()}-${p.getMonth()+1}-${p.getDate()}`,n=S.streak?.last===prev?S.streak.n+1:1;S.streak={n,last:t.date};
  /* 収支: 入館料から、えさ代と飼育員のお給料を引く。のこりは必ずプラス。魚や飾りが多いほど入館料が高い */
  const fish=(S.back||[]).length+(S.tanks||[]).reduce((n,x)=>n+x.fish.length,0),k=(S.staff||[]).length,fee=Math.round((50+Math.min(250,Math.floor(appeal(S)/2)))*(1+.3*k)),food=Math.min(fish,Math.floor(fee*.2)),wage=20*k,net=fee-food-wage;out.coins+=20*Math.min(7,n)+net;S.paid={date:t.date,fee,food,wage,net};
  if(k&&Math.random()<.1*k){const moms=(S.tanks||[]).flatMap(x=>x.fish.filter((f,i)=>x.fish.findIndex(g=>baseOf(g)===baseOf(f))!==i)),kid=moms.map(f=>baseOf(f)+'@k').find(f=>F[f]);if(kid){S.back.push(kid);(S.count||={})[kid]=(S.count[kid]||0)+1;if(!S.zukan.includes(kid))S.zukan.push(kid);S.paid.baby=F[kid][1]}}}
 const now=netsEarned(t);if(now>t.got){out.nets+=now-t.got;S.nets+=out.nets;t.got=now}
 if(now>0&&(S.staff||[]).length>=3&&!t.staffNet){t.staffNet=true;out.nets++;S.nets++}
 out.dive=sec0<EXTRA_DIVE_MIN*60&&t.sec>=EXTRA_DIVE_MIN*60&&(t.bonus||0)<DIVES_MAX-DIVES_DAY;
 out.reached=was===0&&now>0;if(out.reached)out.coins+=100;
 out.step=step()-st;out.coins+=out.step*STEP_COIN;S.coins+=out.coins;const r=rankOf(S.xp).rank;if(r>before)out.rank=r;return out}
export const canCatch=S=>S.nets>0&&S.today.caught.length<netsDay(S);

/* 飼育員さんが3人いると、1日にとれる数が1ぴきふえる */
export const netsDay=S=>NETS_DAY+((S.staff||[]).length>=3?1:0);
