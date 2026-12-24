// Every `molar …` command shown on a page must exist in the published CLI, with flags it knows.
// cli-commands.json is read from the published CLI's own help (`molar help --all`, then `<command> --help`);
// regenerate it when a new @molar/cli is released. Usage: node scripts/check-cli-commands.mjs [dir ...]
import {readdirSync,readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const commands=JSON.parse(readFileSync(new URL('./cli-commands.json',import.meta.url),'utf8'));
const topics=new Set(Object.keys(commands).map(c=>c.split(' ')[0]));
const roots=process.argv.slice(2).length?process.argv.slice(2):[fileURLToPath(new URL('../.site-dist',import.meta.url))];
const decode=s=>s.replace(/<[^>]+>/g,'').replace(/&quot;/g,'"').replace(/&#39;|&#x27;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
const files=dir=>readdirSync(dir).flatMap(n=>{const p=join(dir,n);return statSync(p).isDirectory()?files(p):/\.(html|md|mdx)$/.test(n)?[p]:[]});

function problem(line){
  const words=line.trim().split(/\s+/);
  const names=words.slice(0,3).join(' ').replace(/:/g,' ').split(' ');
  if(!/^[a-z]/.test(names[0]||''))return;
  const name=[3,2,1].map(n=>names.slice(0,n).join(' ')).find(c=>commands[c]);
  if(!name)return topics.has(names[0])&&!names[1]?undefined:'unknown command: molar '+names.slice(0,2).join(' ');
  // `molar <topic> <word>` where the word is not one of the topic's commands, and the topic takes no argument.
  if(!name.includes(' ')&&Object.keys(commands).some(c=>c.startsWith(name+' '))&&!['browser','clone','plugins'].includes(name)&&/^[a-z][a-z-]*$/.test(names[1]||''))return 'unknown command: molar '+names.slice(0,2).join(' ');
  const flags=(line.replace(/"[^"]*"|'[^']*'/g,'').match(/(?<=\s)--[a-z][a-z-]*/g)||[]).map(f=>f.slice(2).replace(/^no-/,''));
  const unknown=flags.filter(f=>f!=='help'&&!commands[name].includes(f)&&!commands[name].includes('no-'+f));
  if(unknown.length)return 'unknown flag for molar '+name+': --'+unknown.join(', --');
}

// Groups that are not commands themselves: `molar <group> <word>` in running text must name a real command too.
const groups=[...topics].filter(t=>!commands[t]);
const prose=new RegExp('\\bmolar (?:'+groups.join('|')+') [a-z][a-z-]*','g');
// A group, a command, or the word "commands" after a group is fine.
const isCommandOrGroup=name=>name.endsWith(' commands')||Object.keys(commands).some(c=>c===name||c.startsWith(name+' '));
const found=[];
for(const file of roots.flatMap(files)){
  const text=readFileSync(file,'utf8');
  const code=file.endsWith('.html')
    ?[...text.matchAll(/<(pre|code)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>decode(m[2]))
    :[...text.matchAll(/```[\w-]*\n([\s\S]*?)```|`([^`\n]+)`/g)].map(m=>m[1]??m[2]);
  for(const [mention] of decode(text).matchAll(prose))if(!isCommandOrGroup(mention.slice(6)))found.push(`${file}: unknown command: ${mention}`);
  for(const block of code)for(const line of block.replace(/\\\r?\n\s*/g,' ').split('\n')){
    const bare=line.replace(/\s#.*$/,'');
    for(const m of bare.matchAll(/(?:^|[;&|(]\s*|^\s*\$\s+)\s*(?:npx\s+(?:-y\s+)?@molar\/cli(?:@[\w.]+)?|molar)\s+([^;&|]*)/g)){
      const why=problem(m[1]);
      if(why)found.push(`${file}: ${why}\n    ${bare.trim().slice(0,160)}`);
    }
  }
}
if(found.length){console.error(found.join('\n'));process.exitCode=1}
else console.log('CLI commands on pages match the published CLI.');
