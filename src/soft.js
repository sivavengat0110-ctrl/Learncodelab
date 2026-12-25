// Reads the soft skills courses from src/soft/*.txt. Every lesson: a short text, then rounds that the learner plays (assets/scene.js).
const fs = require('fs'), path = require('path');
const { md } = require('./md');
const DIR = path.join(__dirname, 'soft');
const MOODS = /^(calm|happy|worried|upset|think)$/;
function round(kind, title, L, where) {
  const bad = (m) => { throw new Error(where + ' @' + kind + ': ' + m); }, r = { k: kind, t: title.split('|')[0].trim() };
  if (kind === 'talk') {
    r.s = []; r.end = {};
    L.forEach((l) => {
      let m;
      if ((m = /^place:\s*(.+)$/.exec(l))) r.place = m[1];
      else if ((m = /^end([+~-])\s+(.+)$/.exec(l))) r.end[m[1]] = m[2];
      else if ((m = /^\?\s*(.*)$/.exec(l))) r.s.push({ q: m[1] || 'What do you say?', o: [] });
      else if ((m = /^([+~-])\s+(.+?)\s*>>\s*(.+)$/.exec(l))) { const q = r.s[r.s.length - 1]; if (!q || !q.o) bad('answer without a question: ' + l); q.o.push([{ '+': 2, '~': 1, '-': 0 }[m[1]], m[2], m[3]]); }
      else if ((m = /^([A-Z][A-Za-z. ]*?)(?:\s\((\w+)\))?:\s*(.+)$/.exec(l))) { if (m[2] && !MOODS.test(m[2])) bad('mood ' + m[2]); r.s.push({ w: m[1], m: m[2] || 'calm', x: m[3] }); }
      else bad('cannot read: ' + l);
    });
    const qs = r.s.filter((x) => x.o); if (qs.length < 2) bad('needs two questions'); qs.forEach((q) => { if (q.o.length !== 3 || q.o.filter((o) => o[0] === 2).length !== 1) bad('three answers, one best: ' + q.q); });
    if (!r.end['+'] || !r.end['-']) bad('needs end+ and end-');
  } else if (kind === 'sort') {
    r.b = title.split('|').slice(1).map((x) => x.trim()); if (r.b.length < 2) bad('needs boxes');
    r.c = L.map((l) => { const m = /^(\d):\s*(.+?)\s*>>\s*(.+)$/.exec(l); if (!m || !r.b[m[1] - 1]) bad(l); return [m[1] - 1, m[2], m[3]]; }); if (r.c.length < 5) bad('five cards or more');
  } else if (kind === 'order') {
    r.c = []; L.forEach((l) => { const m = /^note:\s*(.+)$/.exec(l); if (m) r.n = m[1]; else r.c.push(l); }); if (r.c.length < 4 || !r.n) bad('four steps and a note');
  } else if (kind === 'fix') {
    r.l = L.map((l) => { if (l[0] !== '!') return [l]; const m = /^!\s*(.+?)\s*=>\s*(.+?)\s*\|\s*(.+?)\s*>>\s*(.+)$/.exec(l); if (!m) bad(l); return m.slice(1); }); if (r.l.filter((x) => x.length > 1).length < 2) bad('two weak lines or more');
  } else if (kind === 'build') {
    r.p = L.map((l) => { const m = /^([^:]+):\s*(.+?)\s*\|\s*(.+?)\s*>>\s*(.+)$/.exec(l); if (!m) bad(l); return m.slice(1); }); if (r.p.length < 3) bad('three parts or more');
  } else if (kind === 'write') {
    r.r = []; L.forEach((l) => { let m; if ((m = /^ask:\s*(.+)$/.exec(l))) r.q = m[1]; else if ((m = /^sample:\s*(.+)$/.exec(l))) r.x = m[1]; else if ((m = /^rule\s+(.+?)\s*::\s*(.+)$/.exec(l))) { const re = m[2]; if (!/^(min|max) \d+$/.test(re)) new RegExp(re, 'i'); r.r.push([m[1], re]); } else bad(l); });
    if (!r.q || !r.x || r.r.length < 3) bad('ask, sample and three rules'); r.r.forEach(([n, re]) => { if (!check(re, r.x)) bad('the sample breaks the rule: ' + n); });
  } else bad('unknown round');
  return r;
}
function check(re, s) { const m = /^(min|max) (\d+)$/.exec(re), n = s.split(/\s+/).filter(Boolean).length; return m ? (m[1] === 'min' ? n >= +m[2] : n <= +m[2]) : new RegExp(re, 'i').test(s); }
module.exports = function () {
  const out = [];
  fs.readdirSync(DIR).filter((f) => /\.txt$/.test(f)).sort().forEach((f) => {
    let c = null, l = null, r = null, body = [];
    const close = () => { if (r) { l.rounds.push(round(r.kind, r.title, r.L, c.id + '/' + l.slug)); r = null; } };
    const shut = () => { close(); if (l) { l.body = md(body.join('\n').trim()); if (l.rounds.length < 3) throw new Error(c.id + '/' + l.slug + ': three rounds'); c.lessons.push(l); l = null; body = []; } };
    fs.readFileSync(path.join(DIR, f), 'utf8').split('\n').forEach((x) => {
      let m;
      if ((m = /^# (\S+) \| (.+?) \| (.+?) \| (.+?) \| (.+)$/.exec(x))) { shut(); c = { id: m[1], name: m[2], badge: m[3], color: '#E3EAFD', ink: '#2347B0', mode: 'scene', lang: 'plaintext', tagline: m[4], desc: m[5], lessons: [], soft: true, short: m[2] }; out.push(c); }
      else if ((m = /^== (\S+) \| (.+?) \| (.+?) \| (.+)$/.exec(x))) { shut(); l = { slug: m[1], title: m[2], desc: m[3], task: m[4], rounds: [], mode: 'scene' }; l.lv = c.lessons.length + 1; l.level = [1, 1, 2, 3, 3][l.lv - 1]; body = []; }
      else if ((m = /^@(\w+) (.+)$/.exec(x))) { close(); r = { kind: m[1], title: m[2], L: [] }; }
      else if (r) { if (x.trim()) r.L.push(x.trim()); } else if (l) body.push(x);
    });
    shut();
  });
  out.forEach((c) => { if (c.lessons.length !== 5) throw new Error(c.id + ': five levels, now ' + c.lessons.length); });
  return out;
};
module.exports.check = check;
