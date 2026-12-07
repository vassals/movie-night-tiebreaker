export const MAX_TITLE = 75;
export const cleanTitles = (text) => {
  const seen = new Set();
  return text.split(/\r?\n/).map(x => x.trim().replace(/\s+/gu,' ').normalize('NFC')).filter(x => {
    const key=x.toLowerCase(); if (!x || seen.has(key)) return false; seen.add(key); return true;
  });
};
// First minimize objections, then maximize enthusiastic votes. Everyone gets one ballot.
export function rank(titles, ballots) {
  if (!Array.isArray(ballots) || !ballots.length || ballots.some(b => b.length !== titles.length || b.some(x => ![-1,0,1].includes(x)))) throw new TypeError('Invalid ballot');
  return titles.map((title,i) => ({title, objections:ballots.filter(b=>b[i]===-1).length, enthusiasm:ballots.filter(b=>b[i]===1).length}))
    .sort((a,b) => a.objections-b.objections || b.enthusiasm-a.enthusiasm);
}
export function choose(titles, ballots, random=Math.random) {
  const results=rank(titles,ballots); const top=results[0];
  if (!top || top.objections === ballots.length) return {winner:null,results,tied:false};
  const tied=results.filter(a=>a.objections===top.objections && a.enthusiasm===top.enthusiasm);
  return {winner:tied[Math.floor(random()*tied.length)],results,tied:tied.length>1};
}
export function readShared(hash) {
  if (!hash.startsWith('#pick=') || hash.length>975) return '';
  try { const title=decodeURIComponent(hash.slice(6)).trim(); return title && title.length<=MAX_TITLE && !/[\u0000-\u001f\u007f]/u.test(title) ? title:''; } catch {return '';}
}

const validShortlist = titles => titles.length >= 2 && titles.length <= 8 && titles.every(t => t.length <= MAX_TITLE && !/[\u0000-\u001f\u007f]/u.test(t));
export function shortlistHash(text) {
  const titles = cleanTitles(text);
  return validShortlist(titles) ? '#ballot=' + encodeURIComponent(titles.join('\n').toWellFormed()) : '';
}
export function readShortlist(hash) {
  if (!hash.startsWith('#ballot=') || hash.length > 5600) return [];
  try {
    const titles = cleanTitles(decodeURIComponent(hash.slice(8)));
    return validShortlist(titles) ? titles : [];
  } catch { return []; }
}
