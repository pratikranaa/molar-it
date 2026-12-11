import {readdirSync,readFileSync} from 'node:fs';
import {validateDraft} from './answers.mjs';
import {draftToArticle} from './draft-article.mjs';
import {guides} from './guides.mjs';
const dir=new URL('./published/',import.meta.url);
export const published=[...guides,...readdirSync(dir).filter(file=>file.endsWith('.json')).map(file=>{
 const d=validateDraft(JSON.parse(readFileSync(new URL(file,dir),'utf8')));
 return draftToArticle(d);
})];