(function(){
  'use strict';
  const $ = id => document.getElementById(id);
  const format = new Intl.NumberFormat('en-US');
  const money = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0});
  const countyData = {
    dauphin:{name:'Dauphin County',phase:'Initial launch',population:293351,establishments:6951,note:'Start with established local relationships and hands-on education in the Harrisburg area.'},
    lancaster:{name:'Lancaster County',phase:'Early expansion',population:563159,establishments:13776,note:'Extend proven workflows to independent businesses, workshops and local business networks.'},
    chester:{name:'Chester County',phase:'Regional outreach',population:557116,establishments:15102,note:'Explore partnerships and targeted outreach along the eastern Pennsylvania corridor.'},
    philadelphia:{name:'Philadelphia County',phase:'Wider-market pilot',population:1574281,establishments:29460,note:'Use a targeted Philadelphia outreach strategy, subject to local capacity and program approval.'}
  };
  const stationButtons = [...document.querySelectorAll('.station')];
  stationButtons.forEach(button=>button.addEventListener('click',()=>{
    const d=countyData[button.dataset.county];
    if(!d)return;
    stationButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    $('county-name').textContent=d.name;$('county-phase').textContent=d.phase;
    $('county-pop').textContent=format.format(d.population);$('county-est').textContent=format.format(d.establishments);$('county-note').textContent=d.note;
  }));
  const fields=['businesses','seats','api-companies','api-spend','seat-plan'];
  const presets={conservative:[20,2,8,30,25],illustrative:[40,3,20,50,25],expanded:[80,4,40,75,25]};
  const presetButtons=[...document.querySelectorAll('.preset')];
  function n(id){return Number($(id).value)||0}
  function render(){
    const businesses=n('businesses');
    const apiInput=$('api-companies');
    apiInput.max=String(businesses);
    if(n('api-companies')>businesses)apiInput.value=String(businesses);
    const seats=n('seats'), api=n('api-companies'), spend=n('api-spend'), price=n('seat-plan');
    const sub=businesses*seats*price, apiRev=api*spend, monthly=sub+apiRev;
    $('businesses-out').textContent=format.format(businesses);
    $('seats-out').textContent=format.format(seats);
    $('api-companies-out').textContent=format.format(api);
    $('api-max').textContent=format.format(businesses);
    $('api-spend-out').textContent=money.format(spend);
    $('annual-value').textContent=money.format(monthly*12);
    $('monthly-value').textContent=money.format(monthly);
    $('recovery-value').textContent=monthly>0?(48000/monthly).toFixed(1)+' mo':'—';
    $('sub-value').textContent=money.format(sub);$('api-value').textContent=money.format(apiRev);
    $('sub-bar').style.width=(monthly?sub/monthly*100:0)+'%';
    $('api-bar').style.width=(monthly?apiRev/monthly*100:0)+'%';
    const vals=fields.map(n);
    presetButtons.forEach(button=>button.setAttribute('aria-pressed',String(presets[button.dataset.preset].every((v,i)=>v===vals[i]))));
  }
  fields.forEach(id=>{$(id).addEventListener('input',render);$(id).addEventListener('change',render)});
  presetButtons.forEach(button=>button.addEventListener('click',()=>{
    const values=presets[button.dataset.preset];if(!values)return;
    $('api-companies').max=String(values[0]);fields.forEach((id,i)=>{$(id).value=String(values[i])});render();
  }));
  render();
  function printProposal(summary){
    document.body.classList.toggle('print-summary',Boolean(summary));
    window.print();
  }
  window.addEventListener('afterprint',()=>document.body.classList.remove('print-summary'));
  document.querySelectorAll('.print-button').forEach(b=>b.addEventListener('click',()=>printProposal(false)));
  document.querySelector('.summary-trigger').addEventListener('click',()=>printProposal(true));
  const mobile=document.querySelector('.nav-mobile');
  mobile.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>mobile.open=false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobile.open){mobile.open=false;mobile.querySelector('summary').focus()}});
  document.addEventListener('pointerdown',e=>{if(mobile.open&&!mobile.contains(e.target))mobile.open=false});
  let queued=false;
  const navLinks=[...document.querySelectorAll('.nav a')];
  const sections=navLinks.map(a=>document.querySelector(a.getAttribute('href')));
  function onScroll(){
    const max=document.documentElement.scrollHeight-window.innerHeight;
    document.querySelector('.read-progress').style.width=(max>0?Math.min(100,window.scrollY/max*100):0)+'%';
    let active=-1;sections.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<=120)active=i});
    navLinks.forEach((a,i)=>{if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
    queued=false;
  }
  window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
})();
