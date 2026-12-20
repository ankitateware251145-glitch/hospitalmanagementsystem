const baseRender=render;
config['Staff assignments']=['Staff ID','Name','Role','Department','Shift start','Shift end'];
db['Staff assignments']??=[
['D001','Dr. Riya Rao','Doctor','Ward 3','04:50','18:09'],
['N001','Ananya Sen','Nurse','ICU','07:00','19:00'],
['C001','Rohan Das','Compounder','Pharmacy','08:00','17:00'],
['H001','Leena Roy','Cleaning staff','Operation theater','06:00','14:00'],
['T001','Arjun Bose','Lab technician','Laboratory','09:00','17:00']
];
const floors=[
{floor:'2',rooms:['Ward 3','ICU','Operation theater','Lift 2']},
{floor:'1',rooms:['General ward','Imaging','Laboratory','Lift 1']},
{floor:'Ground',rooms:['Main entrance','Reception','Emergency','Pharmacy','Lift G','Exit']}
];
const links=[
['Main entrance','Reception'],['Reception','Emergency'],['Reception','Pharmacy'],['Reception','Lift G'],['Reception','Exit'],
['Lift G','Lift 1'],['Lift 1','Lift 2'],['Lift 1','General ward'],['Lift 1','Imaging'],['Lift 1','Laboratory'],
['Lift 2','Ward 3'],['Lift 2','ICU'],['Lift 2','Operation theater']
];
const places=[...new Set(floors.flatMap(f=>f.rooms))];
function directions(from,to){
let queue=[[from]],seen=new Set([from]);
while(queue.length){let path=queue.shift(),last=path.at(-1);if(last===to)return path;
for(const edge of links){let next=edge[0]===last?edge[1]:edge[1]===last?edge[0]:null;
if(next&&!seen.has(next)){seen.add(next);queue.push([...path,next])}}}
return [];
}
function locationFloor(name){return floors.find(f=>f.rooms.includes(name))?.floor||'Unknown'}
const plans={
'Ground':[
['Main entrance',30,190,100,70],['Reception',160,35,150,115],['Emergency',340,35,190,115],['Pharmacy',560,35,160,115],['Lift G',160,295,100,85],['Exit',600,295,120,85]],
'1':[
['General ward',35,35,210,115],['Imaging',280,35,200,115],['Laboratory',515,35,205,115],['Lift 1',160,295,100,85]],
'2':[
['Ward 3',35,35,210,115],['ICU',280,35,200,115],['Operation theater',515,35,205,115],['Lift 2',160,295,100,85]]
};
function mapScreen(){
const options=places.map(p=>'<option>'+esc(p)+'</option>').join('');
el('content').innerHTML='<h1>Hospital navigation</h1><p>Explore the hospital floor plans and trace a walking route.</p><div class="panel"><div class="routefields"><label>Starting point<select id="from">'+options+'</select></label><label>Destination<select id="to">'+options+'</select></label><button id="routebtn">Find route</button></div></div><div class="mapviewer"><div class="mapbar"><b>Hospital floor plan</b><div id="floortabs"></div></div><div id="plan"></div><div class="legend"><span>■ Department</span><span>━ Walking route</span><span>● Lift / access</span></div></div><div class="panel"><h2>Walking directions</h2><div id="directions" aria-live="polite"></div></div>';
el('to').value='ICU';let floor='Ground',path=[];
function draw(){
el('floortabs').innerHTML=Object.keys(plans).map(f=>'<button class="'+(floor===f?'':'secondary')+'" data-floor="'+f+'">'+f+'</button>').join('');
el('floortabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{floor=b.dataset.floor;draw()});
let rooms=plans[floor],svg='<svg viewBox="0 0 760 420" role="img" aria-label="Top down hospital floor plan"><defs><pattern id="tiles" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#c9dce2" stroke-width="1"/></pattern></defs><rect x="15" y="15" width="730" height="390" rx="8" fill="#edf5f6" stroke="#274b60" stroke-width="4"/><rect x="20" y="20" width="720" height="380" fill="url(#tiles)"/><rect x="25" y="170" width="710" height="110" rx="8" fill="#d4e7ec"/><text x="390" y="232" text-anchor="middle" fill="#527889" font-size="16" letter-spacing="3">MAIN CORRIDOR</text>';
for(const [name,x,y,w,h] of rooms){
let access=/Lift|Exit|entrance/.test(name),selected=path.includes(name);
svg+='<g class="svgroom" data-place="'+esc(name)+'" tabindex="0" role="button" aria-label="Set destination to '+esc(name)+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" fill="'+(selected?'#c0eee0':access?'#d9e4fb':'#fff')+'" stroke="'+(selected?'#168779':'#527889')+'" stroke-width="3"/><text x="'+(x+w/2)+'" y="'+(y+h/2+5)+'" text-anchor="middle" font-size="14" font-weight="600" fill="#18344a">'+esc(name)+'</text><path d="M'+(x+w/2-12)+' '+(y<170?y+h:y)+' h24" stroke="#d4e7ec" stroke-width="6"/></g>';
}
let points=[];
for(const name of path){
let room=rooms.find(r=>r[0]===name);
if(room){let [,x,y,w,h]=room;let cx=x+w/2,door=y<170?y+h:y;points.push([cx,door],[cx,225]);}
else if(points.length)break;
}
if(points.length>1)svg+='<polyline points="'+points.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#087d70" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="9 5" pointer-events="none"/>';
svg+='</svg>';el('plan').innerHTML=svg;
el('plan').querySelectorAll('.svgroom').forEach(g=>{let select=()=>{el('to').value=g.dataset.place;find()};g.onclick=select;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select()}}});
}
function find(){
path=directions(el('from').value,el('to').value);floor=locationFloor(path[0]);draw();
el('directions').innerHTML='<ol class="steps">'+path.map(p=>'<li>'+esc(p)+' <small>· '+esc(locationFloor(p))+' floor</small></li>').join('')+'</ol><p>Follow the highlighted corridor. Use the lift to change floors and select a floor tab to view its plan.</p>';
}
el('routebtn').onclick=find;find();
}
const today=()=>{let d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function attendanceScreen(){
let logs=JSON.parse(localStorage.getItem('careflow-attendance')||'[]');
el('content').innerHTML='<h1>Staff attendance</h1><p>Daily staff check-in and check-out · Demo</p><div class="panel"><label>Staff member<select id="staffid">'+db['Staff assignments'].map(r=>'<option value="'+esc(r[0])+'">'+esc(r[0]+' — '+r[1]+' · '+r[2])+'</option>').join('')+'</select></label><button id="checkin">Daily login / check in</button> <button class="secondary" id="checkout">Check out</button><p id="attmsg" role="status"></p></div><h2>Attendance register</h2><div class="panel scroll"><table><thead><tr><th>Date</th><th>Staff ID</th><th>Name</th><th>Check-in</th><th>Check-out</th></tr></thead><tbody>'+logs.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v||'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function record(out){
let id=el('staffid').value,staff=db['Staff assignments'].find(r=>r[0]===id);
if(!staff){el('attmsg').textContent='Add a staff assignment first.';return}
let date=today(),time=new Date().toLocaleTimeString(),row=logs.find(r=>r[0]===date&&r[1]===id);
if(out){if(!row||row[4]){el('attmsg').textContent='No active check-in for today.';return}row[4]=time}
else{if(row){el('attmsg').textContent='Attendance has already been recorded today.';return}logs.unshift([date,id,staff[1],time,''])}
localStorage.setItem('careflow-attendance',JSON.stringify(logs));attendanceScreen();el('staffid').value=id;el('attmsg').textContent=out?'Check-out recorded.':'Check-in recorded.';
}
el('checkin').onclick=()=>record(false);el('checkout').onclick=()=>record(true);
}
render=function(){
if(page==='Hospital map'||page==='Staff attendance'){
el('crumb').textContent=page;
el('nav').innerHTML=['Dashboard',...Object.keys(config),'Hospital map','Emergency desk','Staff attendance'].map(p=>'<a href="#'+encodeURIComponent(p)+'" class="'+(p===page?'active':'')+'">'+p+'</a>').join('');
if(page==='Hospital map')mapScreen();else attendanceScreen();return;
}
baseRender();
el('nav').insertAdjacentHTML('beforeend','<a href="#Staff%20attendance">Staff attendance</a>');
};
const oldRoute=route;
route=function(){
let p=decodeURIComponent(location.hash.slice(1));
if(p==='Staff attendance'){page=p;render()}else oldRoute();
};
window.removeEventListener('hashchange',oldRoute);
window.addEventListener('hashchange',route);
route();

let admissions;
try{admissions=JSON.parse(localStorage.getItem('careflow-admissions')||'[]')}catch{admissions=[]}
const previousRender=render,previousRoute=route;
function localStamp(){let d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}
function admissionScreen(){
el('crumb').textContent='Admissions & discharges';
el('nav').innerHTML=['Dashboard',...Object.keys(config),'Hospital map','Emergency desk','Staff attendance','Admissions & discharges'].map(p=>'<a href="#'+encodeURIComponent(p)+'" class="'+(p===page?'active':'')+'">'+esc(p)+'</a>').join('');
let active=admissions.filter(a=>!a.discharge);
el('content').innerHTML='<h1>Admissions & discharges</h1><p>Manage inpatient stays and discharge records.</p><div class="cards"><div class="card">Current admissions<strong>'+active.length+'</strong></div><div class="card">Discharged patients<strong>'+(admissions.length-active.length)+'</strong></div></div><div class="panel"><h2>Admit a patient</h2><form id="admitform" class="admitform"><label>Patient<select required id="adpatient"><option value="">Select patient</option>'+db.Patients.map(r=>'<option>'+esc(r[0])+'</option>').join('')+'</select></label><label>Ward<select required id="adward">'+db.Wards.map(r=>'<option>'+esc(r[0])+'</option>').join('')+'</select></label><label>Bed number<input id="adbed" required type="number" min="1" step="1"></label><label>Admission time<input id="adtime" type="datetime-local" required value="'+localStamp()+'"></label><button>Record admission</button><p id="admsg" role="status"></p></form></div><h2>Inpatient register</h2><div class="panel scroll"><table
el('admitform').onsubmit=e=>{
e.preventDefault();let patient=el('adpatient').value,ward=el('adward').value,bed=Number(el('adbed').value),admit=el('adtime').value;
let w=db.Wards.find(r=>r[0]===ward),msg=el('admsg');
if(!w||bed>Number(w[2])){msg.textContent='Bed number exceeds ward capacity.';return}
if(active.some(a=>a.patient===patient||a.ward===ward&&Number(a.bed)===bed)){msg.textContent='The patient is already admitted or the bed is occupied.';return}
if(Number(w[3])>=Number(w[2])){msg.textContent='This ward has no available beds.';return}
admissions.unshift({patient,ward,bed,admit,discharge:''});w[3]=Number(w[3])+1;w[10]=Number(w[10])+1;persistAdmissions();admissionScreen();el('admsg').textContent='Admission recorded.';
};
document.querySelectorAll('.discharge').forEach(b=>b.onclick=()=>{
let i=Number(b.dataset.index),a=admissions[i];
el('modal').querySelector('h2').textContent='Discharge '+a.patient;
el('fields').innerHTML='<label>Discharge time<input type="datetime-local" id="dischargetime" required min="'+esc(a.admit)+'" value="'+localStamp()+'"></label>';
let form=el('form'),old=form.onsubmit;
form.onsubmit=e=>{e.preventDefault();let t=el('dischargetime').value;if(t<a.admit)return;a.discharge=t;let w=db.Wards.find(r=>r[0]===a.ward);if(w){w[3]=Math.max(0,Number(w[3])-1);w[10]=Math.max(0,Number(w[10])-1)}persistAdmissions();form.onsubmit=old;el('modal').close();admissionScreen()};
el('modal').addEventListener('close',()=>{form.onsubmit=old},{once:true});
el('modal').showModal();
});
}
function persistAdmissions(){localStorage.setItem('careflow-admissions',JSON.stringify(admissions));save()}
render=function(){
if(page==='Admissions & discharges'){admissionScreen();return}
previousRender();
if(!el('nav').querySelector('[href="#Admissions%20%26%20discharges"]'))el('nav').insertAdjacentHTML('beforeend','<a href="#Admissions%20%26%20discharges">Admissions &amp; discharges</a>');
};
window.removeEventListener('hashchange',previousRoute);
route=function(){if(decodeURIComponent(location.hash.slice(1))==='Admissions & discharges'){page='Admissions & discharges';render()}else previousRoute()};
window.addEventListener('hashchange',route);route();
