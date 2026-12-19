(function (root, create) {
  if (typeof module === 'object' && module.exports) module.exports = create();
  else root.QuillCheck = create();
})(globalThis, function () {
  'use strict';
  const rules = [
    ['agreement', /\b(he|she|it) (have|go|do|are)\b/gi,
      m => m[1]+' '+({have:'has',go:'goes',do:'does',are:'is'})[m[2].toLowerCase()],
      'Check the verb for a singular subject.'],
    ['past', /\bdid(?: not|n['’]t)? (went|saw|ate|wrote|came)\b/gi,
      m => m[0].slice(0,-m[1].length)+({went:'go',saw:'see',ate:'eat',wrote:'write',came:'come'})[m[1].toLowerCase()],
      'Use the base verb after did.'],
    ['repeat', /\b(the|a|an|to|of|is|in|and) +\1\b/gi, m=>m[1], 'Possible repeated word.'],
    ['article', /\ba (hour|honest|honor|heir)\b/gi, m=>'an '+m[1], 'This word starts with a vowel sound.'],
    ['article', /\ban (university|user|European|unique)\b/gi, m=>'a '+m[1], 'This word starts with a consonant sound.'],
    ['typo', /\b(teh|ofice|grammer|recieve|seperate|definately|childrens|childs)\b/gi,
      m=>({teh:'the',ofice:'office',grammer:'grammar',recieve:'receive',seperate:'separate',definately:'definitely',childrens:'children',childs:'children'})[m[0].toLowerCase()],
      'Check this spelling.'],
    ['punctuation', / +([,!?;])/g, m=>m[1], 'Remove the space before punctuation.']
  ];
  function check(text) {
    const issues = [];
    for (const [ruleId, pattern, fix, message] of rules) {
      for (const match of text.matchAll(pattern)) {
        const original = match[0];
        let replacement = fix(match);
        if (original === original.toUpperCase()) replacement = replacement.toUpperCase();
        else if (/^[A-Z]/.test(original)) replacement = replacement[0].toUpperCase()+replacement.slice(1);
        issues.push({ruleId,offset:match.index,length:original.length,original,replacement,message});
      }
    }
    return issues.sort((a,b)=>a.offset-b.offset);
  }
  const active = new WeakMap();
  function attach(target, {debounce=250}={}) {
    const field = typeof target==='string' ? document.querySelector(target) : target;
    if (!field || !field.matches('textarea,input') || !['textarea','text','search'].includes(field.type))
      throw new TypeError('Expected a textarea or text/search input');
    if (active.has(field)) return active.get(field);
    const panel = document.createElement('div');
    panel.className='qc-panel';
    panel.setAttribute('aria-live','polite');
    field.after(panel);
    let timer, composing=false;
    function refresh() {
      clearTimeout(timer);
      panel.replaceChildren();
      if (composing || field.readOnly || field.disabled) return;
      const value=field.value;
      for (const issue of check(value)) {
        const row=document.createElement('div');
        const button=document.createElement('button');
        button.type='button';
        button.textContent=issue.original+' → '+issue.replacement;
        button.onclick=()=>{
          if (field.value!==value || composing || field.readOnly || field.disabled) return refresh();
          field.focus();
          field.setRangeText(issue.replacement,issue.offset,issue.offset+issue.length,'end');
          field.dispatchEvent(new Event('input',{bubbles:true}));
          refresh();
        };
        row.append(button,' '+issue.message);
        panel.append(row);
      }
    }
    function schedule(){clearTimeout(timer);timer=setTimeout(refresh,debounce)}
    function start(){composing=true;refresh()}
    function end(){composing=false;schedule()}
    const events={input:schedule,compositionstart:start,compositionend:end};
    for(const [name,fn] of Object.entries(events)) field.addEventListener(name,fn);
    const api={refresh,detach(){
      clearTimeout(timer);
      for(const [name,fn] of Object.entries(events)) field.removeEventListener(name,fn);
      panel.remove();
      active.delete(field);
    }};
    active.set(field,api);
    refresh();
    return api;
  }
  function attachAll(selector='[data-grammar]',options){
    return Array.from(document.querySelectorAll(selector),field=>attach(field,options));
  }
  return {check,attach,attachAll};
});
