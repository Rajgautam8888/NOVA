const $ = id => document.getElementById(id);
let pin = "";
let contacts = JSON.parse(localStorage.getItem("novaContacts") || "[]");
let notes = JSON.parse(localStorage.getItem("novaNotes") || "[]");

function notify(message){
 const n=$("notice");
 n.textContent=message;
 n.style.display="block";
 clearTimeout(window.noticeTimer);
 window.noticeTimer=setTimeout(()=>n.style.display="none",2300);
}

function clock(){
 const d=new Date();
 const t=d.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"});
 $("time").textContent=t;
 $("homeTime").textContent=t;
 $("date").textContent=d.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"});
 $("greeting").textContent=d.getHours()<12?"Good Morning":d.getHours()<17?"Good Afternoon":"Good Evening";
}
clock();
setInterval(clock,1000);

function showPin(){
 $("lock").classList.add("hidden");
 $("pin").classList.remove("hidden");
 pin="";
 updateDots();
}
function pinKey(v){
 if(v==="back"){
  $("pin").classList.add("hidden");
  $("lock").classList.remove("hidden");
  return;
 }
 if(v==="clear"){pin=pin.slice(0,-1);updateDots();return;}
 if(pin.length>=4)return;
 pin+=v;
 updateDots();
 if(pin.length===4)setTimeout(()=>{
  if(pin===(localStorage.getItem("novaPin")||"1234")){
   $("pin").classList.add("hidden");
   $("home").classList.remove("hidden");
  }else{notify("Wrong PIN");pin="";updateDots();}
 },180);
}
function updateDots(){
 $("dots").textContent="● ".repeat(pin.length)+"○ ".repeat(4-pin.length);
}

const settings=[
 ["Wi-Fi","◉","Wireless connections"],
 ["Bluetooth","ᛒ","Connected devices"],
 ["Mobile Network","▤","SIM and mobile data"],
 ["Airplane Mode","✈","Wireless settings"],
 ["Display","☼","Brightness and appearance"],
 ["Wallpaper","▧","Customize wallpaper"],
 ["Sound & Haptics","♫","Volume and sound"],
 ["Notifications","♧","Notification preferences"],
 ["Battery","▰","Battery information"],
 ["Privacy","◈","Permissions"],
 ["Security","♙","Passcode and protection"],
 ["Apps","▦","Applications"],
 ["Storage","▣","Storage information"],
 ["About NOVA","✦","System information"]
];

function openSettings(){
 closeApp();
 $("panel").classList.remove("hidden");
 $("settingsHome").classList.remove("hidden");
 $("settingDetail").classList.add("hidden");
 $("panelTitle").textContent="Settings";
 renderSettings(settings);
}
function closePanel(){$("panel").classList.add("hidden");}
function renderSettings(items){
 $("settingsList").innerHTML=items.map(s=>`
 <div class="group glass">
  <div class="rowItem" onclick="settingOpen('${s[0]}')">
   <div class="settingIcon">${s[1]}</div>
   <div class="rowText"><b>${s[0]}</b><small>${s[2]}</small></div>
   <span class="arrow">›</span>
  </div>
 </div>`).join("");
}
function searchSettings(q){
 renderSettings(settings.filter(s=>s.join(" ").toLowerCase().includes(q.toLowerCase())));
}
function settingOpen(name){
 $("settingsHome").classList.add("hidden");
 $("settingDetail").classList.remove("hidden");
 $("panelTitle").textContent=name;

 const pages={
 "Wi-Fi":`<h3>Wi-Fi</h3><p>Manage wireless network connections.</p><button class="action" onclick="deviceSettings('wifi')">Open Phone Wi-Fi Settings</button>`,
 "Bluetooth":`<h3>Bluetooth</h3><p>Manage wireless devices.</p><button class="action" onclick="deviceSettings('bluetooth')">Open Phone Bluetooth Settings</button>`,
 "Mobile Network":`<h3>Mobile Network</h3><p>SIM and mobile data settings.</p><button class="action" onclick="deviceSettings('network')">Open Phone Network Settings</button>`,
 "Airplane Mode":`<h3>Airplane Mode</h3><p>Web apps cannot directly control your phone's radio.</p><button class="action" onclick="deviceSettings('network')">Open Device Settings</button>`,
 "Display":`<h3>Display</h3><p>Brightness</p><input class="range" type="range" min="40" max="100" value="100" oninput="brightness(this.value)"><p>Appearance</p><button class="action" onclick="notify('Dark appearance selected')">Dark</button><button class="action" onclick="notify('Gold appearance selected')">Gold</button>`,
 "Wallpaper":`<h3>Wallpaper</h3><p>Choose an image from your phone.</p><input class="field" type="file" accept="image/*" onchange="wallpaper(this)">`,
 "Sound & Haptics":`<h3>Sound & Haptics</h3><p>Interface volume</p><input class="range" type="range" min="0" max="100"><p>Device vibration is not controlled by the browser.</p>`,
 "Notifications":`<h3>Notifications</h3><p>Allow NOVA browser notifications.</p><button class="action" onclick="requestNotifications()">Enable Notifications</button>`,
 "Battery":`<h3>Battery</h3><p id="batteryInfo">Battery information</p><button class="action" onclick="batteryInfo()">Check Battery</button>`,
 "Privacy":`<h3>Privacy</h3><p>Camera, microphone and location permissions are managed by your browser.</p><button class="action" onclick="notify('Check Chrome site permissions')">Permission Help</button>`,
 "Security":`<h3>Security</h3><p>Change NOVA PIN</p><input class="field" id="newPin" type="password" maxlength="4" placeholder="New 4-digit PIN"><button class="action" onclick="changePin()">Save PIN</button>`,
 "Apps":`<h3>Applications</h3><p>Phone · Contacts · Messages · Photos · Camera · Browser · Vault</p>`,
 "Storage":`<h3>Storage</h3><p>Storage is managed by your browser.</p><button class="action" onclick="notify('Browser manages site storage')">Storage Information</button>`,
 "About NOVA":`<h3>NOVA OS</h3><p>Version 3.0<br>Black + Gold Liquid Glass<br>iPhone-inspired web environment</p>`
 };
 $("settingDetail").innerHTML=`
 <button class="action" onclick="backSettings()">‹ All Settings</button>
 <div class="card glass">${pages[name]||"<p>Coming soon</p>"}</div>`;
}
function backSettings(){
 $("settingsHome").classList.remove("hidden");
 $("settingDetail").classList.add("hidden");
 $("panelTitle").textContent="Settings";
}
function deviceSettings(type){
 const urls={wifi:"intent:#Intent;action=android.settings.WIFI_SETTINGS;end",bluetooth:"intent:#Intent;action=android.settings.BLUETOOTH_SETTINGS;end",network:"intent:#Intent;action=android.settings.WIRELESS_SETTINGS;end"};
 location.href=urls[type];
}
function brightness(value){
 $("home").style.filter=`brightness(${value}%)`;
}
function wallpaper(input){
 const file=input.files[0];
 if(!file)return;
 const url=URL.createObjectURL(file);
 $("os").style.background=`url("${url}") center/cover`;
 notify("Wallpaper updated");
}
function changePin(){
 const p=$("newPin").value;
 if(!/^\d{4}$/.test(p)){notify("Enter 4 digits");return;}
 localStorage.setItem("novaPin",p);
 notify("PIN updated");
}
async function requestNotifications(){
 if(!("Notification" in window))return notify("Not supported");
 const result=await Notification.requestPermission();
 notify("Notification permission: "+result);
}
async function batteryInfo(){
 if(!navigator.getBattery){$("batteryInfo").textContent="Not supported by this browser";return;}
 const b=await navigator.getBattery();
 $("batteryInfo").textContent=Math.round(b.level*100)+"% "+(b.charging?"Charging":"");
}

function openApp(name){
 closePanel();
 $("window").classList.remove("hidden");
 $("appTitle").textContent=name;

 const apps={
 Phone:`<div class="card glass"><input id="number" class="field dialDisplay" type="tel" placeholder="Enter number"><div class="dialGrid">${"123456789*0#".split("").map(n=>`<button onclick="dial('${n}')">${n}</button>`).join("")}</div><button class="callButton" onclick="callNumber()">☎</button><p style="text-align:center;color:#aaa">Opens your phone dialer</p></div>`,
 Contacts:`<div class="card glass"><h3>New Contact</h3><input id="contactName" class="field" placeholder="Name"><input id="contactNumber" class="field" placeholder="Phone Number"><button class="action" onclick="addContact()">Save Contact</button><div id="contactList"></div></div>`,
 Messages:`<div class="card glass"><h3>Messages Demo</h3><input id="msgNumber" class="field" placeholder="Phone number"><textarea id="msgText" class="field" placeholder="Write a message"></textarea><button class="action" onclick="sendMessage()">Open SMS App</button><p>Actual SMS sending requires an Android app and permissions.</p></div>`,
 Photos:`<div class="card glass"><h3>Photos</h3><input class="field" type="file" accept="image/*" multiple onchange="previewPhotos(this)"><div id="photos" class="photoGrid"></div></div>`,
 Camera:`<div class="card glass"><h3>Camera</h3><p>Capture a photo using your device camera.</p><input class="field" type="file" accept="image/*" capture="environment" onchange="previewCamera(this)"><div id="cameraPreview"></div></div>`,
 Browser:`<div class="card glass"><h3>NOVA Browser</h3><input id="url" class="field" placeholder="Enter website address"><button class="action" onclick="browse()">Open Website</button></div>`,
 Settings:`<div class="card glass"><h3>System Settings</h3><button class="action" onclick="openSettings()">Open Settings</button></div>`,
 Store:`<div class="card glass"><h3>NOVA Store</h3><p>Your application marketplace.</p><p>More apps coming soon.</p></div>`,
 Vault:`<div class="card glass"><h3>Private Vault</h3><p>Demo only. This is not encrypted secure storage.</p><input class="field" type="file"></div>`
 };
 $("content").innerHTML=apps[name]||"<p>App unavailable</p>";
 if(name==="Contacts")showContacts();
}
function closeApp(){$("window").classList.add("hidden");}
function dial(n){$("number").value+=$("number").value?n:""+n;}
function callNumber(){
 const n=$("number").value.trim();
 if(!n)return notify("Enter a number");
 location.href="tel:"+encodeURIComponent(n);
}
function addContact(){
 const name=$("contactName").value.trim();
 const number=$("contactNumber").value.trim();
 if(!name||!number)return notify("Enter name and number");
 contacts.push({name,number});
 localStorage.setItem("novaContacts",JSON.stringify(contacts));
 showContacts();
 $("contactName").value="";$("contactNumber").value="";
 notify("Contact saved");
}
function showContacts(){
 $("contactList").innerHTML=contacts.map((c,i)=>`
 <div class="rowItem">
 <div class="settingIcon">♙</div>
 <div class="rowText"><b>${safe(c.name)}</b><small>${safe(c.number)}</small></div>
 <button class="action" onclick="contactCall(${i})">Call</button>
 <button class="action" onclick="deleteContact(${i})">×</button>
 </div>`).join("");
}
function contactCall(i){location.href="tel:"+encodeURIComponent(contacts[i].number);}
function deleteContact(i){
 contacts.splice(i,1);
 localStorage.setItem("novaContacts",JSON.stringify(contacts));
 showContacts();
}
function safe(s){
 return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function sendMessage(){
 const n=$("msgNumber").value.trim(),m=$("msgText").value;
 if(!n||!m)return notify("Enter number and message");
 location.href="sms:"+encodeURIComponent(n)+"?body="+encodeURIComponent(m);
}
function previewPhotos(input){
 $("photos").innerHTML="";
 [...input.files].forEach(f=>{
  const img=document.createElement("img");
  img.src=URL.createObjectURL(f);
  $("photos").appendChild(img);
 });
}
function previewCamera(input){
 const f=input.files[0];if(!f)return;
 $("cameraPreview").innerHTML="";
 const img=document.createElement("img");
 img.src=URL.createObjectURL(f);
 img.style="width:100%;border-radius:18px;margin-top:15px";
 $("cameraPreview").appendChild(img);
}
function browse(){
 let url=$("url").value.trim();
 if(!url)return notify("Enter a website");
 if(!/^https?:\/\//i.test(url))url="https://"+url;
 window.open(url,"_blank");
}

function openControl(){$("control").classList.remove("hidden");}
function closeControl(){$("control").classList.add("hidden");}
function toggleCC(el){el.classList.toggle("active");}

const libraryNames=["Phone","Contacts","Messages","Photos","Camera","Browser","Settings","Store","Vault"];
function openLibrary(){
 $("library").classList.remove("hidden");
 renderLibrary(libraryNames);
}
function closeLibrary(){$("library").classList.add("hidden");}
function renderLibrary(list){
 $("libraryApps").innerHTML=list.map((name,i)=>`
 <div class="app" onclick="closeLibrary();${name==="Settings"?"openSettings()":`openApp('${name}')`}">
 <div class="appIcon">${["☎","♙","✉","▧","◎","🌐","⚙","✦","▣"][libraryNames.indexOf(name)]||"✦"}</div>${name}</div>`).join("");
}
function searchApps(q){
 renderLibrary(libraryNames.filter(n=>n.toLowerCase().includes(q.toLowerCase())));
}

// Swipe down from top to open Control Center
let startY=0,startX=0;
document.addEventListener("touchstart",e=>{
 startY=e.touches[0].clientY;
 startX=e.touches[0].clientX;
},{passive:true});
document.addEventListener("touchend",e=>{
 const endY=e.changedTouches[0].clientY;
 const endX=e.changedTouches[0].clientX;
 if(startY<35 && endY-startY>90 && !$("lock").classList.contains("hidden")===false){
  if(!$("home").classList.contains("hidden"))openControl();
 }
 if(startX-endX>100 && !$("panel").classList.contains("hidden"))backSettings();
},{passive:true});

document.addEventListener("keydown",e=>{
 if(e.key==="Escape"){
  closeApp();closePanel();closeControl();closeLibrary();
 }
});