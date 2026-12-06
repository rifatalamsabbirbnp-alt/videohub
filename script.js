const STORAGE_KEY = "videohubVideos";
const defaultVideos = [
 {id:1,title:"Amazing Nature",category:"Entertainment",image:"https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=700",url:"https://www.w3schools.com/html/mov_bbb.mp4",description:"Explore beautiful nature and amazing landscapes.",views:12000,createdAt:1},
 {id:2,title:"Technology Future",category:"Technology",image:"https://images.unsplash.com/photo-1518770660439-4636190af475?w=700",url:"https://www.w3schools.com/html/movie.mp4",description:"Discover modern technology and innovation.",views:8500,createdAt:2},
 {id:3,title:"Learn JavaScript",category:"Education",image:"https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=700",url:"https://www.w3schools.com/html/mov_bbb.mp4",description:"Start learning JavaScript programming.",views:15000,createdAt:3},
 {id:4,title:"Football Highlights",category:"Sports",image:"https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=700",url:"https://www.w3schools.com/html/movie.mp4",description:"Enjoy exciting sports moments.",views:22000,createdAt:4},
 {id:5,title:"Beautiful Mountains",category:"Entertainment",image:"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700",url:"https://www.w3schools.com/html/mov_bbb.mp4",description:"Discover beautiful mountain views.",views:6000,createdAt:5},
 {id:6,title:"Coding Tutorial",category:"Technology",image:"https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=700",url:"https://www.w3schools.com/html/movie.mp4",description:"Improve your coding skills.",views:9500,createdAt:6}
];
const plans = {1:20,7:100,15:180,30:300};
let videos = loadVideos();
let currentCategory = "All", currentVideoType = "new", currentPage = 1, searchQuery = "";
const videosPerPage = 20;
let membershipExpiry = Number(localStorage.getItem("videohubMembershipExpiry") || 0);

function loadVideos(){
  try { const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)); return Array.isArray(saved)?saved:defaultVideos.slice(); }
  catch(e){ return defaultVideos.slice(); }
}
function saveVideos(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(videos)); }
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function isMembershipActive(){return Date.now()<membershipExpiry;}
function updateMembership(){
  const active=isMembershipActive();
  const status=document.getElementById("membershipStatus");
  const detail=document.getElementById("membershipStatusDetail");
  if(status) status.textContent=active?"✓ Ad-Free Membership Active · Expires "+new Date(membershipExpiry).toLocaleString():"Free Membership";
  if(detail) detail.textContent=active?"Your Ad-Free Membership is active until "+new Date(membershipExpiry).toLocaleString():"You are currently using Free Membership.";
  const adsEnabled=localStorage.getItem("videohubAdsEnabled")!=="false";
  ["adContainer","watchAdContainer"].forEach(id=>{const el=document.getElementById(id);if(el)el.classList.toggle("hidden",active||!adsEnabled);});
}
function getFilteredVideos(){
  let list=videos.filter(v=>{
    const category=currentCategory==="All"||String(v.category).toLowerCase()===currentCategory.toLowerCase();
    const query=(String(v.title)+" "+String(v.category)+" "+String(v.description||"")).toLowerCase().includes(searchQuery);
    return category&&query;
  });
  list.sort(currentVideoType==="popular"?(a,b)=>Number(b.views)-Number(a.views):(a,b)=>Number(b.createdAt||b.id)-Number(a.createdAt||a.id));
  return list;
}
function displayVideos(){
  const grid=document.getElementById("videoGrid"), pager=document.getElementById("pagination");
  if(!grid||!pager)return;
  const filtered=getFilteredVideos(), totalPages=Math.ceil(filtered.length/videosPerPage);
  if(totalPages===0)currentPage=1;else if(currentPage>totalPages)currentPage=totalPages;
  const pageVideos=filtered.slice((currentPage-1)*videosPerPage,currentPage*videosPerPage);
  grid.innerHTML="";
  if(!pageVideos.length){grid.innerHTML='<p class="muted">No videos found. Try another search or category.</p>';pager.innerHTML="";return;}
  pageVideos.forEach(video=>{
    const card=document.createElement("article");card.className="video-card";
    const img=document.createElement("img");img.src=video.image;img.alt=video.title;img.loading="lazy";
    img.onerror=()=>{img.src="https://placehold.co/600x340/202838/ffffff?text=VideoHub";};
    const info=document.createElement("div");info.className="video-info";
    const category=document.createElement("span");category.className="category-label";category.textContent=video.category;
    const title=document.createElement("h3");title.textContent=video.title;
    const views=document.createElement("p");views.textContent=Number(video.views||0).toLocaleString()+" views";
    info.append(category,title,views);card.append(img,info);card.addEventListener("click",()=>watchVideo(video.id));grid.append(card);
  });
  renderPagination(totalPages);
}
function renderPagination(total){
  const pager=document.getElementById("pagination");pager.innerHTML="";
  if(total<=1)return;
  for(let n=1;n<=total;n++){const b=document.createElement("button");b.textContent=n;if(n===currentPage)b.className="active";b.onclick=()=>{currentPage=n;displayVideos();document.getElementById("homeSection").scrollIntoView({behavior:"smooth"});};pager.append(b);}
}
function filterVideos(category){
  currentCategory=category;currentPage=1;
  document.querySelectorAll("[data-category]").forEach(b=>b.classList.toggle("active",b.dataset.category===category));
  displayVideos();
}
function setVideoType(type){
  currentVideoType=type;currentPage=1;
  document.getElementById("latestTab").classList.toggle("active",type==="new");
  document.getElementById("popularTab").classList.toggle("active",type==="popular");
  displayVideos();
}
function searchVideos(){
  searchQuery=document.getElementById("searchInput").value.trim().toLowerCase();
  currentCategory="All";currentPage=1;filterVideos("All");displayVideos();
}
function showSection(id){
  ["homeSection","watchSection","membershipSection"].forEach(section=>document.getElementById(section).classList.toggle("hidden",section!==id));
}
function watchVideo(id){
  const video=videos.find(v=>Number(v.id)===Number(id));if(!video)return;
  video.views=Number(video.views||0)+1;saveVideos();
  showSection("watchSection");
  const player=document.getElementById("videoPlayer");player.innerHTML="";
  const safeURL=String(video.url||"").trim();
  const isYouTube=/^https:\/\/(www\.)?youtube\.com\/embed\//i.test(safeURL)||/^https:\/\/www\.youtube-nocookie\.com\/embed\//i.test(safeURL);
  const isVimeo=/^https:\/\/player\.vimeo\.com\/video\//i.test(safeURL);
  if(isYouTube||isVimeo){const frame=document.createElement("iframe");frame.src=safeURL;frame.allowFullscreen=true;frame.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";player.append(frame);}
  else if(/^https:\/\//i.test(safeURL)){const vid=document.createElement("video");vid.controls=true;vid.autoplay=true;vid.playsInline=true;const source=document.createElement("source");source.src=safeURL;source.type="video/mp4";vid.append(source);player.append(vid);}
  else {player.textContent="This video URL is not supported. Use a secure HTTPS MP4 or supported embed URL.";}
  const h=document.createElement("h2");h.textContent=video.title;
  const desc=document.createElement("p");desc.textContent=video.description||"";
  const views=document.createElement("p");views.textContent=Number(video.views).toLocaleString()+" views";
  player.append(h,desc,views);updateMembership();
}
function goHome(){showSection("homeSection");document.getElementById("videoPlayer").innerHTML="";updateMembership();displayVideos();}
function showMembership(){showSection("membershipSection");updateMembership();}
function purchaseMembership(days){
  if(!plans[days])return;
  if(!confirm(days+" day membership costs ৳"+plans[days]+". DEMO ONLY: no payment will be collected. Continue?"))return;
  const now=Date.now();membershipExpiry=Math.max(now,membershipExpiry)+days*86400000;
  localStorage.setItem("videohubMembershipExpiry",String(membershipExpiry));
  alert("Demo membership activated for "+days+" days.");goHome();
}
document.addEventListener("DOMContentLoaded",()=>{
  const search=document.getElementById("searchInput");
  if(search)search.addEventListener("keydown",e=>{if(e.key==="Enter")searchVideos();});
  displayVideos();updateMembership();
});
