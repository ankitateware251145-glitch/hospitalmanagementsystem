const config={
Patients:['Name','Age','Gender','Phone'],
Doctors:['Name','Specialty','Phone'],
Appointments:['Patient','Doctor','Date','Status'],
Wards:['Ward name','Floor','Capacity','Occupied','Total slots','Engaged slots','Nurses','Compounders','Cleaning staff','Doctors','Patients'],
Billing:['Patient','Laboratory charges','Equipment charges','Bed charges','Food','Doctor fee','Other charges','Status','Laboratory test breakdown','Equipment breakdown','Sample / test time','Report issued at'],
'Medical records':['Patient','Date','BP (mmHg)','Sugar (mg/dL)','Checkup','Medicine','Taken','Doctor','Doctor seen at','Report issued at']
};
const seed={
Patients:[['Aarav Shah',32,'Male','555-0101'],['Meera Patel',28,'Female','555-0102']],
Doctors:[['Dr. Riya Rao','Cardiology','555-0201'],['Dr. Dev Mehta','General medicine','555-0202']],
Appointments:[['Aarav Shah','Dr. Riya Rao','2026-12-21','Scheduled']],
Wards:[['General','1',20,12,12,8,5,2,3,2,12],['ICU','2',8,5,6,4,4,1,2,2,5],['Emergency','0',10,4,8,3,6,2,2,3,4]],
Billing:[['Meera Patel',450,300,1200,250,600,0,'Paid','CBC ₹250; Blood glucose ₹200','ECG machine ₹300','2026-12-19T09:00','2026-12-19T11:00']],
'Medical records':[['Aarav Shah','2026-12-19','120/80',95,'Routine checkup','None','Not applicable','Dr. Dev Mehta','2026-12-19T10:30','2026-12-19T11:00']]
};
let db;try{db=JSON.parse(localStorage.getItem('careflow-v2'))||seed}catch{db=seed}
for(const [key,rows] of Object.entries(db)){if(config[key])for(const row of rows)while(row.length<config[key].length)row.push('')}
let page='Dashboard',editing=-1;
const el=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){localStorage.setItem('careflow-v2',JSON.stringify(db))}
const total=row=>row.slice(1,7).reduce((s,v)=>s+Number(v||0),0);
const sum=i=>db.Wards.reduce((s,r)=>s+Number(r[i]||0),0);
function mapView(){
return '<div class="mapgrid">'+db.Wards.map((r,i)=>'<article id="ward-'+i+'" class="panel ward"><small>FLOOR '+esc(r[1])+'</small><h2>'+esc(r[0])+'</h2><div class="capacity"><div><span>Occupied beds</span><strong>'+esc(r[3])+'</strong></div><div><span>Available beds</span><strong>'+Math.max(0,Number(r[2])-Number(r[3]))+'</strong></div></div><div class="meter"><i style="width:'+Math.min(100,Number(r[3])/Math.max(1,Number(r[2]))*100)+'%"></i></div><p>Bed capacity · '+esc(r[2])+'</p><p>Service slots · '+esc(r[5])+' in use, '+Math.max(0,Number(r[4])-Number(r[5]))+' available</p><hr><p>Patients admitted · '+esc(r[10])+'<br>Nurses · '+esc(r[6])+'<br>Doctors · '+esc(r[9])+'<br>Compounders · '+esc(r[7])+'<br>Environmental services staff · '+esc(r[8])+'</p></article>').join('')+'</div>';
}
function render(){
el('crumb').textContent=page;
el('nav').innerHTML=['Dashboard',...Object.keys(config),'Hospital map','Emergency desk'].map(p=>'<a href="#'+encodeURIComponent(p)+'" class="'+(p===page?'active':'')+'">'+p+'</a>').join('');
if(page==='Dashboard'){
el('content').innerHTML='<div class="hero"><small>CARE OPERATIONS</small><h1>Hospital dashboard</h1><p>Hospital capacity and daily operations · Simulation</p></div><div class="cards">'+[['Patients in wards',sum(10)],['Beds occupied',sum(3)+' / '+sum(2)],['Doctors on wards',sum(9)],['Nurses',sum(6)],['Service slots in use',sum(5)+' / '+sum(4)]].map(([k,v])=>'<div class="card">'+k+'<strong>'+v+'</strong></div>').join('')+'</div><div class="toolbar"><h2>Ward overview</h2><button class="urgent" onclick="emergencyCall(db.Doctors[0]?.[0])">Emergency doctor call</button></div>'+mapView();return}
if(page==='Hospital map'){
el('content').innerHTML='<h1>Hospital map</h1><p>Select a department to jump to its capacity and staffing details.</p><div class="maplayout"><div class="floorplan">'+[...db.Wards].sort((a,b)=>Number(b[1])-Number(a[1])).map(r=>'<div class="floor"><b>Floor '+esc(r[1])+'</b><a href="#ward-'+db.Wards.indexOf(r)+'" onclick="document.getElementById(&quot;ward-'+db.Wards.indexOf(r)+'&quot;).scrollIntoView();return false">'+esc(r[0])+'<small>'+Math.max(0,Number(r[2])-Number(r[3]))+' beds available</small></a></div>').join('')+'</div><div><h2>Ward directory</h2>'+mapView()+'</div></div>';return}
if(page==='Emergency desk'){
el('content').innerHTML='<h1>Emergency desk</h1><p>One-click simulated alert for reception staff.</p><div class="panel"><label>Doctor<select id="oncall">'+db.Doctors.map(r=>'<option>'+esc(r[0])+'</option>').join('')+'</select></label><button class="urgent" onclick="emergencyCall(el(\'oncall\').value)">Call doctor to reception</button><p id="notice"></p></div><h2>Alert log</h2><div class="panel">'+(JSON.parse(localStorage.getItem('careflow-alerts')||'[]').map(x=>'<p>'+esc(x)+'</p>').join('')||'No alerts yet.')+'</div>';return}
el('content').innerHTML='<h1>'+page+'</h1><p>Manage '+page.toLowerCase()+' · Demo workspace</p><div class="panel"><div class="toolbar"><input id="search" placeholder="Search records" aria-label="Search records"><button id="add">+ Add record</button></div><div id="rows"></div></div>';
el('add').onclick=()=>openForm(-1);el('search').oninput=showRows;showRows();
}
function emergencyCall(name){
if(!name){alert('Add a doctor before sending an alert.');return}
let message=new Date().toLocaleString()+' — '+name+' alerted to reception (simulation)';
let log=JSON.parse(localStorage.getItem('careflow-alerts')||'[]');log.unshift(message);localStorage.setItem('careflow-alerts',JSON.stringify(log));
alert(message);render();
}
function showRows(){
let q=el('search').value.toLowerCase();
let rows=db[page].map((row,i)=>({row,i})).filter(x=>x.row.join(' ').toLowerCase().includes(q));
el('rows').innerHTML=rows.length?'<div class="scroll"><table><thead><tr>'+[...config[page],...(page==='Billing'?['Total']:[]),'Actions'].map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(({row,i})=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+(page==='Billing'?'<td>₹'+total(row).toFixed(2)+'</td>':'')+'<td class="actions"><button class="secondary" onclick="openForm('+i+')">Edit</button><button class="danger" onclick="removeRow('+i+')">Delete</button></td></tr>').join('')+'</tbody></table></div>':'<p>No matching records.</p>';
}
function openForm(i){
editing=i;el('formtitle').textContent=(i<0?'Add ':'Edit ')+page.toLowerCase();
el('fields').innerHTML=config[page].map((c,j)=>{
let val=i<0?'':db[page][i][j];
let opts=c==='Status'?(page==='Billing'?['Unpaid','Paid']:['Scheduled','Completed','Cancelled']):c==='Gender'?['Female','Male','Other']:c==='Taken'?['Yes','No','Not applicable']:null;
let num=page==='Wards'&&j>0||page==='Billing'&&j>=1&&j<=6||['Age','Sugar (mg/dL)'].includes(c);
let type=page==='Staff assignments'&&['Shift start','Shift end'].includes(c)?'time':num?'number':c==='Date'?'date':['Doctor seen at','Sample / test time','Report issued at'].includes(c)?'datetime-local':'text';
return '<label>'+c+(opts?'<select required name="f'+j+'">'+opts.map(o=>'<option '+(o===val?'selected':'')+'>'+o+'</option>').join('')+'</select>':'<input required name="f'+j+'" type="'+type+'" '+(num?'min="0" step="any"':'')+' value="'+esc(val)+'">')+'</label>'
}).join('');
el('modal').showModal();
}
el('form').onsubmit=e=>{
e.preventDefault();let fd=new FormData(e.target);let row=config[page].map((_,j)=>fd.get('f'+j).trim());
if(page==='Wards'&&(Number(row[3])>Number(row[2])||Number(row[5])>Number(row[4]))){alert('Occupied beds and service slots in use cannot exceed their respective capacities.');return}
if(page==='Staff assignments'&&db[page].some((r,i)=>i!==editing&&r[0].toLowerCase()===row[0].toLowerCase())){alert('This staff ID is already in use.');return}
if(editing<0)db[page].push(row);else db[page][editing]=row;
save();el('modal').close();render();
};
function removeRow(i){if(confirm('Delete this record?')){db[page].splice(i,1);save();render()}}
function route(){let p=decodeURIComponent(location.hash.slice(1));page=[...Object.keys(config),'Hospital map','Emergency desk'].includes(p)?p:'Dashboard';render()}
window.addEventListener('hashchange',route);route();

