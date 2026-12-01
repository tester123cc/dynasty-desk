// One-off report: top QBs by total fantasy points over the last 5 finished weeks, in each league's own scoring.
const get=async u=>{for(let i=0;i<3;i++){try{const r=await fetch(u);if(r.ok)return r.json()}catch(e){}await new Promise(r=>setTimeout(r,1500))}return null};
const api=p=>get("https://api.sleeper.app/v1"+p);
const st=await api("/state/nfl"),Y=+st.season;let W=+(st.week||st.display_week);
const LG={"Boo Boo Baby":"1314551881690787840","The Flight Log":"1376273128933593088"};
const players=await api("/players/nfl"),name=s=>players[s]?.full_name||s,team=s=>players[s]?.team||"FA";
// last finished week: the current week counts only if most teams have played (Tuesday/Wednesday)
const wk={};for(let w=W;w>=1&&Object.keys(wk).length<5;w--){const s=await api(`/stats/nfl/regular/${Y}/${w}`);const n=s?Object.values(s).filter(x=>x&&x.gp>0&&x.pass_att>0).length:0;console.log("week",w,"QBs with stats",n);if(n>=24)wk[w]=s}
const weeks=Object.keys(wk).map(Number).sort((a,b)=>a-b);console.log("weeks used",weeks.join(", "));
for(const [ln,id] of Object.entries(LG)){const sc=(await api("/league/"+id)).scoring_settings;const tot={},gp={},by={};
 for(const w of weeks)for(const [sid,s] of Object.entries(wk[w])){if(players[sid]?.position!=="QB"||!s||!s.gp)continue;let p=0;for(const k in s)if(sc[k]!=null&&!/^pts_/.test(k))p+=sc[k]*s[k];tot[sid]=(tot[sid]||0)+p;gp[sid]=(gp[sid]||0)+1;(by[sid]=by[sid]||{})[w]=Math.round(p*10)/10}
 const top=Object.keys(tot).sort((a,b)=>tot[b]-tot[a]).slice(0,10);
 console.log(`\n=== ${ln} scoring (pass TD ${sc.pass_td}, pass yd ${sc.pass_yd}, INT ${sc.pass_int}, rush TD ${sc.rush_td}) ===`);
 top.forEach((s,i)=>console.log(`${i+1}. ${name(s)} (${team(s)}): ${tot[s].toFixed(1)} pts in ${gp[s]} games | ${weeks.map(w=>by[s][w]!=null?w+":"+by[s][w]:w+":-").join(" ")}`))}
