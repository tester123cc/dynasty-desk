// One-off: The Flight Log's current rookie draft order (picks 1-6 = non-playoff teams by max points, lowest first),
// using standings through last week plus this week's live results and max points so far.
const get=async u=>{for(let i=0;i<3;i++){try{const r=await fetch(u);if(r.ok)return r.json()}catch(e){}await new Promise(r=>setTimeout(r,1500))}return null};
const api=p=>get("https://api.sleeper.app/v1"+p),ID="1376273128933593088";
const st=await api("/state/nfl"),W=+st.week,li=await api("/league/"+ID),ros=await api(`/league/${ID}/rosters`),us=await api(`/league/${ID}/users`),mu=await api(`/league/${ID}/matchups/${W}`),pl=await api("/players/nfl");
const nm={};us.forEach(u=>nm[u.user_id]=(u.metadata&&u.metadata.team_name)||u.display_name);
const S=li.settings||{},np=S.playoff_teams||6,pws=S.playoff_week_start||15;
console.log(`State week ${W}; playoffs start week ${pws}; ${np} playoff teams; last processed week (league) ${S.last_scored_leg||"?"}`);
const EL={QB:["QB"],RB:["RB"],WR:["WR"],TE:["TE"],K:["K"],DEF:["DEF"],FLEX:["RB","WR","TE"],WRRB_FLEX:["RB","WR"],REC_FLEX:["WR","TE"],SUPER_FLEX:["QB","RB","WR","TE"],DL:["DL"],LB:["LB"],DB:["DB"],IDP_FLEX:["DL","LB","DB"]};
const slots=(li.roster_positions||[]).filter(x=>EL[x]).map(x=>EL[x]).sort((a,b)=>a.length-b.length);
const pos=s=>(pl[s]&&(pl[s].fantasy_positions||[pl[s].position]))||[];
const wkMax=e=>{const ps=Object.entries(e.players_points||{}).map(([s,v])=>({s,v:+v||0,p:pos(s)})).sort((a,b)=>b.v-a.v),u=new Set();let t=0;slots.forEach(el=>{const x=ps.find(y=>!u.has(y.s)&&y.p.some(q=>el.includes(q)));if(x){u.add(x.s);t+=x.v}});return Math.max(t,e.points||0)};
const M={};(mu||[]).forEach(e=>M[e.roster_id]=e);
const T=ros.map(r=>{const s=r.settings||{},e=M[r.roster_id]||{},opp=e.matchup_id!=null?(mu.find(x=>x.matchup_id===e.matchup_id&&x.roster_id!==r.roster_id)||{}):{};
 return{n:r.roster_id,name:nm[r.owner_id]||"Team "+r.roster_id,w:s.wins||0,l:s.losses||0,pf:(s.fpts||0)+(s.fpts_decimal||0)/100,pp:(s.ppts||0)+(s.ppts_decimal||0)/100,wk:e.points||0,opp:opp.points||0,oppN:opp.roster_id,wkMax:wkMax(e)}});
const rec=t=>`${t.w}-${t.l}`;
console.log(`\nThis week (week ${W}) so far: team score vs opponent, and the week's max so far`);
T.forEach(t=>console.log(`  ${t.name} (${rec(t)}): ${t.wk.toFixed(2)} vs ${t.opp.toFixed(2)} [${(T.find(x=>x.n===t.oppN)||{}).name||"-"}] · week max ${t.wkMax.toFixed(2)} · season max through last week ${t.pp.toFixed(2)}`));
// standings if this week's current leaders hold
const proj=T.map(t=>({...t,W:t.w+(t.wk>t.opp?1:0),PF:t.pf+t.wk,PP:t.pp+t.wkMax}));
const sd=proj.slice().sort((a,b)=>b.W-a.W||b.PF-a.PF),po=sd.slice(0,np),non=sd.slice(np).sort((a,b)=>a.PP-b.PP);
console.log(`\nIf this week's current scores hold (regular season ${W>=pws-1?"ends this week":"continues"}):`);
console.log("Playoff teams: "+po.map(t=>`${t.name} ${t.W}-${t.l+(t.wk>t.opp?0:1)}`).join(", "));
console.log("Rookie draft order 1-6 (non-playoff teams, lowest max points first):");
non.forEach((t,i)=>console.log(`  1.0${i+1} ${t.name}: ${t.W}-${t.l+(t.wk>t.opp?0:1)}, max points ${t.PP.toFixed(2)} (through last week ${t.pp.toFixed(2)} + this week ${t.wkMax.toFixed(2)}), points for ${t.PF.toFixed(2)}`));
const edge=sd[np-1],out=sd[np];console.log(`\nPlayoff line: #${np} ${edge.name} ${edge.W} wins (PF ${edge.PF.toFixed(1)}) vs #${np+1} ${out.name} ${out.W} wins (PF ${out.PF.toFixed(1)})`);
