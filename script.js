const STORAGE_KEY = "masire-man-goals-v1";

const defaultGoals = [
  { id:"marriage", title:"ازدواج و دیدار حضوری", emoji:"❤️", description:"دیدار حضوری با فرد موردنظرت و شناخت بیشتر؛ هدف زمانی ۲ تا ۳ ماه آینده.", steps:["هماهنگی و برنامه‌ریزی دیدار","آماده‌کردن هزینه رفت‌وبرگشت و مخارج","انجام دیدار حضوری","ادامه شناخت و گفت‌وگو درباره آینده"] },
  { id:"study", title:"موفقیت تحصیلی", emoji:"🎓", description:"گذراندن ترم اول و دوم با بهترین عملکرد و نمرات ممکن.", steps:["مرتب‌کردن جزوه‌ها و منابع درسی","تهیه برنامه مطالعه برای امتحانات","مرور منظم درس‌ها","شرکت در امتحانات و ارزیابی نتیجه","برنامه‌ریزی و استمرار در ترم دوم"] },
  { id:"fitness", title:"بدنسازی و باشگاه", emoji:"💪", description:"شروع تمرینات باشگاهی و حفظ استمرار در طول سال.", steps:["انتخاب باشگاه مناسب","دریافت برنامه تمرینی اصولی","شروع جلسات تمرین","ثبت استمرار و پیشرفت تمرین‌ها"] },
  { id:"beard", title:"بهبود وضعیت ریش", emoji:"🧔", description:"رسیدگی بهتر و پیدا کردن روش مراقبت مناسب.", steps:["مشخص‌کردن وضعیت فعلی ریش","انتخاب روش مرتب‌سازی و مراقبت","رسیدگی منظم و بررسی نتیجه"] },
  { id:"skin", title:"مراقبت از پوست و کاهش جوش‌ها", emoji:"🧴", description:"داشتن روتین ساده و منظم برای مراقبت از پوست.", steps:["شناخت نوع پوست و نیازهای آن","شروع روتین ساده و ملایم","پیگیری منظم وضعیت پوست"] },
  { id:"instagram", title:"رشد پیج‌های اینستاگرام", emoji:"📱", description:"رساندن حداقل دو پیج به اکسپلور و افزایش تعامل واقعی.", steps:["انتخاب دو پیج اصلی برای تمرکز","تنظیم تقویم محتوایی","انتشار منظم محتوا","بررسی آمار بازدید و تعامل","آزمایش و بهبود قالب محتوا"] },
  { id:"confidence", title:"افزایش اعتمادبه‌نفس", emoji:"🧠", description:"تقویت باور به توانایی‌ها و راحت‌تر ارتباط برقرار کردن.", steps:["تمرین بیان نظر و خواسته‌ها","انجام کارهای کوچک خارج از منطقه امن","تمرین تصمیم‌گیری مستقل","ثبت پیشرفت‌ها و موفقیت‌های کوچک"] }
];

const fa = n => new Intl.NumberFormat("fa-IR").format(n);
const clone = value => JSON.parse(JSON.stringify(value));

function loadState(){
  try{
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if(!saved) return {goals:clone(defaultGoals),tasks:[],semesterOne:0,semesterTwo:0,semesterOneNotes:"",semesterTwoNotes:""};
    const goals = defaultGoals.map(g=>{
      const old = saved.goals?.find(x=>x.id===g.id);
      return {...g, steps:g.steps.map((_,i)=>Boolean(old?.steps?.[i]))};
    });
    return {...saved, goals, tasks:Array.isArray(saved.tasks)?saved.tasks:[]};
  }catch{return {goals:clone(defaultGoals),tasks:[],semesterOne:0,semesterTwo:0,semesterOneNotes:"",semesterTwoNotes:""};}
}
let state = loadState();
let taskFilter = "all";
let toastTimer;

function save(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }
function showToast(message){
  const el=document.getElementById("toast");
  el.textContent=message;el.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2200);
}
function getGoalStats(goal){
  const done=goal.steps.filter(Boolean).length;
  return {done,total:goal.steps.length,percent:Math.round(done/goal.steps.length*100)};
}
function getOverall(){
  const all=state.goals.flatMap(g=>g.steps);
  const done=all.filter(Boolean).length;
  return {done,total:all.length,percent:all.length?Math.round(done/all.length*100):0};
}
function renderStats(){
  const s=getOverall(), taskDone=state.tasks.filter(t=>t.done).length;
  document.getElementById("overallPercent").textContent=fa(s.percent)+"٪";
  document.getElementById("completedCount").textContent=fa(taskDone+s.done);
  document.getElementById("activeGoals").textContent=fa(state.goals.filter(g=>getGoalStats(g).percent<100).length);
  document.getElementById("remainingCount").textContent=fa((s.total-s.done)+state.tasks.filter(t=>!t.done).length);
  document.getElementById("ringPercent").textContent=fa(s.percent)+"٪";
  document.getElementById("progressRing").style.background=`conic-gradient(var(--purple) ${s.percent}%,#263349 ${s.percent}% 100%)`;
  document.getElementById("progressBadge").textContent=s.percent===100?"همه قدم‌ها کامل شد":s.percent===0?"شروع مسیر":"در حال پیشرفت";
}
function renderGoals(){
  const grid=document.getElementById("goalsGrid");
  grid.innerHTML=state.goals.map(goal=>{
    const s=getGoalStats(goal);
    return `<article class="goal-card">
      <div class="goal-head"><span class="goal-emoji">${goal.emoji}</span><div><h3>${escapeHTML(goal.title)}</h3><p>${escapeHTML(goal.description)}</p></div><strong class="goal-percent">${fa(s.percent)}٪</strong></div>
      <div class="goal-progress"><span style="width:${s.percent}%"></span></div>
      <div class="goal-actions"><span>${fa(s.done)} از ${fa(s.total)} قدم انجام‌شده</span><button class="goal-toggle" type="button" data-goal="${goal.id}">${s.percent===100?"مشاهده قدم‌ها":"پیگیری هدف"}</button></div>
      <div class="milestone-list">${goal.steps.map((step,i)=>`<label class="milestone ${goal.steps[i]?"done":""}"><input type="checkbox" data-goal="${goal.id}" data-step="${i}" ${goal.steps[i]?"checked":""}><span>${escapeHTML(step)}</span></label>`).join("")}</div>
    </article>`;
  }).join("");
  grid.querySelectorAll('input[type="checkbox"]').forEach(input=>input.addEventListener("change",()=>{
    const goal=state.goals.find(g=>g.id===input.dataset.goal);
    goal.steps[Number(input.dataset.step)]=input.checked;save();renderAll();
    showToast(input.checked?"قدم انجام‌شده ثبت شد":"وضعیت قدم به‌روزرسانی شد");
  }));
  grid.querySelectorAll(".goal-toggle").forEach(btn=>btn.addEventListener("click",()=>{
    btn.closest(".goal-card").scrollIntoView({behavior:"smooth",block:"center"});
  }));
}
function escapeHTML(str){
  return String(str).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function renderTasks(){
  const list=document.getElementById("taskList"), empty=document.getElementById("emptyTasks");
  const filtered=state.tasks.filter(t=>taskFilter==="all"||(taskFilter==="done"?t.done:!t.done));
  list.innerHTML=filtered.map(t=>`<li class="task-row ${t.done?"done":""}">
    <input type="checkbox" data-task="${t.id}" ${t.done?"checked":""} aria-label="تغییر وضعیت کار">
    <span class="task-name">${escapeHTML(t.text)}</span><span class="task-category">${escapeHTML(t.category)}</span>
    <button class="delete-task" type="button" data-delete="${t.id}" aria-label="حذف کار">×</button></li>`).join("");
  empty.hidden=filtered.length>0;
  document.getElementById("taskSummary").textContent=`${fa(state.tasks.filter(t=>t.done).length)} انجام‌شده · ${fa(state.tasks.filter(t=>!t.done).length)} باقی‌مانده`;
  list.querySelectorAll('input[type="checkbox"]').forEach(input=>input.addEventListener("change",()=>{
    const task=state.tasks.find(t=>t.id===input.dataset.task);task.done=input.checked;save();renderAll();
  }));
  list.querySelectorAll("[data-delete]").forEach(btn=>btn.addEventListener("click",()=>{
    state.tasks=state.tasks.filter(t=>t.id!==btn.dataset.delete);save();renderAll();showToast("کار حذف شد");
  }));
}
function renderSemesters(){
  ["One","Two"].forEach((name,index)=>{
    const key=index===0?"semesterOne":"semesterTwo";
    const range=document.getElementById(key);
    const value=Number(state[key]||0);
    range.value=value;document.getElementById(key+"Value").textContent=fa(value)+"٪";
    const notesKey=key+"Notes";
    document.getElementById(notesKey).value=state[notesKey]||"";
  });
}
function renderAll(){renderStats();renderGoals();renderTasks();renderSemesters();}
document.getElementById("taskForm").addEventListener("submit",e=>{
  e.preventDefault();
  const input=document.getElementById("taskInput");
  const text=input.value.trim();if(!text)return;
  state.tasks.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),text,category:document.getElementById("taskCategory").value,done:false});
  input.value="";save();renderAll();showToast("کار جدید اضافه شد");
});
document.querySelectorAll(".filter-tab").forEach(btn=>btn.addEventListener("click",()=>{
  taskFilter=btn.dataset.filter;document.querySelectorAll(".filter-tab").forEach(b=>b.classList.toggle("active",b===btn));renderTasks();
}));
["semesterOne","semesterTwo"].forEach(key=>{
  document.getElementById(key).addEventListener("input",e=>{
    state[key]=Number(e.target.value);save();renderSemesters();
  });
  document.getElementById(key+"Notes").addEventListener("input",e=>{
    state[key+"Notes"]=e.target.value;save();
  });
});
document.getElementById("resetButton").addEventListener("click",()=>{
  if(confirm("همه تیک‌ها، کارها و یادداشت‌های ذخیره‌شده پاک شوند؟")){
    localStorage.removeItem(STORAGE_KEY);state=loadState();renderAll();showToast("اطلاعات بازنشانی شد");
  }
});
document.querySelectorAll(".nav-link").forEach(link=>link.addEventListener("click",()=>{
  document.querySelectorAll(".nav-link").forEach(x=>x.classList.toggle("active",x===link));
}));
const now=new Date();
document.getElementById("todayLabel").textContent=new Intl.DateTimeFormat("fa-IR",{weekday:"long",year:"numeric",month:"long",day:"numeric"}).format(now);
const hour=now.getHours();
document.getElementById("greeting").textContent=hour<12?"صبح بخیر، آماده‌ای شروع کنی؟":hour<18?"روزت بخیر، قدم بعدی رو بردار.":"شب بخیر، پیشرفتت رو ثبت کن.";
renderAll();
