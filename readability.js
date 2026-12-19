const alternatives = [
  ['in order to','to'],['due to the fact that','because'],['at this point in time','now'],
  ['in the event that','if'],['for the purpose of','for'],['a large number of','many'],
  ['each and every','each'],['past history','history'],['future plans','plans'],
  ['final outcome','outcome'],['basic fundamentals','fundamentals'],['unexpected surprise','surprise'],
  ['return back','return'],['repeat again','repeat'],['end result','result'],
  ['in close proximity to','near'],['on a daily basis','daily'],['prior to','before']
];
const styleRules=alternatives.map(([phrase,short])=>['style',new RegExp('\\b'+phrase+'\\b','gi'),
  ()=>short,'Consider a shorter phrase if it preserves your meaning.']);
const segments=new Intl.Segmenter('en',{granularity:'sentence'});
function syllables(word){
  const normalized=word.toLowerCase().replace(/['’]/g,'').replace(/(?:[^aeiouy]e|[aeiouy]e)$/i,m=>m[0]);
  const sound=/[^aeiouy]le$/i.test(word)?word.toLowerCase():normalized;
  return Math.max(1,(sound.match(/[aeiouy]+/g)||[]).length);
}
const round=n=>Math.round(n*10)/10;
function analyze(text,{longSentenceWords=25}={}){
  let words=0, sentences=0, estimatedSyllables=0;
  const longSentences=[],passiveCandidates=[];
  for(const {segment,index} of segments.segment(text)){
    const tokens=segment.match(/[a-z]+(?:['’][a-z]+)*/gi)||[];
    if(!tokens.length) continue;
    words+=tokens.length;
    sentences++;
    for(const word of tokens) estimatedSyllables+=syllables(word);
    const original=segment.trim();
    const offset=index+segment.indexOf(original);
    if(tokens.length>longSentenceWords)longSentences.push({offset,length:original.length,words:tokens.length,original});
    for(const m of original.matchAll(/\b(?:am|is|are|was|were|be|been|being) (?:[a-z]+ed|written|made|done|given|sent|built|taken|seen|shown|known|sold|found|read|held|chosen|brought) by\b/gi))
      passiveCandidates.push({offset:offset+m.index,length:m[0].length,original:m[0]});
  }
  const avg=sentences?words/sentences:0;
  const ratio=words?estimatedSyllables/words:0;
  return {words,sentences,estimatedSyllables,averageSentenceLength:round(avg),
    readingEase:words?round(206.835-1.015*avg-84.6*ratio):null,
    gradeLevel:words?round(0.39*avg+11.8*ratio-15.59):null,
    longSentences,passiveCandidates};
}
module.exports={styleRules,analyze};
