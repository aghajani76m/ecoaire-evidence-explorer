const $ = s => document.querySelector(s)
if(typeof data==="undefined") { $("#content").textContent="Study data could not load. Keep data.js beside index.html and reload."; throw Error("Missing study data") }
const {studies, evidence, pairs, checks, contrasts} = data
const byId = Object.fromEntries(evidence.map(e=>[e.id,e]))
const places = {A:"Netherlands",B:"Brazil",C:"Connecticut"}
const names = ["Findings","Compare studies","Knowledge map","Check claims","Sources"]
const state = {view:0,group:"ABC",field:"All",node:"all",filter:"All",site:"all",endpoint:"",path:"",query:"",contrast:"",assessment:"",outcome:""}
const dialog = $("dialog")
const choices = (key,items)=>items.map(([id,label])=>`<button data-key="${key}" data-value="${id}" aria-pressed="${state[key]==id}">${label}</button>`).join("")
const refs = ids => ids.map(id=>`<button class="ref" title="View evidence ${id}: ${byId[id].outcome}" data-id="${id}">${id} ↗</button>`).join(" ")
const link = s=>`<a href="https://doi.org/${s.doi}" target="_blank" rel="noopener">DOI ↗</a> · ${pdf(s,1,"PDF")} ${s.alternate?` · <a target="_blank" rel="noopener" href="${s.alternate}">Full text (PMC) ↗</a>`:""}`
const studyLabel = k=>`<b class="badge">${k}</b> ${places[k]}`
function panel(title,body){
  $("#panel").innerHTML=`<h2 id="heading">${title}</h2>${body}`
  dialog.showModal()
  dialog.scrollTop=0
}
$("#guide").onclick=()=>panel("Reading guide",`<p><b>Biotic resistance</b> means that organisms already present can limit newcomers. Here we ask whether more native species make a difference.</p>
<p><b>Richness</b> counts species. <b>Biomass</b> measures their mass. A single species can produce a lot of biomass.</p>
<p><b>Start with Findings.</b> Choose a bar or evidence code to see the exact result. Compare studies to see how the question changes. The map connects questions to tests, not causes to effects.</p>
<p><b>Supports</b> means a result matches the specific prediction at p &lt; 0.05. <b>Inconclusive</b> does not prove no effect. A p-value is not an effect size. Contradicts means evidence against a specific prediction. Not tested and not reported are missing tests or estimates, not null findings. No vote counting.</p>`)

const labels={supports:"Supports this prediction",neutral:"Inconclusive",contradicts:"Contradicts this prediction",untested:"Not tested",unreported:"Not reported"}
function verdict(status){return Object.hasOwn(labels,status)?labels[status]:"Unclassified"}
const pdf=(s,n,label)=>`<a target="_blank" rel="noopener" href="${s.pdf}#page=${n}">${label} ↗</a>`
function inspect(id){
 const e=byId[id],s=studies[e.study]
 panel(id+" · "+e.outcome,`<small>Reported result · ${s.citation}</small>
 <div class="note"><b>${e.reported_result}</b><br>${e.p_relation}</div>
 ${pdf(s,e.pdf_page,"PDF p. "+e.pdf_page)} · ${e.locator}<br>${link(s)}
 <h3>Our interpretation</h3><b class="chip ${e.assessment}">${verdict(e.assessment)}</b>
 <p>Prediction: ${e.prediction}</p><p>${e.reason}</p>
 <span class="chip">Estimate: ${e.direction}</span> <span class="chip">${e.role}</span>
 <p>Comparison: ${e.reference}<br>Effect: ${e.effect||"Not reported in this test"}<br>SE / CI: not identified for this estimate<br>Sample: ${e.n?e.n+" "+(e.study==="C"?(e.scale==="County"?"counties":"lakes"):"mesocosms"):e.sampleNote||"Subset size not reported"}</p>
 ${e.warning?`<p class="warn">${e.warning}</p>`:""}<p>${s.limit}</p>
 ${["B09","B13"].includes(id)?figure():""}<hr>${s.title}`)
}
function attachment(){
  return `<div class="split"><article><small>Root attachment · % of experimental units</small>
  ${["A01","B01"].map(id=>{
    const e=byId[id], {planted,bare}=e.groups
    return `<h3>${studyLabel(e.study)} <span>${studies[e.study].citation}</span></h3><small>Fisher’s exact test · OR ${e.stat.value} · ${verdict(e.assessment)} · ${e.p_relation}</small>${[bare,planted].map((ratio,i)=>{
      const [n,d]=ratio, pct=(100*n/d).toFixed(1)
      return `<button class="bar" data-id="${id}"><span>${i?"Planted":"Bare"} <em>${n}/${d}</em></span><i><u style="width:${pct}%"></u></i><b>${pct}%</b></button>`
    }).join("")}`
  }).join("")}<p class="hint">Select a bar for the original test. Only six bare units per study: percentages are sensitive to a single observation. No between-study test. Counts show units with attached roots / units observed.</p></article>
  <aside><small>What changed?</small><h2>Roots tell only part of the story.</h2><p>In the Netherlands, attachment was less frequent with native plants. In Brazil, there was no clear difference in attachment, yet growth slowed.</p>${refs(["A01","B01","B05"])}<p>These tests compare plants with bare sediment, not many species with few.</p></aside></div>`
}

function figure(){
 return `<figure><img width="470" height="468" src="fig1d.png" alt="Published relative growth model. The orange line slopes down across zero to three species; the dashed black line is nearly flat across one to three."><figcaption>Solid orange: 0–3. Dashed black: 1–3. Both original fits are shown. <a href="https://doi.org/10.1038/s41598-020-62660-1">Petruzzella et al. (2020), Fig. 1d</a>, cropped · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></figcaption></figure>`
}
const modes = ["presence","full","planted"]
const comparisons = ["Presence","Including zero","Planted only"]
function finding(e){
 if(e.id==="B15")return "Lower with more native biomass"
 if(e.contrast==="field")return e.scale==="Plot"
   ? e.count+" of "+e.n+" lakes: "+(e.assessment==="neutral"?"no clear link":e.direction+" association")
   : "No clear association · "+e.effect
 if(e.assessment==="neutral")return e.contrast==="presence"?"No clear difference":"No clear trend"
 if(e.effect?.includes("%"))return e.effect
 return e.direction==="higher"?"Increases with richness":e.contrast==="presence"?"Less frequent with plants":
   e.contrast==="mass"?"Lower with more native biomass":"Declines with richness"
}
function growth(){
 const outcomes=data.sensitivity.outcomes
 return `<article><small>Brazil · Published models, not a recalculation</small>
 <div class="split"><div><h3>One growth rate, three questions</h3>
 ${["Do plants matter? · Bare vs planted","Does growth slow across 0–3 species?","Does adding species help within 1–3?"].map((q,i)=>{
 const e=byId[outcomes[3][modes[i]]]
 return `<div class="note"><b>${q}</b><br>${finding(e)} · ${e.p_relation} ${refs([e.id])}</div>`
 }).join("")}</div>${figure()}</div>
 <h3>Why does the conclusion change?</h3>
 <p>Including bare sediment mixes two questions: introducing plants and adding species. Removing zero isolates the second question. Among planted units, we cannot establish an extra reduction in relative growth (daily change in log dry mass). ${studies.B.limit}</p>
 <h3>All four outcomes</h3>
 <p>Read across a row to compare the published tests. Select a column heading to highlight it, or a code for the full result.</p>
 <table class="matrix"><thead><tr><th scope="col">Outcome</th>${comparisons.map((label,i)=>`<th scope="col"><button data-column-focus="${i}" aria-pressed="false">${label}</button><br>${["Bare vs planted","0–3 species","1–3 species"][i]}</th>`).join("")}</tr></thead>
 <tbody>${outcomes.map(o=>`<tr><th scope="row">${o.label}</th>${modes.map((mode,i)=>{
 const e=byId[o[mode]]
 return `<td data-label="${comparisons[i]}"><strong>${finding(e)}</strong><div>${e.p_relation} ${refs([e.id])}</div></td>`
 }).join("")}</tr>`).join("")}</tbody></table>
 <p class="hint">No clear trend means inconclusive, not zero effect. Root mass uses a log scale in the planted-only model. Root:shoot measures allocation, not invasion success. The p-values do not measure effect size.</p>
 ${pdf(studies.B,2,"Table 1 & Fig. 1")} ${link(studies.B)}</article>
 <div class="note"><b>Across experiments</b> · Growth declined including zero in both countries. No equivalent planted-only slope was extracted for the Netherlands. Dutch native biomass rose with richness; Brazil showed no clear trend. ${refs(["A06","B09","A07","B14"])}</div>`
}
function field(){
 return `<article><small>Connecticut · Capers et al. · 103 lakes</small>
 <div class="grid">${["Plot","Lake","County"].map((scale,i)=>{
 const rows=evidence.filter(e=>e.scale===scale)
 return `<section><h3>${scale} level</h3><div class="scale s${i}"><svg aria-hidden="true" viewBox="0 0 230 94"><path class="County" d="M5 10L145 3 224 24 198 88 24 85Z"/><ellipse class="Lake" cx="70" cy="45" rx="45" ry="25"/><ellipse cx="166" cy="52" rx="28" ry="14"/><circle class="Plot" cx="64" cy="40" r="7"/><style>.scale.s${i} .${scale}{stroke:#9c400a;stroke-width:4;fill:#ffd798}</style></svg></div>
 <b>${["2 m plots within 60 lakes","63 invaded lakes","8 counties"][i]}</b>
 ${i===0?`<div class="stack">${rows.map(e=>`<button data-id="${e.id}" style="flex:${e.count}" class="${e.assessment}" aria-label="${finding(e)}">${e.count}</button>`).join("")}</div>After Bonferroni correction:`:"<p>Total native vs invasive species counts</p>"}
 ${rows.map(e=>`<div class="line">${finding(e)} ${i?e.p_relation:""} ${refs([e.id])}</div>`).join("")}</section>`
 }).join("")}</div>
 <small>Scale sketches, not geographic maps</small>
 <h3>Why spatial scale matters</h3><p>Within each lake the comparison uses vegetated plots. A local negative association need not appear in totals across lakes or counties. ${studies.C.limit}</p>
 <b>Density is a different question.</b> Higher native abundance rank was associated with lower occurrence for three of six invaders in 2,980 samples containing natives. ${pdf(studies.C,4,"Results, abundance")}</article>`
}
function findings(){
 return `<div class="note"><b>Across three studies</b> · Native vegetation can slow invader growth. The evidence does not establish that adding native species consistently provides extra protection.</div>
 <div class="row jumps"><b>Explore the findings</b><div class="tools">${["Attachment","Growth","Species count"].map((label,i)=>`<button data-jump="${i}">0${i+1} · ${label}</button>`).join("")}</div></div>
 ${["Does vegetation prevent attachment?","Does adding native species slow growth?","Do richer communities contain fewer invasive species?"].map((q,i)=>`<div class="chapter" tabindex="-1"><h2>0${i+1} · ${q}</h2>${[attachment,growth,field][i]()}</div>`).join("")}
 <aside><h2>What the studies tell us together</h2>Attachment, growth and species counts are not interchangeable. In Brazil growth slowed even without a clear attachment difference. Connecticut’s survey describes coexistence, not the effect of introducing plants. Compare like outcomes before judging whether studies disagree. ${refs(["B01","B05","C04"])}</aside>`
}
function compare(){
 const selected=pairs.filter(p=>state.group==="ABC"||p.pair===state.group)
 const fields={H:"Hypothesis",O:"Measures",C:"Context",E:"Evidence"}
 const keys=[...state.group]
 function cell(k,f){
 const s=studies[k], src=s.sources
 const [value,loc]={
 H:[`<b>Authors’ question</b><p>${s.hypothesis}</p><b>Our prediction</b><p>${s.prediction}</p>`,src.hypothesis],
 O:[s.operationalization,src.methods],
 C:[`<b>${s.design}</b><p>${s.unit}</p>${s.context}<p>${s.selection}</p>`,src.methods],
 E:[`${s.interpretation}<p>${refs(s.key)}</p>${s.limit}`,src.interpretation]
 }[f]
 return `<section><b>${studyLabel(k)} · ${s.citation}</b><p>${value}</p>${pdf(s,Number(loc.match(/\d+/)[0]),loc)}</section>`
 }
 return `<h2>Compare studies</h2><p><b>Focus comparison</b> · All details are shown by default. Narrow the studies or choose a single dimension below.</p><div class="tools">${choices("group",[["ABC","All three"],["AB","Netherlands + Brazil"],["AC","Netherlands + Connecticut"],["BC","Brazil + Connecticut"]])}</div>
 <h3>${selected.length===1?selected[0].question:"What counts as invasion success?"}</h3>
 <div class="tools">${choices("field",[["All","All details"],...Object.entries(fields),["Differences","Differences only"]])}</div>
 ${Object.entries(fields).filter(([f])=>["All",f].includes(state.field)).map(([f,v])=>`<h3>${f} · ${v} <span>${({H:"Conceptual scope",O:"Operational differences",C:"Study setting",E:"Inference limits"})[f]}</span></h3><div class="grid" style="--cols:${keys.length}">${keys.map(k=>cell(k,f)).join("")}</div>`).join("")}
 ${selected.map(x=>`<article class="pair"><small>${x.pair.split("").map(k=>places[k]).join(" vs ")}</small><h3>${x.question}</h3>${["measurement","meaning","context","conclusion"].map((k,i)=>`<div class="note"><b>${[x.pair==="AB"?"Same growth measure":"Different measures","Different question","Different context","What can we conclude?"][i]}</b><br>${x[k]} ${refs(x.links[i])}</div>`).join("")}</article>`).join("")}`
}
// HTML nodes provide the same keyboard order with or without the SVG edges.
const operations = {
 full:"Richness including zero", planted:"Richness above zero", field:"Observed richness",
 presence:"Presence vs absence", productivity:"Richness → native mass", mass:"Measured native biomass"
}
function mapView(){
 const eligible=evidence.filter(e=>(state.node==="all"||state.node===e.contrast)
   &&(state.site==="all"||state.site===e.study)
   &&(!state.endpoint||state.endpoint===e.outcome))
 // Keep evidence for the same measured outcome adjacent to reduce crossings.
 const order=[...new Set(eligible.map(e=>e.study+e.outcome))]
 const rows=eligible.sort((a,b)=>order.indexOf(a.study+a.outcome)-order.indexOf(b.study+b.outcome))
 const select=(key,label,values)=>`<label>${label}<select data-map="${key}">${values.map(([id,text])=>`<option value="${id}" ${state[key]===id?"selected":""}>${text}</option>`).join("")}</select></label>`
 const node=(key,text,kind,id)=>`<button class="node ${kind}" data-path="${id}" data-vertex="${key}" aria-pressed="false">${text}</button>`
 const vertices=new Map(),edges=new Map()
 for(const e of rows){
   const keys=["op-"+e.contrast,"site-"+e.study,"out-"+e.study+"-"+encodeURIComponent(e.outcome),"ev-"+e.id]
   const labels=[operations[e.contrast],places[e.study]+" · "+(e.study==="C"?"Survey":"Experiment"),e.outcome,e.id+" · "+verdict(e.assessment)]
   keys.forEach((key,i)=>{
     if(!vertices.has(key))vertices.set(key,{i,key,text:labels[i],id:e.id,ids:[],status:e.assessment})
     vertices.get(key).ids.push(e.id)
     if(i){
       const pair=keys[i-1]+"|"+key
       if(!edges.has(pair))edges.set(pair,[])
       edges.get(pair).push(e.id)
     }
   })
 }
 const columns=["Operationalized as","Tested in","Measures","Has evidence"]
 const selected=state.path
 const graph=columns.map((title,i)=>`<div class="layer"><small>${title}</small>${[...vertices.values()].filter(v=>v.i===i).map(v=>{
   const id=v.ids.includes(selected)?selected:v.id
   const html=i===3?`<button class="node proof ${v.status} leaf" data-id="${id}" data-vertex="${v.key}">${v.text}</button>`:node(v.key,v.text,["operation","study","outcome"][i],id)
   return html.replace('<button ', `<button data-records="${v.ids.join(" ")}" title="${i===3?byId[id].outcome+": "+finding(byId[id]):v.text+" · "+v.ids.length+" results"}" `).replace('class="node ', 'class="node '+(v.ids.includes(selected)?"lit ":"")).replace('aria-pressed="false"',`aria-pressed="${v.ids.includes(selected)}"`)
 }).join("")}</div>`).join("")
 graphEdges=[...edges].map(([key,ids])=>[...key.split("|"),ids])
 return `<h2>Knowledge map</h2><p>Hover or focus to trace related paths. Click to pin them, or select an evidence code for its source. Lines show membership, not causation.</p>
 <div class="tools map-filters">${select("node","Comparison",[["all","All comparisons"],...Object.entries(operations)])}
 ${select("site","Study",[["all","All studies"],...Object.entries(places)])}
 ${select("endpoint","Outcome",[["","All outcomes"],...[...new Set(evidence.map(e=>e.outcome))].map(o=>[o,o])])}
 <button id="allpaths">Reset map</button></div>
 <article class="network">
 <div class="row"><strong>${rows.length} of 27 results</strong><div class="tools zoom">
 <button data-zoom="-1" aria-label="Zoom out">−</button><button data-zoom="0">Fit to width</button><button data-zoom="1" aria-label="Zoom in">+</button>
 ${document.fullscreenEnabled?'<button id="fullscreen">Full screen</button>':""}</div></div>
 <div class="tools legend"><span class="supports">Supports</span><span class="contradicts">Contradicts</span><span class="neutral">Inconclusive</span><span class="missing">Unavailable / not comparable</span></div>
 <div class="root"><button id="root">Biotic resistance</button> → Native species richness</div>
 <p class="hint">Presence and biomass are related comparisons, not direct tests of additional richness. ${state.node==="planted"?"A: matching estimate not extracted. C: not applicable.":""}</p>
 ${rows.length?`<div class="viewport"><div class="canvas"><svg aria-hidden="true"></svg>${graph}</div></div>
 <div class="paths">${rows.map(e=>`<button class="leaf ${e.assessment}" data-id="${e.id}">${operations[e.contrast]} → ${places[e.study]} → ${e.outcome} → ${e.id} · ${verdict(e.assessment)}</button>`).join("")}</div>`:'<p class="missing">No matching record. This is not a neutral result. Choose another filter or show all 27.</p>'}
 </article>`

}

let graphEdges=[]
function drawEdges(){
 const svg=$(".canvas svg")
 if(!svg||!svg.clientWidth)return
 const bounds=svg.getBoundingClientRect()
 const positions=new Map([...document.querySelectorAll("[data-vertex]")].map(el=>[el.dataset.vertex,el.getBoundingClientRect()]))
 svg.innerHTML=graphEdges.map(([from,to,ids])=>{
   const a=positions.get(from),b=positions.get(to)
   const x=a.right-bounds.left,y=a.top+a.height/2-bounds.top
   const u=b.left-bounds.left,v=b.top+b.height/2-bounds.top,mid=(x+u)/2
   return `<path data-records="${ids.join(" ")}" d="M${x} ${y} C${mid} ${y} ${mid} ${v} ${u} ${v}"/>`
 }).join("")
 paint(pinned)
}
new ResizeObserver(drawEdges).observe($("#content"))
document.addEventListener("change",event=>{
 const key=event.target.dataset.map
 if(!key)return
 state[key]=event.target.value
 state.path=""
 render()
 $(`[data-map="${key}"]`).focus({preventScroll:true})
})
let pinned=[]
function paint(ids){
 for(const el of document.querySelectorAll(".canvas [data-records]")){
  const match=el.dataset.records.split(" ").some(id=>ids.includes(id))
  el.classList.toggle("dim",!!ids.length&&!match)
  el.classList.toggle(el.matches("path")?"active":"lit",match)
  if(el.hasAttribute("aria-pressed"))el.setAttribute("aria-pressed",el.dataset.records===pinned.join(" "))
 }
}
function pin(ids){
 pinned=ids
 state.path=ids.length===1?ids[0]:""
 paint(ids)
 syncAddress()
}
for(const type of ["mouseover","focusin","mouseout","focusout"]){
 document.addEventListener(type,event=>{
  const node=event.target.closest?.(".node")
  if(node)paint(type.endsWith("out")?pinned:node.dataset.records.split(" "))
 })
}
document.addEventListener("fullscreenchange",()=>{
 if($("#fullscreen"))$("#fullscreen").textContent=document.fullscreenElement?"Exit full screen":"Full screen"
 drawEdges()
})
function updateChapter(){
 const chapters=[...document.querySelectorAll(".chapter")]
 if(!chapters.length)return
 const active=Math.max(0,chapters.findLastIndex(el=>el.getBoundingClientRect().top<=Math.max(200,innerHeight*.32)))
 document.querySelectorAll("[data-jump]").forEach((el,i)=>el.setAttribute("aria-current",i===active?"location":"false"))
}
addEventListener("scroll",updateChapter,{passive:true})
new ResizeObserver(()=>{
 document.documentElement.style.setProperty("--nav-height",$("nav").offsetHeight+"px")
}).observe($("nav"))
const answers={}
function claims(){
 return `<h2>Check claims</h2><p>Three designed examples, not automated checks. Choose the rewrite that goes beyond the evidence.</p>
 ${checks.map((c,i)=>`<article class="claim" data-study="${c.study}"><small>0${i+1} · ${places[c.study]}</small><h3>${c.supported}</h3>
 <p>Which rewrite goes beyond the evidence?</p>${(c.study==="B"?["unsupported","control"]:["control","unsupported"]).map(k=>`<button data-check="${k}" class="leaf">${c[k]}</button>`).join("")}<div role="status">${answers[c.study]||""}</div><p>${refs(c.ids)}</p></article>`).join("")}`
}

function library(){
 const options=(label,k)=>`<label>${label} <select data-column="${k}"><option value="">All</option>${[...new Set(evidence.map(e=>e[k]))].map(v=>`<option value="${v}">${k==="assessment"?verdict(v):k==="contrast"?contrasts[v]:v}</option>`).join("")}</select></label>`
 return `<div class="row"><h2>Sources & evidence</h2><div class="tools"><a download href="evidence.csv">CSV ↓</a><a download href="analysis.json">JSON ↓</a></div></div>
 <div class="tools">${choices("filter",[["All","All studies"],...Object.entries(places)])}</div>
 <article><div class="tools"><label>Search <input type="search" id="search"></label>${options("Outcome","outcome")}${options("Contrast","contrast")}${options("Assessment","assessment")}</div>
 <div class="row"><p role="status" id="count"></p><button id="reset">Clear filters</button></div></article>
 ${Object.entries(studies).filter(([k])=>state.filter==="All"||k===state.filter).map(([k,s])=>`<article class="source"><h3>${studyLabel(k)} · ${s.citation}</h3>${s.title}<p>${link(s)}</p>
 <div class="record headings"><b>ID</b><b>Comparison</b><b>Outcome</b><b>Finding</b><b>Assessment</b></div>
 ${evidence.filter(e=>e.study===k).map(e=>`<button class="leaf record" data-id="${e.id}"><b>${e.id} ↗</b><span>${contrasts[e.contrast]}</span><span>${e.outcome}</span><strong>${finding(e)}</strong><span class="chip ${e.assessment}">${verdict(e.assessment)}</span></button>`).join("")}</article>`).join("")}`
}
function filterRows(){
 if(!$("#search"))return
 state.query=$("#search").value
 for(const el of document.querySelectorAll("[data-column]"))state[el.dataset.column]=el.value
 let n=0
 document.querySelectorAll(".leaf").forEach(el=>{
 const e=byId[el.dataset.id]
 el.hidden=![el.textContent,e.reported_result,e.prediction,e.locator,studies[e.study].citation].join(" ").toLowerCase().includes(state.query.trim().toLowerCase())||[...document.querySelectorAll("select[data-column]")].some(s=>s.value&&s.value!==e[s.dataset.column])
 if(!el.hidden)n++
 })
 for(const group of document.querySelectorAll(".source"))group.hidden=!group.querySelector(".leaf:not([hidden])")
 $("#reset").hidden=!(state.query||state.filter!=="All"||state.outcome||state.assessment||state.contrast)
 $("#count").textContent=n+(n===1?" result":" results")+" of "+evidence.length
 syncAddress()
}
document.addEventListener("input",filterRows)
function render(){
 $("#overview").hidden=state.view!==0
 $("#nav").innerHTML=choices("view",names.map((n,i)=>[i,n]))
 $("#content").innerHTML=[findings,compare,mapView,claims,library][state.view]()
 if($("#search")){
 $("#search").value=state.query
 for(const el of document.querySelectorAll("[data-column]"))el.value=state[el.dataset.column]
 }
 filterRows()
 pinned=state.path?[state.path]:[]
 updateChapter()
 drawEdges()
 syncAddress()
}
const initial={...state}
document.addEventListener("click",event=>{
 const button=event.target.closest("button")
 if(!button){
  if(event.target.closest(".network"))pin([])
  return
 }
 if(button.dataset.jump){
  const chapter=document.querySelectorAll(".chapter")[button.dataset.jump]
  chapter.focus({preventScroll:true})
  chapter.scrollIntoView()
  return
 }
 if(button.dataset.columnFocus){
  const col=Number(button.dataset.columnFocus)+1
  const on=button.getAttribute("aria-pressed")!=="true"
  for(const row of $(".matrix").rows)for(const cell of row.cells){
   cell.classList.toggle("focused",on&&cell.cellIndex===col)
   cell.querySelector("[data-column-focus]")?.setAttribute("aria-pressed",on&&cell.cellIndex===col)
  }
  return
 }
 if(button.dataset.zoom){
  const canvas=$(".canvas"),delta=Number(button.dataset.zoom)
  const scale=delta?Math.min(2,Math.max(.75,Number(canvas.dataset.scale||1)+delta*.25)):1
  canvas.dataset.scale=scale
  canvas.style.width=100*scale+"%"
  canvas.style.fontSize=scale+"rem"
  drawEdges()
  return
 }
 if(button.id==="fullscreen"){
  if(document.fullscreenElement)document.exitFullscreen()
  else $(".network").requestFullscreen()
  return
 }
 if(button.id==="start"){Object.assign(state,initial);render();$("#overview").scrollIntoView();$("#content").focus({preventScroll:true});return}
 const {key,value,id,check}=button.dataset
 if(button.dataset.path){
  const ids=button.dataset.records.split(" ")
  return pin(ids.join(" ")===pinned.join(" ")?[]:ids)
 }
 if(["allpaths","root"].includes(button.id)){
   resetMap()
   render()
   $("#"+button.id).focus({preventScroll:true})
   return
 }
 if(id){
   if(button.dataset.vertex)pin([id])
   return inspect(id)
 }
 if(check){
 const card=button.closest(".claim")
 const c=checks.find(x=>x.study===card.dataset.study)
 card.querySelector("[role=status]").innerHTML=answers[c.study]=`<div class="note"><b>${check==="unsupported"?"Correct. This overstates the finding.":"This preserves the meaning. Try the other statement."}</b> <br>${c.error}<p>Supported: ${c.supported}</p>Changed: ${c.unsupported.replace(c.change,"<mark>"+c.change+"</mark>")}<br> ${c.reason} ${studies[c.study].limit}</div>`
 return
 }
 if(key){
 state[key]=typeof state[key]==="number"?Number(value):value
 if(key==="view" && state.view===2)resetMap()
 render()
 if(key==="view")$(state.view?"#content":"#overview").scrollIntoView()
 document.querySelector(`[data-key="${key}"][aria-pressed=true]`).focus({preventScroll:true})
 }else if(button.id==="reset"){
 for(const k of ["filter","query","outcome","contrast","assessment"])state[k]=initial[k]
 render()
 $("#search").focus()
 }
})
function resetMap(){
 for(const key of ["node","site","endpoint","path"])state[key]=initial[key]
}
// Share only the active view. Other tabs keep their filters in memory.
const viewFilters = [
 [],
 ["group", "field"],
 ["node", "site", "endpoint", "path"],
 [],
 ["filter", "query", "contrast", "assessment", "outcome"]
]
function syncAddress(){
 const params=new URLSearchParams()
 for(const key of ["view", ...viewFilters[state.view]]){
  if(state[key]!==initial[key])params.set(key,state[key])
 }
 const url=new URL(location.href)
 url.hash=params.toString()
 if(url.href!==location.href)history.replaceState(null,"",url.href)
}
const allowed={view:names.map((_,i)=>i),node:["all",...Object.keys(contrasts)],path:Object.keys(byId),site:["all","A","B","C"],endpoint:evidence.map(e=>e.outcome),...Object.fromEntries(["outcome","contrast","assessment"].map(k=>[k,evidence.map(e=>e[k])])),group:["ABC","AB","AC","BC"],field:["All","H","O","C","E","Differences"],filter:["All","A","B","C"]}
for(const [k,v] of new URLSearchParams(location.hash.slice(1))){
 if(k==="query")state.query=v.slice(0,200)
 if(Object.hasOwn(allowed,k)&&allowed[k].map(String).includes(v))state[k]=typeof initial[k]==="number"?Number(v):v
}
// Older links stored a single comparison even when no filter was requested.
if(new URLSearchParams(location.hash.slice(1)).has("expand"))resetMap()
$("#overview").innerHTML=Object.entries(studies).map(([k,s],i)=>`<section><b>${studyLabel(k)}</b><br><small>${s.design}</small><div>${s.unit}</div>${["Slower growth including bare sediment.","No clear extra growth reduction among planted units.","No clear link between species counts across invaded lakes."][i]} ${refs([["A06","B13","C04"][i]])}</section>`).join("")
render()
