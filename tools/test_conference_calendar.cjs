// Run with: node --test tools/test_conference_calendar.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {calendar, phaseOf, upcoming} = require('../assets/conference-calendar.js');
const data = require('../_data/conference_schedule.json');
const now = Date.parse(data.as_of + 'T00:00:00+08:00');

test('published calendar includes each verified event once and no pending records', () => {
  const zh = calendar(data.events, false, now);
  const en = calendar(data.events, true, now);
  const ids = text => text.split('\r\n').filter(line => line.startsWith('UID:'));
  assert.equal(new Set(ids(zh)).size, data.events.length);
  assert.deepEqual(ids(zh), ids(en));
  assert.ok(zh.endsWith('END:VCALENDAR\r\n'));
  for (const row of data.events) {
    assert.ok(row.checked && row.source.startsWith('https://'));
    assert.ok(zh.replace(/\r\n /g, '').includes('URL:' + row.source));
    assert.ok(row.expires && Number.isFinite(Date.parse(row.expires)));
    if (row.clock) {
      const local = Date.parse(row.start + 'T' + row.clock + ':00+08:00');
      assert.equal(Date.parse(row.expires), local);
      assert.equal(upcoming(row, local - 1), true);
      assert.equal(upcoming(row, local), false);
    }
  }
  for (const line of (zh + en).split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75);
  const after = Math.max(...data.events.map(row => Date.parse(row.expires)));
  assert.equal(ids(calendar(data.events, false, after)).length, 0);
});

test('timed AoE and Pacific cutoffs preserve the actual instant across daylight savings', () => {
  const samples = [
    ['2027-01-14T23:59:00-12:00', '20270115T115900Z'],
    ['2027-02-11T23:59:00-08:00', '20270212T075900Z'],
    ['2027-06-11T23:59:00-07:00', '20270612T065900Z'],
  ];
  for (const [expires, utc] of samples) {
    const row = {...data.events[0], clock: '23:59', expires};
    const text = calendar([row], true, 0);
    assert.ok(text.includes('DTSTART:' + utc));
    assert.ok(!text.includes('DTEND'));
  }
});

test('date-only events retain inclusive dates and use exclusive ICS end dates', () => {
  const row = {...data.events[0], clock: null, start: '2027-12-31', end: '2028-01-02',
    timezone: 'UTC-12:00', expires: '2028-01-03T00:00:00-12:00', label_zh: '论文,录用;通知\n详情'};
  const text = calendar([row], false, 0).replace(/\r\n /g, '');
  assert.ok(text.includes('DTSTART;VALUE=DATE:20271231\r\nDTEND;VALUE=DATE:20280103'));
  assert.ok(text.includes('论文\\,录用\\;通知\\n详情 · AoE (UTC-12)'));
  assert.ok(upcoming(row, Date.parse('2028-01-03T19:59:00+08:00')));
  assert.ok(!upcoming(row, Date.parse('2028-01-03T20:00:00+08:00')));
});

test('directory stage changes when a cutoff passes or a meeting ends', () => {
  const milestones = [
    {milestone:'paper_deadline', first:'2027-02-12', expires:'2027-02-11T23:59:00-08:00'},
    {milestone:'decision', first:'2027-04-02', expires:'2027-04-03T00:00:00+08:00'},
    {milestone:'conference', first:'2027-05-09', expires:'2027-05-15T00:00:00+08:00'},
  ];
  const phase = iso => phaseOf(milestones, true, Date.parse(iso + '+08:00'));
  assert.equal(phase('2027-02-12T15:58'), 'cfp');
  assert.equal(phase('2027-02-12T15:59'), 'reviewing');
  assert.equal(phase('2027-04-03T00:00'), 'preconference');
  assert.equal(phase('2027-05-10T10:30'), 'meeting');
  assert.equal(phase('2027-05-15T00:00'), 'held');
});
