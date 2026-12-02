/* Танилцуулах (demo) хувилбар: Claude-ийн орчингүйгээр хөтөч дотор ажиллана. Өгөгдөл зөвхөн тухайн хөтөчийн санах ойд түр хадгалагдана. */
(()=>{
const store={};const subs=[];let n=0;
const col=name=>store[name]||(store[name]={});
const clone=o=>JSON.parse(JSON.stringify(o));
function snapOf(name,order){let docs=Object.entries(col(name)).map(([id,d])=>({id,data:()=>clone(d)}));if(order){const [f,dir]=order;docs.sort((a,b)=>{const x=a.data()[f]||"",y=b.data()[f]||"";return (x<y?-1:x>y?1:0)*(dir==="desc"?-1:1)})}return {docs}}
function notify(name){subs.filter(s=>s.name===name).forEach(s=>setTimeout(()=>s.cb(snapOf(name,s.order)),0))}
function docRef(path){const [name,id]=path.split("/");return {id,
  async set(d){col(name)[id]=clone(d);notify(name)},
  async update(d){const cur=col(name)[id];if(!cur)throw {code:"not_found"};Object.assign(cur,clone(d));notify(name)},
  async delete(){delete col(name)[id];notify(name)},
  async get(){const d=col(name)[id];return {exists:!!d,data:()=>d}}}}
function colRef(name,order){return {
  doc(id){return docRef(name+"/"+(id||("d"+(++n)+Math.random().toString(36).slice(2,8))))},
  orderBy(f,dir){return colRef(name,[f,dir])},
  onSnapshot(cb){subs.push({name,order,cb});setTimeout(()=>cb(snapOf(name,order)),0);return ()=>{}}}}
const db={collection:colRef,doc:docRef};
const user={async id(){return "u_demo"},async me(){return {name:"Демо хэрэглэгч"}},async profiles(ids){const o={};ids.forEach(i=>o[i]={name:"Демо хэрэглэгч"});return o}};
const sample=async()=>({text:""});
sample.json=async(prompt)=>{await new Promise(r=>setTimeout(r,1200));const en=/in English/.test(prompt);const cats=(prompt.match(/one per check: ([\d, ]+)/)||[,"1,2,3,4,5,6,7,8,9"])[1].split(",").map(x=>Number(x.trim()));
  return {checks:cats.map(c=>({category:c,result:en?"Demo result (sample answer)":"Жишээ үр дүн (демо хариу)",score:c===3||c===8?1:0,confidence:0.8,data_found:true,note:""})),
  summary:en?"Demo conclusion: in the live system Claude analyses the evidence entered for each check.":"Демо дүгнэлт: бодит системд Claude чиглэл бүрт оруулсан нотлогоог шинжилж дүгнэнэ.",recommendations:[],limitations:en?"Demo version.":"Танилцуулах хувилбар."}};
const downloads={async save({filename,data}){const blob=data instanceof Blob?data:new Blob([data],{type:/\.html$/.test(filename)?"text/html;charset=utf-8":"application/octet-stream"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);return true}};
window.claude={use:async nm=>({db,user,sample,downloads}[nm]||null)};
window.addEventListener("load",()=>{
  const bar=document.createElement("div");bar.className="demobar";bar.innerHTML="<b>Танилцуулах хувилбар</b> · Жишээ өгөгдөлтэй. Таны оруулсан өгөгдөл хадгалагдахгүй, хуудсыг дахин ачаалахад анхны байдалдаа орно. AI-ийн хариу жишээ. Баруун дээд буланд үүргээ сольж үзнэ үү.";document.body.prepend(bar);
  const st=document.createElement("style");st.textContent=".demobar{background:#fff7e6;color:#5c4400;border-bottom:1px solid #f1d58a;padding:8px 16px;font:13px/1.4 'Noto Sans',system-ui,sans-serif;text-align:center}.demobar b{font-weight:700}";document.head.appendChild(st);
  let tries=0;const go=()=>{tries++;try{if(typeof S!=="undefined"&&S.loaded&&S.db&&S.me){if(!S.requests.length&&!(S.portal||[]).length)seed();return}}catch(e){}if(tries<40)setTimeout(go,150)};go();
});
})();
