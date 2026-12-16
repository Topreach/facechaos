import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gameCategory} from './libraryRules.ts';
test('library filters preserve Android categories for all 15 games',()=>{
 assert.deepEqual(Array.from({length:15},(_,id)=>gameCategory(id)),['face','face','face','sound','sound','face','face','face','sound','sound','face','sound','sound','head','sound']);
});
