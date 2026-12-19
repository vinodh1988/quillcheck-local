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
function verifyCases(cases,clean,options={spelling:false}){
  for(const [text,expected] of cases){
    const issues=q.check(text,options);
    assert.equal(issues.length,1,text+JSON.stringify(issues));
    const {offset,length,original,replacement}=issues[0];
    assert.equal(original,text.slice(offset,offset+length));
    assert.equal(text.slice(0,offset)+replacement+text.slice(offset+length),expected);
    assert.deepEqual(q.check(expected,options),[],expected);
  }
  for(const text of clean) assert.deepEqual(q.check(text,options),[],text);
  console.log(cases.length+' correction pairs and '+clean.length+' clean controls passed');
}
verifyCases([
 ['I am agree with you.','I agree with you.'],['She is senior than me.','She is senior to me.'],
 ['I have worked since five years.','I have worked for five years.'],
 ['One of my friend is here.','One of my friends is here.'],
 ['I look forward to meet you.','I look forward to meeting you.'],
 ['The informations are incorrect.','The information is incorrect.'],
 ['The book on the projects are here.','The book on the projects is here.'],
 ['One of my friends are here.','One of my friends is here.'],
 ['They usually walks home.','They usually walk home.'],['These child are ready.','These children are ready.'],
 ['She work here.','She works here.'],['The students has time.','The students have time.']
],['If she were here, I would go.','Did he work today?','We have waited since Monday.',
   'One of the project managers arrived.','I agree.','She has been here since two years ago.']);
assert.equal(q.parse('The book on the projects is here.')[0].verb,5);
verifyCases([
 ["Your going to win.","You're going to win."],["You're phone is here.","Your phone is here."],
 ["Their going to win.","They're going to win."],["There car is blue.","Their car is blue."],
 ["Their is a bird.","There is a bird."],["Its raining.","It's raining."],
 ["It's tail is long.","Its tail is long."],["It is to late.","It is too late."],
 ["Than we left.","Then we left."],["Better then ever.","Better than ever."],
 ["I should of gone.","I should have gone."],["Don't loose your keys.","Don't lose your keys."],
 ["Hello,world!","Hello, world!"],["Hello.Next","Hello. Next"],["Wait,, please.","Wait, please."],
 ["Hi!  Good morning.","Hi! Good morning."],["Time : now.","Time: now."],["I dont agree.","I don't agree."]
],["It's a great day.","Its color is blue.","Your name is here.","They work there.","The price is 1,200.50.",
 "Visit https://example.com/a,b or email me@site.com.","I sent it to many friends.","Dr.Smith","We are going to school."]);
assert.deepEqual(q.check('Its raining.Hi',{context:false,punctuation:false,spelling:false}),[]);

verifyCases([['In order to help, call me.','To help, call me.'],
 ['The final outcome was clear.','The outcome was clear.'],
 ['I walk on a daily basis.','I walk daily.']],['The final report is ready.'],{style:true});
assert.deepEqual(q.check('In order to help, call me.'),[]);
assert.equal(q.analyze('').readingEase,null);
assert.equal(q.analyze('123').gradeLevel,null);
const stats=q.analyze('The cat sat. The dog ran.',{longSentenceWords:2});
assert.equal(stats.words,6);
assert.equal(stats.sentences,2);
assert.equal(stats.estimatedSyllables,6);
assert.equal(stats.longSentences.length,2);
assert.equal(stats.longSentences[1].offset,13);
assert.equal(stats.readingEase,119.2);
assert.equal(stats.gradeLevel,-2.6);
const sample='😀 The report was written by Sam.';
const candidate=q.analyze(sample).passiveCandidates[0];
assert.equal(sample.slice(candidate.offset,candidate.offset+candidate.length),'was written by');
assert.equal(q.analyze('Sam wrote the report.').passiveCandidates.length,0);
console.log('Readability and style checks passed');
