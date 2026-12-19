"""[INPUT]: index.html 列出的原图路径与双渠道 PNG。
[OUTPUT]: 为每组原图创建 UTF-8 文件名的 ZIP。
[POS]: 静态站发布前打包，页面直接下载文件。
[PROTOCOL]: Update this header on change, then check AGENTS.md
"""
import re
from pathlib import Path
from zipfile import ZipFile

root = Path(__file__).resolve().parent / 'public'
out = root / 'packs'
out.mkdir(exist_ok=True)
page = (root / 'index.html').read_text(encoding='utf-8')
expected = sorted(re.findall(r'class="preview" href="xiaoyuzhou/([^"]+\.png)"', page))
if not expected or [name[:3] for name in expected] != [f'{n:02}-' for n in range(1, len(expected) + 1)]:
    raise ValueError('画廊编号不连续或重复')
for channel in ['xiaoyuzhou', 'site']:
    files = sorted((root / channel).glob('*.png'))
    if [path.name for path in files] != expected:
        raise ValueError(f'{channel} 的海报文件与画廊不一致')
    target = out / f'NextToken-2026-{channel}.zip'
    with ZipFile(target, 'w') as archive:
        for path in files:
            archive.write(path, path.name)
    with ZipFile(target) as archive:
        if archive.testzip() or archive.namelist() != [p.name for p in files]:
            raise ValueError(f'{target} 未通过校验')
