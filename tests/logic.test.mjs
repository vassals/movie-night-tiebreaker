import test from 'node:test';import assert from 'node:assert/strict';import {cleanTitles,rank,choose,readShared,shortlistHash,readShortlist} from '../logic.mjs';
test('shortlist deduplicates titles, spaces, and Unicode variants',()=>assert.deepEqual(cleanTitles('  Café \n\ncafe\u0301\n  My   Movie  \r\n'),['Café','My Movie']));
test('least objection wins over more enthusiastic votes',()=>assert.equal(rank(['A','B'],[[1,0],[1,0],[-1,0]])[0].title,'B'));
test('enthusiasm breaks a tie in objections',()=>assert.equal(choose(['A','B'],[[0,1],[0,0]]).winner.title,'B'));
test('genuine ties draw only from the joint lead',()=>{const r=choose(['A','B','C'],[[0,0,-1]],()=>.9);assert.equal(r.winner.title,'B');assert.equal(r.tied,true);});
test('unanimous no on every title produces no winner',()=>assert.equal(choose(['A','B'],[[-1,-1],[-1,-1]]).winner,null));
test('ballots with invalid ranks are rejected',()=>assert.throws(()=>rank(['A','B'],[[9,0]]),TypeError));
test('foreign, malformed and control-character hashes are rejected',()=>{for(const h of ['#x=A','#pick=%23%','%','$','#pick=%0AOne%0ATwo','#pick='+ 'a'.repeat(76)]) assert.equal(readShared(h),'');assert.equal(readShared('#pick=Spirited%20Away'),'Spirited Away');});

test('shortlist links preserve titles, Unicode and punctuation',()=>{const h=shortlistHash('Klaus\nTokyo Godfathers\nLe Fabuleux Destin d’Amélie Poulain\nHunt for the Wilderpeople #1');assert.deepEqual(readShortlist(h),['Klaus','Tokyo Godfathers','Le Fabuleux Destin d’Amélie Poulain','Hunt for the Wilderpeople #1']);assert.equal(readShared(h),'');});
test('shortlist links reject bad escapes, duplicates and over-limit values',()=>{for(const h of ['#pick=Klaus','#ballot=%','#ballot=A%0Aa','#ballot=A%00B%0AC','#ballot='+ 'a'.repeat(6000)]) assert.deepEqual(readShortlist(h),[]);assert.equal(shortlistHash('Klaus\n'+ 'a'.repeat(76)),'');assert.equal(shortlistHash(Array.from({length:9},(_,i)=>'Title '+i).join('\n')),'');});
test('a full shortlist of multibyte titles fits the link size cap',()=>{const t=Array.from({length:8},(_,i)=>String(i)+'映'.repeat(74));assert.deepEqual(readShortlist(shortlistHash(t.join('\n'))),t);});
