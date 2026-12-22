// Simulated local reports, including the previous night for midnight carryover.
const dayMinutes = 24 * 60;
const reports = [
  [10,21,18,2],
  [11,7,23,1], [11,13,41,3],
  [12,5,12,1], [12,16,38,2],
  [13,6,27,2], [13,10,54,4],
  [15,8,16,3], [15,15,42,2],
  [16,9,34,4], [16,22,51,1],
  [17,10,47,2]
].map(([day,hour,minute,status])=>({at:day*dayMinutes+hour*60+minute,status}));
const labels = {many:'Many',some:'Some',few:'Few / Full',missing:'No report'};
const band = status => ({1:'many',2:'some',3:'few',4:'few'})[status] || 'missing';
function time(minutes, showMinutes=true) {
  const h=Math.floor(minutes/60)%24;
  const mm=showMinutes ? ':'+String(minutes%60).padStart(2,'0')+' ' : '';
  return (h%12 || 12)+mm+(h>=12?'PM':'AM');
}

// Fill uncovered local hours, including the time after a report expires.
function daySegments(day) {
  const start=day*dayMinutes, end=start+dayMinutes;
  const parts=[];
  for (let i=0;i<reports.length;i++) {
    const {at,status}=reports[i];
    if (at>=end) break;
    const until=Math.min(at+12*60,reports[i+1]?.at ?? end,end);
    const key=band(status);
    if (until<=start || key==='missing') continue;
    const from=Math.max(at,start)-start, to=until-start;
    const cursor=parts.at(-1)?.to ?? 0;
    if (cursor<from) parts.push({from:cursor,to:from,key:'missing'});
    const last=parts.at(-1);
    if (last?.key===key && last.to===from) last.to=to;
    else parts.push({from,to,key});
  }
  const cursor=parts.at(-1)?.to ?? 0;
  if (cursor<dayMinutes) parts.push({from:cursor,to:dayMinutes,key:'missing'});
  return parts;
}

// The daily-only example has a single aggregate per day, with no hourly data.
const historyRows = [
  [17,'Thursday','many'], [16,'Wednesday','few'], [15,'Tuesday','few'], [14,'Monday','missing'],
  [13,'Sunday','some'], [12,'Saturday','many'], [11,'Friday','some']
].map(([day,weekday,level])=>({
  day, weekday, date:'12.'+day, label:weekday+', December '+day, level, segments:daySegments(day)
}));
export const historyStates = [
  ['locked','游客 · 有趋势摘要'],['brief','游客 · 无摘要'],['timeline','登录后 · 分时段'],
  ['daily','登录后 · 每日汇总'],['mixed','登录后 · 分时段与每日汇总并存'],['loading','加载中'],['sparse','不足 4 个有效日'],
  ['error','加载失败 · 可重试'],['expired','会话失效 · 重新登录']
];
const statusLabel=key=>`<span class="history-status ${key}">${labels[key]}</span>`;
const disclaimer='Past reports don’t show live availability or reserve a space.';
function weekChart(state) {
  const daily=state==='daily';
  // A daily aggregate is not evidence of a full day of availability.
  const rows=historyRows.map(row=>daily || (state==='mixed' && row.day===13) ? {...row,segments:null} : row);
  const days=rows.slice().reverse().map(({day,date,weekday,label,level,segments},column)=>{
    const heading=`<time class="history-date" datetime="12-${day}">${weekday.slice(0,3)}<strong>${date}</strong></time>`;
    if (daily) return `<div class="history-day ${level}" role="group" aria-label="${label}">
      ${heading}<span class="history-level">${labels[level]}</span>
    </div>`;
    const intervals=segments?.length ? segments.map(({from,to,key})=>
      `<span class="history-hour ${key}${from===0 && to<dayMinutes?' from-midnight':''}" role="img" tabindex="0"
        aria-label="${time(from)}–${time(to)} · ${labels[key]}"
        style="flex-grow:${to-from}"></span>`).join('')
      : `<span class="history-hour history-aggregate ${level}" role="img" tabindex="0"
          aria-label="Daily summary · ${labels[level]}" style="flex-grow:1"></span>`;
    return `<div class="history-day" style="--tip-anchor:${column*100/6}%" role="group" aria-label="${label}">
      ${heading}
      <div class="history-bars">${intervals}</div>
    </div>`;
  }).join('');
  const axis=daily ? '' : [0,6,12,18,24].map(hour=>
    `<span style="top:${hour/24*100}%">${time(hour*60,false)}</span>`).join('');
  const note=daily
    ? 'Each card summarizes one day. Gray means no valid report.'
    : 'Local time. Gray means no valid report. Each report lasts up to 12 hours or until the next one.';
  const summaryNote=state==='mixed' ? rows.filter(row=>!row.segments?.length)
    .map(row=>`${row.weekday} shows a daily summary without hourly data. `).join('') : '';
  return `<div class="history-week" role="group" aria-label="${daily ? 'Daily parking summary' : 'Parking availability by day and local time'}">
      ${axis ? `<div class="history-axis" aria-hidden="true">${axis}</div>` : ''}
      ${days}
    </div>
    ${daily ? '' : `<div class="history-key">${Object.keys(labels).map(statusLabel).join('')}</div>`}
    <p class="history-note">${note} ${summaryNote}${disclaimer}</p>`;
}

export function paintHistory(host,state) {
  host.dataset.state=state;
  const locked=['locked','brief','expired'].includes(state);
  const shortSummary='Drivers found more spots on Saturday than Tuesday.';
  const title='Parking at This Stop, Last 7 Days';
  if (['timeline','daily','mixed'].includes(state)) {
    host.innerHTML=`<details class="history-disclosure" open>
      <summary>
        <h3>${title}</h3>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
        <p>${shortSummary}</p>
      </summary>
      <div class="history-panel">${weekChart(state)}</div>
    </details>`;
    return;
  }
  const lock=locked ? '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v2"/></svg>' : '';
  let body='';
  if (locked) {
    const prompt=state==='expired'?'Your session expired. Sign in again to see parking history.':
      state==='locked'?shortSummary+' <span>Log in for details.</span>':
      'Sign in to view the last 7 days of driver reports.';
    body=`<p class="history-prompt">${prompt}</p>
      <div class="history-actions">
        <button type="button" data-variant="primary">Log in</button>
      </div>`;
  } else if (state==='loading') body='<p role="status">Loading parking history…</p>';
  else if (state==='error') body='<div class="history-retry"><span>We couldn’t load parking history.</span><button type="button">Try again</button></div>';
  else if (state==='sparse') body='<p>Not enough reports in the last 7 days.</p>';
  host.innerHTML='<h3>'+title+lock+'</h3>'+body;
  for (const btn of host.querySelectorAll('button')) {
    window.ParkingSite.button(btn,btn.dataset.variant);
    btn.onclick=()=>{
      paintHistory(host,'loading');
      setTimeout(()=>{if(host.isConnected && host.dataset.state==='loading') paintHistory(host,'timeline')},450);
    };
  }
}
