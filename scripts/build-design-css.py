#!/usr/bin/env python3
"""app/design.src.css 의 `숫자u` 표기를 시안(1920px) 기준 비율 값으로 바꿔 app/design.css 를 만든다.
예) 84u -> calc(84 * var(--u))   (--u = 화면 너비 / 1920)
사용: python3 scripts/build-design-css.py
"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / 'app/design.src.css').read_text()
out = re.sub(r'(?<![\w.#-])(-?\d+(?:\.\d+)?)u\b', lambda m: f'calc({m.group(1)} * var(--u))', src)
(root / 'app/design.css').write_text('/* 자동 생성 파일: scripts/build-design-css.py 로 design.src.css 에서 만듭니다. */\n' + out)
print('ok')
