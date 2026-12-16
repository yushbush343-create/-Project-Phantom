import itertools
import sys
from pathlib import Path
from PIL import Image, ImageOps
root = Path(sys.argv[1])
def body(i, angle):
    im = Image.open(root / f'{i:02}-sil{angle}.png').convert('L').point(lambda x: 255 if x > 100 else 0)
    assert im.getbbox(), (i, angle)
    im = ImageOps.contain(im.crop(im.getbbox()), (96, 96), Image.Resampling.NEAREST)
    norm = Image.new('L', (96, 96))
    norm.paste(im, ((96 - im.width)//2, 96-im.height))
    return {i for i, x in enumerate(norm.getdata()) if x > 0}
pairs = []
for i,j in itertools.combinations(range(10),2):
    scores = []
    for angle in [0, 1]:
        a,b = body(i, angle), body(j, angle)
        scores.append(len(a&b)/len(a|b))
    pairs.append((round(sum(scores)/2,3), i+1,j+1))
max_iou = max(pairs)
assert max_iou[0] < .90, max_iou
print(f'PASS 45 model pairs, front and side, same-size unlit silhouettes; closest pair {max_iou[1:]}, mean overlap {max_iou[0]:.1%}')
