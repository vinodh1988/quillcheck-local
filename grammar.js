const singular = 'child person man woman mouse student teacher friend employee member worker dog cat car report book order customer team system company city project office file'.split(' ');
const plural = 'children people men women mice students teachers friends employees members workers dogs cats cars reports books orders customers teams systems companies cities projects offices files'.split(' ');
const forms = new Map(singular.map((word,i)=>[word,plural[i]]));
const verbs = 'work live play run walk like need want know look seem read write speak eat help drive'.split(' ');
const pairs = {are:'is',have:'has',do:'does',were:'was', ...Object.fromEntries(verbs.map(v=>[v,v+'s']))};
const reverse = Object.fromEntries(Object.entries(pairs).map(([a,b])=>[b,a]));
const members = (set,key)=>Object.hasOwn(set,key);
function tag(word){
  if(/^(he|she|it|i|we|they|you)$/.test(word)) return 'pronoun';
  if(forms.has(word)||plural.includes(word)) return 'noun';
  if(members(pairs,word)||members(reverse,word)) return 'verb';
  if(/^(the|a|an|my|our|their|his|her|your|these|those|this|each|every)$/.test(word)) return 'determiner';
  if(/^(of|in|with|from|on|at)$/.test(word)) return 'preposition';
  return 'unknown';
}
// Shallow clauses. Only resolve subjects for a small, known vocabulary.
function parse(text){
  const clauses=[];
  for(const chunk of text.matchAll(/[^.!?;:,\n]+/g)){
    const tokens=Array.from(chunk[0].matchAll(/[A-Za-z]+(?:['’][A-Za-z]+)?|[^\s]/g),m=>{
      const word=m[0].toLowerCase();
      return {word,tag:tag(word),offset:chunk.index+m.index,length:m[0].length};
    });
    if(!tokens.length) continue;
    let i=0, number, subject;
    const w=j=>tokens[j]?.word;
    if(w(0)==='one' && w(1)==='of' && tokens[2]?.tag==='determiner' && plural.includes(w(3))){
      subject=0;number='singular';i=4;
    }else if(tokens[0].tag==='pronoun'){
      subject=0;number=/^(he|she|it)$/.test(w(0))?'singular':w(0)==='i'?'first':'plural';i=1;
    }else{
      if(tokens[0].tag==='determiner') i++;
      if(tokens[i]?.tag==='noun'){
        subject=i;number=forms.has(w(i)) && !['these','those'].includes(w(0))?'singular':'plural';i++;
        if(tokens[i]?.tag==='preposition'){
          i++;
          if(tokens[i]?.tag==='determiner') i++;
          if(tokens[i]?.tag==='noun') i++;
          else i=tokens.length;
        }
      }
    }
    if(/^(often|always|usually|never|sometimes|already)$/.test(w(i))) i++;
    clauses.push({tokens,subject,number,verb:number && tokens[i]?.tag==='verb'?i:undefined});
  }
  return clauses;
}
function agreement(text,issues){
  for(const {tokens,number,verb} of parse(text)){
    if(verb===undefined)continue;
    const {word,offset,length}=tokens[verb];
    if(word==='were' && number==='singular' && /(?:if|wish|though)\s*$/i.test(text.slice(0,tokens[0].offset)))continue;
    const fix=number==='singular'?pairs[word]:number==='first' && ['is','are'].includes(word)?'am':number==='first' && word==='were'?'was':reverse[word];
    if(!fix || number==='first' && word==='was' || issues.some(x=>x.offset<=offset && x.offset+x.length>offset))continue;
    const original=text.slice(offset,offset+length);
    issues.push({ruleId:'agreement',offset,length,original,replacement:original===original.toUpperCase()?fix.toUpperCase():fix,
      message:'Check the verb against the main subject of this clause.'});
  }
}
const patterns=[
  ['agree',/\b(I am|we are|they are|you are|he is|she is) agree\b(?![- ]+to disagree)/gi,
    m=>m[1].split(' ')[0]+(/ is$/i.test(m[1])?' agrees':' agree'),'Use agree as a verb.'],
  ['comparison',/\b(senior|junior|superior|inferior) than\b/gi,m=>m[1]+' to','This comparison usually takes to.'],
  ['duration',/\bsince ((?:\d+|two|three|four|five|six|seven|eight|nine|ten|several) (?:days|weeks|months|years|hours|minutes))\b(?! ago)/gi,
    m=>'for '+m[1],'Use for with a duration.'],
  ['one-of',new RegExp('\\bone of (my|your|our|the|his|her|their) ('+singular.join('|')+')\\b(?=\\s+(?:is|was|has|are|were|have)\\b|[.!?,]|$)','gi'),
    m=>'one of '+m[1]+' '+forms.get(m[2].toLowerCase()),'Use a plural noun after one of.'],
  ['gerund',/\bforward to (meet|see|hear|visit|work|join|discuss|receive|speak|talk|collaborate)\b/gi,
    m=>'forward to '+m[1].replace(/e$/i,'')+'ing','After look forward to, use an -ing form.'],
  ['mass-noun',/\b(information|advice|equipment|furniture|homework|feedback)s (are|were|have)\b/gi,
    m=>m[1]+' '+pairs[m[2].toLowerCase()],'This noun usually takes a singular verb.'],
  ['demonstrative',new RegExp('\\b(these|those) ('+singular.join('|')+')\\b(?=\\s+(?:are|were|have)\\b|[.!?,]|$)','gi'),
    m=>m[1]+' '+forms.get(m[2].toLowerCase()),'Use a plural noun with these or those.']
];
module.exports={parse,agreement,patterns};

