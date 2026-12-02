import { generateItem } from '../src/core/item.js';
import * as registry from '../src/furniture/registry.js';
import { rerollMap } from './helpers/geometry-hash.js';
const d = registry.get('cabinet');
console.log(d.groups.map(g=>g.id+':'+g.fields.join(',')).join(' | '));
const c = {};
for (let n=1;n<=200;n++){ for (const m of [{}, rerollMap(d,n)]) { const p = generateItem(d,'w6',n,m); const k=`${p.style}/${p.form}/${p.baseKind}`; c[k]=(c[k]||0)+1; } }
console.log(Object.keys(c).length, JSON.stringify(c));
const bk={}; for (const k of Object.keys(c)) { const b=k.split('/')[2]; bk[b]=(bk[b]||0)+c[k]; } console.log(bk);
