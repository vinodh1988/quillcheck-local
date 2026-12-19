const context = [
  [/\byour(?= (?:welcome[.!?]|going to|doing (?:well|great)|absolutely right|supposed to|the best\b))/gi,"you're"],
  [/\byou['’]re(?= (?:name|phone|email|address|account|password|order|car|book|report)\b)/gi,'your'],
  [/\b(?:their|there)(?= (?:going to|supposed to|doing well|already here)\b)/gi,"they're"],
  [/\b(?:there|they['’]re)(?= (?:house|books|car|children|parents|office|team) (?:is|are|was|were|has|have)\b)/gi,'their'],
  [/\btheir(?= (?:is|are|was|were) (?:a|an|no|many|several|two)\b)/gi,'there'],
  [/\bits(?= (?:raining|snowing|been|going to|time to|too late)\b)/gi,"it's"],
  [/\bit['’]s(?= (?:tail|wings|owner|battery|color|name) (?:is|are|was|were)\b)/gi,'its'],
  [/(?<=\b(?:is|are|was|were|seems|looks|feels) )to(?= (?:much|many|late|expensive|tired|busy|difficult)\b)/gi,'too'],
  [/^than(?= (?:we|I|she|he|they) (?:left|went|arrived)\b)/gi,'then'],
  [/\b(?:better|worse|more|less|faster|slower|larger|smaller) then\b/gi,m=>m[0].slice(0,-4)+'than'],
  [/\b(?:should|would|could|might|must) of(?= (?:been|done|gone|seen|known|had|made|taken|said|called|left)\b)/gi,m=>m[0].slice(0,-2)+'have'],
  [/\bloose(?= (?:your|my|our|their) (?:keys|job|mind|patience|balance|phone)\b)/gi,'lose']
];
module.exports=[
  ...context.map(([pattern,change])=>['context',pattern,typeof change==='string'?()=>change:change,'Check which word fits this phrase.']),
  ['spacing', /(?<![,;:!?])([,;:!?])(?=[A-Za-z])/g,m=>m[1]+' ','Insert a space after punctuation.'],
  ['spacing', /(?<=[a-z]{2})\.(?=[A-Z][a-z])/g,()=>'. ','Separate these sentences with a space.'],
  ['punctuation', /,{2,}/g,()=>',','Check the repeated comma.'],
  ['spacing', /([,;:!?]) {2,}(?=\S)/g,m=>m[1]+' ','Use one space after punctuation.'],
  ['punctuation', / +:/g,()=>':','Remove the space before this colon.'],
  ['apostrophe', /\b(dont|doesnt|isnt|arent|wasnt|werent|couldnt|wouldnt|shouldnt|didnt|havent|hasnt|hadnt)\b/gi,
    m=>m[0].slice(0,-1)+"'t",'Add an apostrophe to this contraction.']
];


