
const airports=[{name:'London — All airports',code:'LON',aliases:'london uk united kingdom',note:'City'},{name:'London Heathrow',code:'LHR',aliases:'london uk united kingdom',note:'Airport'},{name:'London Gatwick',code:'LGW',aliases:'london uk united kingdom',note:'Airport'},{name:'Manchester',code:'MAN',aliases:'uk united kingdom',note:'Airport'},{name:'Edinburgh',code:'EDI',aliases:'uk united kingdom',note:'Airport'},{name:'Seoul Incheon',code:'ICN',aliases:'seoul korea south korea',note:'Airport'},{name:'New York — All airports',code:'NYC',aliases:'new york usa',note:'City'},{name:'New York John F. Kennedy',code:'JFK',aliases:'new york usa',note:'Airport'},{name:'Los Angeles',code:'LAX',aliases:'usa',note:'Airport'},{name:'Tokyo Haneda',code:'HND',aliases:'tokyo japan',note:'Airport'}];
for(const id of ['from','to']){let input=document.getElementById(id),list=document.getElementById(id+'-list');function close(){list.hidden=true;input.setAttribute('aria-expanded','false')}function show(){let q=input.value.trim().toLowerCase();list.replaceChildren();if(!q){close();return}let matches=airports.filter(a=>(a.name+' '+a.code+' '+a.aliases).toLowerCase().includes(q));if(!matches.length){let el=document.createElement('span');el.className='none';el.textContent='No matching city. Enter a three-letter airport code.';list.append(el)}for(let a of matches){let b=document.createElement('button');b.type='button';b.setAttribute('role','option');let text=document.createElement('span');text.textContent=a.name;let code=document.createElement('small');code.textContent=a.code+' · '+a.note;b.append(text,code);b.addEventListener('click',()=>{input.value=a.name+' ('+a.code+')';close();input.focus()});list.append(b)}list.hidden=false;input.setAttribute('aria-expanded','true')}input.addEventListener('input',show);input.addEventListener('focus',()=>{if(input.value&&!input.value.endsWith(')'))show()});input.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='ArrowDown'&&!list.hidden){e.preventDefault();list.querySelector('button')?.focus()}});list.addEventListener('keydown',e=>{let buttons=[...list.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();buttons[Math.max(0,Math.min(buttons.length-1,i+(e.key==='ArrowDown'?1:-1)))]?.focus()}if(e.key==='Escape'){close();input.focus()}});document.addEventListener('click',e=>{if(!e.target.closest('.airport-field')||!e.target.closest('.airport-field').contains(input))close()})}
const modes=document.querySelectorAll('input[name="date-mode"]'),field=document.querySelector('#date-field'),today=new Date(),pad=n=>String(n).padStart(2,'0'),min=new Date(today.getFullYear(),today.getMonth(),today.getDate()),max=new Date(today.getFullYear()+1,10,30);let shown=new Date(min.getFullYear(),min.getMonth(),1),chosen='',returned='',phase='departure';const trip=()=>document.querySelector('input[name="journey"]:checked').value==='roundtrip';
function monthKey(d){return d.getFullYear()*12+d.getMonth()}function draw(){document.querySelector('#cal-title').textContent=shown.toLocaleDateString('en',{month:'long',year:'numeric'});document.querySelector('#prev').disabled=monthKey(shown)<=monthKey(min);let atLimit=monthKey(shown)>=monthKey(max);document.querySelector('#next').setAttribute('aria-disabled',String(atLimit));document.querySelector('.next-wrap').classList.toggle('at-limit',atLimit);document.querySelector('#calendar-tip').textContent='Dates beyond '+max.toLocaleDateString('en',{month:'long',year:'numeric'})+' are not available from the airline yet.';let grid=document.querySelector('#calendar');grid.replaceChildren();let offset=(shown.getDay()+6)%7;for(let i=0;i<offset;i++)grid.append(document.createElement('span'));let count=new Date(shown.getFullYear(),shown.getMonth()+1,0).getDate();for(let d=1;d<=count;d++){let x=new Date(shown.getFullYear(),shown.getMonth(),d),key=x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(d),b=document.createElement('button');b.type='button';b.textContent=d;b.disabled=x<min||x>max||(trip()&&phase==='return'&&chosen&&key<chosen);b.className=(key===chosen||key===returned)?'selected':(trip()&&chosen&&returned&&key>chosen&&key<returned?'in-range':'');b.setAttribute('aria-label',x.toLocaleDateString('en',{day:'numeric',month:'long',year:'numeric'}));b.onclick=()=>{if(!trip()){chosen=chosen===key?'':key}else if(phase==='departure'){if(chosen===key){chosen='';returned=''}else{chosen=key;returned='';phase='return'}}else if(returned){if(returned===key){returned=''}else{chosen=key;returned='';phase='return'}}else if(chosen===key){chosen='';phase='departure'}else{returned=key}updateDateUI();draw()};grid.append(b)}}
function openCalendar(){document.querySelector('#calendar-panel').hidden=false;document.querySelector('#edit-date').hidden=true;updateDateUI()}
function updateDateUI(){document.querySelector('#date-label').textContent=trip()&&phase==='return'?'Return date':'Departure date';let text=chosen?'Departure: '+chosen:'Select a departure date';if(trip()&&chosen)text+=returned?' · Return: '+returned:' · Now select a return date';document.querySelector('#selected-date').textContent=text;document.querySelector('#change-departure').hidden=!(trip()&&phase==='return'&&!document.querySelector('#calendar-panel').hidden)}
document.querySelector('#change-departure').onclick=()=>{phase='departure';returned='';updateDateUI();draw()};document.querySelectorAll('input[name="journey"]').forEach(r=>r.addEventListener('change',()=>{phase='departure';chosen='';returned='';openCalendar();draw()}));
document.querySelector('#prev').onclick=()=>{if(monthKey(shown)>monthKey(min)){shown=new Date(shown.getFullYear(),shown.getMonth()-1,1);draw()}};document.querySelector('#next').onclick=()=>{if(monthKey(shown)<monthKey(max)){shown=new Date(shown.getFullYear(),shown.getMonth()+1,1);draw()}};draw();modes.forEach(r=>r.addEventListener('change',()=>{let specific=document.querySelector('input[name="date-mode"]:checked').value==='specific';field.hidden=!specific;document.querySelector('.flexible-hint').hidden=specific;if(specific)openCalendar()}));document.querySelector('#edit-date').addEventListener('click',openCalendar);document.addEventListener('click',e=>{if(field.hidden||e.composedPath().includes(field)||!chosen||(trip()&&!returned))return;document.querySelector('#calendar-panel').hidden=true;document.querySelector('#edit-date').hidden=false;updateDateUI()});const keys=['awardEconomy','awardPremium','awardUpperClass'];
function airportCode(input){const match=input.value.match(/\(([A-Z]{3})\)\s*$/)||input.value.trim().toUpperCase().match(/^([A-Z]{3})$/);return match?match[1]:null}
function fmtDate(s){return new Date(s+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
function voucherEligibleDay(day,snapshot){
 // This adapter accepts only the Virgin-operated reward checker, never partner search sources.
 const operator=day.operatingCarrier||day.operatingAirline;
 return snapshot.source==='virgin-reward-checker' && snapshot.scope==='virgin-operated' && (!operator||operator==='VS'||operator==='Virgin Atlantic');
}
function voucherOptions(search,type,tierValue,baseIndex,dates,nearest=false){
 const cap=tierValue==='red'?75000:150000;
 return keys.map((key,index)=>{
  if(type==='upgrade'&&index<=baseIndex)return {index,unavailable:'Choose a higher cabin for your upgrade.'};
  function candidates(snapshot,selected){return (snapshot?.months||[]).flatMap(m=>m.pointsDays||[]).filter(d=>voucherEligibleDay(d,snapshot)&&(!search.specific||d.date===selected)).map(d=>{
   const target=d.seats?.[key],base=type==='upgrade'?d.seats?.[keys[baseIndex]]:target;
   if(!(target?.cabinPointsValue>0)||!(base?.cabinPointsValue>0))return null;
   if(type==='companion'&&target.cabinClassSeatCount!=null&&Number(target.cabinClassSeatCount)<2)return null;
   const primary=Number(base.cabinPointsValue),eligible=type==='upgrade'?Math.max(0,Number(target.cabinPointsValue)-primary):Number(target.cabinPointsValue);
   return {date:d.date,origin:d.origin||snapshot.route.from,destination:d.destination||snapshot.route.to,target,base,primary,eligible};
  }).filter(Boolean)}
  const outs=candidates(search.outbound,dates[0]),ins=search.inbound?candidates(search.inbound,dates[1]):[null];let best=null;
  for(const out of outs)for(const back of ins){
   if(back&&(back.date<=out.date||out.origin!==back.destination||out.destination!==back.origin))continue;
   const legs=back?[out,back]:[out],primary=legs.reduce((n,l)=>n+l.primary,0),eligible=legs.reduce((n,l)=>n+l.eligible,0),covered=Math.min(cap,eligible),extra=eligible-covered,total=primary+extra;
   const distance=legs.reduce((n,l,i)=>n+(dates[i]?Math.abs(Date.parse(l.date)-Date.parse(dates[i])):0),0);
   if(!best||(nearest&&distance<best.distance)||((!nearest||distance===best.distance)&&total<best.total))best={index,legs,primary,eligible,covered,extra,total,distance};
  }
  if(!best&&search.specific&&!nearest){
   const alternative=voucherOptions({...search,specific:false},type,tierValue,baseIndex,dates,true)[index];
   if(!alternative.unavailable)return {...alternative,alternative:true};
  }
  return best||{index,unavailable:'No eligible dates returned in the searched period. Try another route or refresh availability.'};
 });
}
function voucherMoney(legs,type,difference=false){
 const amounts={};
 for(const leg of legs){const t=leg.target,b=leg.base;
  if(t.price==null||!t.currency||!Number.isFinite(Number(t.price)))return 'Not returned by Virgin';
  if(difference&&(b.price==null||b.currency!==t.currency||!Number.isFinite(Number(b.price))))return 'Not returned by Virgin';
  const amount=difference?Math.max(0,Number(t.price)-Number(b.price)):Number(t.price)*(type==='companion'?2:1);
  amounts[t.currency]=(amounts[t.currency]||0)+amount;
 }
 return Object.entries(amounts).map(([currency,amount])=>new Intl.NumberFormat('en-GB',{style:'currency',currency}).format(amount)).join(' + ');
}
function renderVoucher(search,type,tierValue,baseIndex){
 const container=document.querySelector('#voucher-estimate');container.replaceChildren();if(type==='none')return;
 for(const option of voucherOptions(search,type,tierValue,baseIndex,[chosen,returned])){
  const card=document.createElement('section');card.className='compact-card';const title=document.createElement('h3');title.textContent=['Economy','Premium','Upper Class'][option.index];card.append(title);
  function line(text,strong=false){const p=document.createElement(strong?'h4':'p');p.textContent=text;card.append(p)}
  if(option.unavailable){line(option.unavailable);container.append(card);continue}
  if(option.alternative){
   line('Unavailable on your selected dates. Closest alternative:',true);
   const button=document.createElement('button');button.type='button';button.textContent=option.legs.length===2?'Use these dates':'Use this date';
   button.addEventListener('click',()=>{
    chosen=option.legs[0].date;returned=option.legs[1]?.date||'';
    document.querySelector('input[name="date-mode"][value="specific"]').checked=true;
    field.hidden=false;document.querySelector('.flexible-hint').hidden=true;
    shown=new Date(chosen+'T12:00:00');shown.setDate(1);phase=returned?'return':'departure';
    updateDateUI();draw();lastSearch.specific=true;updateVoucher();
    renderLive(lastSearch.outbound,document.querySelector('#outbound-heading + .cards'),chosen,true,[]);
    if(lastSearch.inbound)renderLive(lastSearch.inbound,document.querySelector('#return-results'),returned,true,[]);
    document.querySelector('#voucher-summary').scrollIntoView?.({block:'start',behavior:'smooth'});
   });card.append(button);
  }
  line(option.legs.map(l=>fmtDate(l.date)+' · '+l.origin+' → '+l.destination).join(' / '));
  line(option.total.toLocaleString()+' points total · estimated',true);
  line(type==='companion'?'For 2 adults, including your companion':'For 1 adult, including the original reward fare');
  line('Primary fare: '+option.primary.toLocaleString()+' points');
  line('Voucher covers: '+option.covered.toLocaleString()+' points');
  line('Additional '+(type==='upgrade'?'upgrade':'companion')+' points: '+option.extra.toLocaleString());
  line('+ '+voucherMoney(option.legs,type)+' cash total · estimated',true);
  if(type==='upgrade')line('Of this, additional cash for the upgrade: '+voucherMoney(option.legs,type,true));
  if(search.inbound)line('Sum of two one-way fares. One voucher cap applied across both legs.');
  container.append(card);
 }
}

function renderLive(snapshot,container,selected,specific,events){const days=(snapshot.months||[]).flatMap(m=>m.pointsDays||[]);[...container.querySelectorAll('.compact-card')].forEach((card,i)=>{const rows=days.map(d=>({date:d.date,origin:d.origin,destination:d.destination,...(d.seats?.[keys[i]]||{})})).filter(x=>x.date&&Number(x.cabinPointsValue)>0).sort((a,b)=>a.date.localeCompare(b.date));let exact=specific?rows.filter(x=>x.date===selected).sort((a,b)=>a.cabinPointsValue-b.cabinPointsValue)[0]:null;let lowest=rows.reduce((a,b)=>!a||Number(b.cabinPointsValue)<Number(a.cabinPointsValue)?b:a,null);let shown=specific?exact:lowest;card.querySelector('.result-price-label').textContent=specific?'Points on your selected date':'Lowest points across retrieved dates';card.querySelector('.price-line strong').textContent=shown?Number(shown.cabinPointsValue).toLocaleString()+' points':'No price returned';card.querySelector('.saver-badge').hidden=!shown||shown.isSaverAward!==true;card.querySelector('.result-date').textContent=shown?fmtDate(shown.date)+(shown.origin?' · '+shown.origin+' → '+shown.destination:''):(specific?fmtDate(selected):'No price returned');let cash=card.querySelector('.cash-fees');if(shown&&shown.price!==null&&shown.price!==undefined&&shown.currency){let amount=Number(shown.price);cash.textContent=Number.isFinite(amount)?'+ '+new Intl.NumberFormat('en-GB',{style:'currency',currency:shown.currency}).format(amount)+' in taxes, fees & charges · per person':'Cash amount: check with Virgin';}else cash.textContent='Cash amount: check with Virgin';let near=card.querySelector('.nearby-label'),nearP=near.nextElementSibling;if(specific){let centre=new Date(selected+'T12:00:00').getTime();let nearby=rows.filter(r=>r.date!==selected&&Math.abs(new Date(r.date+'T12:00:00').getTime()-centre)<=7*86400000).sort((a,b)=>Number(a.cabinPointsValue)-Number(b.cabinPointsValue));near.textContent='Lowest within 7 days';nearP.replaceChildren();nearP.append(document.createTextNode(nearby.length?fmtDate(nearby[0].date):'No nearby price returned'));if(nearby.length){nearP.append(document.createElement('br'));let b=document.createElement('b');b.textContent=Number(nearby[0].cabinPointsValue).toLocaleString()+' points';nearP.append(b)}}else{near.textContent='Next lowest date';let others=rows.filter(r=>!shown||r.date!==shown.date).sort((a,b)=>Number(a.cabinPointsValue)-Number(b.cabinPointsValue));nearP.textContent=others.length?fmtDate(others[0].date)+' · '+Number(others[0].cabinPointsValue).toLocaleString()+' points':'No other price returned'}let found=(events||[]).filter(e=>e.route.from===snapshot.route.from&&e.route.to===snapshot.route.to&&e.cabin===keys[i]).slice(-1)[0];card.querySelector('.secondary').textContent=found?fmtDate(found.date)+' · '+found.before.toLocaleString()+' → '+found.points.toLocaleString()+' points · observed '+new Date(found.observedAt).toLocaleString():'Price history is not connected yet.'})}
async function requestRoute(from,to,track){const response=await fetch('/search',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({origin:from,destination:to})});if(!response.ok)throw Error('Search request failed');const data=await response.json();if(!data.months?.length)throw Error('Virgin did not return prices for this route.');return {source:data.source,scope:data.scope,route:{from,to},months:data.months,errors:data.errors.map(e=>e.month+': '+e.error),checkedAt:data.checkedAt}}
document.querySelector('#search-form').addEventListener('submit',async e=>{e.preventDefault();let specific=document.querySelector('input[name="date-mode"]:checked').value==='specific';if(specific&&(!chosen||(trip()&&!returned))){document.querySelector('#selected-date').textContent=!chosen?'Please select a departure date.':'Please select a return date.';return}let from=airportCode(document.querySelector('#from')),to=airportCode(document.querySelector('#to'));if(!from||!to||from===to){alert('Please choose two different airports or cities.');return}document.querySelector('#first-screen').hidden=true;document.querySelector('#loading-screen').hidden=false;document.querySelector('#results').hidden=true;window.scrollTo(0,0);try{let outbound=await requestRoute(from,to,true),inbound=trip()?await requestRoute(to,from,false):null;lastSearch={outbound,inbound,specific};updateVoucher();let priceEvents=[];renderLive(outbound,document.querySelector('#outbound-heading + .cards'),chosen,specific,priceEvents);if(inbound)renderLive(inbound,document.querySelector('#return-results'),returned,specific,priceEvents);document.querySelector('#return-results').hidden=!inbound;document.querySelector('#journey-result').textContent=trip()?'Round trip · outbound and return shown separately':'One way · outbound flight';let missing=[...outbound.errors.map(x=>'Outbound '+x),...(inbound?inbound.errors.map(x=>'Return '+x):[])];document.querySelector('#search-message').textContent='Last checked '+new Date(outbound.checkedAt).toLocaleString()+'. '+(missing.length?missing.length+' month(s) could not be retrieved. Prices exclude those months.':'Prices may change. Verify points and cash with Virgin Atlantic.');document.querySelector('#loading-screen').hidden=true;document.querySelector('#results').hidden=false;}catch(err){document.querySelector('#loading-screen').hidden=true;document.querySelector('#first-screen').hidden=false;alert('Search failed: '+err.message)} });
let lastSearch=null;
const voucherType=()=>document.querySelector('input[name="voucher"]:checked').value;
const tier=document.querySelector('#tier');
function updateVoucher(){
 const type=voucherType();
 document.querySelector('#tier-field').hidden=type==='none';
 document.querySelector('#upgrade-from-field').hidden=type!=='upgrade';
 document.querySelector('#voucher-result').hidden=type==='none';
 document.querySelector('#voucher-summary').textContent=(type==='upgrade'?'Upgrade voucher':'Companion voucher')+' · Virgin Atlantic operated flights only · '+tier.value.toUpperCase()+' · one voucher, up to '+(tier.value==='red'?'75,000':'150,000')+' points across the booking';
 if(lastSearch) renderVoucher(lastSearch,type,tier.value,Number(document.querySelector('#upgrade-from').value));
}
document.querySelectorAll('input[name="voucher"]').forEach(x=>x.addEventListener('change',updateVoucher));
tier.addEventListener('change',updateVoucher);
document.querySelector('#upgrade-from').addEventListener('change',updateVoucher);
updateVoucher();
document.querySelector('#back-to-search').addEventListener('click',()=>{document.querySelector('#results').hidden=true;document.querySelector('#first-screen').hidden=false;window.scrollTo(0,0)});
setInterval(()=>{if(!document.hidden&&!document.querySelector('#results').hidden)document.querySelector('#search-form').requestSubmit()},300000);
