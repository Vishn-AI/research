const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const toast = (message, error=false) => { const el=$("#toast"); el.textContent=message; el.className=error?"show error":"show"; clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.className="",4200); };
const pretty = value => JSON.stringify(value,null,2);
async function api(path, options={}) {
  const response=await fetch("/api"+path,{...options,headers:{"content-type":"application/json",...(options.headers||{})},body:options.body?JSON.stringify(options.body):undefined});
  const raw=await response.text(); let data; try{data=raw?JSON.parse(raw):{};}catch{data={error:raw||"Unexpected response"};}
  if(!response.ok) throw new Error(data.error||("HTTP "+response.status));
  return data;
}
function lines(value){return String(value||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);}
function formObject(form){
  const data=Object.fromEntries(new FormData(form).entries());
  for(const key of ["success_criteria","metrics","evidence_refs","limitations"]) if(key in data && !["metrics"].includes(key)) data[key]=lines(data[key]);
  if("metrics" in data && form.dataset.route==="/research/experiments") data.metrics=lines(data.metrics);
  if("metrics" in data && form.dataset.route==="/research/results") {try{data.metrics=JSON.parse(data.metrics)}catch{throw new Error("Metrics must be valid JSON.")}}
  if("seed_schedule" in data) data.seed_schedule=String(data.seed_schedule).split(",").map(x=>x.trim()).filter(Boolean).map(Number);
  if("verified" in data) data.verified=true;
  return data;
}
function renderActivity(workspace){
  const entries=[];
  for(const [kind,records] of Object.entries({Objective:workspace.objectives,Hypothesis:workspace.hypotheses,Source:workspace.sources,Experiment:workspace.experiments,Result:workspace.results,Finding:workspace.findings}))
    for(const record of Object.values(records||{})) entries.push({kind,record});
  entries.sort((a,b)=>String(b.record.created_at||b.record.registered_at||b.record.recorded_at||"").localeCompare(String(a.record.created_at||a.record.registered_at||a.record.recorded_at||"")));
  $("#activity").className="activity"+(entries.length?"":" empty");
  $("#activity").innerHTML=entries.length?entries.slice(0,14).map(({kind,record})=>'<div class="activity-row"><small>'+kind.toUpperCase()+'</small><strong>'+escapeHtml(record.title||record.statement||record.id)+'</strong><small>'+escapeHtml(record.id)+'</small></div>').join(""):"No research records yet.";
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function refresh(){
  try{
    const [research,status]=await Promise.all([api("/research"),api("/status")]);
    const w=research.workspace||{}, integrity=research.integrity||{};
    $("#connection").textContent="RUNTIME CONNECTED";$("#connection").classList.add("ok");
    $("#m-objectives").textContent=Object.keys(w.objectives||{}).length;
    $("#m-hypotheses").textContent=Object.keys(w.hypotheses||{}).length;
    $("#m-experiments").textContent=Object.keys(w.experiments||{}).length;
    $("#m-results").textContent=Object.keys(w.results||{}).length;
    $("#m-integrity").textContent=integrity.ok?"VALID":"BROKEN";
    $("#integrity-card").textContent=integrity.ok?"Chain verified":"Integrity failure";
    $("#integrity-detail").textContent=(integrity.verified_events??0)+" events · head "+String(integrity.head_hash||"").slice(0,18)+"…";
    $("#runtime-card").textContent=status.scheduler?.paused?"Scheduler paused":"Runtime responding";
    $("#runtime-detail").textContent="External teacher autorun: "+(status.external_training_enabled?"enabled":"disabled")+" · daily budget "+(status.budget?.dailyLimitUsd??"configured by runtime");
    $("#updated").textContent="Synced "+new Date().toLocaleTimeString();
    renderActivity(w);
    $("#capabilities").textContent=pretty({status,integrity});
  }catch(error){$("#connection").textContent="CONNECTION FAILED";$("#connection").classList.remove("ok");$("#integrity-card").textContent="Unavailable";toast(error.message,true);}
}
$$(".tab").forEach(button=>button.addEventListener("click",()=>{$$(".tab").forEach(x=>x.classList.toggle("active",x===button));$$(".panel").forEach(x=>x.classList.toggle("active",x.id===button.dataset.tab));}));
$("#refresh").addEventListener("click",refresh);
$$("form[data-route]").forEach(form=>form.addEventListener("submit",async event=>{event.preventDefault();const button=form.querySelector("button");button.disabled=true;try{const data=formObject(form);const result=await api(form.dataset.route,{method:"POST",body:data});toast("Record committed: "+(result.record?.id||"success"));form.reset();await refresh();}catch(error){toast(error.message,true);}finally{button.disabled=false;}}));
$$("[data-action]").forEach(button=>button.addEventListener("click",async()=>{button.disabled=true;try{const body=button.dataset.action==="/pause"?{reason:"Paused from local research workbench"}:{};const result=await api(button.dataset.action,{method:"POST",body});$("#action-output").classList.remove("hidden");$("#action-output").textContent=pretty(result);toast("Runtime action completed.");await refresh();}catch(error){toast(error.message,true);}finally{button.disabled=false;}}));
$("#teach-form").addEventListener("submit",async event=>{event.preventDefault();const button=event.currentTarget.querySelector("button");button.disabled=true;try{const body=Object.fromEntries(new FormData(event.currentTarget).entries());const result=await api("/teach",{method:"POST",body});$("#action-output").classList.remove("hidden");$("#action-output").textContent=pretty(result);toast("Teacher session returned.");}catch(error){toast(error.message,true);}finally{button.disabled=false;}});
$("#load-capabilities").addEventListener("click",async()=>{try{$("#capabilities").textContent=pretty(await api("/capabilities"));}catch(e){toast(e.message,true);}});
$("#load-sessions").addEventListener("click",async()=>{try{const result=await api("/sessions?limit=50");$("#sessions-list").className="activity";$("#sessions-list").innerHTML=(result.items||[]).map(s=>'<div class="activity-row"><small>'+escapeHtml(s.domain||"SESSION")+'</small><strong>'+escapeHtml(s.objective||s.id)+'</strong><button data-session="'+escapeHtml(s.id)+'">Inspect</button></div>').join("")||"No sessions recorded.";$$("[data-session]").forEach(b=>b.addEventListener("click",async()=>{try{$("#session-detail").classList.remove("hidden");$("#session-detail").textContent=pretty(await api("/sessions/"+encodeURIComponent(b.dataset.session)));}catch(e){toast(e.message,true);}}));}catch(e){toast(e.message,true);}});
refresh();
