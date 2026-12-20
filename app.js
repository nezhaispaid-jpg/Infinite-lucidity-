const $ = (s) => document.querySelector(s);
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem("il_"+key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { localStorage.setItem("il_"+key, JSON.stringify(value)); }
};
const today = new Date();
$("#todayDate").textContent = today.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"});
const habitsDefault = [{id:"pause",name:"Take five mindful breaths"},{id:"write",name:"Write one honest reflection"},{id:"act",name:"Take one aligned action"}];
const habits = store.get("habits", habitsDefault);
const done = store.get("done_"+today.toDateString(), []);
function refreshProgress(){
  $("#habitProgress").textContent = `${done.length} / ${habits.length}`;
  $("#progressBar").style.width = `${habits.length ? done.length/habits.length*100 : 0}%`;
  $("#streak").textContent = `${store.get("streak",0)} days`;
}
refreshProgress();
const dialog = $("#viewDialog"), content=$("#dialogContent");
function show(title, eyebrow, html){ $("#dialogEyebrow").textContent=eyebrow; content.innerHTML=html; dialog.showModal(); }
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200);}
function go(tab){
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
  if(tab==="home"){dialog.close();return;}
  if(tab==="reflect") show("Daily reflection","THOUGHT · LANGUAGE · ACTION",`
    <h2>Meet yourself honestly.</h2><p>Slow down long enough to notice what is happening within you. There is no perfect answer—only the truth you are willing to explore.</p>
    <label class="field-label" for="reflection1">THOUGHT — What has occupied your mind today?</label><textarea class="text-area" id="reflection1" placeholder="I have been thinking about...">${escapeHtml(store.get("reflection_"+today.toDateString(),{}).thought||"")}</textarea>
    <label class="field-label" for="reflection2">LANGUAGE — What do your words need to express?</label><textarea class="text-area" id="reflection2" placeholder="I want to communicate...">${escapeHtml(store.get("reflection_"+today.toDateString(),{}).language||"")}</textarea>
    <label class="field-label" for="reflection3">ACTION — What is one aligned step you can take?</label><textarea class="text-area" id="reflection3" placeholder="Today, I will...">${escapeHtml(store.get("reflection_"+today.toDateString(),{}).action||"")}</textarea>
    <div class="action-row"><button class="primary-button" id="saveReflection">Save reflection</button></div><p class="muted">Your entries are saved locally in this browser on this device. They are not synced or backed up.</p>`);
  if(tab==="habits") show("Build your rhythm","ACTION · CONSISTENCY",`
    <h2>Keep promises to yourself.</h2><p>Choose small practices you can return to. Check them off as you complete them today.</p>
    <div id="habitList">${habits.map(h=>`<div class="habit-row"><label><input type="checkbox" data-habit="${h.id}" ${done.includes(h.id)?"checked":""}>${escapeHtml(h.name)}</label><span class="tag">DAILY</span></div>`).join("")}</div>
    <label class="field-label" for="newHabit">ADD A PERSONAL HABIT</label><input class="text-input" id="newHabit" placeholder="e.g. Walk for 15 minutes"><div class="action-row"><button class="secondary-button" id="addHabit">Add habit</button></div>`);
  if(tab==="challenges") show("Mindset challenges","PRACTICE · COURAGE",`
    <h2>One small challenge.</h2><p>Growth happens when intention becomes behavior. Try today's exercise, then notice what changes.</p>
    <div class="challenge-row"><div><span class="tag">TODAY'S CHALLENGE</span><h3>Pause before reacting</h3><p>When something frustrates you, take three slow breaths before responding. Choose a response instead of repeating a reaction.</p></div></div>
    <div class="challenge-row"><div><span class="tag">REFLECTION</span><p>What became possible in the space between stimulus and response?</p></div></div>
    <button class="primary-button" id="completeChallenge">I practiced this today</button>`);
  if(tab==="wisdom") show("The wisdom library","WISDOM · PERSPECTIVE",`
    <h2>Ideas to live by.</h2>
    <div class="wisdom-row"><div><span class="tag">STOICISM</span><h3>Focus on what you control</h3><p>Direct your energy toward your judgments, choices, and actions—not the unpredictable world around you.</p></div></div>
    <div class="wisdom-row"><div><span class="tag">BUDDHIST PHILOSOPHY</span><h3>Observe without clinging</h3><p>Notice thoughts and feelings as experiences that arise and pass. You can learn from them without becoming them.</p></div></div>
    <div class="wisdom-row"><div><span class="tag">ARISTOTLE</span><h3>Become through practice</h3><p>Character is shaped by repeated action. Small choices, made consistently, become a way of life.</p></div></div>
    <div class="premium-card"><span class="tag">INFINITE LUCIDITY PREMIUM</span><h3>Go deeper with your practice.</h3><div class="premium-price">$4.99 <small>/ month</small></div><ul class="premium-benefits"><li>Unlimited journaling and habit tracking</li><li>Complete mindset challenge library</li><li>Expanded wisdom collections</li><li>Personal progress insights</li><li>AI-guided reflection (when enabled)</li></ul><button class="primary-button" data-upgrade>Explore Premium</button><p class="billing-note">Subscription checkout activates after account and payment configuration. No charge is made in this preview.</p></div>`);
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function startPremiumCheckout(){
  const token = window.IL_SESSION_ACCESS_TOKEN;
  if(!token){ show("Premium membership","ACCOUNT REQUIRED",`<h2>Your practice, everywhere.</h2><p>Premium is $4.99 per month and is designed to work across Android, iPhone, and web with one account.</p><p>Before checkout can begin, the app needs secure sign-in and a connected billing provider. Those credentials are not configured in this development preview.</p><div class="premium-card"><span class="tag">NEXT SETUP STEP</span><h3>Connect your account and billing services</h3><p>Follow the setup guide included with this project. Do not enter payment details into this preview.</p></div>`); return; }
  try {
    const response = await fetch("/api/billing/checkout", {method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${token}`},body:JSON.stringify({})});
    const data = await response.json();
    if(!response.ok) throw new Error(data.error || "Checkout could not be started.");
    if(data.url) location.href=data.url; else throw new Error("The billing server did not return a checkout URL.");
  } catch(err){ toast(err.message || "Billing is not configured yet."); }
}
function openMembership(){
  show("Your membership","INFINITE LUCIDITY",`<h2>Choose depth. Keep the practice.</h2><p>Your core daily practices remain free. Premium adds deeper journeys and tools for a consistent growth practice.</p><div class="premium-card"><span class="tag">PREMIUM MEMBERSHIP</span><div class="premium-price">$4.99 <small>/ month</small></div><ul class="premium-benefits"><li>Unlimited reflections and habits</li><li>Full mindset challenge and wisdom libraries</li><li>Progress insights and guided growth tools</li><li>One membership across supported devices</li></ul><div class="premium-actions"><button class="primary-button" id="startPremium">Continue to Premium</button><button class="secondary-button" id="managePremium">Manage subscription</button></div><p class="billing-note">Subscriptions renew automatically until canceled. Final terms and localized prices are shown by the payment provider before purchase.</p></div><p class="billing-note">This preview does not collect payments. Checkout becomes active after backend credentials, account sign-in, and store products are configured.</p>`);
}
document.addEventListener("click",e=>{
  if(e.target.closest("[data-upgrade]") || e.target.id==="upgradeBtn"){openMembership();return;}
  if(e.target.id==="startPremium"){startPremiumCheckout();return;}
  if(e.target.id==="managePremium"){toast("Subscription management will be available after billing setup.");return;}
  const nav=e.target.closest("[data-tab]"); if(nav){go(nav.dataset.tab);return;}
  const jump=e.target.closest("[data-go]"); if(jump){go(jump.dataset.go);return;}
  if(e.target.id==="closeDialog") dialog.close();
  if(e.target.id==="saveReflection"){
    const data={thought:$("#reflection1").value,language:$("#reflection2").value,action:$("#reflection3").value};
    store.set("reflection_"+today.toDateString(),data);toast("Reflection saved on this device.");
  }
  if(e.target.id==="addHabit"){
    const v=$("#newHabit").value.trim();if(!v)return;
    habits.push({id:"h"+Date.now(),name:v});store.set("habits",habits);refreshProgress();go("habits");toast("Habit added.");
  }
  if(e.target.id==="completeChallenge"){store.set("challenge_"+today.toDateString(),true);toast("Practice acknowledged. Keep going.");}
});
document.addEventListener("change",e=>{
  if(e.target.matches("[data-habit]")){
    const id=e.target.dataset.habit;const idx=done.indexOf(id);
    if(e.target.checked&&idx<0)done.push(id);if(!e.target.checked&&idx>=0)done.splice(idx,1);
    store.set("done_"+today.toDateString(),done);
    if(done.length===habits.length && habits.length){store.set("streak",store.get("streak",0)+1);toast("All today's habits complete.");}
    refreshProgress();
  }
});
$("#profileBtn").addEventListener("click",openMembership);
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./service-worker.js").catch(()=>{});
