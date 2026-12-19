const assert=require('node:assert/strict');
const {check}=require('./');
for(const [input,expected] of [
 ['He go','He goes'],['did not went','did not go'],['the the','the'],
 ['a hour','an hour'],['An university','A university'],['OFICE','OFFICE'],[' !','!']
]) assert.equal(check(input)[0].replacement,expected);
assert.deepEqual(check('She goes to the office.'),[]);
assert.equal(check('😀 ofice')[0].offset,3);
assert.equal(check('He go to the ofice.').length,2);
console.log('10 assertions passed');
