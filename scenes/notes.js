// What is new: the version at the foot of the page opens a sheet with every version's note.
// NOTES is newest first: [version, date, { ar: lines, en: lines }]. Every change that goes live raises VER by one and
// puts its note on top, in both languages, written for the people who read the site: what they can now see or do, in
// plain words, with no names in it. `node scenes/notes.js` checks that the two are in step; dev/build.py runs it and
// refuses to build when they are not.
const VER = '1.0.4';
const NOTES = [
  ['1.0.4', '2027-01-01', {
    ar: ['ثمانية مشاهد رُسمت من جديد لوحاتٍ فيها ضوء وعمق: الغلاف، والنسب في فصل «النور في الأصلاب»، واليُتم والكفالة، وأولاده في فصل «خديجة»، وغار حراء في فصل «حراء والمبعث»، والإسراء والمعراج، والمؤاخاة، والأئمّة الاثنا عشر.',
      'الغلاف صار جبل النور ليلاً بصخره وظلاله: الغار مضاء قرب القمّة، ومصابيح مكة في الوادي تحته.',
      'النسب صار شجرة عظيمة: تصعد الأسماء في جذعها من عدنان إلى اسمه صلى الله عليه وآله، وتورق أغصانها ثم تُزهر مع صعود النور.'],
    en: ['Eight scenes are painted anew as pictures with light and depth: the cover, his lineage in the chapter on the Light in the Loins, Orphanhood and Guardianship, his children in the chapter on Khadija, the cave of Hira in the chapter "Hira and the Mission", the Night Journey and the Ascension, the Pact of Brotherhood, and the twelve Imams.',
      'The cover is now Mount Nur by night, in rock and shadow: the cave is lit near the summit, and the lamps of Mecca lie in the valley below.',
      'His lineage is now a great tree: the names climb its trunk from Adnan to his own name, and its boughs come into leaf and then blossom as the light rises.'] }],
  ['1.0.3', '2026-12-30', {
    ar: ['للغلاف الآن ثلاث لوحات تتبدّل كل أربع عشرة ثانية: جبل النور في ليل مكة، وطريق الهجرة من الليل إلى الفجر، والقبّة الخضراء في المدينة.',
      'تحت كل لوحة آية من القرآن الكريم في رسول الله صلى الله عليه وآله.',
      'جديد: هذه القائمة بما تغيّر، تُفتح من رقم الإصدار في أسفل الصفحة.'],
    en: ['The cover now has three paintings that change every fourteen seconds: Mount Nur in the night of Mecca, the road of the Hijra from night to dawn, and the Green Dome in Medina.',
      'Under each painting stands a verse of the Qur\'an about the Messenger of God.',
      'New: this list of what changed, opened from the version number at the foot of the page.'] }],
  ['1.0.2', '2026-11-04', {
    ar: ['فصل جديد: خطبة الوداع، من خروجه إلى الحجّ إلى كلامه في عرفة ومنى.',
      'جديد: الصعود إلى غار حراء. زرّ في الغلاف وفي فصل «حراء والمبعث» يفتح طريقاً تمشيه صعوداً إلى الغار.'],
    en: ['A new chapter: the Farewell Sermon, from his setting out on the pilgrimage to his words at Arafat and Mina.',
      'New: the climb to the cave of Hira. A button on the cover and in the chapter "Hira and the Mission" opens a path that you walk up to the cave.'] }],
  ['1.0.1', '2026-11-04', {
    ar: ['اثنا عشر فصلاً جديداً: النور الأول، وقافلة الشام، وبناء الكعبة، والصدع بالدعوة، وحماية أبي طالب، والهجرة إلى الحبشة، وبيعة العقبة، وتحويل القبلة، ومؤتة، وكتبه إلى الملوك، وتبوك وحديث المنزلة، وسورة براءة.',
      'مشهدان جديدان: ليلة المولد في فصل «المولد»، وأولاده في فصل «خديجة».'],
    en: ['Twelve new chapters: the First Light, the Caravan to Syria, Rebuilding the Kaaba, the Open Call, Abu Talib\'s Protection, the Emigration to Abyssinia, the Pledge of al-\'Aqaba, the Change of the Qibla, Mu\'ta, his Letters to the Kings, Tabuk and the Hadith of the Station, and the Sura of Bara\'a.',
      'Two new scenes: the night of his birth in the chapter on the Birth, and his children in the chapter on Khadija.'] }],
  ['1.0.0', '2026-11-03', {
    ar: ['الإصدار الأول: سيرة رسول الله صلى الله عليه وآله من مصادر الإمامية، تُقرأ بالتمرير، في اثنين وعشرين فصلاً بمشاهد متحرّكة، مع جولة مسموعة وترجمة إنجليزية للمعاني.'],
    en: ['The first version: the life of the Messenger of God from Imami sources, read by scrolling, in twenty-two chapters with moving scenes, a listening tour and an English translation of the meaning.'] }],
];

if (typeof document === 'undefined') {
  // ---------- the check, under Node: the newest note is for VER, no version is skipped, both languages line for line ----------
  const assert = require('assert');
  assert.strictEqual(NOTES[0][0], VER, `the newest note is for ${NOTES[0][0]}, the page says ${VER}`);
  NOTES.forEach(([version, date, lines], i) => {
    assert.strictEqual(version, `1.0.${NOTES.length - 1 - i}`, `versions must run down to 1.0.0 without a gap (at ${version})`);
    assert.match(date, /^\d{4}-\d\d-\d\d$/, `${version}: the date is not YYYY-MM-DD`);
    assert(i === 0 || date <= NOTES[i - 1][1], `${version}: dated after the version that follows it`);
    assert(lines.ar.length > 0 && lines.ar.length === lines.en.length, `${version}: the Arabic and English notes differ in length`);
    [...lines.ar, ...lines.en].forEach((line) => assert(line.trim().length > 20, `${version}: a note is too short to say anything: "${line}"`));
    lines.ar.forEach((line) => assert(!/[A-Za-z]/.test(line), `${version}: Latin letters in an Arabic note: "${line}"`));
    lines.en.forEach((line) => assert(!/[\u0600-\u06FF]/.test(line), `${version}: Arabic letters in an English note: "${line}"`));
  });
  console.log(`release notes in step: ${VER}, ${NOTES.length} versions`);
} else {
  // ---------- the page: the button at the foot, and the sheet ----------
  // English follows the site's own way: the Arabic stays and the English shows under it (span.en, styles.css).
  const el = (tag, ...kids) => { const n = document.createElement(tag); n.append(...kids); return n; };
  const both = (ar, en) => { const s = el('span', en); s.className = 'en'; s.lang = 'en'; s.dir = 'ltr'; return [...[ar].flat(), s]; };
  // The version keeps its Latin digits (١٫٠٫٣ reads as commas beside the Arabic date), held left to right by <bdi>.
  const ver = (v) => { const b = el('bdi', v); b.dir = 'ltr'; return b; };
  const when = (text) => { const s = el('span', text); s.className = 'when'; return s; };
  const day = (date, locale) => new Date(`${date}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
  const sheet = document.getElementById('notes'), btn = document.getElementById('ver');
  btn.replaceChildren(...both(['الإصدار ', ver(VER), ' · ما الجديد'], `Version ${VER} · What is new`));
  document.getElementById('notes-t').replaceChildren(...both('ما الجديد', 'What is new'));
  // this version in full, the earlier ones folded
  document.getElementById('notes-body').replaceChildren(...NOTES.flatMap(([version, date, lines], n) => {
    const head = both(['الإصدار ', ver(version), when(day(date, 'ar-LB-u-nu-arab'))], `Version ${version} · ${day(date, 'en-GB')}`);
    const list = el('ul', ...lines.ar.map((line, i) => el('li', ...both(line, lines.en[i]))));
    return n ? [el('details', el('summary', ...head), list)] : [el('h3', ...head), list];
  }));
  btn.addEventListener('click', () => sheet.showModal());
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
}
