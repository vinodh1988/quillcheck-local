const nspell = require('nspell');
const aff = require('./node_modules/dictionary-en/index.aff');
const dic = require('./node_modules/dictionary-en/index.dic');
const verbs = require('./verbs.json');
let dictionary;
const personal = new Set();
function addWords(words) {
  for (const word of words) personal.add(word.toLowerCase());
}
const past = new Map(), perfect = new Map();
for (const [base, simple, participle] of verbs) {
  past.set(simple, base);
  if (simple !== participle) perfect.set(simple, participle);
}
const verbRule = (prefix, table) => [
  new RegExp('\\b(' + prefix + ') (' + [...table.keys()].join('|') + ')\\b','gi'),
  m => m[1]+' '+table.get(m[2].toLowerCase())
];
const {parse,agreement,patterns}=require('./grammar');
  const {styleRules,analyze}=require('./readability');
const rules = [...styleRules,...require('./context'),...patterns,
    ['agreement', /\b(he|she|it) (have|go|do|are)\b/gi,
      m => m[1]+' '+({have:'has',go:'goes',do:'does',are:'is'})[m[2].toLowerCase()],
      'Check the verb for a singular subject.'],
    ['past', ...verbRule("did(?: not|n['’]t)?",past), 'Use the base verb after did.'],
    ['perfect', ...verbRule("(?:I|we|they|you) have(?: not)?|(?:he|she|it) has(?: not)?",perfect), 'Use the past participle here.'],
    ['repeat', /\b(the|a|an|to|of|is|in|and) +\1\b/gi, m=>m[1], 'Possible repeated word.'],
    ['article', /\ba (hour|honest|honor|heir)\b/gi, m=>'an '+m[1], 'This word starts with a vowel sound.'],
    ['article', /\ban (university|user|European|unique)\b/gi, m=>'a '+m[1], 'This word starts with a consonant sound.'],
    ['typo', /\b(teh|ofice|grammer|recieve|seperate|definately|childrens|childs)\b/gi,
      m=>({teh:'the',ofice:'office',grammer:'grammar',recieve:'receive',seperate:'separate',definately:'definitely',childrens:'children',childs:'children'})[m[0].toLowerCase()],
      'Check this spelling.'],
    ['punctuation', / +([,!?;])/g, m=>m[1], 'Remove the space before punctuation.']
  ];


  function check(text, {spelling=true, words=[], context=true, punctuation=true, style=false}={}) {
    const issues = [];
    const local = new Set(words.map(w=>w.toLowerCase()));
    const ignored = w=>personal.has(w.toLowerCase()) || local.has(w.toLowerCase());
    const masked = text.replace(/(?:https?:\/\/|www\.)\S+|(?<!\S)[^\s@]+@[^\s@]+|\x60[^\x60\n]*\x60/gi,m=>'_'.repeat(m.length));
    for (const [ruleId, pattern, fix, message] of rules) {
      if(!style && ruleId==='style') continue;
      if(!context && ruleId==='context' || !punctuation && ['spacing','punctuation'].includes(ruleId)) continue;
      for (const match of masked.matchAll(pattern)) {
        if(ruleId==='spacing' && match[0]==='.' && /\b(?:Mrs|Prof|Dr|Mr|Ms|St|etc)$/i.test(masked.slice(0,match.index))) continue;
        const original = match[0];
        if (ruleId==='typo' && ignored(original)) continue;
        if (ruleId==='agreement' && /\b(?:did|does|will|can|could|would|should|may|might|must|let|make|help|that)\s+$/i.test(text.slice(0,match.index))) continue;
        let replacement = fix(match);
        if (original === original.toUpperCase()) replacement = replacement.toUpperCase();
        else if (/^[A-Z]/.test(original)) replacement = replacement[0].toUpperCase()+replacement.slice(1);
        issues.push({ruleId,offset:match.index,length:original.length,original,replacement,message});
      }
    }

    agreement(masked,issues);
    if (spelling) {
      dictionary ||= nspell(aff,dic);
      const covered = new Set(issues.map(x=>x.offset));
      for (const m of masked.matchAll(/(?<![\p{L}\p{N}_'])[a-zA-Z]{2,}(?:['’][a-zA-Z]+)?(?![\p{L}\p{N}_'])/gu)) {
        const original=m[0];
        if (covered.has(m.index) || ignored(original) || /^[A-Z]+$/.test(original) ||
            dictionary.correct(original.replace(/’/g,"'"))) continue;
        issues.push({ruleId:'spelling',offset:m.index,length:original.length,original,
          replacement:null,message:'Unknown word in the US English dictionary.'});
      }
    }
    let end=0;
    return issues.sort((a,b)=>a.offset-b.offset || b.length-a.length).filter(issue=>{
      if(issue.offset<end) return false;
      end=issue.offset+issue.length;
      return true;
    });
  }
  function suggest(word) {
    dictionary ||= nspell(aff,dic);
    return word.length>24 ? [] : dictionary.suggest(word).slice(0,3);
  }
const active = new WeakMap();
function attach(target, options={}) {
  const field=typeof target==='string'?document.querySelector(target):target;
  if(!field?.matches('textarea,input') || !['textarea','text','search'].includes(field.type))
    throw new TypeError('Expected a textarea or text/search input');
  if(active.has(field)) return active.get(field);
  const doc=field.ownerDocument, win=doc.defaultView;
  const make=tag=>doc.createElement(tag);
  const panel=make('div'), mirror=make('div'), popup=make('div');
  panel.className='qc-panel';
  panel.setAttribute('aria-live','polite');
  mirror.className='qc-mirror';
  mirror.setAttribute('aria-hidden','true');
  mirror.style.cssText='position:fixed;pointer-events:none;overflow:hidden;color:transparent;z-index:2147483645;box-sizing:border-box;background:transparent;text-shadow:none';
  popup.className='qc-popup';
  popup.style.cssText='position:fixed;z-index:2147483646;background:white;color:#183533;padding:12px;border:1px solid #ccdada;border-radius:10px;box-shadow:0 5px 24px #0002;max-width:min(340px,85vw);font:15px/1.5 system-ui';
  popup.hidden=true;
  field.after(panel);
  doc.body.append(mirror,popup);
  let timer, composing=false, value, issues=[], disposed=false;
  const close=()=>{popup.hidden=true};
  function sync(){
    close();
    const r=field.getBoundingClientRect(), s=win.getComputedStyle(field);
    const style=mirror.style;
    for(const key of ['font','fontKerning','fontVariant','lineHeight','letterSpacing','wordSpacing','textAlign','textIndent','textTransform','direction','padding','tabSize','wordBreak','overflowWrap'])
      style[key]=s[key];
    Object.assign(style,{left:r.left+field.clientLeft+'px',top:r.top+field.clientTop+'px',
      width:field.clientWidth+'px',height:field.clientHeight+'px',visibility:s.visibility,
      whiteSpace:field.type==='textarea'?s.whiteSpace:'pre'});
    if(field.type!=='textarea') style.lineHeight=field.clientHeight-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom)+'px';
    mirror.scrollTop=field.scrollTop;
    mirror.scrollLeft=field.scrollLeft;
  }
  function button(label,action){
    const b=make('button');
    b.type='button';
    b.textContent=label;
    b.onclick=action;
    return b;
  }
  function apply(issue,replacement){
    if(disposed || composing || field.disabled || field.readOnly || field.value!==value ||
      value.slice(issue.offset,issue.offset+issue.length)!==issue.original) return refresh();
    field.focus();
    field.setRangeText(replacement,issue.offset,issue.offset+issue.length,'end');
    field.dispatchEvent(new win.Event('input',{bubbles:true}));
    refresh();
  }
  function show(issue,rect){
    popup.replaceChildren(issue.message,make('br'));
    const choices=issue.replacement?[issue.replacement]:suggest(issue.original);
    for(const word of choices) popup.append(button(word,()=>apply(issue,word)));
    if(issue.ruleId==='spelling' || issue.ruleId==='typo')
      popup.append(button('Add to dictionary',()=>{addWords([issue.original]);refresh()}));
    popup.append(button('Close',close));
    popup.hidden=false;
    popup.style.left=Math.max(4,Math.min(rect.left,win.innerWidth-popup.offsetWidth-6))+'px';
    popup.style.top=Math.max(4,rect.bottom+popup.offsetHeight+8<win.innerHeight?
      rect.bottom+6:rect.top-popup.offsetHeight-6)+'px';
  }
  function refresh(){
    if(disposed) return;
    clearTimeout(timer);
    close();
    mirror.replaceChildren();
    panel.replaceChildren();
    issues=[];
    if(!['textarea','text','search'].includes(field.type) || composing || field.disabled || field.readOnly) return;
    value=field.value;
    issues=check(value,options);
    let cursor=0;
    for(const issue of issues){
      if(issue.offset>=cursor){
        const span=make('span');
        span.style.textDecoration='underline wavy '+(['spelling','typo','context'].includes(issue.ruleId)?'#cf3152':issue.ruleId==='style'?'#8653b7':'#3669d4');
        span.style.textUnderlineOffset='3px';
        span.textContent=issue.original;
        mirror.append(value.slice(cursor,issue.offset),span);
        cursor=issue.offset+issue.length;
      }
      const row=make('div');
      const b=button(issue.original+(issue.replacement?' → '+issue.replacement:' …'),
        ()=>issue.replacement?apply(issue,issue.replacement):show(issue,b.getBoundingClientRect()));
      row.append(b,' '+issue.message);
      panel.append(row);
    }
    mirror.append(value.slice(cursor),value.endsWith('\n')?'\n':'');
    sync();
  }
  const events=new win.AbortController();
  function listen(el,name,fn,capture=false){el.addEventListener(name,fn,{signal:events.signal,capture})}
  function schedule(){
    close();
    clearTimeout(timer);
    mirror.replaceChildren();
    panel.replaceChildren();
    issues=[];
    timer=setTimeout(refresh,options.debounce??250);
  }
  listen(field,'input',schedule);
  listen(field,'compositionstart',()=>{composing=true;refresh()});
  listen(field,'compositionend',()=>{composing=false;schedule()});
  listen(field,'click',e=>{
    const i=issues.find(x=>field.selectionStart>=x.offset && field.selectionStart<=x.offset+x.length);
    if(i && field.value===value) show(i,{left:e.clientX,top:e.clientY,bottom:e.clientY+10});
  });
  listen(doc,'pointerdown',e=>{if(!popup.contains(e.target))close()});
  listen(doc,'keydown',e=>{if(e.key==='Escape')close()});
  listen(win,'resize',sync);
  listen(win,'scroll',e=>{if(e.target!==mirror && !e.target?.classList?.contains('qc-mirror'))sync()},true);
  const observer=new win.ResizeObserver(sync);
  observer.observe(field);
  observer.observe(doc.body);
  const api={refresh,detach(){
    disposed=true;
    clearTimeout(timer);
    events.abort();
    observer.disconnect();
    for(const el of [panel,mirror,popup]) el.remove();
    active.delete(field);
  }};
  active.set(field,api);
  refresh();
  return api;
}
function attachAll(selector='[data-grammar]',options){
  return Array.from(document.querySelectorAll(selector),field=>attach(field,options));
}
module.exports={analyze,parse,check,suggest,addWords,attach,attachAll};





