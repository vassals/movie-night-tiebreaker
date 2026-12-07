import test from 'node:test';import assert from 'node:assert/strict';import {cleanTitles,rank,choose,readShared} from '../logic.mjs';
test('shortlist deduplicates titles, spaces, and Unicode variants',()=>assert.deepEqual(cleanTitles('  Café \n\ncafe\u0301\n  My   Movie  \r\n'),['Café','My Movie']));
test('least objection wins over more enthusiastic votes',()=>assert.equal(rank(['A','B'],[[1,0],[1,0],[-1,0]])[0].title,'B'));
test('enthusiasm breaks a tie in objections',()=>assert.equal(choose(['A','B'],[[0,1],[0,0]]).winner.title,'B'));
test('genuine ties draw only from the joint lead',()=>{const r=choose(['A','B','C'],[[0,0,-1]],()=>.9);assert.equal(r.winner.title,'B');assert.equal(r.tied,true);});
test('unanimous no on every title produces no winner',()=>assert.equal(choose(['A','B'],[[-1,-1],[-1,-1]]).winner,null));
test('ballots with invalid ranks are rejected',()=>assert.throws(()=>rank(['A','B'],[[9,0]]),TypeError));
test('foreign, malformed and control-character hashes are rejected',()=>{for(const h of ['#x=A','#pick=%23%','%','$','#pick=%0AOne%0ATwo','#pick='+ 'a'.repeat(76)]) assert.equal(readShared(h),'');assert.equal(readShared('#pick=Spirited%20Away'),'Spirited Away');});
