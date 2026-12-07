"""Package source assets directly, without a second staging copy or installed tools."""
from pathlib import Path
import hashlib, sys, zipfile

ROOT = Path(__file__).resolve().parent
EXCLUDE = {'node_modules', '.git', '.hyperframes', '.video-runtime', '.video-assets',
           '.venv', 'venv', '__pycache__', 'delivery', 'deliverables', '工作包交付'}

def entries():
    result = []
    for path in sorted(ROOT.rglob('*')):
        rel = path.relative_to(ROOT)
        if any(part in EXCLUDE or part.startswith('.') for part in rel.parts):
            continue
        if path.suffix.lower() in {'.zip', '.pyc', '.pem', '.key', '.p12'}:
            continue
        if path.is_symlink():
            raise ValueError(f'工作包内有链接，须先审核并实体化：{rel}')
        if path.is_file() and rel.as_posix() != 'manifest.sha256':
            result.append(path)
    return result

def main():
    if len(sys.argv) != 2:
        raise ValueError('用法：python3 package-kit.py /包外目录/工作包.zip')
    output = Path(sys.argv[1]).resolve()
    if output == ROOT or ROOT in output.parents or output.suffix.lower() != '.zip':
        raise ValueError('ZIP 必须放在工作包之外')
    if output.exists():
        raise ValueError('目标已存在，未覆盖')
    sources = entries()
    manifest = ROOT / 'manifest.sha256'
    manifest.write_text(''.join(f'{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.relative_to(ROOT).as_posix()}\n' for p in sources), encoding='utf-8')
    output.parent.mkdir(parents=True, exist_ok=True)
    try:
        with zipfile.ZipFile(output, 'x', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
            for p in sources + [manifest]:
                z.write(p, (Path(ROOT.name) / p.relative_to(ROOT)).as_posix())
        with zipfile.ZipFile(output) as z:
            if z.testzip() is not None:
                raise ValueError('ZIP 完整性检查失败')
        print(f'{output}\n{output.stat().st_size} bytes; {len(sources)+1} files; integrity PASS')
    except Exception:
        if output.exists():
            output.unlink()  # Only the new archive created by this invocation.
        raise

if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        sys.exit(str(error))
