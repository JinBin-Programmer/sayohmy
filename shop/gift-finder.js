/* Smart Gift Finder: deterministic, local-only recommendation and search helpers. */
(function(root){
'use strict';
const romantic=new Set(['confession','chat','date','anniversary','proposal','longdistance','reasons','festival']);
const profiles={
 partner:['anniversary','letter','story','jar','polaroid','vinyl','reasons','openwhen','quiz','date','confession','chat','proposal','longdistance','jigsaw','wheel','festival'],
 crush:['confession','chat','date','letter','festival','quiz','wheel'],
 friend:['birthday','balloons','polaroid','groupcard','farewell','thanks','congrats','jigsaw','wheel','party','packet','story','openwhen','jar','letter'],
 family:['birthday','balloons','thanks','groupcard','baby','reveal','wedding','engagement','party','packet','polaroid','story','jar','letter','openwhen','jigsaw','congrats','farewell'],
 colleague:['thanks','farewell','congrats','groupcard','birthday','party','packet','balloons','polaroid'],
 anyone:[]
};
const moods={
 romantic:['letter','confession','proposal','anniversary','chat','date','reasons','longdistance','festival','vinyl'],
 playful:['quiz','wheel','jigsaw','balloons','birthday','chat','date','reveal','packet','party'],
 emotional:['story','letter','jar','openwhen','anniversary','thanks','farewell','apology','polaroid','groupcard','longdistance'],
 elegant:['wedding','engagement','letter','proposal','anniversary','baby','congrats','party','packet','polaroid','thanks'],
 any:[]
};
const normalize=v=>String(v??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim();
function search(items,query){
 const words=normalize(query).split(/\s+/).filter(Boolean);
 return items.filter(item=>words.every(w=>normalize([item.id,item.name,item.category,item.description,...(item.occasions||[]),...(item.keywords||[])].join(' ')).includes(w)));
}
function recommend(items,{recipient='anyone',occasion='all',mood='any'}={}){
 const pref=profiles[recipient]||[],feel=moods[mood]||[];
 const eligible=items.filter(x=>(occasion==='all'||(x.occasions||[]).includes(occasion))&&(!['friend','family','colleague'].includes(recipient)||!romantic.has(x.id)));
 const score=x=>{let p=pref.indexOf(x.id),m=feel.indexOf(x.id);return (p<0?0:Math.max(5,36-p))+(m<0?0:Math.max(3,22-m));};
 return eligible.map((x,i)=>({id:x.id,i,score:score(x)})).sort((a,b)=>b.score-a.score||a.i-b.i).slice(0,3).map(x=>x.id);
}
root.SOMGiftFinder=Object.freeze({search,recommend});
})(globalThis);
