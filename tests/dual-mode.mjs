import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const dir=process.cwd();
const hub=fs.existsSync('design-system/arcadia-mode.js');
const file='design-system/'+(hub?'arcadia-mode.js':'arcadia-course-mode.js');
const html=fs.readFileSync('index.html','utf8');
assert.ok(html.includes(file) && html.includes('arcadia-tokens.css'));
if (!hub) assert.ok(html.includes('hub-link'));
const store=new Map();
const sessionStorage={setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k),getItem:k=>store.get(k)??null};
const origin='https://steveniotech.github.io';
const target='https://io-tech-arcadia.netlify.app/?portalReturn=academy';
function boot(search,want){
 const attrs={},link={dataset:{},getAttribute:()=>'../io-tech-learning-hub/',setAttribute(k,v){this[k]=v},parentElement:{querySelector:()=>null},insertAdjacentElement(_,el){this.pill=el}};
 const document={documentElement:{setAttribute:(k,v)=>attrs[k]=v},readyState:'complete',querySelector:()=>link,createElement:()=>({setAttribute(){},addEventListener(k,cb){this[k]=cb}})};
 let destination='';
 const window={location:{search,origin,href:origin+'/'+path.basename(dir)+'/'+search,assign:v=>destination=v}};
 vm.runInNewContext(fs.readFileSync(file,'utf8'),{sessionStorage,URL,URLSearchParams,window,document});
 const ctrl=window.__IO_TECH_MODE__;
 assert.equal(ctrl.mode,want);
 assert.equal(attrs['data-visual-mode'],want);
 if(want==='arcadia'){
  if(hub){
   assert.match(ctrl.withArcadiaParam('../reading-steps/'),/mode=arcadia/);
   ctrl.returnToArcadia();
  } else {
   assert.match(link.href,/mode=arcadia/);
   link.pill.click();
  }
  assert.equal(destination,target);
 } else assert.equal(link.pill,undefined);
}
boot('','standalone');
boot('?mode=arcadia&returnUrl='+encodeURIComponent(target),'arcadia');
boot('','arcadia');
boot('?mode=standalone','standalone');
boot('','standalone');
console.log('PASS visual mode controller, session continuity, return navigation and standalone reset (simulated DOM)');
