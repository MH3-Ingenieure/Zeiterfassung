'use strict';
/* =====================================================================
   Zeit diktieren: „Baustellenbegehung TGA Bürogebäude, heute von 9 bis 12 Uhr“
   → Projekt, Datum, Beginn/Ende, Tags und Kommentar werden erkannt,
     zur Kontrolle angezeigt und erst nach Bestätigung gespeichert.
   Spracherkennung: Microsoft Azure Sprachdienst (ein Tipp genügt), sonst das Gerät.
   ===================================================================== */
const DZ_WORDNUM = {
  null: 0, ein: 1, eins: 1, eine: 1, einer: 1, zwei: 2, drei: 3, vier: 4, 'fünf': 5, fuenf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9,
  zehn: 10, elf: 11, 'zwölf': 12, zwoelf: 12, dreizehn: 13, vierzehn: 14, 'fünfzehn': 15, sechzehn: 16, siebzehn: 17, achtzehn: 18,
  neunzehn: 19, zwanzig: 20, einundzwanzig: 21, zweiundzwanzig: 22, dreiundzwanzig: 23
};
const DZ_WEEKDAYS = ['sonntag', 'montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag'];
const DZ_MONTHS = ['januar', 'februar', 'märz', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'dezember'];
const DZ_NUM = `(?:\\d{1,2}(?:[:.]\\d{2})?|${Object.keys(DZ_WORDNUM).sort((a, b) => b.length - a.length).join('|')})`;
// Minuten nach „Uhr“ nur 00–59 und nicht, wenn eine Dauer folgt („14 Uhr 90 Minuten“)
const DZ_PART = `(?:(?:halb|viertel\\s+nach|viertel\\s+vor|dreiviertel)\\s+)?${DZ_NUM}\\.?(?:\\s*uhr(?:\\s+[0-5]\\d(?![.:\\d])(?!\\s*(?:min|std|stund|h\\b)))?)?`;
const DZ_RANGE_RE = new RegExp(`(?:\\b(?:von|ab|um)\\s+)?(${DZ_PART})\\s*(?:-|–|bis(?:\\s+um)?)\\s*(${DZ_PART})`, 'i');
const DZ_BETWEEN_RE = new RegExp(`\\bzwischen\\s+(${DZ_PART})\\s+und\\s+(${DZ_PART})`, 'i');
const DZ_START_RE =new RegExp(`\\b(?:ab|um|von)\\s+(${DZ_PART})`, 'i');
const DZ_DUR_RE = new RegExp(`\\b(anderthalb|eineinhalb|eine\\s+halbe|halbe|\\d+(?:[.,]\\d+)?|${Object.keys(DZ_WORDNUM).join('|')})\\s*(stunden|stunde|std\\.?|h|minuten|min)\\b`, 'i');

const dzNorm = s => String(s).toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim();
const dzWordToNum = s => s.replace(new RegExp(`(^|\\s)(${Object.keys(DZ_WORDNUM).join('|')})(?=\\s|$)`, 'gi'), (m, a, w) => a + DZ_WORDNUM[w.toLowerCase()]);

// „halb 9“ → 8:30, „viertel nach 9“ → 9:15, „9 uhr 30“ → 9:30, „9.30“ → 9:30
function dzTime(part) {
  let s = dzWordToNum(part.toLowerCase().replace(/\buhr\b/g, ' ')).replace(/\s+/g, ' ').trim(), m;
  if ((m = s.match(/^halb\s+(\d{1,2})/))) return [(+m[1] + 23) % 24, 30];
  if ((m = s.match(/^viertel\s+nach\s+(\d{1,2})/))) return [+m[1], 15];
  if ((m = s.match(/^(?:viertel\s+vor|dreiviertel)\s+(\d{1,2})/))) return [(+m[1] + 23) % 24, 45];
  if ((m = s.match(/^(\d{1,2})\s*[:.]?\s*(\d{2})?/))) return [+m[1], +(m[2] || 0)];
  return null;
}
const dzHHMM = ([h, m]) => `${pad(h)}:${pad(m)}`;

function dzDuration(m) {
  const v = m[1].toLowerCase(), unit = m[2].toLowerCase();
  let n = /anderthalb|eineinhalb/.test(v) ? 1.5 : /halbe/.test(v) ? 0.5 : DZ_WORDNUM[v] ?? Number(v.replace(',', '.'));
  return unit.startsWith('min') ? n / 60 : n;
}

// Datum: heute, gestern, vorgestern, Wochentag (letzter), 12.10.(2026), 12. Oktober
function dzDate(text) {
  const t = text.toLowerCase(), today = startOfDay(Date.now());
  let m;
  const rel = { heute: 0, gestern: -1, vorgestern: -2 };
  for (const [w, d] of Object.entries(rel)) {
    const re = new RegExp(`\\b${w}\\b`, 'i');
    if (re.test(t)) return { date: dateStr(addDays(today, d)), re };
  }
  for (let i = 0; i < 7; i++) {
    const re = new RegExp(`(?:\\b(?:am|letzten|vergangenen)\\s+)?\\b${DZ_WEEKDAYS[i]}\\b`, 'i');
    if (re.test(t)) { const back = (new Date(today).getDay() - i + 7) % 7; return { date: dateStr(addDays(today, -back)), re }; }
  }
  const reNum = /(?:\bam\s+)?\b(\d{1,2})\.\s?(\d{1,2})\.(?:\s?(\d{2,4}))?/i;
  if ((m = t.match(reNum))) {
    let y = m[3] ? +m[3] : new Date(today).getFullYear(); if (y < 100) y += 2000;
    return { date: `${y}-${pad(+m[2])}-${pad(+m[1])}`, re: reNum };
  }
  const reMon = new RegExp(`(?:\\bam\\s+)?\\b(\\d{1,2})\\.?\\s+(${DZ_MONTHS.join('|')}|maerz)(?:\\s+(\\d{4}))?`, 'i');
  if ((m = t.match(reMon))) {
    const mon = m[2] === 'maerz' ? 3 : DZ_MONTHS.indexOf(m[2]) + 1;
    return { date: `${m[3] || new Date(today).getFullYear()}-${pad(mon)}-${pad(+m[1])}`, re: reMon };
  }
  return { date: null, re: null };
}

// Ähnlichkeit zweier Wörter (bereits normalisiert)
function dzLev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function dzSim(a, b) {
  if (a === b) return 1;
  if (/^\d+$/.test(a) || /^\d+$/.test(b)) return 0;                // Zahlen nur exakt
  if (a.length >= 4 && b.length >= 4 && (a.startsWith(b) || b.startsWith(a))) return 0.9;
  if ((a.length >= 5 && b.includes(a)) || (b.length >= 5 && a.includes(b))) return 0.8;
  const l = Math.min(a.length, b.length);
  if (l >= 5 && dzLev(a, b) <= 1) return 0.85;
  if (l >= 8 && dzLev(a, b) <= 2) return 0.75;
  return 0;
}
const DZ_STOP = new Set(['und', 'der', 'die', 'das', 'fur', 'mit', 'von', 'bis', 'uhr', 'projekt', 'heute', 'gestern', 'gmbh', 'fur', 'auf', 'beim', 'bei', 'zum', 'zur', 'den', 'dem', 'des']);

// Projekt: Wörter des Projektnamens (und Kunden) mit dem Text vergleichen
function dzProjects(text) {
  // „Umkleideprojekte“ → „umkleide“, „Bauprojekt“ → „bau“: das angehängte „…projekt“ sagt nichts über das Projekt
  const words = dzNorm(text).split(' ').filter(w => w.length >= 2).map(w => w.match(/^(.{3,})projekt(?:e|en|es|s)?$/)?.[1] || w);
  const tagWords = new Set(S.tags.flatMap(t => dzNorm(t.name).split(' ')));
  const scored = visibleProjects().filter(p => !p.archived).map(p => {
    // Verglichen wird die Bezeichnung (ohne Projektnummer); die Nummer ist nur ein Zusatz, wenn sie genannt wird
    const titleN = dzNorm(projTitle(p)), numN = dzNorm(p.number || '');
    const nameW = titleN.split(' ').filter(w => (w.length >= 3 || /\d/.test(w)) && !DZ_STOP.has(w));
    const cliW = dzNorm(client(p.clientId)?.name || '').split(' ').filter(w => w.length >= 3 && !DZ_STOP.has(w));
    if (numN.length >= 3 && (' ' + words.join(' ') + ' ').includes(' ' + numN + ' ')) return { p, score: 1.2, hits: numN.split(' ') }; // Nummer genannt → sicherer Treffer
    if (!nameW.length) return { p, score: 0, hits: [] };
    // ganze Bezeichnung im Text (dank Wortliste des Sprachdienstes häufig exakt) → sicherer Treffer
    const full = titleN;
    if (full.length >= 4 && (' ' + words.join(' ') + ' ').includes(' ' + full + ' ')) return { p, score: 1.2, hits: full.split(' ') };
    // dasselbe ohne Leerzeichen: „NRW.BANK“ = „NRW Bank“ = „NRWBank“
    const fullJ = full.replace(/ /g, '');
    if (fullJ.length >= 6 && words.join('').includes(fullJ)) return { p, score: 1.15, hits: words.filter(w => w.length >= 2 && (fullJ.includes(w) || nameW.some(nw => dzSim(w, nw) >= 0.85))) };
    const hits = [];
    let sum = 0, found = 0, strong = 0;
    // Text-Wörter auch paarweise zusammengezogen vergleichen („nrw“ + „bank“ ↔ „nrwbank“)
    const pairs = words.slice(1).map((w, i) => [words[i] + w, words[i] + ' ' + w]);
    for (const nw of nameW) {
      let best = 0, bw = null;
      for (const w of words) { const s = dzSim(w, nw); if (s > best) { best = s; bw = w; } }
      for (const [j, orig] of pairs) { const s = dzSim(j, nw); if (s > best) { best = s; bw = orig; } }
      // Tätigkeitswörter („Planung“ in „TGA-Planung“) sind als Projekthinweis schwach – sie sind meist als Tag gemeint
      if (best >= 0.75) { sum += best; found++; if (best >= 0.85 && !tagWords.has(nw)) strong++; hits.push(...bw.split(' ')); }
    }
    let score = sum / nameW.length;
    // ein markantes Wort genügt oft – aber nur bei einem richtigen Treffer, nicht wenn es bloß in einem
    // längeren Wort steckt („Planung“ in „Planungskoordination“)
    if (found === 1 && strong === 1 && nameW.length > 1) score = Math.max(score, 0.55);
    // gesagter Kunde („NRW Bank“) spricht deutlich für dessen Projekte
    const cliJ = cliW.join('');
    const cliHit = cliW.length && (cliW.some(cw => words.some(w => dzSim(w, cw) >= 0.85)) || (cliJ.length >= 6 && words.join('').includes(cliJ)));
    if (score > 0 && cliHit) score = Math.min(1.1, score + 0.25);
    return { p, score, hits };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score);
  // Wurde ein Kunde vollständig genannt („NRW Bank“, „Stadtwerke Bonn“)? Dann haben seine Projekte Vorrang.
  const joined = words.join('');
  const open = visibleProjects().filter(p => !p.archived);
  const named = S.clients.filter(c => {
    const cw = dzNorm(c.name).split(' ').filter(w => w.length >= 3 && !DZ_STOP.has(w)), cj = cw.join('');
    return cw.length && open.some(p => p.clientId === c.id) && ((cj.length >= 6 && joined.includes(cj)) || cw.every(x => words.some(w => dzSim(w, x) >= 0.85)));
  });
  const ofClient = named.length === 1 ? open.filter(p => p.clientId === named[0].id) : [];
  const pool = ofClient.length && scored.some(x => ofClient.includes(x.p)) ? scored.filter(x => ofClient.includes(x.p)) : scored;
  const best = pool[0], second = pool[1];
  const sure = best && best.score >= 0.5 && (!second || best.score - second.score >= 0.15) && (!ofClient.length || ofClient.includes(best.p));
  if (sure) return { project: best.p, hits: best.hits, candidates: pool.slice(0, 4).map(x => x.p) };
  // Kunde mit genau einem offenen Projekt → dieses Projekt, auch ohne Projektnamen
  if (ofClient.length === 1) return { project: ofClient[0], hits: [], candidates: ofClient };
  // sonst die Projekte des Kunden zuerst vorschlagen
  const cands = [...new Set([...pool.map(x => x.p), ...ofClient, ...scored.map(x => x.p)])];
  return { project: null, hits: [], candidates: cands.slice(0, 4) };
}

// Tags: „Baustellenbegehung“ → Tag „Begehung“, „Planungskoordination“ → Tag „Koordination“
const dzTagWord = (w, tw) => w === tw || (tw.length >= 5 && w.includes(tw)) || dzSim(w, tw) >= 0.85;
function dzTags(text) {
  const words = dzNorm(text).split(' ');
  return S.tags.filter(t => dzNorm(t.name).split(' ').filter(w => w.length >= 4).some(tw => words.some(w => dzTagWord(w, tw)))).map(t => t.id);
}

// Beginn/Ende aus „9“ und „12“, „halb 9“ und „viertel nach 11“ … → ['09:00', '12:00']
function dzRangeTimes(p1, p2) {
  const a = dzTime(p1.replace(/^(von|ab|um)\s+/i, '')), b = dzTime(p2);
  if (!a || !b) return null;
  if (a[0] >= 1 && a[0] <= 6) a[0] += 12;                              // „2 bis 4“ → nachmittags
  if (b[0] * 60 + b[1] <= a[0] * 60 + a[1] && b[0] + 12 < 24 && (b[0] + 12) * 60 + b[1] > a[0] * 60 + a[1]) b[0] += 12; // „9 bis 2“ → 14 Uhr
  return [dzHHMM(a), dzHHMM(b)];
}

/* ---------- Stapeleingabe: mehrere Zeiten in einem Diktat ----------
   „Am 28.10. von 8 bis 12 für Kanzler UKD und von 13 bis 18 Uhr für NRW Bank Umkleiden.
    Am 29.10. von 8 bis 13 Uhr Mülheim Forum …“ → ein Eintrag je Zeitspanne.
   Datum: das zuletzt davor genannte Datum gilt weiter. Projekt: der Text direkt hinter der Zeitspanne
   („von 8 bis 12 für …“) oder direkt davor („Kanzler UKD von 8 bis 12“) – je nachdem, was besser passt. */
// Zeitspannen („von 8 bis 12“, „zwischen 14 und 15 Uhr“) – nicht innerhalb von Datumsangaben
function dzRanges(text, skip = []) {
  const out = [];
  for (const re of [new RegExp(DZ_BETWEEN_RE.source, 'gi'), new RegExp(DZ_RANGE_RE.source, 'gi')]) {
    let m;
    while ((m = re.exec(text))) {
      const s = m.index, e = s + m[0].length;
      if ([...out, ...skip].some(o => s < o.end && e > o.index)) continue;
      const t = dzRangeTimes(m[1], m[2]);
      if (t && t.every(x => +x.slice(0, 2) <= 24)) out.push({ index: s, end: e, p1: m[1], p2: m[2] });
    }
  }
  return out.sort((x, y) => x.index - y.index);
}
// Alle Datumsangaben mit Position; Spannen („vom 28.10. bis 30.10.“, „Montag bis Mittwoch“) ergeben jeden Tag einzeln
const DZ_DATE_PAT = `\\d{1,2}\\.\\s?\\d{1,2}\\.(?:\\s?\\d{4}|\\s?\\d{2}(?![:.\\d]))?|\\d{1,2}\\.?\\s+(?:${DZ_MONTHS.join('|')}|maerz)(?:\\s+\\d{4})?`;
function dzDatesAll(text) {
  const out = [], free = (s, e) => !out.some(o => s < o.end && e > o.index);
  const add = (re, fn) => { let m; while ((m = re.exec(text))) { const s = m.index, e = s + m[0].length; if (!free(s, e)) continue; const dates = fn(m); if (dates?.length) out.push({ index: s, end: e, dates }); } };
  const days = (a, b) => { const r = []; let t = parseDT(a); const end = parseDT(b); for (let i = 0; t <= end && i < 31; i++, t = addDays(t, 1)) r.push(dateStr(t)); return r; };
  const day = s => { const d = dzDate(s).date; return d && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d) ? d : null; }; // „15.00.“ ist keine Datumsangabe
  // 1) Spannen: „vom 28.10. bis 30.10.“, „vom 28. bis 30.10.“, „von Montag bis Mittwoch“
  add(new RegExp(`\\b(?:vom|von|ab)?\\s*(${DZ_DATE_PAT})\\s*(?:bis(?:\\s+(?:zum|einschließlich))?|–|-)\\s*(${DZ_DATE_PAT})`, 'gi'), m => { const a = day(m[1]), b = day(m[2]); return a && b && b >= a ? days(a, b) : null; });
  add(new RegExp(`\\b(?:vom|von)?\\s*(\\d{1,2})\\.\\s*(?:bis(?:\\s+zum)?|–|-)\\s*(${DZ_DATE_PAT})`, 'gi'), m => { const b = day(m[2]); if (!b) return null; const a = b.slice(0, 8) + pad(+m[1]); return a <= b ? days(a, b) : null; });
  add(new RegExp(`\\b(?:von|vom)?\\s*(${DZ_WEEKDAYS.join('|')})\\s+bis\\s+(${DZ_WEEKDAYS.join('|')})\\b`, 'gi'), m => {
    const a = day(m[1]); if (!a) return null; const n = (DZ_WEEKDAYS.indexOf(m[2].toLowerCase()) - DZ_WEEKDAYS.indexOf(m[1].toLowerCase()) + 7) % 7;
    return days(a, dateStr(addDays(parseDT(a), n)));
  });
  // 2) einzelne Tage
  add(/\b(heute|gestern|vorgestern)\b/gi, m => [day(m[0])]);
  add(new RegExp(`\\b(${DZ_WEEKDAYS.join('|')})\\b`, 'gi'), m => [day(m[0])]);
  add(new RegExp(DZ_DATE_PAT, 'gi'), m => [day(m[0])]);
  return out.sort((x, y) => x.index - y.index);
}
function dzBatch(text) {
  const D = dzDatesAll(text);
  const R = dzRanges(text, D);
  if (!R.length) return null;
  // nur ein Eintrag (eine Zeitspanne, ein Tag) → normale Einzelauswertung
  if (R.length < 2 && !D.some(d => d.dates.length > 1)) return null;
  // Textstücke zwischen den Zeitspannen (ohne Datumsangaben)
  const strip = (s, from) => { let t = s; D.filter(d => d.index >= from && d.end <= from + s.length).sort((a, b) => b.index - a.index).forEach(d => { t = t.slice(0, d.index - from) + ' ' + t.slice(d.end - from); }); return t; };
  const P = [];
  for (let i = 0; i <= R.length; i++) { const from = i ? R[i - 1].end : 0, to = i < R.length ? R[i].index : text.length; P.push(strip(text.slice(from, to), from)); }
  // Steht das Projekt hinter oder vor der Zeitspanne?
  const hits = idx => idx.filter(i => dzProjects(P[i]).project).length;
  const after = R.map((_, i) => i + 1), before = R.map((_, i) => i);
  const ha = hits(after), hb = hits(before);
  const useAfter = ha > hb || (ha === hb && !!dzProjects(P[R.length]).project);
  // Text je Eintrag: Ein Stück zwischen zwei Zeitspannen wird am letzten Satzzeichen bzw. „und“ geteilt –
  // davor gehört es zum vorigen Eintrag („… von 8 bis 12 Planung,“), danach zum nächsten („NRW Bank von 13 …“).
  // Ohne solche Trennstelle entscheidet, ob das Projekt meist vor oder hinter der Uhrzeit genannt wird.
  const own = R.map(() => ['', '']); // [davor, dahinter]
  own[0][0] = P[0]; own[R.length - 1][1] = P[R.length];
  for (let i = 1; i < R.length; i++) {
    const s = P[i], seps = [...s.matchAll(/[.;,:]|\b(?:und|dann|danach|anschließend|anschliessend)\b/gi)], cut = seps.pop();
    if (cut) { own[i - 1][1] = s.slice(0, cut.index); own[i][0] = s.slice(cut.index + cut[0].length); }
    else if (useAfter) own[i - 1][1] = s; else own[i][0] = s;
  }
  // Tätigkeit ganz am Anfang ohne Projekt („Planung: vom 28. bis 30.10. …“) gilt für alle Einträge ohne eigene
  const lead = dzProjects(P[0]).project ? [] : dzTags(P[0]);
  const out = [];
  R.forEach((rg, i) => {
    const seg = own[i][0] + ' ' + own[i][1];
    const times = dzRangeTimes(rg.p1, rg.p2);
    // Datum: das zuletzt davor genannte, sonst das erste überhaupt, sonst heute; Spannen → jeder Tag
    const dItem = D.filter(d => d.index < rg.index).pop() || D[0];
    const base = parseDictation(`${seg} von ${times?.[0] || ''} bis ${times?.[1] || ''}`);
    if (!base.tagIds.length && lead.length) base.tagIds = [...lead];
    for (const date of dItem?.dates || [todayStr()]) {
      const r = { ...base, tagIds: [...base.tagIds], date, assumed: dItem ? [] : ['Datum (heute)'] };
      if (times) [r.start, r.end] = times;
      out.push(r);
    }
  });
  return out.length > 1 ? out : null;
}

function parseDictation(text) {
  let rest = ' ' + text + ' ';
  const r = { date: null, start: null, end: null, projectId: null, candidates: [], tagIds: [], comment: '', assumed: [], funcId: null };
  // 1) Uhrzeiten
  let m = rest.match(DZ_BETWEEN_RE) || rest.match(DZ_RANGE_RE); // „zwischen 14 und 15 Uhr“, „von 9 bis 12“, „9–12“
  if (m) {
    const t = dzRangeTimes(m[1], m[2]);
    if (t) [r.start, r.end] = t;
    rest = rest.replace(m[0], ' ');
    // eine zusätzlich gesagte Dauer („eine Stunde“) steckt schon in Beginn/Ende → nicht in den Kommentar
    rest = rest.replace(new RegExp(DZ_DUR_RE.source, 'gi'), ' ');
  } else {
    const dm = rest.match(DZ_DUR_RE), sm = rest.match(DZ_START_RE);
    if (dm) {
      const h = dzDuration(dm);
      let a = sm ? dzTime(sm[1]) : null;
      if (sm) rest = rest.replace(sm[0], ' ');
      if (!a) { // Beginn annehmen: Ende des letzten Eintrags an dem Tag oder 8:00
        a = [8, 0]; r.assumed.push('Beginn');
      }
      const endMin = a[0] * 60 + a[1] + Math.round(h * 60);
      r.start = dzHHMM(a); r.end = dzHHMM([Math.floor(endMin / 60) % 24, endMin % 60]);
      rest = rest.replace(dm[0], ' ');
    }
  }
  // 2) Datum (Standard: heute)
  const d = dzDate(rest);
  if (d.date) { r.date = d.date; rest = rest.replace(d.re, ' '); } else { r.date = todayStr(); r.assumed.push('Datum (heute)'); }
  // Beginn aus letztem Eintrag des Tages übernehmen, wenn angenommen
  if (r.assumed.includes('Beginn')) {
    const dayStart = parseDT(r.date, '00:00'), last = entryStore().filter(e => startOfDay(e.start) === dayStart).sort((x, y) => y.end - x.end)[0];
    if (last) {
      const dur = parseDT(r.date, r.end) - parseDT(r.date, r.start);
      r.start = fmtTime(last.end); r.end = fmtTime(last.end + dur);
    }
  }
  // 3) Projekt
  const pr = dzProjects(rest);
  r.projectId = pr.project?.id || null; r.candidates = pr.candidates;
  // erkannte Projektwörter aus dem Kommentar entfernen (Vergleich ohne Umlaute/Satzzeichen)
  // „NRW.BANK“ ergibt zwei Wörter (nrw, bank) → Token nur entfernen, wenn alle seine Teile Treffer sind
  const isHit = (tok, list, test) => { const parts = dzNorm(tok).split(' ').filter(Boolean); return parts.length && parts.every(n => list.some(h => test(n, h))); };
  if (pr.project) {
    // Projekt- und Kundenwörter („Umbau Umkleiden“, „NRW.Bank“) gehören nicht in den Kommentar
    const cw = dzNorm(client(pr.project.clientId)?.name || '').split(' ').filter(w => w.length >= 2 && !DZ_STOP.has(w));
    const hitW = [...pr.hits, ...cw, cw.join('')]; // auch zusammengeschrieben („NRWBank“)
    rest = rest.split(/(\s+)/).map(tok => isHit(tok, hitW, (n, h) => n === h || dzSim(n, h) >= 0.85) ? ' ' : tok).join('');
  }
  // 4) Tags – das erkannte Tätigkeitswort gehört nicht mehr in den Kommentar
  r.tagIds = dzTags(text);
  const tagW = S.tags.filter(t => r.tagIds.includes(t.id)).flatMap(t => dzNorm(t.name).split(' ').filter(w => w.length >= 4));
  const tagTok = []; // entfernte Tätigkeitswörter (für „Besprechung mit dem Bauherrn“)
  if (tagW.length) rest = rest.split(/(\s+)/).map(tok => { if (isHit(tok, tagW, (n, tw) => dzTagWord(n, tw))) { tagTok.push(tok.replace(/[,.;:]+$/, '')); return ' '; } return tok; }).join('');
  // 4b) Funktion genannt („… als Senior Bauleiter“, „Funktion Back Office“) – nur mit Stichwort, damit „Besprechung mit dem Bauleiter“ nicht fälschlich zählt
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const k of [...funcList()].sort((a, b) => b.name.length - a.name.length)) { // „Senior Bauleiter“ vor „Bauleiter“
    const rx = new RegExp('\\b(?:als|satz|satzart|stufe|funktion)\\s+(?:der\\s+|die\\s+|den\\s+)?(?<![\\wäöüÄÖÜß])' + k.name.trim().split(/[\s-]+/).map(reEsc).join('[\\s-]*') + '(?![\\wäöüÄÖÜß])', 'i');
    if (rx.test(rest)) { r.funcId = k.id; rest = rest.replace(rx, ' '); break; }
  }
  // 5) Kommentar = was übrig bleibt, ohne Satzzeichen-Reste und Füllwörter am Anfang/Ende
  const FILL = /^(auf|beim|bei|für|fur|im|in|am|um|ab|von|bis|und|zwischen|uhr|ein|eine|einer|stunde|stunden|minuten|projekt|projekte|das|dem|den|der|die|mit|zum|zur|heute|dann|danach|noch|außerdem|ausserdem|anschließend|anschliessend|sowie|jeweils|auch|täglich|taglich)$/i;
  let words = rest.replace(/\b(für das projekt|für projekt|beim projekt|auf dem projekt|auf projekt)\b/gi, ' ')
    .replace(/(^|\s)(ich|wir|habe|hab|haben|hat|gearbeitet|gemacht)(?=\s|[,.;:]|$)/gi, ' ') // Erzählform („habe ich … gearbeitet“)
    .replace(/[,.;:–]+/g, ' ').replace(/\s+-\s+/g, ' ').split(/\s+/).filter(Boolean);
  // „Kanzler-UKD-Projekt“, „Bauprojekt“: bei erkanntem Projekt nur noch ein Füllwort
  if (r.projectId) words = words.filter(w => !/^[\wäöüÄÖÜß-]*projekt(?:e|en|es|s)?$/i.test(w));
  // Füllwörter vorn weg – beginnt der Rest dann mit „mit …“ („Besprechung mit dem Bauherrn“), bleibt das Tätigkeitswort davor stehen
  while (words.length) {
    if (tagTok.length && words.length > 1 && /^(mit|zur|zum|über|ueber|wegen)$/i.test(words[0])) { words.unshift(tagTok[tagTok.length - 1]); break; }
    if (FILL.test(words[0])) words.shift(); else break;
  }
  while (words.length && FILL.test(words[words.length - 1])) words.pop();
  r.comment = words.join(' ').trim();
  if (r.comment) r.comment = r.comment[0].toUpperCase() + r.comment.slice(1);
  return r;
}

/* ---------- Spracherkennung ---------- */
// 1. Microsoft Azure Sprachdienst (wenn in config.js eingerichtet): ein Tipp auf das Mikrofon genügt –
//    auf dem iPhone, in Teams und im Browser. Anmeldung mit dem Firmenkonto, kein Schlüssel im Code.
//    Projekt-, Kunden- und Tag-Namen werden dem Dienst als Wortliste mitgegeben (bessere Schreibweise).
// 2. Ersatz ohne Azure: Spracherkennung des Browsers (PC) bzw. Diktierfunktion der Tastatur (iPhone/Teams).
const DZ_SDK_URL = 'https://cdn.jsdelivr.net/npm/microsoft-cognitiveservices-speech-sdk@1.53.0/distrib/browser/microsoft.cognitiveservices.speech.sdk.bundle-min.js';
const DZ_SDK_SRI = 'sha384-YG0CfpDhvvBF6YvDNHgeAPtRBdnkEnbLtXyPhAfT+dB7uCoCZgcIruOnhmQhJQqv';
const DZ_SCOPE = 'https://cognitiveservices.azure.com/.default';

const dzInTeams = () => !!window.Cloud?.inTeams?.() || window.parent !== window || /Teams\//i.test(navigator.userAgent) || new URLSearchParams(location.search).has('teams');
const dzIsIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const dzAzureCfg = () => { const c = window.APP_CONFIG || {}; return c.speechRegion && c.speechResourceId && window.Cloud?.signedIn?.() ? c : null; };
// Browser-Spracherkennung nur dort, wo sie zuverlässig läuft (nicht iPhone-App, nicht Teams)
const dzWebSpeech = () => (dzIsIOS() || dzInTeams() ? null : (window.SpeechRecognition || window.webkitSpeechRecognition || null));
const dzEngine = () => dzAzureCfg() && navigator.mediaDevices?.getUserMedia ? 'azure' : dzWebSpeech() ? 'web' : 'kbd';

function dzOsHint() {
  const ua = navigator.userAgent;
  if (dzIsIOS()) return 'Ins Textfeld tippen, dann unten auf der Tastatur das <b>Mikrofon 🎤</b> antippen und sprechen.';
  if (/Android/.test(ua)) return 'Ins Textfeld tippen und auf der Tastatur das <b>Mikrofon</b> nutzen.';
  if (/Mac/.test(ua)) return 'Ins Textfeld klicken und <b>zweimal die Fn- bzw. Globus-Taste</b> drücken (Diktat des Mac).';
  if (/Windows/.test(ua)) return 'Ins Textfeld klicken und <b>Windows-Taste + H</b> drücken (Spracheingabe von Windows).';
  return 'Ins Textfeld klicken und die Diktierfunktion des Geräts nutzen.';
}

let dzSdkP = null, dzTok = null;
function dzLoadSdk() {
  if (window.SpeechSDK) return Promise.resolve(window.SpeechSDK);
  return dzSdkP ||= new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = DZ_SDK_URL; s.integrity = DZ_SDK_SRI; s.crossOrigin = 'anonymous';
    s.onload = () => ok(window.SpeechSDK); s.onerror = () => { dzSdkP = null; fail(new Error('Sprachbibliothek konnte nicht geladen werden (keine Internetverbindung?)')); };
    document.head.appendChild(s);
  });
}
async function dzToken() { // Token des Firmenkontos für den Sprachdienst, ca. 50 Minuten zwischengespeichert
  if (dzTok && dzTok.exp > Date.now()) return dzTok.t;
  try { dzTok = { t: await Cloud.token([DZ_SCOPE]), exp: Date.now() + 50 * 60000 }; return dzTok.t; }
  catch (e) { const err = new Error('Keine Berechtigung für den Sprachdienst (Zustimmung in Entra oder Rolle „Cognitive Services Speech User“ fehlt).'); err.auth = true; throw err; }
}
// Vorladen, damit der Start nach dem Tipp schnell geht
function dzWarm() { if (dzAzureCfg()) { dzLoadSdk().catch(() => {}); dzToken().catch(() => {}); } }

// Aufnahme über den Azure-Sprachdienst. Das Mikrofon öffnet die App selbst (eigener AudioContext, im Tipp
// erzeugt – nötig für das iPhone) und reicht den Ton als 16-kHz-PCM an den Dienst weiter.
function dzAzureSession({ onText, onState, onEnd }) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume?.();
  let rec, push, stream, proc, src, finalText = '', closed = false, stopTimer, idleTimer;
  const cleanup = () => {
    if (closed) return; closed = true;
    clearTimeout(stopTimer); clearTimeout(idleTimer);
    try { proc?.disconnect(); src?.disconnect(); } catch { }
    stream?.getTracks().forEach(t => t.stop());
    try { push?.close(); } catch { }
    try { ctx.close(); } catch { }
  };
  const finish = (err) => {
    if (closed) return;
    const done = () => { try { rec?.close(); } catch { } cleanup(); onEnd(finalText.trim(), err); };
    if (rec) { try { rec.stopContinuousRecognitionAsync(done, done); } catch { done(); } } else done();
  };
  // Automatisch beenden: 2,5 s Stille nach dem Sprechen, 10 s ohne Sprache am Anfang, höchstens 60 s
  const armIdle = ms => { clearTimeout(idleTimer); idleTimer = setTimeout(() => finish(), ms); };
  stopTimer = setTimeout(() => finish(), 180000); // höchstens 3 Minuten (Stapeleingabe)
  (async () => {
    try {
      onState('start');
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
      if (closed) return cleanup();
      const [SDK, token] = await Promise.all([dzLoadSdk(), dzToken()]);
      if (closed) return cleanup();
      const cfg = dzAzureCfg();
      const sc = SDK.SpeechConfig.fromAuthorizationToken(`aad#${cfg.speechResourceId}#${token}`, cfg.speechRegion);
      sc.speechRecognitionLanguage = 'de-DE';
      sc.setProperty(SDK.PropertyId.Speech_SegmentationSilenceTimeoutMs, '900');
      push = SDK.AudioInputStream.createPushStream(SDK.AudioStreamFormat.getWaveFormatPCM(16000, 16, 1));
      rec = new SDK.SpeechRecognizer(sc, SDK.AudioConfig.fromStreamInput(push));
      // Wortliste: so schreibt der Dienst Projekt- und Tag-Namen richtig
      const pl = SDK.PhraseListGrammar.fromRecognizer(rec), seen = new Set();
      const add = n => { n = String(n || '').trim(); if (n && !seen.has(n)) { seen.add(n); pl.addPhrase(n); } };
      visibleProjects().filter(p => !p.archived).forEach(p => { add(projTitle(p)); add(p.name); add(client(p.clientId)?.name); });
      S.tags.forEach(t => add(t.name));
      rec.recognizing = (s, e) => { onText((finalText + ' ' + e.result.text).trim()); armIdle(3500); };
      rec.recognized = (s, e) => {
        if (e.result.reason === SDK.ResultReason.RecognizedSpeech && e.result.text) { finalText = (finalText + ' ' + e.result.text).trim(); onText(finalText); }
        armIdle(3500); // bei längeren Aufzählungen kurze Denkpausen zulassen
      };
      rec.canceled = (s, e) => { if (e.reason === SDK.CancellationReason.Error) finish(new Error(e.errorDetails || 'Sprachdienst nicht erreichbar')); };
      // Mikrofon → 16 kHz, 16 Bit, mono
      src = ctx.createMediaStreamSource(stream);
      proc = ctx.createScriptProcessor(4096, 1, 1);
      const ratio = ctx.sampleRate / 16000;
      proc.onaudioprocess = ev => {
        if (closed) return;
        const inp = ev.inputBuffer.getChannelData(0), n = Math.floor(inp.length / ratio), out = new Int16Array(n);
        for (let i = 0; i < n; i++) { const v = Math.max(-1, Math.min(1, inp[Math.floor(i * ratio)])); out[i] = v < 0 ? v * 0x8000 : v * 0x7fff; }
        push.write(out.buffer);
      };
      src.connect(proc); proc.connect(ctx.destination);
      rec.startContinuousRecognitionAsync(() => { onState('listening'); armIdle(10000); }, err => finish(new Error(String(err))));
    } catch (e) {
      finish(e.name === 'NotAllowedError' ? Object.assign(new Error('Die App darf das Mikrofon nicht verwenden.'), { mic: true }) : e);
    }
  })();
  return { stop: () => finish(), abort: () => { closed || (rec ? finish() : (cleanup(), onEnd(finalText, null))); } };
}

// Aufnahme über die Spracherkennung des Browsers (Chrome/Edge am PC)
function dzWebSession({ onText, onState, onEnd }) {
  const SR = dzWebSpeech(), rec = new SR();
  rec.lang = 'de-DE'; rec.interimResults = true; rec.continuous = false;
  let text = '', err = null, ended = false;
  let watchdog = setTimeout(() => { try { rec.abort(); } catch { } }, 12000);
  rec.onresult = ev => { text = ''; for (const r of ev.results) text += r[0].transcript; onText(text); clearTimeout(watchdog); watchdog = setTimeout(() => { try { rec.stop(); } catch { } }, 4000); };
  rec.onerror = ev => { if (ev.error !== 'no-speech' && ev.error !== 'aborted') err = Object.assign(new Error(ev.error === 'not-allowed' || ev.error === 'service-not-allowed' ? 'Die App darf das Mikrofon nicht verwenden.' : 'Die Spracherkennung ist hier nicht verfügbar.'), { mic: true }); };
  rec.onend = () => { if (ended) return; ended = true; clearTimeout(watchdog); onEnd(text.trim(), err); };
  try { rec.start(); onState('listening'); } catch (e) { ended = true; onEnd('', e); }
  return { stop: () => { try { rec.stop(); } catch { } }, abort: () => { try { rec.abort(); } catch { } } };
}

/* ---------- Dialog ---------- */
// Wird direkt aus dem Tipp auf den roten Knopf aufgerufen: Die Aufnahme startet sofort.
function openDictate() {
  const engine = dzEngine();
  const ex = visibleProjects().find(p => !p.archived)?.name || 'Projektname';
  let res = null, session = null, listening = false, base = '';
  openModal(`<h2>${ic('mic')} Zeit diktieren</h2>
    <div class="dz-rec">
      <button type="button" class="dz-big" id="dz-mic" aria-label="Aufnahme starten oder beenden">${ic('mic')}</button>
      <div class="dz-state" id="dz-state"></div>
    </div>
    <div class="dz-input"><textarea id="dz-text" class="ef-comment" rows="3" placeholder="z. B. „Baustellenbegehung ${esc(ex)}, heute von 9 bis 12 Uhr“"></textarea></div>
    <p class="dz-hint muted small" id="dz-hint"></p>
    <div id="dz-result"></div>
    <div class="modal-actions"><span class="muted small">${engine === 'azure' ? 'Microsoft-Sprachdienst' : 'Spracherkennung des Geräts'} · ${APP_VERSION}</span><span class="grow"></span>
      <button class="btn ghost" data-action="close-modal">Abbrechen</button>
      <button class="btn primary" id="dz-save" disabled>Speichern</button></div>`, m => {
    const ta = $('#dz-text', m), out = $('#dz-result', m), saveBtn = $('#dz-save', m), mic = $('#dz-mic', m), st = $('#dz-state', m), hint = $('#dz-hint', m);
    const setState = s => {
      listening = s === 'listening' || s === 'start';
      mic.classList.toggle('on', s === 'listening'); mic.classList.toggle('wait', s === 'start');
      st.innerHTML = s === 'start' ? 'Mikrofon wird gestartet …'
        : s === 'listening' ? '<b>Ich höre zu …</b> Projekt, Tag und Uhrzeit sagen – gern auch mehrere hintereinander. Zum Beenden tippen oder kurz schweigen.'
        : s === 'kbd' ? `<b>So diktierst du hier:</b> ${dzOsHint()}`
        : 'Zum Diktieren auf das <b>Mikrofon</b> tippen. Text lässt sich unten auch korrigieren.';
    };
    // Ein oder mehrere erkannte Einträge (Stapeleingabe) als Karten zur Kontrolle
    const needProj = () => visibleProjects().some(p => !p.archived);
    const cardHTML = (r, i, n) => {
      const projOpts = visibleProjects().filter(p => !p.archived).sort(byName);
      return `<div class="dz-card" data-i="${i}">
        <div class="dz-head">${n > 1 ? `Eintrag ${i + 1} von ${n}` : 'Erkannt – bitte prüfen'}${n > 1 ? `<button type="button" class="icon-btn dz-del" title="Diesen Eintrag nicht speichern">${ic('x')}</button>` : ''}</div>
        <label class="field"><span>Projekt ${r.projectId ? '<span class="dz-ok">✓ erkannt</span>' : '<span class="dz-miss">bitte wählen</span>'}</span>
          <select class="dz-proj"><option value="">– Projekt wählen –</option>${projOpts.map(p => `<option value="${p.id}" ${p.id === r.projectId ? 'selected' : ''}>${esc(p.name)}${client(p.clientId) ? ' · ' + esc(client(p.clientId).name) : ''}</option>`).join('')}</select></label>
        ${!r.projectId && r.candidates.length ? `<div class="dz-cands">Meinst du: ${r.candidates.map(p => `<button type="button" class="chip dz-cand" data-pid="${p.id}">${esc(p.name)}</button>`).join(' ')}</div>` : ''}
        <div class="row3">
          <label class="field"><span>Datum</span><input type="date" class="dz-date" value="${r.date || ''}"></label>
          <div class="field"><span>Beginn ${r.assumed.includes('Beginn') ? '<span class="dz-miss">angenommen</span>' : ''}</span>${timeSelHTML('dz-start-' + i, r.start || '')}</div>
          <div class="field"><span>Ende</span>${timeSelHTML('dz-end-' + i, r.end || '')}</div>
        </div>
        <div class="field"><span>Tags</span><div class="dz-tags">${S.tags.length ? [...S.tags].sort(byName).map(t => `<button type="button" class="chip dz-tag ${r.tagIds.includes(t.id) ? 'on' : ''}" data-tid="${t.id}">${esc(t.name)}</button>`).join(' ') : '<span class="muted">keine Tags angelegt</span>'}</div></div>
        <div class="field dz-rate" data-want="${esc(r.funcId ?? '')}"></div>
        <label class="field"><span>Kommentar</span><input class="dz-comment" value="${esc(r.comment)}"></label>
        <div class="dz-sum"></div>
      </div>`;
    };
    const readCard = c => {
      const i = c.dataset.i, date = $('.dz-date', c).value, [s, e] = rangeFrom(date, $('#dz-start-' + i, c).value, $('#dz-end-' + i, c).value);
      const lv = $('.dz-level', c);
      return { s, e, pid: $('.dz-proj', c).value || null, tagIds: [...c.querySelectorAll('.dz-tag.on')].map(b => b.dataset.tid), comment: $('.dz-comment', c).value.trim(), funcId: lv ? lv.value : (funcChoices(proj($('.dz-proj', c).value))[0] || ''), askedFunc: !!lv };
    };
    // Funktions-Auswahl, wenn das gewählte Projekt mehrere Funktionen hat (Vorrang: aktuelle Wahl, dann Gesprochenes, dann zuletzt benutzt)
    const fillRate = c => {
      const box = $('.dz-rate', c), p = proj($('.dz-proj', c).value), l = p ? funcChoices(p) : [];
      if (l.length < 2 || !p.billable) { box.innerHTML = ''; return; }
      const want = box.dataset.want || null, curSel = $('.dz-level', c), cur = curSel ? curSel.value : null;
      const sel = [cur, want].find(x => x && l.includes(x)) ?? defaultFunc(p);
      box.innerHTML = `<span>Funktion</span><select class="dz-level">${l.map(id => `<option value="${esc(id)}" ${id === sel ? 'selected' : ''}>${esc(funcName(id))}</option>`).join('')}</select>`;
      $('.dz-level', box).addEventListener('input', sum);
    };
    const sum = () => {
      const cards = [...out.querySelectorAll('.dz-card')];
      let ok = cards.length > 0, total = 0;
      cards.forEach(c => {
        const v = readCard(c), good = v.s != null && (v.pid || !needProj());
        if (v.s != null) total += v.e - v.s;
        ok = ok && good;
        $('.dz-sum', c).innerHTML = v.s == null ? '<span class="dz-miss">Beginn und Ende fehlen – bitte ergänzen.</span>'
          : `Dauer: <b>${fmtClock(v.e - v.s)}</b>${good ? '' : ' · <span class="dz-miss">Projekt wählen</span>'}`;
      });
      saveBtn.disabled = !ok;
      saveBtn.textContent = cards.length > 1 ? `Alle ${cards.length} speichern (${fmtClock(total)})` : 'Speichern';
    };
    const draw = () => {
      if (!ta.value.trim()) { out.innerHTML = ''; res = null; saveBtn.disabled = true; saveBtn.textContent = 'Speichern'; return; }
      res = dzBatch(ta.value) || [parseDictation(ta.value)];
      out.innerHTML = (res.length > 1 ? `<div class="dz-batch-head">${ic('list')} <b>${res.length} Einträge erkannt</b> – bitte prüfen, dann alle zusammen speichern.</div>` : '')
        + res.map((r, i) => cardHTML(r, i, res.length)).join('');
      out.querySelectorAll('input, select').forEach(i => i.addEventListener('input', sum));
      out.querySelectorAll('.dz-card').forEach(fillRate);
      out.querySelectorAll('.dz-proj').forEach(s => s.addEventListener('input', () => fillRate(s.closest('.dz-card'))));
      out.querySelectorAll('.dz-cand').forEach(b => b.addEventListener('click', () => { const c = b.closest('.dz-card'); $('.dz-proj', c).value = b.dataset.pid; fillRate(c); sum(); }));
      out.querySelectorAll('.dz-tag').forEach(b => b.addEventListener('click', () => b.classList.toggle('on')));
      out.querySelectorAll('.dz-del').forEach(b => b.addEventListener('click', () => { b.closest('.dz-card').remove(); sum(); }));
      sum();
    };
    let deb;
    ta.addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(draw, 250); });
    ta.addEventListener('blur', () => { clearTimeout(deb); draw(); });
    const toKeyboard = (msg) => { // Rückfall: Diktierfunktion der Tastatur
      setState('kbd');
      if (msg) hint.innerHTML = `<span class="dz-miss">${esc(msg)}</span>${dzInTeams() ? ' In Teams: Zeiterfassung links mit Rechtsklick → <b>App-Berechtigungen</b> → <b>Medien</b> erlauben.' : ''}`;
      ta.focus();
    };
    const start = () => {
      const eng = dzEngine();
      if (eng === 'kbd') return toKeyboard();
      base = ta.value.trim();
      hint.textContent = '';
      const opts = {
        onText: t => { ta.value = (base ? base + ' ' : '') + t; clearTimeout(deb); deb = setTimeout(draw, 300); },
        onState: setState,
        onEnd: (t, err) => {
          session = null; setState('idle'); draw();
          if (err) toKeyboard(err.message);
          else if (!t && !base) st.innerHTML = 'Nichts verstanden. Nochmal auf das <b>Mikrofon</b> tippen und deutlich sprechen.';
        }
      };
      session = eng === 'azure' ? dzAzureSession(opts) : dzWebSession(opts);
    };
    mic.addEventListener('click', () => { if (session) session.stop(); else start(); });
    UI.onModalClose = () => session?.abort(); // Fenster zu (auch per Klick daneben) → Mikrofon aus
    saveBtn.addEventListener('click', async () => {
      const vals = [...out.querySelectorAll('.dz-card')].map(readCard);
      if (!vals.length || vals.some(v => v.s == null || (!v.pid && needProj()))) return sum();
      if (!(await overlapOk(vals.map(v => ({ s: v.s, e: v.e }))))) return;
      for (const v of vals) entryStore().push({ id: uid(), description: v.comment, projectId: v.pid, tagIds: v.tagIds, billable: !!proj(v.pid)?.billable, funcId: proj(v.pid)?.billable ? v.funcId : '', start: v.s, end: v.e });
      const asked = vals.filter(v => v.askedFunc).pop(); if (asked) S.settings.lastFuncId = asked.funcId; // Vorbelegung merken
      save(); closeModal(); render();
      const v = vals[0], p = proj(v.pid);
      toast(vals.length > 1 ? `${vals.length} Einträge gespeichert (${fmtClock(vals.reduce((a, x) => a + x.e - x.s, 0))})`
        : `Gespeichert: ${p ? p.name + ', ' : ''}${fmtD(v.s)} ${fmtTime(v.s)}–${fmtTime(v.e)}`);
    });
    setState('idle');
    start(); // sofort aufnehmen – noch innerhalb des Tipps auf den roten Knopf
  });
}
