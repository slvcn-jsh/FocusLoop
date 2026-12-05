"""Copy only reviewed, synthetic native captures. Preserve originals and test labels."""
from pathlib import Path
from PIL import Image
import hashlib
import json

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'docs/qa/evidence/native-ui'
DEST = ROOT / 'showcase/assets'
CAPTURES = {'compact-home.png': 'native-home.webp', 'compact-active.png': 'native-active.webp', 'unfolded-home.png': 'native-expanded.webp'}

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def main():
    DEST.mkdir(parents=True, exist_ok=True)
    records = []
    for original, output in CAPTURES.items():
        source, target = SOURCE / original, DEST / output
        with Image.open(source) as image:
            image.thumbnail((1000, 1600), Image.Resampling.LANCZOS)
            image.convert('RGB').save(target, 'WEBP', quality=88, method=6)
            width, height = image.size
        records.append({'source': str(source.relative_to(ROOT)).replace('\\', '/'), 'output': f'assets/{output}', 'width': width, 'height': height, 'sourceSha256': sha(source), 'outputSha256': sha(target), 'sourceKind': 'Native Compose synthetic test capture; original banner preserved'})
    milestone = json.loads((ROOT / 'showcase/milestone.json').read_text(encoding='utf-8'))
    (DEST / 'provenance.json').write_text(json.dumps({'sourceCommit': milestone['sourceCommit'], 'captures': records, 'loopSvg': 'Original geometric SVG authored for this showcase; no external asset pack.'}, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(records, indent=2))

if __name__ == '__main__':
    main()
