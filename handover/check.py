"""Check local links, asset references and transfer budgets in the release ZIP."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
from zipfile import ZipFile
import gzip
import re

class Document(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.urls = []
        self.arrows = {}
        self.ids = set()
        self.control = None
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            assert a['id'] not in self.ids
            self.ids.add(a['id'])
        if tag == 'a' and a.get('rel') in ('prev', 'next'):
            assert a['rel'] not in self.arrows and a.get('aria-label')
            self.arrows[a['rel']] = a['href']
        if tag in ('button', 'a'):
            assert not self.control, (self.control, tag)
            self.control = tag
        if a.get('target') == '_blank':
            assert 'noopener' in a.get('rel', '')
        for key in ['href', 'src', 'poster']:
            if key in a:
                self.urls.append(a[key])
        if 'srcset' in a:
            self.urls.extend(p.strip().split()[0] for p in a['srcset'].split(','))

    def handle_endtag(self, tag):
        if self.control == tag:
            self.control = None

with ZipFile('Harry-Pape-Portfolio.zip') as z:
    names = set(z.namelist())
    assert {'index.html', '.htaccess'} <= names and z.testzip() is None
    assert not any(n.startswith(('handover/', 'Netflix/')) or n.endswith('.zip') for n in names)
    docs = {n: Document(z.read(n).decode()) for n in names if n.endswith('.html')}
    links = {n: doc.urls for n,doc in docs.items()}
    for n in names:
        if n.endswith('.css'):
            links[n] = re.findall(r'url\(["\x27]?([^"\x27)]+)', z.read(n).decode())
    for prefix in ['https://example.org/', 'https://example.org/harry/portfolio/']:
        count = 0
        for path, urls in links.items():
            for url in urls:
                dest = urljoin(prefix+path, url)
                if not dest.startswith(prefix):
                    assert url.startswith(('mailto:', 'https:')), dest
                    continue
                parsed = urlsplit(dest[len(prefix):])
                target = unquote(parsed.path)
                if target in ('projects', 'case-studies', 'experience', 'skills'):
                    target += '.html'
                elif target + 'index.html' in names:
                    target += 'index.html'
                assert target in names, (path, target)
                if parsed.fragment and not parsed.fragment.startswith('/'):
                    assert parsed.fragment in docs[target].ids, (target, parsed.fragment)
                count += 1
        print(prefix, count, 'local references resolved')
    for asset in re.findall(r"\{id:'(\w+)', title:", z.read('Picturehouse/app.js').decode()):
        assert 'Picturehouse/assets/'+asset+'-poster.webp' in names
    sizes = {n:len(z.read(n)) for n in names}
    assert {'experience.html', 'skills.html'} <= names and 'portfolio-assets/harry-pape-cv.pdf' in names
    assert z.read('portfolio-assets/harry-pape-cv.pdf') == open('portfolio-assets/harry-pape-cv.pdf','rb').read()
    assert not any('netflix' in name.lower() or '-case.html' in name for name in names)
    home = z.read('index.html').decode()
    assert 'netflix' not in home.lower()
    assert '<header' in home and 'class="skills-banner"' in home
    routes = ['./', './projects', './case-studies', './skills', './experience']
    for i, page in enumerate(['index.html', 'projects.html', 'case-studies.html', 'skills.html', 'experience.html']):
        assert docs[page].arrows == {'prev': routes[i-1], 'next': routes[(i+1) % len(routes)]}, page
        assert not any(urlsplit(url).path.endswith('.html') for url in docs[page].urls)
        if i:
            assert routes[i] in docs['index.html'].urls
            assert set(routes) <= set(docs[page].urls)
    experience = z.read('experience.html').decode()
    assert re.findall(r'<a id="[^"]+-tab" href="#([^"]+)" aria-controls="\1">([^<]+)</a>', experience) == [
        ('history', 'Professional Experience'), ('education', 'Education'),
        ('professional-development', 'Professional Development')]
    assert re.findall(r'<section id="([^"]+)" class="history career-panel">', experience) == ['history', 'education', 'professional-development']
    assert 'class="study"' not in experience and z.read('case-studies.html').count(b'class="study"') == 7
    projects = z.read('projects.html').decode()
    assert 'netflix' not in projects.lower()
    assert projects.count('class="project ') == 5
    assert './Heartstone%20Banking/?mode=test#/demo/home' in docs['projects.html'].urls
    for app in ('Picturehouse', 'Veloce', 'Altitude', 'ClearCare'):
        assert f'./{app}/' in docs['projects.html'].urls
        assert not any(n.startswith(f'{app}/tests/') for n in names)
    assert {'Veloce/assets/sera.glb','Veloce/vendor/LICENSE','Veloce/vendor/build/three.module.min.js',
            'Veloce/LICENCES.md','Altitude/CREDITS.md','Altitude/assets/wing.webp'} <= names
    assert not any(n.startswith('Veloce/assets/renders/') for n in names)
    for part in Path('Veloce/assets/parts').glob('*.glb'):
        assert part.as_posix() in names, part
    assert projects.count('class="project-open"') == projects.count('<template>') == projects.count('class="project ')
    for gallery, count in [(Path('projects.html').read_text(), 'six'), (projects, 'five')]:
        assert f'across {count} industries' in gallery
        assert gallery.count('role="tabpanel"') == gallery.count('role="tab"') == 4
        assert re.findall(r'role="tab"[^>]*>([^<]+)</button>', gallery) == ['Challenge', 'Design', 'Evaluation', 'Roadmap']
        cards = re.findall(r'<article class="project .*?</article>', gallery, re.S)
        assert len(cards) == (6 if count == 'six' else 5)
        for card in cards:
            labels = re.search(r'</h3>\s*<ul class="project-skills".*?>(.*?)</ul>\s*<p ', card, re.S)
            assert labels and len(set(re.findall(r'<li>([^<]+)</li>', labels[1]))) == 3
            if 'class="project picturehouse"' in card:
                assert re.findall(r'data-tab="([^"]+)"', card) == ['Backlog', 'A/B test', 'GA4 plan', 'Dashboard']
                assert all(f'./Picturehouse/?pricing={v}' in card for v in ('control', 'early'))
                continue
            blocks = re.findall(r'<dl>(.*?)</dl>', card, re.S)
            assert [block.count('<dt>') for block in blocks] == [3, 2, 2, 3]
            assert all(block.count('<dt>') == block.count('<dd>') for block in blocks)
    for panel_id in re.findall(r'aria-controls="([^"]+)"', projects):
        assert panel_id in docs['projects.html'].ids
    # Measure a direct visit to each route with all its lazy images and fonts.
    for route in routes:
        page = (route[2:] or 'index') + '.html'
        assets = {page}
        for path in [page] + [urlsplit(url).path[2:] for url in links[page] if url.endswith('.css')]:
            for url in links[path]:
                asset = unquote(urlsplit(urljoin(path, url)).path)
                if asset in names and asset.endswith(('.svg','.js','.css','.woff2','.png','.webp','.jpg')):
                    assets.add(asset)
        size = sum(sizes[name] for name in assets)
        print(page, 'bytes including all embedded assets', size)
        assert size < 1000000
    js_size = sum(len(gzip.compress(z.read(n))) for n in names if n.startswith('portfolio-assets/js/') and n.endswith('.js'))
    print('Portfolio JS gzip bytes', js_size)
    assert js_size < 50000
    for n in names:
        if n.startswith(('Heartstone Banking/', 'Picturehouse/', 'Altitude/', 'Veloce/', 'ClearCare/')):
            assert z.read(n) == open(n,'rb').read()
    print(len(names), 'files. App files match the originals.')
