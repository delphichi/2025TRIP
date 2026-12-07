"""Content-based reuse only; missing, changed or damaged outputs always miss."""
import hashlib,json
from pathlib import Path

def digest(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()

def signature(value):
    return hashlib.sha256(json.dumps(value,ensure_ascii=False,sort_keys=True).encode()).hexdigest()

def matches(record,key,outputs):
    try:
        data=json.loads(Path(record).read_text())
        return data['key']==key and data['outputs']=={Path(p).name:digest(p) for p in outputs}
    except (OSError,ValueError,KeyError):
        return False

def save(record,key,outputs):
    record=Path(record);temp=record.with_suffix('.part')
    temp.write_text(json.dumps({'key':key,'outputs':{Path(p).name:digest(p) for p in outputs}},indent=2))
    temp.replace(record)
