const KEY='sb_publishable_HqfnJin_YKehowMt_I8IKw_DKJYVw_W';
const BASE='https://oozulrzdcmiglcgqyqow.supabase.co';
const H={apikey:KEY,Authorization:'Bearer '+KEY};
let pass=0,fail=0;
const check=(name,ok,extra='')=>{console.log((ok?'PASS':'FAIL'),name,extra);ok?pass++:fail++;};
async function get(path){const r=await fetch(BASE+path,{headers:H});return[r.status,await r.json().catch(()=>null)];}
let [s,d]=await get('/rest/v1/exams?select=id');check('exams list',s===200&&d.length===60,d?.length);
[s,d]=await get('/rest/v1/questions?select=id&limit=1');check('questions read',s===200);
[s,d]=await get('/rest/v1/programs?select=slug');check('programs 4',s===200&&d.length===4);
[s,d]=await get('/rest/v1/vocabulary?select=slug&level_id=eq.jlpt-n2');check('vocab N2 filter',s===200&&d.length>=600,d?.length);
[s,d]=await get('/rest/v1/grammar_points?select=slug');check('grammar list',s===200&&d.length>=200,d?.length);
[s,d]=await get('/rest/v1/kanji?select=slug&limit=5');check('kanji list',s===200&&d.length===5);
[s,d]=await get('/rest/v1/reading_passages?select=slug');check('reading list',s===200&&d.length>=10,d?.length);
[s,d]=await get('/rest/v1/books?select=slug');check('books 6',s===200&&d.length===6);
[s,d]=await get('/rest/v1/lessons?select=slug&course_slug=eq.minna-2-course');check('lessons minna2',s===200&&d.length===7,d?.length);
// RLS: anon không được ghi
let r=await fetch(BASE+'/rest/v1/vocabulary',{method:'POST',headers:{...H,'Content-Type':'application/json'},body:JSON.stringify({slug:'hack-test',word:'x'})});
check('anon write blocked',r.status===401||r.status===403,r.status);
r=await fetch(BASE+'/rest/v1/review_marks?select=*',{headers:H});
check('anon cannot read review_marks',r.status===401||r.status===403||(await r.clone().json()).length===0,r.status);
// Auth endpoint sống
[s,d]=await get('/auth/v1/health');check('auth health',s===200);
console.log(`\nAPI: ${pass} pass, ${fail} fail`);
process.exit(fail?1:0);
