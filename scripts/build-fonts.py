#!/usr/bin/env python3
"""SUITE 가변 폰트를 조각낸다. 화면 고정 문구에 쓰는 글자는 core.woff2(먼저 불러옴), 나머지 한글은 필요할 때만 받는 조각으로.
화면 문구를 바꿔도 다시 실행할 필요는 없다 (core에 없는 글자는 조각에서 불러온다).
준비: pip install fonttools brotli
사용: python3 scripts/build-fonts.py <SUITE-Variable.woff2> <Noto Sans KR의 Google Fonts CSS 파일>
  CSS는 같이 쓰이는 글자끼리 묶은 unicode-range 목록을 빌리는 용도: https://fonts.googleapis.com/css2?family=Noto+Sans+KR (브라우저로 저장)
"""
import pathlib, re, sys
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

root = pathlib.Path(__file__).resolve().parent.parent
out = root / 'app/fonts'
src, css = sys.argv[1:3]
NAME = 'Seowol Sans'  # OFL: 고친 폰트에는 예약된 이름(SUITE)을 쓸 수 없다
MIN = 80  # 조각 하나에 담는 최소 글자 수

def write(chars, name):
    font = TTFont(src)
    opts = Options()
    opts.layout_features = ['*']
    sub = Subsetter(opts)
    sub.populate(unicodes=chars)
    sub.subset(font)
    for r in font['name'].names:
        if r.nameID in (1, 3, 4, 6, 16, 25):
            r.string = NAME.replace(' ', '') if r.nameID in (6, 25) else NAME
    font.flavor = 'woff2'
    font.save(out / name)

def ranges(chars):
    runs = []
    for c in sorted(chars):
        if runs and c == runs[-1][1] + 1: runs[-1][1] = c
        else: runs.append([c, c])
    return ','.join(f'U+{a:X}' if a == b else f'U+{a:X}-{b:X}' for a, b in runs)

have = set(TTFont(src).getBestCmap())
text = ''.join(p.read_text() for d in ('app/[locale]', 'components', 'lib') for p in (root / d).rglob('*.ts*'))
core = have & (set(range(0x20, 0x250)) | set(range(0x2000, 0x2100)) | {ord(c) for c in text})
rest = have - core

groups, cur = [], set()
for rng in re.findall(r'unicode-range: ([^;]+);', pathlib.Path(css).read_text()):
    for part in rng.split(','):
        a, _, b = part.strip()[2:].partition('-')
        cur |= set(range(int(a, 16), int(b or a, 16) + 1)) & rest
    rest -= cur
    if len(cur) >= MIN: groups.append(cur); cur = set()
if cur | rest: groups.append(cur | rest)

for old in out.glob('*.woff2'): old.unlink()
write(core, 'core.woff2')
faces = ['/* 자동 생성: scripts/build-fonts.py */']
for i, g in enumerate(groups):
    write(g, f'{i}.woff2')
    faces.append(f"@font-face{{font-family:'{NAME}';font-weight:300 900;font-display:swap;src:url('./{i}.woff2') format('woff2');unicode-range:{ranges(g)}}}")
(out / 'fonts.css').write_text('\n'.join(faces) + '\n')
assert core | set().union(*groups) == have
print('core', len(core), '자 /', len(groups), '조각')
