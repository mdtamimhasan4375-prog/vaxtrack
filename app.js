const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){localStorage.setItem(k,JSON.stringify(v))}};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(m){let t=$(".toast");if(!t){t=document.createElement("div");t.className="toast";document.body.appendChild(t)}t.textContent=m;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3600)}
async function hash(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("vaxtrack-kids:"+s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
const user=()=>store.get("vt_session",null);
const DAY=86400000,iso=d=>{const x=new Date(d);x.setHours(12,0,0,0);return x.toISOString().slice(0,10)};
const parse=s=>{const[a,b,c]=s.split("-").map(Number);return new Date(a,b-1,c,12)};
const addD=(s,n)=>iso(new Date(parse(s).getTime()+n*DAY));
const addM=(s,n)=>{const d=parse(s);d.setMonth(d.getMonth()+n);return iso(d)};
const diffD=(a,b)=>Math.round((parse(a)-parse(b))/DAY);
const fmt=s=>parse(s).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
const fmtS=s=>parse(s).toLocaleDateString("en-GB",{day:"numeric",month:"short"});
const today=()=>iso(new Date());
const tk=n=>"৳"+Number(n).toLocaleString("en-IN");

/* Bangladesh EPI schedule (routine childhood immunisation) */
const VISITS=[
{id:"birth",label:"At birth",when:d=>d,age:"Day 0",doses:[["BCG","BCG","Tuberculosis (severe forms in babies)"]]},
{id:"w6",label:"6 weeks",when:d=>addD(d,42),age:"6 weeks old",doses:[["Penta-1","Pentavalent-1","Diphtheria, pertussis, tetanus, hepatitis B, Hib"],["PCV-1","PCV-1","Pneumococcal disease (pneumonia, meningitis)"],["OPV-1","OPV-1","Polio (oral drops)"],["fIPV-1","fIPV-1","Polio (fractional injectable)"]]},
{id:"w10",label:"10 weeks",when:d=>addD(d,70),age:"10 weeks old",doses:[["Penta-2","Pentavalent-2","Diphtheria, pertussis, tetanus, hepatitis B, Hib"],["PCV-2","PCV-2","Pneumococcal disease"],["OPV-2","OPV-2","Polio (oral drops)"]]},
{id:"w14",label:"14 weeks",when:d=>addD(d,98),age:"14 weeks old",doses:[["Penta-3","Pentavalent-3","Diphtheria, pertussis, tetanus, hepatitis B, Hib"],["PCV-3","PCV-3","Pneumococcal disease"],["OPV-3","OPV-3","Polio (oral drops)"],["fIPV-2","fIPV-2","Polio (fractional injectable)"]]},
{id:"m9",label:"9 months",when:d=>addM(d,9),age:"9 months old",doses:[["MR-1","MR-1","Measles and rubella"]]},
{id:"m15",label:"15 months",when:d=>addM(d,15),age:"15 months old",doses:[["MR-2","MR-2","Measles and rubella (second dose)"],["TCV","TCV","Typhoid conjugate vaccine"]]}];
const ALL_DOSES=VISITS.flatMap(v=>v.doses.map(d=>({code:d[0],name:d[1],protects:d[2],visit:v})));
const TOTAL=ALL_DOSES.length;
const CENTRE_NAMES=["Sunrise Child Health Point, Mirpur 10, Dhaka","Rainbow EPI Corner, Uttara Sector 11, Dhaka","Little Shield Clinic, Dhanmondi 27, Dhaka","Padma Family Health Centre, Narail Sadar, Narail","Green Crescent Child Point, Agrabad, Chattogram","Riverbend Health Post, Sonadanga, Khulna","Mango Grove EPI Centre, Shaheb Bazar, Rajshahi","Tea Garden Child Clinic, Zindabazar, Sylhet","Bay Breeze Health Point, Nathullabad, Barishal","North Star Child Centre, Jahaj Company Mor, Rangpur","Lotus Family Clinic, Kandirpar, Cumilla","Brahmaputra Health Post, Charpara, Mymensingh"];
const AV_COLORS=["#0e8fc7","#0aa08a","#f5a623","#e0658a","#7a5fd0","#3d9b4f"];

function seed(){
 if(store.get("vt_children",null)||store.get("vt_wiped",false))return;
 const t=today();
 const ayaan={id:"ch1",name:"Ayaan Rahman",dob:addD(t,-158),sex:"Boy",blood:"B+",centre:CENTRE_NAMES[0],notes:"Loves tummy time. Mild fever after the 10-week visit, settled in a day.",color:AV_COLORS[0]};
 const maliha={id:"ch2",name:"Maliha Rahman",dob:addD(t,-402),sex:"Girl",blood:"O+",centre:CENTRE_NAMES[1],notes:"Walking confidently, says a few words. MR-1 done at 9 months.",color:AV_COLORS[3]};
 store.set("vt_children",[ayaan,maliha]);store.set("vt_active","ch1");
 const rec=(dob,plan)=>{const o={};plan.forEach(([code,off,centre,batch,notes])=>o[code]={date:addD(dob,off),centre,batch,notes});return o};
 store.set("vt_records",{
  ch1:rec(ayaan.dob,[["BCG",1,CENTRE_NAMES[0],"BCG-2481","Given at the hospital before discharge. Small mark on the left arm."],
   ["Penta-1",44,CENTRE_NAMES[0],"PENTA-7712",""],["PCV-1",44,CENTRE_NAMES[0],"PCV-3098",""],["OPV-1",44,CENTRE_NAMES[0],"OPV-5520","Drops, no fuss."],["fIPV-1",44,CENTRE_NAMES[0],"FIPV-1187",""],
   ["Penta-2",73,CENTRE_NAMES[0],"PENTA-7904","Fever 38.2°C that evening."],["PCV-2",73,CENTRE_NAMES[0],"PCV-3211",""],["OPV-2",73,CENTRE_NAMES[0],"OPV-5602",""],
   ["Penta-3",100,CENTRE_NAMES[0],"PENTA-8150","Slept longer that afternoon."],["PCV-3",100,CENTRE_NAMES[0],"PCV-3340",""],["OPV-3",100,CENTRE_NAMES[0],"OPV-5719",""],["fIPV-2",100,CENTRE_NAMES[0],"FIPV-1240",""]]),
  ch2:rec(maliha.dob,[["BCG",0,CENTRE_NAMES[1],"BCG-1902",""],
   ["Penta-1",43,CENTRE_NAMES[1],"PENTA-6105",""],["PCV-1",43,CENTRE_NAMES[1],"PCV-2740",""],["OPV-1",43,CENTRE_NAMES[1],"OPV-4980",""],["fIPV-1",43,CENTRE_NAMES[1],"FIPV-0931",""],
   ["Penta-2",71,CENTRE_NAMES[1],"PENTA-6299",""],["PCV-2",71,CENTRE_NAMES[1],"PCV-2815",""],["OPV-2",71,CENTRE_NAMES[1],"OPV-5044",""],
   ["Penta-3",99,CENTRE_NAMES[1],"PENTA-6488",""],["PCV-3",99,CENTRE_NAMES[1],"PCV-2930",""],["OPV-3",99,CENTRE_NAMES[1],"OPV-5117",""],["fIPV-2",99,CENTRE_NAMES[1],"FIPV-0998",""],
   ["MR-1",276,CENTRE_NAMES[1],"MR-4471","Slight rash on day 8, gone in two days."]])});
 const gr=(dob,rows)=>rows.map((r,i)=>({id:"g"+dob+i,date:addD(dob,r[0]),weight:r[1],height:r[2],head:r[3]}));
 store.set("vt_growth",{ch1:gr(ayaan.dob,[[0,3.2,50,34.5],[30,4.1,54,36.8],[61,5.0,58,38.6],[92,5.8,61.5,40.1],[122,6.5,64,41.3],[152,7.1,66.5,42.4]]),
  ch2:gr(maliha.dob,[[0,3.0,49,34],[90,5.6,60,39.8],[182,7.4,67,42.8],[274,8.6,72,44.6],[365,9.4,76,45.8],[396,9.8,77.5,46.2]])});
 store.set("vt_comfort",{ch1:[
  {id:"cf1",date:addD(ayaan.dob,73),dose:"Penta-2",temp:38.2,symptoms:["Fever","Fussiness","Sleepiness"],notes:"Light clothing, extra breastfeeds. Fever settled by next morning."},
  {id:"cf2",date:addD(ayaan.dob,100),dose:"Penta-3",temp:37.6,symptoms:["Sleepiness","Mild swelling"],notes:"Cool cloth on the thigh. Back to smiling by evening."}],
  ch2:[{id:"cf3",date:addD(maliha.dob,284),dose:"MR-1",temp:37.4,symptoms:["Mild rash"],notes:"Faint rash on the tummy a week after MR-1, faded in two days."}]});
 store.set("vt_settings",{leadDays:7,reminders:{due:true,overdue:true,comfort:true,growth:false},channel:"SMS + app"});
}
seed();

const children=()=>store.get("vt_children",[]);
const activeChild=()=>{const cs=children();return cs.find(c=>c.id===store.get("vt_active",""))||cs[0]||null};
const recordsOf=id=>(store.get("vt_records",{})[id]||{});
function ageText(dob){const days=diffD(today(),dob);if(days<0)return"not born yet";
 if(days<60)return days+(days===1?" day":" days")+" old";
 const m=Math.floor(days/30.44),d=Math.round(days-m*30.44);
 if(m<24)return m+" month"+(m===1?"":"s")+(d?" "+d+" day"+(d===1?"":"s"):"")+" old";
 const y=Math.floor(m/12);return y+" year"+(y===1?"":"s")+" "+(m%12)+" months old"}
function scheduleFor(child){const rec=recordsOf(child.id);
 return ALL_DOSES.map(d=>{const due=d.visit.when(child.dob),given=rec[d.code]||null;
  const status=given?"given":diffD(due,today())<0?"overdue":diffD(due,today())<=14?"due":"upcoming";
  return{...d,due,given,status}})}
function progressOf(child){const s=scheduleFor(child),g=s.filter(x=>x.given).length;
 return{given:g,total:TOTAL,pct:Math.round(g/TOTAL*100),next:s.filter(x=>!x.given).sort((a,b)=>a.due<b.due?-1:1)[0]||null,
  overdue:s.filter(x=>x.status==="overdue").length}}
function statusPill(st){return{given:'<span class="pill solid">✓ Given</span>',due:'<span class="pill amber">● Due soon</span>',
 overdue:'<span class="pill rose">! Overdue</span>',upcoming:'<span class="pill">Upcoming</span>'}[st]}
function ringHTML(pct,label){return`<div class="ring big" style="--p:${pct}" role="img" aria-label="${pct}% of doses given"><i>${pct}%</i></div>
 <p class="muted" style="text-align:center;margin:10px 0 0">${label}</p>`}
function nextText(child){const p=progressOf(child);if(!p.next)return"🎉 Every EPI dose is recorded as given. Keep the card safe!";
 const d=diffD(p.next.due,today());
 const when=d<0?`<b style="color:var(--rose)">${-d} day${d===-1?"":"s"} overdue</b>`:d===0?"<b>due today</b>":`in <b>${d} day${d===1?"":"s"}</b>`;
 return`Next: <b>${p.next.name}</b> (${p.next.visit.label} visit) — ${when}, around <b>${fmt(p.next.due)}</b>.`}

const ARTICLES=[
["The Bangladesh EPI schedule, visit by visit","EPI basics",6,"vaccine.jpg","Bangladesh's Expanded Programme on Immunization protects children against a dozen serious diseases, free of charge. The routine journey has six visits: BCG at birth; at 6 weeks Pentavalent-1, PCV-1, OPV-1 and fIPV-1; at 10 weeks the second Pentavalent, PCV and OPV; at 14 weeks the third round plus fIPV-2; MR-1 at 9 months; and MR-2 with the typhoid vaccine (TCV) at 15 months. VaxTrack Kids builds these dates from your child's date of birth, but the date written on your EPI card by the health worker is always the one to follow."],
["What each vaccine protects against","Vaccines",7,"stethoscope.jpg","BCG guards against severe tuberculosis in babies. Pentavalent is five protections in one injection: diphtheria, whooping cough (pertussis), tetanus, hepatitis B and Hib. PCV prevents pneumococcal pneumonia and meningitis. OPV drops and fIPV injections together build polio immunity. MR prevents measles and rubella — measles can cause pneumonia, brain swelling and blindness, and rubella in pregnancy can seriously harm an unborn baby. TCV protects against typhoid fever, common where water and food can carry the bacteria."],
["Why doses come in rounds: 6, 10 and 14 weeks","EPI basics",5,"record.jpg","A baby's immune system learns in steps. The first Pentavalent, PCV and polio doses at 6 weeks start the lesson, the 10-week round strengthens it, and the 14-week round makes protection strong and lasting. Skipping the later rounds leaves gaps even if the first dose was given. If you miss a date, do not restart — visit your centre as soon as you can and the health worker will continue from where you left off."],
["After vaccination: fever, swelling and cuddles","After vaccination",6,"mother.jpg","A mild fever, a sore or slightly swollen spot, fussiness and extra sleep are common for a day or two, especially after Pentavalent. Dress your baby lightly, offer extra breastfeeds or fluids, and place a cool, clean cloth on the sore spot. Paracetamol should only be given at the dose your health worker or doctor advises for your child's weight. Seek care promptly for a very high or persistent fever, unusual sleepiness, difficulty breathing, swelling of the face or lips, or if you are simply worried — parents know their babies best."],
["The BCG mark: what is normal?","After vaccination",4,"hero.jpg","BCG is given in the upper left arm. A small raised spot appears, may form a tiny sore over a few weeks, then heals leaving a small scar — this is expected and shows the vaccine is working. Keep the area clean and dry, do not apply creams or squeeze it, and do not cover it with a tight bandage. If the sore grows large, oozes for a long time, or glands under the arm swell, show your health worker."],
["Measles and rubella: why 9 and 15 months?","Vaccines",6,"play.jpg","Babies carry some protection from their mother that fades over the first months. MR-1 at 9 months is timed as that protection wears off, and MR-2 at 15 months catches children whose first dose did not fully take — two doses protect about 97 out of 100 children. Measles spreads through the air and remains one of the most contagious diseases known, so both doses matter, even if your child seems perfectly healthy."],
["Typhoid vaccine (TCV) at 15 months","Vaccines",5,"girl.jpg","Typhoid spreads through contaminated food and water and causes prolonged fever, weakness and stomach pain; in severe cases it can be life-threatening. The typhoid conjugate vaccine, given with MR-2 at 15 months, gives strong protection through the early school years. It works alongside — never instead of — safe water, handwashing with soap, and freshly cooked food."],
["Missed a date? Catching up without panic","EPI basics",5,"consult.jpg","Life happens: illness, travel, floods, a lost card. The rule is simple — go to your EPI centre as soon as you can. Your child does not need to restart the schedule; the health worker continues with the next due dose and writes new dates on the card. Bring the EPI card if you have it; if it is lost, tell the centre what you remember and they will help rebuild the record. VaxTrack Kids keeps your own copy so a lost card is never a lost history."],
["Growth tracking: weight, height and head size","Growth & nutrition",6,"toddler.jpg","Regular weighing is how slow growth is caught early. In the first year most babies roughly triple their birth weight, and length grows about 25 cm. Head circumference reflects brain growth and is measured at check-ups. What matters most is your child's own steady curve over time, not a single number — which is why VaxTrack Kids charts every entry. If the curve flattens or falls, talk to your health worker about feeding and illness."],
["Feeding through the first 15 months","Growth & nutrition",7,"family.jpg","Exclusive breastfeeding for the first 6 months gives babies food, protection and comfort in one. From 6 months, add soft family foods — khichuri with vegetables and a little oil, mashed egg, dal, banana — while continuing breastfeeding to 2 years and beyond. Wash hands and utensils, cook food fresh, and keep feeding during illness, with extra food after recovery. Vaccines and good nutrition are a team: each makes the other work better."],
["Myths that put children at risk","Myths & facts",6,"reading.jpg","'Too many vaccines overload a baby' — a baby's immune system meets thousands of germs daily; vaccines are a tiny, targeted lesson. 'My child is healthy, so we can wait' — diseases do not wait, and measles finds unprotected children first. 'Fever after vaccination means it harmed my child' — mild fever is the immune system practising. 'Natural infection is better' — measles infection itself can blind, deafen or kill; the vaccine gives protection without the danger. When in doubt, ask your health worker, not social media."],
["Keeping the EPI card safe (and a backup)","Travel & records",4,"toys.jpg","The EPI card is your child's official record — needed for school admission and any catch-up visit. Keep it in a dry plastic folder with the birth certificate, photograph both sides, and record every dose in VaxTrack Kids with the centre and batch number. Moving districts or travelling abroad? Your printed VaxTrack record plus the card photo helps any health worker continue the schedule without guesswork."],
["Vaccination day: a calm parent's checklist","EPI basics",4,"clothes.jpg","Bring the EPI card, dress your baby in loose clothing that opens easily at the thigh or arm, and feed before you go if you can. Expect a short wait while the health worker checks the card and prepares the vaccine. Holding your baby skin-to-skin and breastfeeding right after helps more than any distraction. Before leaving, confirm the next date written on the card and note it in VaxTrack Kids while it is fresh."],
["When your child is unwell on vaccination day","After vaccination",5,"heart.jpg","A mild cold, slight cough or low fever usually does not stop vaccination — but always tell the health worker how your child is, and let them decide. Moderate or severe illness, or a serious reaction to a previous dose, are reasons to postpone and get medical advice. Never hide symptoms to 'get it done', and never skip a visit silently either: go, explain, and agree a new date together."]].map((a,i)=>({id:i+1,title:a[0],cat:a[1],mins:a[2],img:a[3],body:a[4]}));
const PLANS=[{id:"monthly",name:"Family Plus Monthly",price:199,per:"/ month",feats:["Unlimited children & full history","Smart reminders before every visit","Growth charts & comfort log","Printable record + CSV export","Priority support"]},
{id:"yearly",name:"Family Plus Yearly",price:1499,per:"/ year",badge:"Save 37%",feats:["Everything in Monthly","Centre finder with set-as-my-centre","Shared view for grandparents","Batch-number record keeping","2 months free vs monthly"]},
{id:"lifetime",name:"Family Lifetime",price:3999,per:"one-time",feats:["Everything in Yearly, forever","All future features included","Early access to new tools","Founding family badge"]}];
const CENTRES=[
["Sunrise Child Health Point","Mirpur 10","Dhaka","EPI outreach centre","Sat, Mon, Wed","9:00 AM – 1:00 PM","01712048193",4.8,1.2,["EPI vaccines","Growth monitoring","Nutrition counselling"]],
["Rainbow EPI Corner","Uttara Sector 11","Dhaka","EPI outreach centre","Sun, Tue, Thu","9:00 AM – 12:30 PM","01819473026",4.7,2.4,["EPI vaccines","Vitamin A","Deworming"]],
["Little Shield Clinic","Dhanmondi 27","Dhaka","Child clinic","Every day","10:00 AM – 8:00 PM","01913758264",4.9,3.1,["EPI vaccines","Paediatric check-up","Growth monitoring"]],
["Padma Family Health Centre","Narail Sadar","Narail","Family health centre","Sat – Thu","9:00 AM – 2:00 PM","01716520948",4.6,0.8,["EPI vaccines","Antenatal care","Nutrition counselling"]],
["Green Crescent Child Point","Agrabad","Chattogram","EPI outreach centre","Sat, Tue, Thu","9:00 AM – 1:00 PM","01816394715",4.7,1.9,["EPI vaccines","Growth monitoring"]],
["Riverbend Health Post","Sonadanga","Khulna","Health post","Sun, Wed, Thu","9:00 AM – 12:00 PM","01914827630",4.5,2.2,["EPI vaccines","Vitamin A"]],
["Mango Grove EPI Centre","Shaheb Bazar","Rajshahi","EPI outreach centre","Sat, Mon, Thu","9:00 AM – 1:00 PM","01718365092",4.6,1.5,["EPI vaccines","Deworming","Nutrition counselling"]],
["Tea Garden Child Clinic","Zindabazar","Sylhet","Child clinic","Sat – Thu","10:00 AM – 7:00 PM","01817540983",4.8,2.8,["EPI vaccines","Paediatric check-up"]],
["Bay Breeze Health Point","Nathullabad","Barishal","Health post","Sun, Tue, Wed","9:00 AM – 12:30 PM","01912673845",4.5,3.4,["EPI vaccines","Growth monitoring"]],
["North Star Child Centre","Jahaj Company Mor","Rangpur","Family health centre","Sat – Thu","9:00 AM – 2:00 PM","01715920476",4.7,1.1,["EPI vaccines","Antenatal care","Vitamin A"]],
["Lotus Family Clinic","Kandirpar","Cumilla","Child clinic","Every day","9:30 AM – 8:30 PM","01818746320",4.8,2.0,["EPI vaccines","Paediatric check-up","Growth monitoring"]],
["Brahmaputra Health Post","Charpara","Mymensingh","Health post","Sat, Wed, Thu","9:00 AM – 12:00 PM","01917385064",4.6,2.6,["EPI vaccines","Nutrition counselling"]]]
.map((c,i)=>({id:i+1,name:c[0],area:c[1],city:c[2],type:c[3],days:c[4],hours:c[5],phone:c[6],rating:c[7],km:c[8],services:c[9]}));

function chrome(){
 const page=document.body.dataset.page;
 $$("nav a").forEach(a=>{if(a.dataset.p===page)a.classList.add("on")});
 const ub=$("#userBtn"),u=user();
 if(ub&&u){ub.textContent="Hi, "+u.name.split(" ")[0];ub.href="dashboard.html"}
 const tb=$("#themeBtn");if(store.get("vt_theme","light")==="dark")document.body.classList.add("dark");
 if(tb)tb.onclick=()=>{document.body.classList.toggle("dark");store.set("vt_theme",document.body.classList.contains("dark")?"dark":"light")};
 const mb=$("#menuBtn");if(mb)mb.onclick=()=>$("nav").classList.toggle("open");
}
function ensureModal(){let m=$("#appModal");if(m)return m;
 m=document.createElement("div");m.className="modal";m.id="appModal";
 m.innerHTML='<div class="modalbox" id="appModalBox"></div>';document.body.appendChild(m);
 m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("open")});return m}
function openModal(html){const m=ensureModal();$("#appModalBox").innerHTML=html;m.classList.add("open")}
function closeModal(){$("#appModal")?.classList.remove("open")}

function childBarHTML(){
 const cs=children(),act=activeChild();
 if(!act)return`<div class="childbar"><div class="avatar" style="background:var(--amber)">+</div>
  <div style="flex:1"><b>No child added yet</b><br><span class="muted">Add your child and VaxTrack Kids builds the full EPI schedule from the date of birth.</span></div>
  <button class="btn" data-addchild>Add your child</button></div>`;
 const p=progressOf(act);
 return`<div class="childbar"><div class="avatar" style="background:${act.color}">${esc(act.name[0])}</div>
 <div style="flex:1;min-width:180px"><b style="font-size:19px">${esc(act.name)}</b> <span class="pill teal">${ageText(act.dob)}</span>
 ${p.overdue?`<span class="pill rose">${p.overdue} overdue</span>`:""}<br>
 <span class="muted">Born ${fmt(act.dob)} · ${p.given} of ${p.total} doses given (${p.pct}%) · ${esc(act.centre||"No centre set")}</span></div>
 ${cs.length>1?`<label style="margin:0">Child <select id="childSwitch" style="width:auto;margin:0">${cs.map(c=>`<option value="${c.id}" ${c.id===act.id?"selected":""}>${esc(c.name)}</option>`).join("")}</select></label>`:""}
 <button class="btn ghost small" data-editchild>Edit</button><button class="btn small" data-addchild>+ Add child</button></div>`}
function mountChildBar(onChange){
 const el=$("#childBar");if(!el)return;
 el.innerHTML=childBarHTML();
 const sw=$("#childSwitch");if(sw)sw.onchange=()=>{store.set("vt_active",sw.value);
  toast("Now viewing "+activeChild().name+" 🛡️");mountChildBar(onChange);onChange&&onChange()};
 $$("[data-addchild]").forEach(b=>b.onclick=()=>childForm(null,onChange));
 const ed=$("[data-editchild]");if(ed)ed.onclick=()=>childForm(activeChild(),onChange);
}
function childForm(child,onChange){
 const c=child||{name:"",dob:"",sex:"Girl",blood:"",centre:CENTRE_NAMES[0],notes:""};
 openModal(`<h2>${child?"Edit "+esc(child.name):"Add your child"}</h2>
 <p class="muted">The EPI schedule is generated from the date of birth. Always follow the dates on your child's EPI card.</p>
 <form id="childForm"><label>Child's name</label><input id="cfName" value="${esc(c.name)}" placeholder="e.g. Ayaan Rahman">
 <div class="grid2"><div><label>Date of birth</label><input id="cfDob" type="date" value="${c.dob}" max="${today()}"></div>
 <div><label>Sex</label><select id="cfSex">${["Girl","Boy"].map(s=>`<option ${c.sex===s?"selected":""}>${s}</option>`).join("")}</select></div></div>
 <div class="grid2"><div><label>Blood group (optional)</label><select id="cfBlood"><option value="">Not known yet</option>${["A+","A-","B+","B-","O+","O-","AB+","AB-"].map(s=>`<option ${c.blood===s?"selected":""}>${s}</option>`).join("")}</select></div>
 <div><label>Usual vaccination centre</label><select id="cfCentre">${CENTRE_NAMES.map(n=>`<option ${c.centre===n?"selected":""}>${n}</option>`).join("")}</select></div></div>
 <label>Notes (allergies, health worker's advice…)</label><textarea id="cfNotes" rows="2">${esc(c.notes||"")}</textarea>
 <p><button class="btn" type="submit">${child?"Save changes":"Add child & build schedule"}</button>
 <button class="btn ghost" type="button" id="cfCancel">Cancel</button>
 ${child?'<button class="btn danger" type="button" id="cfDelete" style="float:right">Delete child</button>':""}</p></form>`);
 $("#cfCancel").onclick=closeModal;
 const del=$("#cfDelete");if(del)del.onclick=()=>{
  if(!confirm("Delete "+child.name+" and all their vaccine, growth and comfort records on this device?"))return;
  store.set("vt_children",children().filter(x=>x.id!==child.id));
  ["vt_records","vt_growth","vt_comfort"].forEach(k=>{const o=store.get(k,{});delete o[child.id];store.set(k,o)});
  if(store.get("vt_active","")===child.id)store.set("vt_active",(children()[0]||{}).id||"");
  closeModal();toast(child.name+"'s profile deleted");mountChildBar(onChange);onChange&&onChange()};
 $("#childForm").onsubmit=e=>{e.preventDefault();
  const name=$("#cfName").value.trim(),dob=$("#cfDob").value;
  if(name.length<2)return toast("Please enter your child's name");
  if(!dob||dob>today())return toast("Please enter a valid date of birth (not in the future)");
  const data={name,dob,sex:$("#cfSex").value,blood:$("#cfBlood").value,centre:$("#cfCentre").value,notes:$("#cfNotes").value.trim()};
  const cs=children();
  if(child){Object.assign(cs.find(x=>x.id===child.id),data);store.set("vt_children",cs);toast(name+"'s profile updated 🛡️")}
  else{const nc={id:"ch"+Date.now(),color:AV_COLORS[cs.length%AV_COLORS.length],...data};
   cs.push(nc);store.set("vt_children",cs);store.set("vt_active",nc.id);
   toast("Welcome, "+name+"! EPI schedule built from "+fmt(dob)+" 🛡️")}
  closeModal();mountChildBar(onChange);onChange&&onChange()};
}
function emptyState(what){return`<div class="card" style="text-align:center;padding:44px"><h2>Add your child to see ${what}</h2>
 <p class="lead" style="margin:auto">One date of birth is all it takes — VaxTrack Kids builds the full Bangladesh EPI schedule with due dates and reminders.</p>
 <p><button class="btn" data-addchild2>Add your child</button></p></div>`}
function bindEmpty(onChange){$$("[data-addchild2]").forEach(b=>b.onclick=()=>childForm(null,onChange))}

function home(){
 const act=activeChild();
 if(act){const p=progressOf(act);
  $("#todayCard").innerHTML=`<div class="grid2" style="align-items:center">
   <div style="display:flex;gap:22px;align-items:center;flex-wrap:wrap"><div>${ringHTML(p.pct,p.given+" of "+p.total+" doses given")}</div>
   <div style="flex:1;min-width:200px"><p class="eyebrow">🛡️ ${esc(act.name)} · ${ageText(act.dob)}</p>
   <h2 style="margin-top:2px">${p.pct>=100?"Fully protected, mashallah!":p.overdue?"A dose needs catching up":"Right on track"}</h2>
   <p class="lead">${nextText(act)}</p>
   <p><a class="btn" href="schedule.html">Open schedule</a> <a class="btn ghost" href="centres.html">Find a centre</a></p></div></div>
   <div>${scheduleFor(act).filter(x=>!x.given).slice(0,4).map(x=>`<div class="dose"><span style="display:flex;gap:12px;align-items:center"><span class="check ${x.status}">${x.status==="overdue"?"!":"◷"}</span><span><b>${x.name}</b><br><span class="muted">${x.visit.label} visit · due ${fmt(x.due)}</span></span></span>${statusPill(x.status)}</div>`).join("")||'<p class="muted">No doses outstanding.</p>'}
   <p class="muted">Reminder lead time: ${store.get("vt_settings",{leadDays:7}).leadDays} days before each visit — change it in your <a href="dashboard.html">dashboard</a>.</p></div></div>`;
 }else{$("#todayCard").innerHTML=emptyState("the schedule");bindEmpty(home)}
 $("#visitGrid").innerHTML=VISITS.map((v,i)=>`<div class="tstep"><div class="dot">${i+1}</div><b>${v.label}</b>
  <p class="muted" style="margin:4px 0">${v.doses.map(d=>d[1]).join(" · ")}</p>
  <p class="muted">${v.doses.length} dose${v.doses.length===1?"":"s"}</p></div>`).join("");
 $("#learnPreview").innerHTML=ARTICLES.slice(0,3).map(a=>`<div class="card"><img src="images/${a.img}" alt=""><p><span class="pill">${a.cat}</span> <span class="muted">${a.mins} min read</span></p><h3>${a.title}</h3><p class="muted">${a.body.slice(0,130)}…</p><a class="btn ghost small" href="library.html">Read in Library</a></div>`).join("");
}

function doseForm(child,dose,onChange){
 const rec=recordsOf(child.id)[dose.code]||{};
 openModal(`<h2>${rec.date?"Edit":"Mark given"} — ${dose.name}</h2>
 <p class="muted">${esc(child.name)} · ${dose.visit.label} visit · protects against ${dose.protects.toLowerCase()}. Copy the details from the EPI card.</p>
 <form id="doseForm"><div class="grid2"><div><label>Date given</label><input id="dfDate" type="date" value="${rec.date||today()}" max="${today()}"></div>
 <div><label>Batch / lot number</label><input id="dfBatch" value="${esc(rec.batch||"")}" placeholder="e.g. PENTA-7712"></div></div>
 <label>Centre</label><select id="dfCentre">${CENTRE_NAMES.map(n=>`<option ${(rec.centre||child.centre)===n?"selected":""}>${n}</option>`).join("")}</select>
 <label>Notes</label><textarea id="dfNotes" rows="2" placeholder="How did it go? Any reaction?">${esc(rec.notes||"")}</textarea>
 <p><button class="btn" type="submit">Save dose ✓</button> <button class="btn ghost" type="button" id="dfCancel">Cancel</button></p></form>`);
 $("#dfCancel").onclick=closeModal;
 $("#doseForm").onsubmit=e=>{e.preventDefault();const date=$("#dfDate").value;
  if(!date||date>today())return toast("Enter the date the dose was given (not in the future)");
  if(date<child.dob)return toast("That date is before "+child.name+" was born");
  const all=store.get("vt_records",{});all[child.id]=all[child.id]||{};
  all[child.id][dose.code]={date,centre:$("#dfCentre").value,batch:$("#dfBatch").value.trim(),notes:$("#dfNotes").value.trim()};
  store.set("vt_records",all);closeModal();
  const p=progressOf(child);
  toast(dose.name+" saved for "+child.name+" 🛡️ "+p.given+" of "+p.total+" doses done ("+p.pct+"%)");
  onChange&&onChange()};
}
function schedulePage(){
 mountChildBar(schedulePage);
 const act=activeChild(),box=$("#scheduleBox");
 if(!act){box.innerHTML=emptyState("the EPI schedule");bindEmpty(schedulePage);return}
 const p=progressOf(act),sched=scheduleFor(act);
 box.innerHTML=`<div class="card"><div style="display:flex;gap:24px;align-items:center;flex-wrap:wrap">
  <div>${ringHTML(p.pct,p.given+" of "+p.total+" doses")}</div>
  <div style="flex:1;min-width:240px"><p class="eyebrow">${esc(act.name)}'s EPI journey</p>
  <h2 style="margin-top:2px">${nextText(act)}</h2>
  <div class="progress"><i style="width:${p.pct}%"></i></div>
  <p class="muted">${sched.filter(x=>x.status==="given").length} given · ${sched.filter(x=>x.status==="due").length} due soon · ${p.overdue} overdue · ${sched.filter(x=>x.status==="upcoming").length} upcoming</p>
  <p class="noprint"><button class="btn small" id="printRecord">Print vaccination record</button>
  <button class="btn ghost small" id="csvRecord">Export CSV</button>
  <a class="btn ghost small" href="comfort.html">Log after-vaccine comfort</a></p></div></div></div>
 <div class="note" style="margin:20px 0"><b>Please note:</b> dates here are calculated from ${esc(act.name)}'s date of birth using the Bangladesh EPI schedule. Always follow the dates written on your child's EPI card and your health worker's advice — VaxTrack Kids is a record-keeping helper, not medical advice.</div>
 ${VISITS.map(v=>{const doses=sched.filter(x=>x.visit.id===v.id);
  const cls=doses.every(x=>x.given)?"done":doses.some(x=>x.status==="overdue")?"overdue":"";
  return`<div class="card visit ${cls}" style="margin-bottom:18px"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px">
   <h3 style="font-size:21px">${v.label} visit <span class="muted">· ${v.age}</span></h3>
   <span class="pill ${cls==="done"?"solid":""}">${cls==="done"?"✓ Visit complete":"Due "+fmt(doses[0].due)}</span></div>
  ${doses.map(x=>`<div class="dose"><span style="display:flex;gap:13px;align-items:center;flex:1;min-width:230px">
    <span class="check ${x.status}">${x.given?"✓":x.status==="overdue"?"!":"◷"}</span>
    <span><b>${x.name}</b> <span class="muted">(${x.code})</span><br><span class="muted">Protects against ${x.protects.toLowerCase()}</span>
    ${x.given?`<br><span class="muted">Given ${fmt(x.given.date)} · ${esc(x.given.centre||"")}${x.given.batch?" · batch "+esc(x.given.batch):""}${x.given.notes?"<br>“"+esc(x.given.notes)+"”":""}</span>`
     :`<br><span class="muted">Due ${fmt(x.due)}${diffD(x.due,today())<0?" · "+(-diffD(x.due,today()))+" days ago":" · in "+diffD(x.due,today())+" days"}</span>`}</span></span>
    <span style="display:flex;gap:8px;align-items:center">${statusPill(x.status)}
    ${x.given?`<button class="btn ghost small noprint" data-editdose="${x.code}">Edit</button><button class="btn ghost small noprint" data-undodose="${x.code}">Undo</button>`
     :`<button class="btn small noprint" data-markdose="${x.code}">Mark given</button>`}</span></div>`).join("")}</div>`}).join("")}`;
 $$("[data-markdose],[data-editdose]").forEach(b=>b.onclick=()=>{
  const code=b.dataset.markdose||b.dataset.editdose;
  doseForm(act,sched.find(x=>x.code===code),schedulePage)});
 $$("[data-undodose]").forEach(b=>b.onclick=()=>{
  if(!confirm("Remove the given record for "+b.dataset.undodose+"?"))return;
  const all=store.get("vt_records",{});delete all[act.id][b.dataset.undodose];store.set("vt_records",all);
  toast(b.dataset.undodose+" moved back to not given");schedulePage()});
 $("#printRecord").onclick=()=>window.print();
 $("#csvRecord").onclick=()=>exportCsv(act);
}
function exportCsv(child){
 const rows=[["child","date_of_birth","vaccine","code","visit","due_date","status","date_given","centre","batch","notes"]];
 scheduleFor(child).forEach(x=>rows.push([child.name,child.dob,x.name,x.code,x.visit.label,x.due,x.status,
  x.given?x.given.date:"",x.given?x.given.centre||"":"",x.given?x.given.batch||"":"",
  (x.given?x.given.notes||"":"").replace(/,/g," ")]));
 const blob=new Blob([rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(",")).join("\n")],{type:"text/csv"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);
 a.download="vaxtrack-"+child.name.toLowerCase().replace(/\s+/g,"-")+".csv";a.click();
 toast("Vaccination record downloaded as CSV 🛡️")}

function growthPage(){
 mountChildBar(growthPage);
 const act=activeChild(),box=$("#growthBox");
 if(!act){box.innerHTML=emptyState("growth tracking");bindEmpty(growthPage);return}
 const entries=(store.get("vt_growth",{})[act.id]||[]).slice().sort((a,b)=>a.date<b.date?-1:1);
 const last=entries[entries.length-1],first=entries[0];
 box.innerHTML=`<div class="stats" style="margin-top:0">
  <div class="stat"><b>${last?last.weight+" kg":"—"}</b><span>Latest weight</span></div>
  <div class="stat"><b>${last?last.height+" cm":"—"}</b><span>Latest length / height</span></div>
  <div class="stat"><b>${last&&last.head?last.head+" cm":"—"}</b><span>Head circumference</span></div>
  <div class="stat"><b>${last&&first?"+"+(last.weight-first.weight).toFixed(1)+" kg":"—"}</b><span>Gained since birth record</span></div></div>
 <div class="grid2" style="align-items:start">
 <div class="card"><h3>${esc(act.name)}'s growth curve</h3>
  <label>Chart</label><select id="metricSel"><option value="weight">Weight (kg)</option><option value="height">Length / height (cm)</option><option value="head">Head circumference (cm)</option></select>
  <div id="growthChart"></div>
  <p class="muted">A steady curve matters more than any single number. If growth flattens or falls, discuss feeding and illness with your health worker.</p></div>
 <div class="card"><h3>Add a measurement</h3><form id="growthForm">
  <label>Date</label><input id="gDate" type="date" value="${today()}" max="${today()}">
  <div class="grid2"><div><label>Weight (kg)</label><input id="gWeight" type="number" step="0.1" min="1" max="40" placeholder="e.g. 7.4"></div>
  <div><label>Length / height (cm)</label><input id="gHeight" type="number" step="0.1" min="30" max="140" placeholder="e.g. 67"></div></div>
  <label>Head circumference (cm, optional)</label><input id="gHead" type="number" step="0.1" min="25" max="60" placeholder="e.g. 42.5">
  <button class="btn" type="submit" style="width:100%">Save measurement</button></form></div></div>
 <div class="card" style="margin-top:20px"><h3>Measurement history</h3>
 ${entries.length?`<table><tr><th>Date</th><th>Age</th><th>Weight</th><th>Length/height</th><th>Head</th><th></th></tr>
  ${entries.slice().reverse().map(e=>`<tr><td>${fmt(e.date)}</td><td>${ageTextAt(act.dob,e.date)}</td><td>${e.weight} kg</td><td>${e.height} cm</td><td>${e.head?e.head+" cm":"—"}</td>
  <td><button class="btn ghost small" data-delgrowth="${e.id}">Delete</button></td></tr>`).join("")}</table>`
  :'<p class="muted">No measurements yet — add the first one above.</p>'}</div>`;
 function draw(){
  const metric=$("#metricSel").value,pts=entries.filter(e=>e[metric]);
  const el=$("#growthChart");
  if(pts.length<2){el.innerHTML='<p class="muted">Add at least two measurements to see the curve.</p>';return}
  const W=520,H=260,P=42,vals=pts.map(e=>+e[metric]);
  const min=Math.min(...vals),max=Math.max(...vals),span=(max-min)||1;
  const X=i=>P+i*(W-2*P)/(pts.length-1),Y=v=>H-P-((v-min)/span)*(H-2*P);
  const line=pts.map((e,i)=>X(i).toFixed(1)+","+Y(+e[metric]).toFixed(1)).join(" ");
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" style="width:100%" role="img" aria-label="Growth chart">
   ${[0,.5,1].map(f=>{const v=min+span*f;return`<line x1="${P}" x2="${W-P}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${P-6}" y="${Y(v)+4}" text-anchor="end" font-size="11" fill="var(--muted)">${v.toFixed(1)}</text>`}).join("")}
   <polyline points="${line}" fill="none" stroke="var(--teal)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
   ${pts.map((e,i)=>`<circle cx="${X(i)}" cy="${Y(+e[metric])}" r="5.5" fill="var(--sky)"/><text x="${X(i)}" y="${H-14}" text-anchor="middle" font-size="10.5" fill="var(--muted)">${fmtS(e.date)}</text>`).join("")}</svg>`}
 $("#metricSel").onchange=draw;draw();
 $("#growthForm").onsubmit=e=>{e.preventDefault();
  const date=$("#gDate").value,w=+$("#gWeight").value,h=+$("#gHeight").value,head=$("#gHead").value?+$("#gHead").value:null;
  if(!date||date>today())return toast("Enter a valid measurement date");
  if(!(w>=1&&w<=40))return toast("Weight should be between 1 and 40 kg");
  if(!(h>=30&&h<=140))return toast("Length/height should be between 30 and 140 cm");
  if(head!==null&&!(head>=25&&head<=60))return toast("Head circumference should be between 25 and 60 cm");
  const all=store.get("vt_growth",{});all[act.id]=all[act.id]||[];
  all[act.id].push({id:"g"+Date.now(),date,weight:w,height:h,head});store.set("vt_growth",all);
  toast("Measurement saved for "+act.name+" 📏");growthPage()};
 $$("[data-delgrowth]").forEach(b=>b.onclick=()=>{
  const all=store.get("vt_growth",{});all[act.id]=all[act.id].filter(x=>x.id!==b.dataset.delgrowth);
  store.set("vt_growth",all);toast("Measurement deleted");growthPage()});
}
function ageTextAt(dob,date){const days=diffD(date,dob);
 if(days<60)return days+" days";const m=Math.floor(days/30.44);
 return m<24?m+" months":Math.floor(m/12)+"y "+(m%12)+"m"}

const SYMPTOMS=["Fever","Fussiness","Sleepiness","Mild swelling","Redness","Poor appetite","Mild rash","Vomiting","Diarrhoea","No reaction"];
function comfortPage(){
 mountChildBar(comfortPage);
 const act=activeChild(),box=$("#comfortBox");
 if(!act){box.innerHTML=emptyState("the comfort log");bindEmpty(comfortPage);return}
 const entries=(store.get("vt_comfort",{})[act.id]||[]).slice().sort((a,b)=>a.date<b.date?1:-1);
 let picked=[];
 box.innerHTML=`<div class="grid2" style="align-items:start">
 <div class="card"><h3>Log how ${esc(act.name)} felt</h3><form id="comfortForm">
  <div class="grid2"><div><label>Date</label><input id="cDate" type="date" value="${today()}" max="${today()}"></div>
  <div><label>After which dose?</label><select id="cDose">${ALL_DOSES.map(d=>`<option>${d.name}</option>`).join("")}<option>General check-up</option></select></div></div>
  <label>Temperature (°C, optional)</label><input id="cTemp" type="number" step="0.1" min="35" max="42" placeholder="e.g. 38.2">
  <label>What did you notice?</label><div class="chips" id="cChips">${SYMPTOMS.map(s=>`<button type="button" class="chip" data-v="${s}">${s}</button>`).join("")}</div>
  <label>Care notes</label><textarea id="cNotes" rows="3" placeholder="What helped? Extra feeds, cool cloth, cuddles…"></textarea>
  <button class="btn" type="submit" style="width:100%">Save comfort log</button></form></div>
 <div><div class="card"><h3>Comfort care at home</h3>
  <p>🤱 Extra breastfeeds or fluids, light clothing, and plenty of cuddles help most babies through the first day.</p>
  <p>🧊 A cool, clean cloth on a sore or swollen spot eases tenderness.</p>
  <p>🌡️ Mild fever for a day or two is common, especially after Pentavalent. Paracetamol only at the dose your health worker advises for your child's weight.</p>
  <div class="note"><b>Seek care promptly</b> for difficulty breathing, swelling of the face or lips, unusual sleepiness, convulsions, a fever that is very high or lasts beyond two days — or whenever you are worried. You know your baby best.</div></div>
 <div class="card" style="margin-top:20px"><h3>${esc(act.name)}'s comfort history</h3>
 ${entries.length?entries.map(e=>`<div class="dose"><span style="flex:1;min-width:220px"><b>${esc(e.dose)}</b> · ${fmt(e.date)}
   ${e.temp?`<span class="pill ${e.temp>=38.5?"rose":"amber"}">${e.temp}°C</span>`:""}<br>
   <span class="muted">${e.symptoms.length?e.symptoms.map(esc).join(", "):"No symptoms noted"}${e.notes?"<br>“"+esc(e.notes)+"”":""}</span>
   ${e.temp>=38.5?'<br><span class="muted">Higher fever recorded — if it happens again, contact your health worker for advice.</span>':""}</span>
   <button class="btn ghost small" data-delcomfort="${e.id}">Delete</button></div>`).join("")
  :'<p class="muted">Nothing logged yet. After the next visit, note how your child felt — it helps the health worker next time.</p>'}</div></div></div>`;
 $$("#cChips .chip").forEach(c=>c.onclick=()=>{const v=c.dataset.v;
  picked=picked.includes(v)?picked.filter(x=>x!==v):[...picked,v];c.classList.toggle("sel")});
 $("#comfortForm").onsubmit=e=>{e.preventDefault();
  const date=$("#cDate").value,temp=$("#cTemp").value?+$("#cTemp").value:null;
  if(!date||date>today())return toast("Enter a valid date");
  if(temp!==null&&!(temp>=35&&temp<=42))return toast("Temperature should be between 35.0 and 42.0 °C");
  if(!picked.length&&!$("#cNotes").value.trim())return toast("Pick what you noticed, or add a care note");
  const all=store.get("vt_comfort",{});all[act.id]=all[act.id]||[];
  all[act.id].push({id:"cf"+Date.now(),date,dose:$("#cDose").value,temp,symptoms:picked,notes:$("#cNotes").value.trim()});
  store.set("vt_comfort",all);toast("Comfort log saved 💙");comfortPage()};
 $$("[data-delcomfort]").forEach(b=>b.onclick=()=>{
  const all=store.get("vt_comfort",{});all[act.id]=all[act.id].filter(x=>x.id!==b.dataset.delcomfort);
  store.set("vt_comfort",all);toast("Comfort entry deleted");comfortPage()});
}

function libraryPage(){
 const cats=["All",...new Set(ARTICLES.map(a=>a.cat))];
 $("#libCat").innerHTML=cats.map(c=>`<option>${c}</option>`).join("");
 function render(){const q=($("#libSearch").value||"").toLowerCase(),cat=$("#libCat").value,sort=$("#libSort").value,saved=store.get("vt_saved",[]);
  let list=ARTICLES.filter(a=>(cat==="All"||a.cat===cat)&&(a.title+" "+a.body).toLowerCase().includes(q));
  if(sort==="short")list.sort((a,b)=>a.mins-b.mins);if(sort==="long")list.sort((a,b)=>b.mins-a.mins);if(sort==="az")list.sort((a,b)=>a.title.localeCompare(b.title));
  $("#libCount").textContent=list.length+" article"+(list.length===1?"":"s")+" · "+saved.length+" saved";
  $("#libGrid").innerHTML=list.length?list.map(a=>`<div class="card"><img src="images/${a.img}" alt=""><p><span class="pill">${a.cat}</span> <span class="muted">${a.mins} min read</span></p><h3>${a.title}</h3><p class="muted">${a.body.slice(0,140)}…</p>
   <button class="btn small" data-read="${a.id}">Read</button> <button class="btn ghost small" data-save="${a.id}">${saved.includes(a.id)?"♥ Saved":"♡ Save"}</button></div>`).join("")
   :'<div class="card"><h3>No articles match</h3><p class="muted">Try a different search or category.</p></div>';
  $$("[data-read]").forEach(b=>b.onclick=()=>{const a=ARTICLES.find(x=>x.id==b.dataset.read);
   openModal(`<img src="images/${a.img}" alt=""><p><span class="pill">${a.cat}</span> <span class="muted">${a.mins} min read · reviewed by the VaxTrack Kids parent team</span></p><h2>${a.title}</h2><p>${a.body}</p>
   <p class="muted">General information only — not medical advice. For personal concerns, please talk to your health worker or a qualified clinician.</p>
   <button class="btn" id="readDone">Done reading</button>`);
   $("#readDone").onclick=closeModal});
  $$("[data-save]").forEach(b=>b.onclick=()=>{let s=store.get("vt_saved",[]);const id=+b.dataset.save;
   s=s.includes(id)?s.filter(x=>x!==id):[...s,id];store.set("vt_saved",s);
   toast(s.includes(id)?"Saved to your reading list ♥":"Removed from saved");render()});
 }
 ["libSearch","libCat","libSort"].forEach(id=>$("#"+id).addEventListener("input",render));render();
}

function centresPage(){
 mountChildBar(centresPage);
 const cities=["All cities",...new Set(CENTRES.map(c=>c.city))];
 const types=["All types",...new Set(CENTRES.map(c=>c.type))];
 $("#centreCity").innerHTML=cities.map(c=>`<option>${c}</option>`).join("");
 $("#centreType").innerHTML=types.map(c=>`<option>${c}</option>`).join("");
 function render(){const q=($("#centreSearch").value||"").toLowerCase(),city=$("#centreCity").value,type=$("#centreType").value,sort=$("#centreSort").value;
  let list=CENTRES.filter(c=>(city==="All cities"||c.city===city)&&(type==="All types"||c.type===type)&&
   (c.name+" "+c.area+" "+c.city+" "+c.services.join(" ")).toLowerCase().includes(q));
  if(sort==="rating")list.sort((a,b)=>b.rating-a.rating);if(sort==="near")list.sort((a,b)=>a.km-b.km);if(sort==="az")list.sort((a,b)=>a.name.localeCompare(b.name));
  const act=activeChild();
  $("#centreCount").textContent=list.length+" centre"+(list.length===1?"":"s")+(act?" · "+act.name+"'s centre is marked":"");
  $("#centreGrid").innerHTML=list.length?list.map(c=>{const full=c.name+", "+c.area+", "+c.city, mine=act&&act.centre===full;
   return`<div class="card" style="${mine?"border:2.5px solid var(--teal)":""}">
   <p><span class="pill teal">${c.type}</span> <span class="pill amber">★ ${c.rating}</span> <span class="pill">${c.km} km</span>${mine?' <span class="pill solid">✓ Your centre</span>':""}</p>
   <h3>${c.name}</h3><p class="muted">📍 ${c.area}, ${c.city}<br>🗓️ ${c.days} · ${c.hours}<br>💉 ${c.services.join(" · ")}</p>
   <p><a class="btn small" href="tel:+88${c.phone}">Call ${c.phone}</a>
   ${act&&!mine?`<button class="btn ghost small" data-setcentre="${esc(full)}">Set as ${esc(act.name.split(" ")[0])}'s centre</button>`:""}</p>
   <p class="muted">EPI vaccines are free at government EPI centres. Bring your child's EPI card.</p></div>`}).join("")
   :'<div class="card"><h3>No centres match</h3><p class="muted">Try another city or clear the search.</p></div>';
  $$("[data-setcentre]").forEach(b=>b.onclick=()=>{const cs=children(),a=activeChild();
   cs.find(x=>x.id===a.id).centre=b.dataset.setcentre;store.set("vt_children",cs);
   toast(a.name+"'s centre set to "+b.dataset.setcentre+" 🛡️");mountChildBar(centresPage);render()});
 }
 ["centreSearch","centreCity","centreType","centreSort"].forEach(id=>$("#"+id).addEventListener("input",render));render();
}

function pricingPage(){
 $("#planGrid").innerHTML=PLANS.map(pl=>`<div class="card" style="${pl.badge?"border:2.5px solid var(--teal)":""}">
  ${pl.badge?`<span class="pill solid">${pl.badge}</span>`:""}<h3>${pl.name}</h3>
  <p class="price">${tk(pl.price)}<span style="font-size:16px;color:var(--muted)"> ${pl.per}</span></p>
  <ul>${pl.feats.map(f=>`<li>${f}</li>`).join("")}</ul>
  <a class="btn" href="checkout.html?plan=${pl.id}">Choose ${pl.name}</a></div>`).join("");
}
function checkoutPage(){
 const id=new URLSearchParams(location.search).get("plan")||"yearly";
 const pl=PLANS.find(x=>x.id===id)||PLANS[1];let discount=0;
 function paint(){const total=Math.round(pl.price*(1-discount));
  $("#orderBox").innerHTML=`<h3>${pl.name}</h3><p class="muted">${pl.feats.join(" · ")}</p>
  <table><tr><td>Plan price</td><td>${tk(pl.price)}</td></tr>
  ${discount?`<tr><td>Promo discount (${discount*100}%)</td><td>−${tk(pl.price-total)}</td></tr>`:""}
  <tr><td><b>Total today</b></td><td><b>${tk(total)}</b></td></tr></table>
  <p class="muted">EPI vaccines themselves are always free at government centres — Family Plus pays for reminders, records and support.</p>`}
 paint();
 $("#promoBtn").onclick=()=>{const code=$("#promo").value.trim().toUpperCase();
  if(code==="KIDS20"){discount=.2;toast("KIDS20 applied — 20% off 🛡️")}
  else if(code==="FAMILY50"){discount=.5;toast("FAMILY50 applied — 50% off 🛡️")}
  else{discount=0;toast("That code is not valid. Try KIDS20.")}
  paint()};
 $("#payForm").onsubmit=e=>{e.preventDefault();const method=$("#method").value,acc=$("#account").value.trim();
  if(!user()){toast("Please log in or create your free account first");setTimeout(()=>location.href="login.html",900);return}
  if((method==="bKash"||method==="Nagad")&&!/^01[3-9]\d{8}$/.test(acc))return toast("Enter a valid 11-digit "+method+" number (01XXXXXXXXX)");
  if(method==="Card"&&acc.replace(/\s/g,"").length<16)return toast("Enter the full 16-digit card number");
  const total=Math.round(pl.price*(1-discount));
  const orders=store.get("vt_orders",[]);
  orders.push({id:"VT"+Date.now().toString().slice(-6),plan:pl.name,total,method,date:today()});
  store.set("vt_orders",orders);store.set("vt_plan",pl.name);
  toast("Welcome to "+pl.name+" 🛡️ Payment of "+tk(total)+" confirmed.");
  setTimeout(()=>location.href="dashboard.html",1300)};
}

function authPages(page){
 if(page==="signup"){$("#authForm").onsubmit=async e=>{e.preventDefault();
  const name=$("#name").value.trim(),email=$("#email").value.trim().toLowerCase(),pw=$("#password").value;
  const childName=$("#childName").value.trim(),childDob=$("#childDob").value;
  if(name.length<2)return toast("Please enter your name");
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return toast("Please enter a valid email");
  if(pw.length<8)return toast("Password needs at least 8 characters");
  if(childName&&(!childDob||childDob>today()))return toast("Add your child's date of birth, or leave both child fields empty");
  const users=store.get("vt_users",[]);
  if(users.some(u=>u.email===email))return toast("An account with this email already exists — log in instead");
  users.push({name,email,pass:await hash(email+pw),joined:today()});store.set("vt_users",users);
  if(childName){const cs=children();
   const nc={id:"ch"+Date.now(),name:childName,dob:childDob,sex:$("#childSex").value,blood:"",centre:CENTRE_NAMES[0],notes:"",color:AV_COLORS[cs.length%AV_COLORS.length]};
   cs.push(nc);store.set("vt_children",cs);store.set("vt_active",nc.id)}
  store.set("vt_session",{name,email});
  toast("Welcome to VaxTrack Kids, "+name.split(" ")[0]+" 🛡️");
  setTimeout(()=>location.href="dashboard.html",900)}}
 if(page==="login"){$("#authForm").onsubmit=async e=>{e.preventDefault();
  const email=$("#email").value.trim().toLowerCase(),pw=$("#password").value;
  const u=store.get("vt_users",[]).find(x=>x.email===email);
  if(!u)return toast("No account found for this email — create one free");
  if(u.pass!==await hash(email+pw))return toast("Incorrect password — try again or use Forgot password");
  store.set("vt_session",{name:u.name,email});
  toast("Welcome back, "+u.name.split(" ")[0]+" 🛡️");
  setTimeout(()=>location.href="dashboard.html",800)}}
 if(page==="forgot"){let resetEmail="";
  $("#authForm").onsubmit=e=>{e.preventDefault();const email=$("#email").value.trim().toLowerCase();
   if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return toast("Please enter a valid email");
   if(!store.get("vt_users",[]).some(u=>u.email===email))
    return toast("No account found for this email on this device — check the spelling or create an account");
   resetEmail=email;$("#resetBox").style.display="block";
   toast("Account found 💌 Choose a new password below")};
  $("#resetForm").onsubmit=async e=>{e.preventDefault();
   const pw=$("#newPassword").value,pw2=$("#newPassword2").value;
   if(pw.length<8)return toast("Password needs at least 8 characters");
   if(pw!==pw2)return toast("The two passwords do not match");
   const users=store.get("vt_users",[]);users.find(u=>u.email===resetEmail).pass=await hash(resetEmail+pw);
   store.set("vt_users",users);toast("Password updated 🛡️ Log in with your new password");
   setTimeout(()=>location.href="login.html",1000)}}
}

function dashboardPage(){
 const u=user();if(!u){location.href="login.html";return}
 mountChildBar(dashboardPage);
 const act=activeChild(),s=store.get("vt_settings",{leadDays:7,reminders:{},channel:"SMS + app"});
 $("#dashHead").innerHTML=`<p class="eyebrow">Your dashboard</p><h1 style="font-size:40px">Assalamu alaikum, ${esc(u.name.split(" ")[0])} 🛡️</h1>
 <p class="lead">${act?esc(act.name)+" is "+ageText(act.dob)+". "+nextText(act):"Add your child to build their EPI schedule."}</p>
 <p><span class="pill solid">${store.get("vt_plan","Free plan")}</span> <span class="pill">${children().length} child${children().length===1?"":"ren"} tracked</span></p>`;
 $("#dashSummary").innerHTML=act?(()=>{const p=progressOf(act);return`<div style="display:flex;gap:20px;align-items:center;flex-wrap:wrap">
   <div>${ringHTML(p.pct,p.given+" of "+p.total+" doses")}</div>
   <div style="flex:1;min-width:200px"><h3>${esc(act.name)}</h3><p class="muted">Born ${fmt(act.dob)}${act.blood?" · blood group "+act.blood:""}<br>${esc(act.centre||"")}${act.notes?"<br>“"+esc(act.notes)+"”":""}</p>
   <p><a class="btn small" href="schedule.html">Schedule</a> <a class="btn ghost small" href="growth.html">Growth</a> <a class="btn ghost small" href="comfort.html">Comfort log</a></p></div></div>`})()
  :emptyState("your child's progress");
 if(!act)bindEmpty(dashboardPage);
 $("#childrenList").innerHTML=children().length?children().map(c=>{const p=progressOf(c);
  return`<div class="switch"><span style="display:flex;gap:12px;align-items:center"><span class="avatar" style="background:${c.color};width:42px;height:42px;font-size:19px">${esc(c.name[0])}</span>
  <span><b>${esc(c.name)}</b>${act&&c.id===act.id?' <span class="pill solid">Viewing</span>':""}<br><span class="muted">${ageText(c.dob)} · ${p.given}/${p.total} doses (${p.pct}%)${p.overdue?" · "+p.overdue+" overdue":""}</span></span></span>
  ${act&&c.id!==act.id?`<button class="btn ghost small" data-switchchild="${c.id}">View</button>`:""}</div>`}).join("")
  :'<p class="muted">No children yet.</p>';
 $$("[data-switchchild]").forEach(b=>b.onclick=()=>{store.set("vt_active",b.dataset.switchchild);dashboardPage()});
 $("#leadSel").value=String(s.leadDays||7);
 $("#leadSel").onchange=e=>{s.leadDays=+e.target.value;store.set("vt_settings",s);
  toast("Reminders will arrive "+s.leadDays+" day"+(s.leadDays===1?"":"s")+" before each visit 🔔")};
 $("#channelSel").value=s.channel||"SMS + app";
 $("#channelSel").onchange=e=>{s.channel=e.target.value;store.set("vt_settings",s);toast("Reminder channel: "+s.channel)};
 const rem=s.reminders||{};
 $("#remList").innerHTML=[["due","Visit coming up","Before each EPI visit, with the centre and what to bring"],
  ["overdue","Missed-dose nudge","A gentle reminder if a dose passes its due date"],
  ["comfort","Comfort check-in","The evening after vaccination — how is your baby feeling?"],
  ["growth","Monthly growth","A monthly nudge to weigh and measure"]]
  .map(([k,t,d])=>`<div class="switch"><span><b>${t}</b><br><span class="muted">${d}</span></span><input type="checkbox" data-rem="${k}" ${rem[k]?"checked":""}></div>`).join("");
 $$("[data-rem]").forEach(cb=>cb.onchange=()=>{s.reminders=s.reminders||{};s.reminders[cb.dataset.rem]=cb.checked;
  store.set("vt_settings",s);toast("Reminder "+(cb.checked?"on 🔔":"off"))});
 const orders=store.get("vt_orders",[]);
 $("#orderList").innerHTML=orders.length?`<table><tr><th>Order</th><th>Plan</th><th>Paid</th><th>Method</th><th>Date</th></tr>`+
  orders.slice().reverse().map(o=>`<tr><td>${o.id}</td><td>${o.plan}</td><td>${tk(o.total)}</td><td>${o.method}</td><td>${fmt(o.date)}</td></tr>`).join("")+"</table>"
  :'<p class="muted">You are on the free plan. <a href="pricing.html">See Family Plus</a> for smart reminders and shared family views.</p>';
 const saved=store.get("vt_saved",[]);
 $("#savedList").innerHTML=saved.length?saved.map(id=>{const a=ARTICLES.find(x=>x.id===id);
  return a?`<div class="switch"><span><b>${a.title}</b><br><span class="muted">${a.cat} · ${a.mins} min</span></span><a class="btn ghost small" href="library.html">Read</a></div>`:""}).join("")
  :'<p class="muted">No saved articles yet — tap ♡ Save in the <a href="library.html">Library</a>.</p>';
 $("#recordBox").innerHTML=act?`<h3>Vaccination record — ${esc(act.name)}</h3>
  <p class="muted">Born ${fmt(act.dob)}${act.blood?" · blood group "+act.blood:""} · usual centre: ${esc(act.centre||"—")} · printed ${fmt(today())} from VaxTrack Kids</p>
  <table><tr><th>Vaccine</th><th>Visit</th><th>Due</th><th>Given</th><th>Centre</th><th>Batch</th></tr>
  ${scheduleFor(act).map(x=>`<tr><td><b>${x.name}</b></td><td>${x.visit.label}</td><td>${fmtS(x.due)}</td>
   <td>${x.given?fmt(x.given.date):x.status}</td><td>${x.given?esc(x.given.centre||"—"):"—"}</td><td>${x.given?esc(x.given.batch||"—"):"—"}</td></tr>`).join("")}</table>
  <p class="muted">Keep this with the official EPI card. Always follow the dates on the card and your health worker's advice.</p>`
  :'<p class="muted">Add a child to generate a printable record.</p>';
 $("#printRecord").onclick=()=>window.print();
 $("#exportCsv").onclick=()=>{if(act)exportCsv(act);else toast("Add a child first")};
 $("#logoutBtn").onclick=()=>{localStorage.removeItem("vt_session");toast("Logged out — stay protected 🛡️");setTimeout(()=>location.href="index.html",800)};
 $("#deleteData").onclick=()=>{if(!confirm("Delete all your VaxTrack Kids children, records and account on this device? This cannot be undone."))return;
  Object.keys(localStorage).filter(k=>k.startsWith("vt_")).forEach(k=>localStorage.removeItem(k));
  store.set("vt_wiped",true);toast("Everything deleted. You are in control of your family's data.");
  setTimeout(()=>location.href="index.html",1000)};
}

function contactPage(){$("#contactForm").onsubmit=e=>{e.preventDefault();
 if($("#cname").value.trim().length<2)return toast("Please enter your name");
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test($("#cemail").value.trim()))return toast("Please enter a valid email");
 if($("#cmsg").value.trim().length<10)return toast("Tell us a little more (10+ characters)");
 toast("Message sent 💌 We reply within one working day.");e.target.reset()}}
function faqPage(){$$(".faq-q").forEach(b=>b.onclick=()=>{const a=b.nextElementSibling;const open=a.style.display==="block";
 $$(".faq-a").forEach(x=>x.style.display="none");a.style.display=open?"none":"block"})}

document.addEventListener("DOMContentLoaded",()=>{chrome();const page=document.body.dataset.page;
 ({home,schedule:schedulePage,growth:growthPage,comfort:comfortPage,library:libraryPage,centres:centresPage,
   pricing:pricingPage,checkout:checkoutPage,dashboard:dashboardPage,contact:contactPage,faq:faqPage}[page]||(()=>{}))();
 if(["signup","login","forgot"].includes(page))authPages(page);
 const nl=$("#newsForm");if(nl)nl.onsubmit=e=>{e.preventDefault();const em=$("#newsEmail").value.trim();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return toast("Please enter a valid email");
  toast("Subscribed 🛡️ One gentle parent letter a month, no spam.");nl.reset()}});
