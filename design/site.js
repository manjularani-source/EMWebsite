const S=[
["Word Smart","Linguistic","Stories, phonics, rich vocabulary and conversation.","M4 6h16v11H10l-5 4v-4H4zM8 10h8M8 13h5"],
["Number Smart","Logical-Math","Patterns, sorting, counting and problem-solving.","M4 4h7v7H4zM16.5 4l4 7h-8zM7.5 14v7M4 17.500h7M14 16h7M14 20h7"],
["Music Smart","Musical","Songs, rhythm, rhyme and sound exploration.","M9 18V6l11-2v12M9 18a3 2.500 0 1 1-6 0 3 2.500 0 0 1 6 0M20 16a3 2.500 0 1 1-6 0 3 2.500 0 0 1 6 0"],
["Body Smart","Bodily-Kinaesthetic","Dance, yoga, movement and motor activities.","M14 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0M4 8l8 2 8-2M12 10v5M12 15l-5 6M12 15l5 6"],
["Art Smart","Spatial","Drawing, art, craft and visual thinking.","M4 20l2-6L17 3l4 4L10 18zM14 6l4 4"],
["Nature Smart","Naturalistic","Gardening, observing nature and outdoor exploration.","M12 21V10M12 12C12 7 8 5 4 5c0 5 3 7 8 7M12 15c0-4 3-6 8-6 0 4-3 6-8 6"],
["People Smart","Interpersonal","Group activities, sharing, empathy and collaboration.","M11 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0M19 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0M2 20c0-5 3-7 6-7s4 2 4 2 1-2 4-2 6 2 6 7"],
["Self Smart","Intrapersonal","Self-awareness, reflection, emotions and confidence.","M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z"]];
const T=document.querySelector(".tabs"),P=document.getElementById("panel");
function pick(i,focus){
  [...T.children].forEach((b,n)=>{b.setAttribute("aria-selected",n===i);b.tabIndex=n===i?0:-1});
  P.querySelector("h3").textContent=S[i][0];P.querySelector(".does").textContent=S[i][2];
  P.querySelector("small").textContent="Also known as "+S[i][1]+" intelligence";
  P.setAttribute("aria-labelledby","t"+i);if(focus)T.children[i].focus();
}
if(T){S.forEach((s,i)=>{const b=document.createElement("button");b.id="t"+i;b.type="button";b.setAttribute("role","tab");b.setAttribute("aria-controls","panel");
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+s[3]+'"/></svg>'+s[0];b.onclick=()=>pick(i);T.append(b)});
T.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();pick(([...T.children].indexOf(document.activeElement)+d+8)%8,true)};
pick(0)}
const M=document.querySelector(".menu"),N=document.getElementById("nav");
const show=o=>{N.classList.toggle("open",o);M.setAttribute("aria-expanded",o)};
M.onclick=()=>show(!N.classList.contains("open"));N.onclick=e=>{if(e.target.closest("a"))show(false)};
document.querySelectorAll("[data-wa]").forEach(b=>b.onclick=()=>document.getElementById("chat").showModal());

/* Enquiry form preview. Nothing is sent anywhere. */
const F=document.getElementById("enquiry");
if(F){
  const $=id=>document.getElementById(id),R=$("result"),steps=[...F.querySelectorAll("fieldset")],pad=n=>String(n).padStart(2,"0");
  const iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()),now=new Date(),tomorrow=new Date(now);tomorrow.setDate(now.getDate()+1);
  $("dob").max=iso(now);$("visit").min=iso(tomorrow);
  // Academic year runs June to May; from November most enquiries are for the coming June (same rule as the CRM).
  const cur=now.getMonth()>=5?now.getFullYear():now.getFullYear()-1,def=now.getMonth()>=5&&now.getMonth()<10?cur:cur+1;
  [cur,cur+1].forEach(y=>$("year").add(new Option(y+"-"+pad((y+1)%100),y,false,y===def)));
  const want=new URLSearchParams(location.search).get("program");if(want&&[...$("program").options].some(o=>o.value===want))$("program").value=want;
  const digits=v=>v.replace(/\D/g,"").replace(/^(?:0091|91)(?=\d{10}$)|^0(?=\d{10}$)/,"");
  const rules={
    parent:v=>v?"":"Please enter your name",
    phone:v=>/^[6-9]\d{9}$/.test(digits(v))?"":"Please enter a 10-digit Indian mobile number",
    email:v=>!v||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?"":"Please check the email address",
    first:v=>v?"":"Please enter your child's first name",
    dob:v=>!v?"Please enter your child's date of birth":v>iso(now)?"The date of birth can't be in the future":+v.slice(0,4)<now.getFullYear()-15?"Please check the year":"",
    program:v=>v?"":"Please choose a class",
    visit:v=>!v?"":v<iso(tomorrow)?"Please choose a date from tomorrow onwards":new Date(v+"T12:00").getDay()===0?"We're closed on Sundays. Please choose another day":"",
    consent:()=>$("consent").checked?"":"Please tick the box so we can contact you"};
  const check=id=>{const e=$(id),m=rules[id](e.value.trim());$(id+"-e").textContent=m;e.setAttribute("aria-invalid",!!m);
    e.setAttribute("aria-describedby",[id+"-e",$(id+"-h")?id+"-h":""].join(" ").trim());return !m};
  const checkAll=ids=>{const bad=ids.filter(i=>!check(i));if(bad[0])$(bad[0]).focus();return !bad.length};
  const go=n=>{steps.forEach((s,i)=>s.hidden=i!==n-1);F.querySelector(".progress").innerHTML="<b>Step "+n+" of 2</b> <span>"+["You and your child","Admission details"][n-1]+"</span>";$("enquire").scrollIntoView()};
  const age=()=>{const o=$("program").selectedOptions[0],b=$("dob").value,n=$("age-note");n.textContent="";if(!o?.dataset.age||!b)return;
    const [lo,hi]=o.dataset.age.split("–").map(Number),a=(new Date($("year").value,5,1)-new Date(b))/315576e5;
    if(a<lo||a>=hi+1)n.textContent="This class is usually for ages "+o.dataset.age+". You can still send your enquiry, and we'll help you find the right class."};
  Object.keys(rules).forEach(id=>$(id).addEventListener("change",()=>{check(id);age()}));$("year").onchange=age;
  const one=["parent","phone","email","first","dob"];
  $("next").onclick=()=>{if(checkAll(one)){go(2);age();$("program").focus({preventScroll:true})}};
  $("back").onclick=()=>{go(1);$("parent").focus({preventScroll:true})};
  const show=(ok)=>{
    F.hidden=ok;R.hidden=false;
    R.innerHTML=(ok?'<h3>Thank you. We have your enquiry.</h3><p>Your reference is <b>WEB-7K3M9QXT</b> (sample).</p><p>We\'ll call you to answer your questions and confirm a visit time.</p>'
      :'<h3>Sorry, we couldn\'t confirm your enquiry.</h3><p>Your details are still here. Please try again, or call us on <a href="tel:+919032918223">90329 18223</a>.</p>')
      +'<div class="draft"><b>Design preview: nothing was sent.</b><br>This shows the '+(ok?"success":"failure")+' message. <button type="button" class="link" id="flip">See the '+(ok?"failure":"success")+" message</button></div>";
    $("flip").onclick=()=>show(!ok);R.focus({preventScroll:true});R.scrollIntoView({block:"center"})};
  // Enter on step 1 continues; it must never skip to sending.
  F.onsubmit=e=>{e.preventDefault();if(!steps[0].hidden)return $("next").click();if(!checkAll(one)){go(1);return checkAll(one)}if(checkAll(["program","visit","consent"]))show(true)};
  new IntersectionObserver(es=>document.body.classList.toggle("form-on",es[0].isIntersecting)).observe(document.querySelector(".formbox"));
}

/* Mark the current page in the main menu */
{const here=location.pathname.split("/").pop();document.querySelectorAll("#nav a").forEach(a=>{if(a.getAttribute("href")===here)a.setAttribute("aria-current","page")})}
