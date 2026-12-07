import importlib.util,tempfile,unittest
from pathlib import Path
kit=Path(__file__).resolve().parents[1]
skill=next((kit/'skills').iterdir())
spec=importlib.util.spec_from_file_location('cache',skill/'assets/runtime/audio_cache.py')
cache=importlib.util.module_from_spec(spec);spec.loader.exec_module(cache)

class AudioCacheTest(unittest.TestCase):
    def test_reuse_requires_exact_inputs_and_outputs(self):
        with tempfile.TemporaryDirectory() as folder:
            folder=Path(folder);a=folder/'voice.mp3';b=folder/'words.json';record=folder/'cache.json'
            a.write_bytes(b'original audio');b.write_text('[1]');key=cache.signature({'text':'保留完整口播','voice':'voice-a','rate':'+15%'})
            self.assertFalse(cache.matches(record,key,[a,b]));cache.save(record,key,[a,b]);self.assertTrue(cache.matches(record,key,[a,b]))
            self.assertFalse(cache.matches(record,cache.signature({'text':'改稿'}),[a,b]))
            b.write_text('[2]');self.assertFalse(cache.matches(record,key,[a,b]));b.write_text('[1]')
            a.unlink();self.assertFalse(cache.matches(record,key,[a,b]))

if __name__=='__main__':unittest.main()
