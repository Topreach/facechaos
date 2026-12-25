import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('camera labels preserve Arabic and accented text in every supported language',()=>{
 const strings=JSON.parse(readFileSync(new URL('./i18n.json',import.meta.url),'utf8')) as Record<string,Record<string,string>>;
 const keys=Object.keys(strings).filter(key=>key.startsWith('camera_'));
 assert.equal(keys.length,12);
 for(const key of keys){
  for(const code of ['en','ar','fr','es','pt']){
   assert.ok(strings[key][code]?.trim(),`${key}/${code} is missing`);
   assert.doesNotMatch(strings[key][code],/[?\uFFFD]/,`${key}/${code} lost Unicode characters`);
  }
  assert.match(strings[key].ar,/[\u0600-\u06FF]/,`${key} must contain Arabic text`);
 }
 assert.match(strings.camera_videos.fr,/\u00e9/);
});
