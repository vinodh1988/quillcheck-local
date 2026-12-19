const assert=require('node:assert/strict');
const {check}=require('./');
for(const [input,expected] of [
 ['He go','He goes'],['did not went','did not go'],['the the','the'],
 ['a hour','an hour'],['An university','A university'],['OFICE','OFFICE'],[' !','!']
]) assert.equal(check(input)[0].replacement,expected);
assert.deepEqual(check('She goes to the office.'),[]);
assert.equal(check('😀 ofice')[0].offset,3);
assert.equal(check('He go to the ofice.').length,2);


const q=require('./');
const verbs=require('./verbs.json');
let count=0;
for(const [base,past,part] of verbs){
  assert.equal(check('did not '+past)[0].replacement,'did not '+base);
  count++;
  if(part!==past){
    assert.equal(check('She has '+past)[0].replacement,'She has '+part);
    count++;
  }
}
for(const text of ['Did he go to school?', 'Can she do it?', 'I have written a letter.',
  'https://example.org/teh fooo@example.org', 'She did not drink water.'])
  assert.deepEqual(check(text),[]);
assert.equal(check('adress')[0].ruleId,'spelling');
assert.ok(q.suggest('adress').includes('address'));
assert.deepEqual(check('QuillCheck',{words:['QuillCheck']}),[]);
assert.deepEqual(check('QuillCheck',{spelling:false}),[]);
q.addWords(['QuillCheck']);
assert.deepEqual(check('QuillCheck'),[]);
console.log(count+' verb corrections and 20 regression assertions passed');
