(() => {
  const day = 86400000;
  const compact = text => text.replace(/[-:]/g, '');
  const timestamp = ms => compact(new Date(ms).toISOString().slice(0, 19)) + 'Z';
  const beijingDate = now => new Date(now + 8 * 3600000).toISOString().slice(0, 10);
  const escapeText = text => text.replace(/[\\;,]/g, '\\$&').replace(/\r\n?|\n/g, '\\n');
  const upcoming = (row, now) => Date.parse(row.expires) > now;

  // RFC 5545 folds at 75 octets, including the space on continuation lines.
  const utf8 = new TextEncoder();
  function fold(line) {
    let result = '', length = 0;
    for (const character of line) {
      const bytes = utf8.encode(character).length;
      if (length + bytes > 75) {
        result += '\r\n ';
        length = 1;
      }
      result += character;
      length += bytes;
    }
    return result;
  }

  function calendar(events, english, now) {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dong Wang//Conference Tracker//EN', 'CALSCALE:GREGORIAN'];
    for (const row of events) {
      if (!upcoming(row, now)) continue;
      const label = english ? row.label_en : row.label_zh;
      const zone = row.timezone === 'UTC-12:00' ? 'AoE (UTC-12)' : row.timezone;
      const suffix = !row.clock && zone ? ' · ' + zone : '';
      const sourceTime = row.original
        ? [row.original.date, row.original.clock, row.original.timezone].join(' ')
        : (english ? 'Official date only' : '官网仅公布日期') + suffix;
      const notes = [sourceTime, row.checked && (english ? 'Checked ' : '核对于 ') + row.checked, row.source];
      lines.push('BEGIN:VEVENT', 'UID:' + row.uid + '@dongwang.top', 'DTSTAMP:' + timestamp(now),
        'SUMMARY:' + escapeText(row.conference + ' · ' + label + suffix),
        'DESCRIPTION:' + escapeText(notes.filter(Boolean).join('\n')), 'URL:' + row.source);
      if (row.clock) {
        // An exact cutoff is an instant. Do not invent an hour-long meeting.
        lines.push('DTSTART:' + timestamp(Date.parse(row.expires)));
      } else {
        const exclusive = new Date(Date.parse(row.end || row.start) + day).toISOString().slice(0, 10);
        lines.push('DTSTART;VALUE=DATE:' + compact(row.start), 'DTEND;VALUE=DATE:' + compact(exclusive));
      }
      lines.push('TRANSP:TRANSPARENT', 'END:VEVENT');
    }
    lines.push('END:VCALENDAR');
    return lines.map(fold).join('\r\n') + '\r\n';
  }

  function phaseOf(milestones, announced, now) {
    const today = beijingDate(now);
    const active = kinds => milestones.some(m => kinds.includes(m.milestone) && m.first <= today && upcoming(m, now));
    const meetings = ['conference', 'conference_session'];
    if (active(meetings)) return 'meeting';
    const dates = milestones.filter(m => meetings.includes(m.milestone));
    if (dates.length && dates.every(m => !upcoming(m, now))) return 'held';
    if (active(['author_response', 'discussion', 'review_period'])) return 'discussion';
    const past = type => milestones.some(m => m.milestone === type && !upcoming(m, now));
    if (past('decision')) return 'preconference';
    if (past('paper_deadline')) return 'reviewing';
    return announced ? 'cfp' : 'waiting';
  }

  if (typeof document === 'undefined') {
    module.exports = { calendar, phaseOf, upcoming };
    return;
  }

  const root = document.getElementById('conference-schedule');
  if (!root) return;
  const english = document.documentElement.lang.startsWith('en');
  const rows = Array.from(root.querySelectorAll('[data-calendar-event]'), node => ({
    node, event: JSON.parse(node.dataset.calendarEvent),
  }));
  const directory = root.querySelector('[data-phases]');
  const phases = JSON.parse(directory?.dataset.phases || '{}');
  const series = Array.from(root.querySelectorAll('[data-cfp]'), node => ({
    node, milestones: Array.from(node.querySelectorAll('[data-milestone]')),
  }));

  function refresh() {
    const now = Date.now();
    const counts = {submission: 0, decision: 0, conference: 0};
    for (const {node, event} of rows) {
      node.hidden = !upcoming(event, now);
      if (!node.hidden) counts[event.kind]++;
    }
    for (const [key, count] of Object.entries(counts)) {
      root.querySelector('a[href="#conference-' + key + '"] .conference-count').textContent = count;
      root.querySelector('#conference-' + key + ' [data-calendar-empty]').hidden = count > 0;
    }
    root.querySelector('.conference-calendar-actions').hidden = !rows.some(row => !row.node.hidden);
    const expired = root.querySelector('[data-calendar-expired]');
    expired.hidden = beijingDate(now) <= expired.dataset.calendarExpired || rows.some(row => !row.node.hidden);
    // Keep the full history accessible, but never show a past or tentative next date.
    for (const {node, milestones} of series) {
      const next = milestones.find(m => upcoming(m.dataset, now));
      const summary = node.querySelector('.conference-series-next');
      const text = next ? next.querySelector('span').textContent + ' · ' + next.querySelector('a').textContent : '';
      if (summary.textContent !== text) summary.textContent = text;
      const stage = phaseOf(milestones.map(m => m.dataset), node.dataset.cfp === 'published', now);
      const badge = node.querySelector('.conference-series-phase');
      if (badge.textContent !== phases[stage]) badge.textContent = phases[stage];
      const archive = document.getElementById(node.id.replace(/^future-/, 'series-'));
      if (archive) archive.dataset.phase = stage;
    }
  }

  function download(events, filename) {
    refresh();
    const now = Date.now();
    if (!events.some(row => upcoming(row, now))) return;
    const blob = new Blob([calendar(events, english, now)], {type: 'text/calendar;charset=utf-8'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename + (english ? '-en.ics' : '-zh.ics');
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  root.querySelector('[data-calendar-all]').addEventListener('click', () =>
    download(rows.map(row => row.event), 'ccf-conferences'));
  for (const {node, event} of rows) {
    const button = node.querySelector('[data-calendar-one]');
    button.hidden = false;
    button.addEventListener('click', () => download([event], event.uid));
  }
  refresh();
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  setInterval(() => { if (!document.hidden) refresh(); }, 60000);
})();
