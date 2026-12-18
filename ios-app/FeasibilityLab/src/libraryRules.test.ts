import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gameCategory} from './libraryRules.ts';
test('library filters preserve Android categories for all games',()=>{
 assert.deepEqual(Array.from({length:15},(_,id)=>gameCategory(id)),['face','face','face','sound','sound','face','face','face','sound','sound','face','sound','sound','head','sound']);
 // Spoken quiz-show family gets its own library filter.
 assert.deepEqual(Array.from({length:9},(_,i)=>gameCategory(15+i)),Array(9).fill('quiz'));
});
