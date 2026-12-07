import {cleanTitles,choose,readShared,MAX_TITLE,shortlistHash,readShortlist} from './logic.mjs';
const el=id=>document.getElementById(id);
let titles=[],ballots=[],people=2,winner=null;
const show=(id,focus)=>{
  for(const name of ['setup','pass','ballot','result']) el(name).hidden=name!==id;
  el(focus)?.focus();
};
const showPass=()=>{el('pass-title').textContent=`Pass to voter ${ballots.length+1} of ${people}`;show('pass','pass-title');};
function showShared(){const name=readShared(location.hash);el('shared').hidden=!name;el('shared-name').textContent=name;}
function loadShortlist() {
  const shortlist=readShortlist(location.hash);
  if (!shortlist.length || el('setup').hidden) return;
  el('shortlist').value=shortlist.join('\n');
  el('setup-status').textContent='Shortlist loaded. Pick your group size or edit the list.';
}
showShared();loadShortlist();
addEventListener('hashchange',()=>{showShared();loadShortlist();});
el('copy-ballot').onclick=async()=>{
  const hash=shortlistHash(el('shortlist').value);
  el('manual-ballot').hidden=true;
  if(!hash){el('setup-status').textContent='Enter 2–8 distinct titles, no longer than 75 characters each.';el('shortlist').focus();return;}
  const url=`${location.origin}${location.pathname}${hash}`;
  try {await navigator.clipboard.writeText(url);el('setup-status').textContent='Shortlist link copied. Only titles are included.';}
  catch {el('manual-ballot').hidden=false;el('manual-ballot-link').value=url;el('manual-ballot-link').select();el('setup-status').textContent='Copy the selected link to share your shortlist.';}
};
el('example').onclick=()=>{el('shortlist').value='Klaus\nHome Alone\nSpirited Away';el('shortlist').focus();};
el('setup-form').onsubmit=e=>{
  e.preventDefault();titles=cleanTitles(el('shortlist').value);
  if(titles.length<2||titles.length>8||titles.some(x=>x.length>MAX_TITLE)){
    el('setup-status').textContent='Enter 2–8 distinct titles, no longer than 75 characters each.';el('shortlist').focus();return;
  }
  el('setup-status').textContent='';ballots=[];people=Number(el('people').value);showPass();
};
el('open-ballot').onclick=()=>{
  el('ballot-title').textContent=`Voter ${ballots.length+1} of ${people}`;
  el('vote-rows').replaceChildren(...titles.map((title,i)=>{
    const label=document.createElement('label'),select=document.createElement('select');
    label.append(title,select);select.name=`title-${i}`;
    select.append(new Option('Fine by me','0'),new Option('Yes!','1'),new Option('Not tonight','-1'));
    return label;
  }));show('ballot','ballot-title');
};
el('vote-form').onsubmit=e=>{
  e.preventDefault();ballots.push([...el('vote-rows').querySelectorAll('select')].map(x=>Number(x.value)));el('vote-rows').replaceChildren();
  if(ballots.length<people){showPass();return;}
  const result=choose(titles,ballots);winner=result.winner;
  el('result-title').textContent=winner?winner.title:'Nothing made the cut';
  el('reason').textContent=winner?`${winner.enthusiasm} enthusiastic • ${winner.objections} not tonight.${result.tied?' The top picks tied; a draw settled it.':''}`:'Everyone voted “Not tonight” on every title. Try a new list.';
  el('totals').replaceChildren(...result.results.map(x=>{const li=document.createElement('li');li.textContent=`${x.title} — ${x.enthusiasm} yes, ${x.objections} not tonight`;return li;}));
  el('copy').hidden=!winner;el('browse').hidden=!winner;el('manual').hidden=true;el('copy-status').textContent='';show('result','result-title');
};
el('copy').onclick=async()=>{
  if(!winner)return;
  const url=`${location.origin}${location.pathname}#pick=${encodeURIComponent(winner.title.toWellFormed())}`;
  try {await navigator.clipboard.writeText(url);el('copy-status').textContent='Winner link copied.';}
  catch {el('manual').hidden=false;el('manual-link').value=url;el('manual-link').select();el('copy-status').textContent='Copy the selected link to share your winner.';}
};
el('reset').onclick=()=>{ballots=[];winner=null;show('setup','shortlist');};
