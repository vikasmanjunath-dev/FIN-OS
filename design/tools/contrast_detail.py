import sys, pathlib, collections
exec(pathlib.Path(__file__).with_name('audit_pages.py').read_text().split('base, out =')[0])
from playwright.sync_api import sync_playwright
base = serve('.'); AXE = pathlib.Path('node_modules/axe-core/axe.min.js').read_text()
seen = collections.OrderedDict()
with sync_playwright() as p:
    b = p.chromium.launch()
    for theme in ('light', 'dark'):
        ctx = b.new_context(color_scheme=theme, service_workers='block')
        ctx.add_init_script(f"try{{localStorage.setItem('finos-theme','{theme}');localStorage.setItem('theme','{theme}')}}catch(e){{}}")
        ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) or any(h in r.request.url for h in ('cdn.tailwindcss.com','cdnjs.cloudflare.com','cdn.jsdelivr.net','fonts.g')) else r.abort())
        for page in sys.argv[1:]:
            pg = ctx.new_page(); pg.set_viewport_size({'width':int(__import__('os').environ.get('W','390')),'height':900}); pg.goto(f'{base}/html/{page}.html', wait_until='domcontentloaded'); pg.wait_for_timeout(900)
            pg.add_script_tag(content=AXE)
            for n in pg.evaluate("""async()=>(await axe.run(document,{runOnly:['color-contrast']})).violations.flatMap(v=>v.nodes.map(n=>({t:n.target.join(' '),d:n.any[0].data,h:n.html.slice(0,90)})))"""):
                d = n['d']; k = (page, theme, d.get('fgColor'), d.get('bgColor'))
                seen.setdefault(k, (d.get('contrastRatio'), n['t'][:45], n['h']))
            pg.close()
        ctx.close()
for k, v in seen.items(): print(*k, *v, sep=' | ')
