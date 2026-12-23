#!/usr/bin/env python3
"""Fail when a link shows a line at rest: text-decoration underline, or a bottom border or
box-shadow line acting as one (a full box border does not count). Looks at every link in the
header, main and footer of every sitemap page at 1440 and 390, including children of the link
and links hidden in menus. Hover-only lines are fine.
Usage: check-link-lines.py [base_url]   (default: serves .site-dist locally)"""
import re,sys,threading,http.server,functools
from pathlib import Path
from xml.etree import ElementTree
from urllib.request import urlopen,Request
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
STAGE=ROOT/'.site-dist'
JS="""() => {
 const out=[];
 const line=(cs)=>{
  if(cs.textDecorationLine.includes('underline'))return 'underline';
  if(!cs.display.startsWith('inline'))return '';
  const bw=parseFloat(cs.borderBottomWidth)||0;
  if(bw>0&&cs.borderBottomStyle!=='none'&&cs.borderBottomStyle!=='hidden'){
   const full=['Top','Left','Right'].every(s=>(parseFloat(cs['border'+s+'Width'])||0)>0&&cs['border'+s+'Style']!=='none');
   if(!full&&cs.borderBottomColor!=='rgba(0, 0, 0, 0)')return 'border-bottom';}
  if(cs.boxShadow&&cs.boxShadow!=='none'){
   for(const part of cs.boxShadow.split(/,(?![^(]*\\))/)){
    const n=part.match(/-?[\\d.]+px/g)||[];
    if(n.length>=2&&parseFloat(n[0])===0&&parseFloat(n[1])!==0&&(n.length<3||parseFloat(n[2])<=2))return 'shadow-line';}}
  return '';};
 for(const a of document.querySelectorAll('header a[href], main a[href], footer a[href], .site-header a[href], .site-footer a[href]')){
  if(a.closest('video,noscript'))continue; // fallback text, shown only where video is unsupported
  const els=[a,...a.querySelectorAll('*')];
  for(const e of els){const l=line(getComputedStyle(e));
   if(l){const r=a.getBoundingClientRect();
    out.push({text:(a.textContent||'').trim().replace(/\\s+/g,' ').slice(0,40),cls:a.className.toString().slice(0,50),href:a.getAttribute('href'),kind:l,child:e!==a?e.tagName.toLowerCase():'',visible:r.width>0&&r.height>0&&getComputedStyle(a).visibility!=='hidden'});break;}}}
 return out;}"""
def main():
 base=sys.argv[1].rstrip('/') if len(sys.argv)>1 else None
 srv=None
 if not base:
  class Clean(http.server.SimpleHTTPRequestHandler):
   def log_message(self,*a):pass
   def translate_path(self,path):
    f=super().translate_path(path)
    if not Path(f).exists() and Path(f+'.html').exists():return f+'.html'
    return f
  h=functools.partial(Clean,directory=str(STAGE))
  srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),h);threading.Thread(target=srv.serve_forever,daemon=True).start()
  base=f'http://127.0.0.1:{srv.server_port}'
  paths=[urlp(u) for u in re.findall(r'<loc>(.*?)</loc>',(STAGE/'sitemap.xml').read_text())]
 else:
  paths=[urlp(u) for u in re.findall(r'<loc>(.*?)</loc>',urlopen(Request(base+'/sitemap.xml',headers={'User-Agent':'molar-link-check'})).read().decode())]
 found={}
 with sync_playwright() as p:
  b=p.chromium.launch()
  for w,h,mob in ((1440,900,False),(390,844,True)):
   ctx=b.new_context(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob,reduced_motion='reduce')
   ctx.add_init_script("localStorage.setItem('molar.analytics.consent.v1','denied')")
   pg=ctx.new_page()
   for path in paths:
    pg.goto(base+path,wait_until='load');pg.wait_for_timeout(150)
    for r in pg.evaluate(JS):found.setdefault((r['cls'] or r['text'],r['kind'],r['child']),[]).append((w,path,r['text'],r['visible']))
   ctx.close()
  b.close()
 if srv:srv.shutdown()
 for (cls,kind,child),items in sorted(found.items()):
  pages=sorted({i[1] for i in items})
  print(f'line at rest: .{cls} {kind}{" on child "+child if child else ""}: {len(pages)} pages, e.g. {pages[0]} "{items[0][2]}"')
 print(f'Checked {len(paths)} sitemap pages at 1440 and 390 for link lines at rest: {len(found)} kinds found.')
 sys.exit(bool(found))
def urlp(u):
 p=re.sub(r'^https?://[^/]+','',u)
 return p or '/'
main()
