
// Simple state
const USERS = {
  "Ahmedallam": {pass:"5781829", role:"dev", name:"المهندس أحمد علام"},
  "Admin": {pass:"102030405060", role:"admin", name:"مدير النظام"}
};

function save(k,v){localStorage.setItem(k, JSON.stringify(v));}
function load(k,def){try{ return JSON.parse(localStorage.getItem(k)) ?? def; }catch(e){ return def; }}

// Sample data
const sample = {
  orders:[
    {id:1001, company:"مطاعم السعادة", client:"عميل 101", status:"قيد التنفيذ", price:2.7, driver:"محمود المصري", city:"الكويت"},
    {id:1002, company:"مخبوزات العطاء", client:"عميل 102", status:"تم التسليم", price:3.1, driver:"سالم الدارمي", city:"الفروانية"},
    {id:1003, company:"مطاعم السعادة", client:"عميل 103", status:"معلق", price:1.8, driver:"محمود المصري", city:"حولي"}
  ],
  drivers:[
    {name:"محمود المصري", phone:"50000000", vehicle:"دراجة", shifts:"صباحي", rating:4.7},
    {name:"سالم الدارمي", phone:"51111111", vehicle:"سيارة", shifts:"مسائي", rating:4.2}
  ],
  accounting:[
    {date:"2025-08-10", type:"قبض", amount:120.5, note:"دفعة شركة السعادة"},
    {date:"2025-08-11", type:"صرف", amount:45.0, note:"بنزين وصيانة"}
  ]
};
if(!load("at_data")) save("at_data", sample);

function $(q,root=document){ return root.querySelector(q); }
function $all(q,root=document){ return [...root.querySelectorAll(q)]; }

// Login logic
function handleLogin(){
  const u = $("#user").value.trim();
  const p = $("#pass").value.trim();
  if(USERS[u] && USERS[u].pass===p){
    save("at_user", {u, role:USERS[u].role, name:USERS[u].name});
    sessionStorage.setItem("showSplash","1");
    location.href="index.html";
  }else{
    alert("بيانات الدخول غير صحيحة");
  }
}

// Splash on index
function maybeSplash(){
  if(sessionStorage.getItem("showSplash")==="1"){
    const s = $(".splash");
    s.classList.remove("hide");
    setTimeout(()=>{
      s.classList.add("hide");
      sessionStorage.removeItem("showSplash");
    }, 3000);
  }
}

// Sidebar behavior (collapsible)
function bindSidebar(){
  $all(".menu .item").forEach(it=>{
    it.addEventListener("click", e=>{
      const sub = it.nextElementSibling;
      if(sub && sub.classList.contains("sub")){
        sub.style.display = sub.style.display==="block" ? "none" : "block";
      }
    });
  });
}

// KPIs demo
function fillKPIs(){
  const data = load("at_data", sample);
  const total = data.orders.length;
  const done  = data.orders.filter(o=>o.status==="تم التسليم").length;
  const running = data.orders.filter(o=>o.status==="قيد التنفيذ").length;
  const pending = data.orders.filter(o=>o.status==="معلق").length;
  $("#k_total .v").textContent = total;
  $("#k_done .v").textContent = done;
  $("#k_run .v").textContent = running;
  $("#k_pen .v").textContent = pending;
  $("#k_best .v").textContent = "محمود / 8";
}

// Simple table utilities
function renderTable(tbody, rows, cols){
  tbody.innerHTML = rows.map(r=>`<tr>${cols.map(c=>`<td>${r[c]??""}</td>`).join("")}</tr>`).join("");
}
function bindTableTools(root, rows, cols, filename="data"){
  const search = root.querySelector(".tool-search");
  const tbody  = root.querySelector("tbody");
  const ths = root.querySelectorAll("th.sortable");
  let cur = rows.slice();
  function apply(){
    const term = (search.value||"").trim();
    let filtered = cur;
    if(term){
      const t = term.toLowerCase();
      filtered = cur.filter(r=>Object.values(r).some(v=>String(v).toLowerCase().includes(t)));
    }
    renderTable(tbody, filtered, cols);
  }
  search.addEventListener("input", apply);
  ths.forEach((th,idx)=>{
    let asc=true;
    th.addEventListener("click", ()=>{
      const key = cols[idx];
      cur.sort((a,b)=> (a[key] > b[key] ? 1 : -1) * (asc?1:-1));
      asc=!asc;
      apply();
    });
  });
  root.querySelector(".tool-export").addEventListener("click", ()=>{
    const csv = [cols.join(",")].concat(cur.map(r=>cols.map(c=>`"${String(r[c]).replace('"','""')}"`).join(","))).join("\n");
    const blob = new Blob([csv], {type:"text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href=url; a.download=filename+".csv"; a.click();
    URL.revokeObjectURL(url);
  });
  apply();
}

// Notifications
function bindBell(){
  const b = $(".bell");
  if(!b) return;
  b.addEventListener("click", ()=> b.classList.toggle("open"));
}

// Role + welcome name
function paintUser(){
  const u = load("at_user");
  if(!u){ location.href="login.html"; return; }
  const tag = $("#welcome");
  if(tag) tag.textContent = `مرحبًا ${u.u}`;
  const role = $("#role");
  if(role) role.textContent = (u.role==="dev" ? "إعدادات المطوّر" : "لوحة المدير");
  if(u.role!=="dev"){
    const devItem = document.querySelector('[data-section="dev"]');
    if(devItem) devItem.style.display = "none";
  }
}

// Expose init hooks
window.AT = { maybeSplash, fillKPIs, bindSidebar, bindBell, paintUser, bindTableTools, renderTable };
