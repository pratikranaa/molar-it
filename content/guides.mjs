import {readdirSync,readFileSync} from 'node:fs';

// Authored guides live in content/guides/*.md. Each file has a short header,
// then Markdown: `##` starts a section, `###` a subsection, plus paragraphs,
// lists, tables and fenced code. A section titled "Frequently asked questions"
// holds `###` questions; they become both the visible FAQ and the FAQPage JSON-LD.
const dir=new URL('./guides/',import.meta.url);
const AUTHOR='Pratik Rana';
const AUTHOR_URL='https://molar.it/company';
const FAQ_HEADING='Frequently asked questions';

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain=s=>String(s).replace(/`([^`]+)`/g,'$1').replace(/\*\*([^*]+)\*\*/g,'$1').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1');
const link=(text,url)=>`<a href="${url}"${/^https?:/.test(url)&&!url.startsWith('https://molar.it')?' rel="noopener"':''}>${text}</a>`;
export const inline=text=>text.split(/(`[^`]+`)/).map(part=>part.startsWith('`')&&part.endsWith('`')&&part.length>1
  ?'<code>'+esc(part.slice(1,-1))+'</code>'
  :esc(part).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g,(_,t,u)=>link(t,u))).join('');

function blocks(lines){
  const out=[];
  for(let i=0;i<lines.length;){
    const line=lines[i];
    if(!line.trim()){i++;continue}
    if(line.startsWith('```')){
      const code=[];i++;
      while(i<lines.length&&!lines[i].startsWith('```'))code.push(lines[i++]);
      i++;out.push('<pre><code>'+esc(code.join('\n'))+'</code></pre>');continue;
    }
    if(line.startsWith('### ')){out.push('<h3>'+inline(line.slice(4))+'</h3>');i++;continue}
    if(line.startsWith('|')){
      const rows=[];
      while(i<lines.length&&lines[i].startsWith('|'))rows.push(lines[i++].trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim()));
      const [head,,...body]=rows;
      out.push('<table><thead><tr>'+head.map(c=>'<th>'+inline(c)+'</th>').join('')+'</tr></thead><tbody>'+body.map(r=>'<tr>'+r.map(c=>'<td>'+inline(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table>');
      continue;
    }
    const list=line.match(/^(-|\d+\.) /);
    if(list){
      const tag=list[1]==='-'?'ul':'ol',items=[];
      while(i<lines.length&&/^(-|\d+\.) /.test(lines[i])){
        let item=lines[i++].replace(/^(-|\d+\.) /,'');
        while(i<lines.length&&/^ {2,}\S/.test(lines[i]))item+=' '+lines[i++].trim();
        items.push('<li>'+inline(item)+'</li>');
      }
      out.push(`<${tag}>${items.join('')}</${tag}>`);continue;
    }
    const para=[];
    while(i<lines.length&&lines[i].trim()&&!/^(```|### |\||(-|\d+\.) )/.test(lines[i]))para.push(lines[i++].trim());
    out.push('<p>'+inline(para.join(' '))+'</p>');
  }
  return out.join('');
}

export function parseGuide(source,file='guide'){
  const match=source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if(!match)throw new Error(file+': missing header');
  const meta={};
  for(const line of match[1].split('\n')){
    const m=line.match(/^(\w+):\s*(.*)$/);
    if(m)meta[m[1]]=m[2].trim();
  }
  for(const key of ['title','slug','description','date','category','answer'])if(!meta[key])throw new Error(file+': header needs '+key);
  const sections=match[2].split(/^## /m).slice(1).map(s=>{const [heading,...rest]=s.split('\n');return {heading:heading.trim(),lines:rest}});
  const faqs=[];
  const html=sections.map(({heading,lines})=>{
    if(heading===FAQ_HEADING){
      const text=lines.join('\n').split(/^### /m).slice(1);
      for(const item of text){const [q,...a]=item.split('\n');faqs.push({q:plain(q.trim()),a:plain(a.join(' ').replace(/\s+/g,' ').trim())})}
    }
    return '<section><h2>'+inline(heading)+'</h2>'+blocks(lines)+'</section>';
  });
  return {
    path:'/blog/'+meta.slug,title:meta.title,description:meta.description,date:meta.date,
    author:AUTHOR,authorUrl:AUTHOR_URL,category:meta.category,faqs,
    // Optional `graphic: none` leaves out the generic diagram that the article template adds under the answer.
    graphic:meta.graphic,
    // Optional cta_title, cta_body, cta_href and cta_label give the guide a next step that fits its topic.
    cta:meta.cta_title?{title:meta.cta_title,body:meta.cta_body,href:meta.cta_href,label:meta.cta_label}:undefined,
    body:'<section class="article-answer"><p>'+inline(meta.answer)+'</p></section>'+html.join(''),
  };
}

export const guides=readdirSync(dir).filter(f=>f.endsWith('.md')).sort()
  .map(f=>parseGuide(readFileSync(new URL(f,dir),'utf8'),f));
