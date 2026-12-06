const ADMIN_SESSION_KEY="videohubAdminSession";
const DEFAULT_USERNAME="admin";
const DEFAULT_PASSWORD="123456";
let adminVideos=[];
function getAdminVideos(){
  try{const data=JSON.parse(localStorage.getItem("videohubVideos"));return Array.isArray(data)?data:[];}catch(e){return[];}
}
function saveAdminVideos(){localStorage.setItem("videohubVideos",JSON.stringify(adminVideos));}
function getPassword(){return localStorage.getItem("videohubAdminPassword")||DEFAULT_PASSWORD;}
function isLoggedIn(){return sessionStorage.getItem(ADMIN_SESSION_KEY)==="yes";}
function showLogin(){
  document.getElementById("loginPanel").classList.remove("hidden");
  document.getElementById("dashboard").classList.add("hidden");
}
function showDashboard(){
  document.getElementById("loginPanel").classList.add("hidden");
  document.getElementById("dashboard").classList.remove("hidden");
  adminVideos=getAdminVideos();renderDashboard();
}
document.getElementById("loginForm").addEventListener("submit",e=>{
  e.preventDefault();
  const username=document.getElementById("username").value.trim();
  const password=document.getElementById("password").value;
  const message=document.getElementById("loginMessage");
  if(username===DEFAULT_USERNAME&&password===getPassword()){
    sessionStorage.setItem(ADMIN_SESSION_KEY,"yes");message.style.color="#5ee6bd";message.textContent="Login successful.";
    setTimeout(showDashboard,250);
  }else{message.textContent="Incorrect username or password.";}
});
function logout(){sessionStorage.removeItem(ADMIN_SESSION_KEY);showLogin();document.getElementById("password").value="";}
function renderDashboard(){
  const totalViews=adminVideos.reduce((sum,v)=>sum+Number(v.views||0),0);
  document.getElementById("totalVideos").textContent=adminVideos.length;
  document.getElementById("totalViews").textContent=totalViews.toLocaleString();
  const expiry=Number(localStorage.getItem("videohubMembershipExpiry")||0);
  document.getElementById("memberState").textContent=Date.now()<expiry?"Active":"Free";
  document.getElementById("videoCountLabel").textContent=adminVideos.length+" videos";
  const toggle=document.getElementById("adsToggle");
  toggle.checked=localStorage.getItem("videohubAdsEnabled")!=="false";
  toggle.onchange=()=>localStorage.setItem("videohubAdsEnabled",String(toggle.checked));
  const list=document.getElementById("adminVideoList");list.innerHTML="";
  if(!adminVideos.length){list.textContent="No videos yet.";return;}
  adminVideos.forEach(video=>{
    const item=document.createElement("div");item.className="admin-video-item";
    const img=document.createElement("img");img.src=video.image;img.alt="";img.onerror=()=>img.src="https://placehold.co/120x80/202838/ffffff?text=Video";
    const details=document.createElement("div");const title=document.createElement("b");title.textContent=video.title;
    const meta=document.createElement("p");meta.textContent=video.category+" · "+Number(video.views||0).toLocaleString()+" views";details.append(title,meta);
    const actions=document.createElement("div");actions.className="item-actions";
    const edit=document.createElement("button");edit.className="small-btn edit-btn";edit.textContent="Edit";edit.onclick=()=>editVideo(video.id);
    const del=document.createElement("button");del.className="small-btn delete-btn";del.textContent="Delete";del.onclick=()=>deleteVideo(video.id);
    actions.append(edit,del);item.append(img,details,actions);list.append(item);
  });
}
document.getElementById("videoForm").addEventListener("submit",e=>{
  e.preventDefault();
  const id=document.getElementById("editId").value;
  const video={
    id:id?Number(id):Date.now(),
    title:document.getElementById("videoTitle").value.trim(),
    category:document.getElementById("videoCategory").value,
    image:document.getElementById("videoImage").value.trim(),
    url:document.getElementById("videoUrl").value.trim(),
    description:document.getElementById("videoDescription").value.trim(),
    views:id?(adminVideos.find(v=>Number(v.id)===Number(id))?.views||0):0,
    createdAt:id?(adminVideos.find(v=>Number(v.id)===Number(id))?.createdAt||Date.now()):Date.now()
  };
  if(!/^https:\/\//i.test(video.image)||!/^https:\/\//i.test(video.url)){alert("Please use valid HTTPS image and video URLs.");return;}
  if(id){adminVideos=adminVideos.map(v=>Number(v.id)===Number(id)?video:v);}else{adminVideos.push(video);}
  saveAdminVideos();resetVideoForm();renderDashboard();alert(id?"Video updated.":"Video added.");
});
function editVideo(id){
  const v=adminVideos.find(item=>Number(item.id)===Number(id));if(!v)return;
  document.getElementById("editId").value=v.id;
  document.getElementById("videoTitle").value=v.title;
  document.getElementById("videoCategory").value=v.category;
  document.getElementById("videoImage").value=v.image;
  document.getElementById("videoUrl").value=v.url;
  document.getElementById("videoDescription").value=v.description||"";
  document.getElementById("formHeading").textContent="Edit Video";
  document.getElementById("saveVideoBtn").textContent="Save Changes";
  document.getElementById("videoTitle").scrollIntoView({behavior:"smooth",block:"center"});
}
function resetVideoForm(){
  document.getElementById("videoForm").reset();document.getElementById("editId").value="";
  document.getElementById("formHeading").textContent="Add New Video";
  document.getElementById("saveVideoBtn").textContent="Add Video";
}
function deleteVideo(id){
  if(!confirm("Delete this video?"))return;
  adminVideos=adminVideos.filter(v=>Number(v.id)!==Number(id));saveAdminVideos();renderDashboard();
}
document.getElementById("passwordForm").addEventListener("submit",e=>{
  e.preventDefault();
  const oldPass=document.getElementById("oldPassword").value,newPass=document.getElementById("newPassword").value;
  if(oldPass!==getPassword()){alert("Current password is incorrect.");return;}
  if(newPass.length<6){alert("Password must be at least 6 characters.");return;}
  localStorage.setItem("videohubAdminPassword",newPass);e.target.reset();alert("Demo password updated.");
});
function exportBackup(){
  const backup={videos:adminVideos,adsEnabled:localStorage.getItem("videohubAdsEnabled")!=="false",membershipExpiry:Number(localStorage.getItem("videohubMembershipExpiry")||0)};
  const blob=new Blob([JSON.stringify(backup,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="videohub-backup.json";a.click();URL.revokeObjectURL(url);
}
document.getElementById("importFile").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    const data=JSON.parse(await file.text());
    if(!data||!Array.isArray(data.videos))throw new Error("Invalid backup file");
    if(!confirm("Replace current local video data with this backup?"))return;
    adminVideos=data.videos;saveAdminVideos();
    if(typeof data.adsEnabled==="boolean")localStorage.setItem("videohubAdsEnabled",String(data.adsEnabled));
    if(Number.isFinite(Number(data.membershipExpiry)))localStorage.setItem("videohubMembershipExpiry",String(Number(data.membershipExpiry)));
    renderDashboard();alert("Backup imported.");
  }catch(err){alert("Could not import backup: "+err.message);}
  finally{e.target.value="";}
});
if(isLoggedIn())showDashboard();else showLogin();
