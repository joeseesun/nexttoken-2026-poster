"""[INPUT]: 两个渠道按相同编号命名的 PNG。
[OUTPUT]: 为每组 26 张原图创建 UTF-8 文件名的 ZIP。
[POS]: 静态站发布前打包，页面直接下载文件。
[PROTOCOL]: Update this header on change, then check AGENTS.md
"""
from pathlib import Path
from zipfile import ZipFile

root = Path(__file__).resolve().parent / 'public'
out = root / 'packs'
out.mkdir(exist_ok=True)
for channel in ['xiaoyuzhou', 'site']:
    files = sorted((root / channel).glob('*.png'))
    if [path.name[:2] for path in files] != [f'{n:02}' for n in range(1, 27)]:
        raise ValueError(f'{channel} 的海报编号不完整')
    target = out / f'NextToken-2026-{channel}.zip'
    with ZipFile(target, 'w') as archive:
        for path in files:
            archive.write(path, path.name)
    with ZipFile(target) as archive:
        if archive.testzip() or archive.namelist() != [p.name for p in files]:
            raise ValueError(f'{target} 未通过校验')
