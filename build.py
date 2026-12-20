from base64 import b64encode
from pathlib import Path
import json
s=Path('art/title.svg').read_text()
def data(m,b):return 'data:image/'+m+';base64,'+b64encode(b).decode()
out=Path('game')
out.mkdir(exist_ok=True)
template=Path('src.html').read_text().replace('</style>',Path('cards.css').read_text()+Path('campaign.css').read_text()+Path('fortress.css').read_text()+Path('zoo.css').read_text()+'</style>')
html=template.replace('@title',data('svg+xml',s.encode()))
# Keep the portable file self-contained. The direct-play route loads only
# the sprite sheet and engine up front, with other artwork fetched on demand.
web=template.replace('<body>','<body data-quickplay>').replace('<section id="home">','<section id="home" hidden>')
(out/'title.svg').write_text(s)
web=web.replace('@title','title.svg')
for name in ('arenas','extra','ending','story','bg','npc','sheet'):
 a=Path('art',name+'.webp').read_bytes()
 html=html.replace('@'+name,data('webp',a))
 (out/(name+'.webp')).write_bytes(a)
 web=web.replace('@'+name,name+'.webp')
for name in ('hero','bugs','boss','slash','eclipse','fauna','gates'):
 a=Path('motion/'+name+'.webp').read_bytes()
 html=html.replace('@'+name,data('webp',a))
 (out/(name+'-120.webp')).write_bytes(a)
 web=web.replace('@'+name,name+'-120.webp')
code=Path('game.js').read_text().replace('// @motion',Path('motion/animation.js').read_text()).replace('// @cards',Path('cards.js').read_text())
for part in ['campaign','terrain','strike','fortress','audio','visuals','encounters','bestiary']:
 code=code.replace('// @'+part,Path(part+'.js').read_text())
samples={p.stem:b64encode(p.read_bytes()).decode('ascii') for p in sorted(Path('audio').glob('*.ogg'))}
assert len(samples)==15
code=code.replace('/* @soundbank */{}',json.dumps(samples,separators=(',',':')))
(out/'engine-170.js').write_text('(function(){\n'+code+'\n})();')
web=web.replace('<script>@code</script>','<script src="engine-170.js"></script>')
(out/'play.html').write_text(web)
(out/'index.html').write_text(html.replace('@code',code))
