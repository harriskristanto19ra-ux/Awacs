// levels against each other. MSL=1: full weapons. Otherwise guns only
const fs=require('fs');let src=fs.readFileSync(process.argv[2],'utf8').split('<script id="sim">')[1].split('</script>')[0];
src=src.replace('_: { makeJet: makeJet','_: { chase: chase, fly: fly, guns: guns, dodge: dodge, stepMissiles: stepMissiles, stepFlares: stepFlares, updateLocks: updateLocks, enemyShot: enemyShot, makeJet: makeJet');
const S=new Function(src+';return SIM;')(),X=S._,dt=1/30;const N=+process.argv[3]||60,MS=+process.env.MSL||0;for(const kv of process.argv.slice(4)){const[k,v]=kv.split('=');if(!(k in S.TUNE))throw k;S.TUNE[k]=+v}
function duel(s,a,b){const g=S.create({seed:s*31+9});g.awacs.x=-300;g.said=new Proxy({},{get:()=>1e9,set:()=>true});const o=MS?{}:{msl:0,f3:0,f2:0,flares:0};const D=MS?8:3.5;
 const f=X.makeJet({id:'f',side:'F',call:'f',trait:'zz',skill:a,x:-D,y:0,h:0,stance:'engage',...o}),e=X.makeJet({id:'e',side:'E',call:'e',trait:'',skill:b,x:D,y:0,h:Math.PI,role:'bait',...o});e.y+=g.R()*3-1.5;e.alt+=g.R()*.8-.4;g.jets=[f,e];f.tgt='e';e.tgt='f';let k=0;
 while(f.state==='fly'&&e.state==='fly'&&k++<30*(MS?240:150)){g.t+=dt;f.seenT=f.visT=e.visT=e.seenT=g.t;X.updateLocks(g);[f,e].forEach(j=>{j.think-=dt;if(j.think<=0){j.think=.2;const t=j===f?e:f;if(!X.dodge(g,j))X.chase(g,j,t,.44);if(MS)X.enemyShot(g,j,t,0)}});[f,e].forEach(j=>X.fly(g,j,dt));X.stepFlares(g,dt);X.stepMissiles(g,dt);X.guns(g,dt)}
 g.events.forEach(v=>{if((v.type==='hit'||v.type==='miss')&&v.m){const m=v.m,sh=m.from==='f'?a:b,tg=m.from==='f'?b:a,h=v.type==='hit';[['fox'+m.kind+' target L'+tg,h],['fox'+m.kind+' shooter L'+sh,h],['fooled target L'+tg,!!m.fooled]].forEach(([k,x])=>{const z=ST[k]=ST[k]||[0,0];z[1]++;if(x)z[0]++})}});const gk=g.stats.gunKills||0;ST.gun=ST.gun||[0,0];ST.gun[0]+=gk;ST.gun[1]++;
 return [e.state!=='fly',f.state!=='fly']}
const ST={};const P=(process.env.PAIRS||'2-1,3-2,4-3,5-4,6-5,7-6,8-7,9-8,10-9,3-1,5-3,7-5,9-7,10-8,5-1,8-4,10-6,10-1').split(',');const out=[];for(const p of P){const[a,b]=p.split('-').map(Number);let w=0,l=0;for(let s=1;s<=N;s++){const sw=s%2,r=sw?duel(s,a,b):duel(s,b,a);const W=sw?r[0]:r[1],L=sw?r[1]:r[0];if(W&&!L)w++;else if(L&&!W)l++}out.push(`${a} v ${b}: ${(100*w/N).toFixed(0)}/${(100*l/N).toFixed(0)}`)}
console.log((MS?'all weapons ':'guns only ')+out.join('  '))

if(process.env.STAT)console.log(Object.keys(ST).sort().map(k=>k+': '+(100*ST[k][0]/ST[k][1]).toFixed(0)+'% of '+ST[k][1]).join('\n'))
