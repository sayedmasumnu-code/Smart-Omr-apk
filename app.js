const $=id=>document.getElementById(id),letters=["ক","খ","গ","ঘ"];
let key=Array(30).fill(""),ans=Array(30).fill(""),img=null,rot=0,box=null,drag=false,origin=null;
const keyGrid=$("keyGrid"),studentGrid=$("studentGrid"),photo=$("photo"),ctx=photo.getContext("2d"),preview=$("preview");
function readStore(){try{key=JSON.parse(localStorage.getItem("omr_key_v4"))||JSON.parse(localStorage.getItem("omr_key_v3"))||Array(30).fill("");ans=JSON.parse(localStorage.getItem("omr_ans_v4"))||JSON.parse(localStorage.getItem("omr_ans_v3"))||Array(30).fill("");$("examName").value=localStorage.getItem("omr_exam_v4")||localStorage.getItem("omr_exam_v3")||""}catch(e){}}
function persistKey(){localStorage.setItem("omr_key_v4",JSON.stringify(key));localStorage.setItem("omr_exam_v4",$("examName").value);$("keyStatus").textContent="সংরক্ষিত ✓ (এই ব্রাউজার/ডিভাইসে)";updateResult()}
function persistAns(){localStorage.setItem("omr_ans_v4",JSON.stringify(ans));updateResult()}
function makeGrid(target,arr,isKey){target.innerHTML="";arr.forEach((v,i)=>{let d=document.createElement("div");d.className="cell";let s=document.createElement("select");s.innerHTML=`<option value="">${isKey?"নির্বাচন":"ফাঁকা/সন্দেহ"}</option>`+letters.map(x=>`<option value="${x}">${x}</option>`).join("");s.value=v||"";s.onchange=()=>{arr[i]=s.value;if(isKey)persistKey();else persistAns()};d.innerHTML=`<b>প্রশ্ন ${i+1}</b>`;d.append(s);target.append(d)})}
function render(){makeGrid(keyGrid,key,true);makeGrid(studentGrid,ans,false)}
readStore();render();$("examName").oninput=persistKey;$("saveKey").onclick=()=>{persistKey();$("keyStatus").textContent="Answer Key সংরক্ষিত হয়েছে ✓"};$("clearKey").onclick=()=>{if(!confirm("সব Answer Key মুছবেন?"))return;key=Array(30).fill("");persistKey();render()};
function load(f){if(!f)return;let im=new Image();im.onload=()=>{img=im;rot=0;box=null;$("imageArea").hidden=false;$("imageStatus").textContent="ছবি লোড হয়েছে। এখন দুইটি উত্তর-গ্রিড একসঙ্গে Crop করুন।";draw()};im.onerror=()=>$("imageStatus").textContent="ছবি খোলা যায়নি। অন্য ছবি নির্বাচন করুন।";im.src=URL.createObjectURL(f)}
$("cameraInput").onchange=e=>load(e.target.files[0]);$("galleryInput").onchange=e=>load(e.target.files[0]);
function drawBase(){let w=img.naturalWidth,h=img.naturalHeight;if(rot%180)[w,h]=[h,w];let sc=Math.min(1500/w,1500/h,1);photo.width=Math.round(w*sc);photo.height=Math.round(h*sc);ctx.clearRect(0,0,photo.width,photo.height);ctx.save();ctx.translate(photo.width/2,photo.height/2);ctx.rotate(rot*Math.PI/180);ctx.drawImage(img,-img.naturalWidth*sc/2,-img.naturalHeight*sc/2,img.naturalWidth*sc,img.naturalHeight*sc);ctx.restore()}
function paint(){drawBase();if(box){ctx.strokeStyle="#e11d48";ctx.lineWidth=4;ctx.strokeRect(box.x,box.y,box.w,box.h);preview.width=Math.max(1,Math.round(box.w));preview.height=Math.max(1,Math.round(box.h));preview.getContext("2d").drawImage(photo,box.x,box.y,box.w,box.h,0,0,preview.width,preview.height)}}
function draw(){paint()}function xy(e){let r=photo.getBoundingClientRect();return{x:(e.clientX-r.left)*photo.width/r.width,y:(e.clientY-r.top)*photo.height/r.height}}
photo.onpointerdown=e=>{if(!img)return;drag=true;origin=xy(e);box={x:origin.x,y:origin.y,w:0,h:0};photo.setPointerCapture(e.pointerId)};photo.onpointermove=e=>{if(!drag)return;let p=xy(e);box={x:Math.min(origin.x,p.x),y:Math.min(origin.y,p.y),w:Math.abs(p.x-origin.x),h:Math.abs(p.y-origin.y)};paint()};photo.onpointerup=()=>drag=false;
$("rotate").onclick=()=>{rot=(rot+90)%360;box=null;draw()};$("resetCrop").onclick=()=>{box=null;paint()};
function scan(){if(!box||box.w<180||box.h<250){$("scanStatus").textContent="আগে দুইটি উত্তর-গ্রিডসহ পুরো ৩০টি প্রশ্ন Crop করুন।";return}
 const c=document.createElement("canvas");c.width=Math.round(box.w);c.height=Math.round(box.h);const cx=c.getContext("2d");cx.drawImage(photo,box.x,box.y,box.w,box.h,0,0,c.width,c.height);const {data}=cx.getImageData(0,0,c.width,c.height);const w=c.width,h=c.height;
 // এই OMR ফরম্যাটে দুইটি আলাদা ব্লক: ১–১৫ ও ১৬–৩০। প্রতিটি ব্লকে ক/খ/গ/ঘ বুদবুদের কেন্দ্র আলাদা অনুপাতে থাকে।
 const xCenters=[.237,.322,.412,.498,.669,.755,.845,.939];let detected=0,blank=0,multiple=0;const details=[];
 for(let q=0;q<30;q++){const block=q<15?0:1,row=q%15,scores=[];const cy=(.045+row*(.92/14))*h;
  for(let col=0;col<4;col++){const x=xCenters[block*4+col]*w;const rx=Math.max(5,Math.round(w*.018)),ry=Math.max(6,Math.round(h*.014));let dark=0,n=0;
   for(let yy=Math.max(0,Math.round(cy-ry));yy<Math.min(h,Math.round(cy+ry));yy++)for(let xx=Math.max(0,Math.round(x-rx));xx<Math.min(w,Math.round(x+rx));xx++){const k=(yy*w+xx)*4,lum=.299*data[k]+.587*data[k+1]+.114*data[k+2];if(lum<112)dark++;n++}scores.push(n?dark/n:0)}
  const order=scores.map((v,i)=>({v,i})).sort((a,b)=>b.v-a.v);const best=order[0],second=order[1];
  if(best.v>.24&&best.v-second.v>.12){ans[q]=letters[best.i];detected++;details.push({q:q+1,s:best.v})}
  else if(best.v>.22&&second.v>.18){ans[q]="";multiple++;}
  else{ans[q]="";blank++;}
 }
 persistAns();render();$("scanStatus").innerHTML=`<b>${detected}টি উত্তর শনাক্ত হয়েছে।</b> <span class="bad">${blank}টি ফাঁকা/সন্দেহজনক · ${multiple}টি একাধিক দাগের সম্ভাবনা।</span><br>নিচের ৩০টি উত্তর দেখে ভুল থাকলে হাতে সংশোধন করুন।`;updateResult()}
$("scan").onclick=scan;
function updateResult(){let c=0,w=0,b=0,missing=0,attempted=0;for(let i=0;i<30;i++){if(!key[i]){missing++;continue}if(!ans[i])b++;else{attempted++;if(ans[i]===key[i])c++;else w++}}let el=$("results");if(!el)return;if(missing===30){el.textContent="আগে Answer Key নির্বাচন ও সংরক্ষণ করুন।";return}el.innerHTML=`<b>${$("examName").value||"পরীক্ষার ফলাফল"}</b><br>সঠিক: ${c} · ভুল: ${w} · ফাঁকা/অনির্ধারিত: ${b}<br><b>প্রাপ্ত নম্বর: ${c}/${30-missing}</b><br><small>Answer Key দেওয়া হয়েছে ${30-missing}/৩০টি প্রশ্নে। ${missing?`আরও ${missing}টি Answer Key বাকি।`:"সব Answer Key দেওয়া হয়েছে।"}</small>`}
$("calculate").onclick=()=>{if(key.every(x=>!x)){alert("আগে Answer Key নির্বাচন করুন।");return}updateResult();$("results").scrollIntoView({behavior:"smooth",block:"center"})};$("csv").onclick=()=>{let rows=[["প্রশ্ন","সঠিক উত্তর","শিক্ষার্থীর উত্তর","ফলাফল"],...ans.map((a,i)=>[i+1,key[i],a,a?(a===key[i]?"সঠিক":"ভুল"):"ফাঁকা"])];let blob=new Blob(["\ufeff"+rows.map(r=>r.join(",")).join("\n")],{type:"text/csv;charset=utf-8"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="omr-result.csv";a.click();URL.revokeObjectURL(a.href)};updateResult();
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
