import os, random, sys
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sdtemplate import make, SPECS
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'characters') + os.sep
def save(im, name):
    im.crop(im.split()[3].getbbox()).save(OUT + name + '.png')
for k in ['maru', 'bomi', 'dochi', 'yoon', 'haram', 'me', 'cp']:
    save(make(SPECS[k]), k)
random.seed(3)
coats = ['#e2455a', '#3a6fd8', '#c99a5a', '#f4f4f4', '#3f9a5a', '#8a3a5a', '#8a8a92', '#7a5ad0']
scarves = ['#ffd84a', '#ff7aa0', '#7fd3ff', '#ffffff', '#ff9f43', '#9fe0a0', '#ffd84a', '#ff7aa0']
hairs = ['#1e1a1a', '#5a3a26', '#2a1e14', '#8a5a3a', '#1e1a1a', '#3a2418', '#1e1a1a', '#6a4a30']
styles = ['long', 'beanie', 'bob', 'short', 'ponytail', 'beanie', 'long', 'pixie']
sheet = Image.new('RGBA', (8 * 60, 70), (240, 240, 240, 255))
for i in range(8):
    spec = dict(style=styles[i], hair=hairs[i], hat=random.choice(['#2a2a2a', '#d84a4a', '#3a6fd8']), top=coats[i], bottom='#2a2a33', legs=random.choice([1, 2, 3]), torso=2, scarf=scarves[i])
    im = make(spec); save(im, f'fan{i}'); sheet.paste(im, (i * 60 + 8, 70 - im.height), im)
sheet = sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST); sheet.save('fans_sd.png')
