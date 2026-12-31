"""只核对 R02 存档及解析几何，不执行外部场景。直接运行本文件可重算表格。"""
from collections import defaultdict
import json
from math import isfinite, sqrt
from pathlib import Path
from statistics import median
import unittest

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'records/R02-camera-batches.jsonl'
meta, *results = map(json.loads, DATA.read_text(encoding='utf-8').splitlines())
groups = defaultdict(list)
for row in results:
    groups[row['order'], row['method']].append(row)


class CameraBatchTest(unittest.TestCase):
    def test_two_filters(self):
        manifest = json.loads((ROOT / 'cases/lihua-v77/evidence/checksums.json').read_text())
        self.assertEqual(meta['sha'], manifest['inputs']['src/walking.js'])
        cases = meta['cases']
        self.assertEqual(len(cases), 6)
        self.assertEqual({(c['n'], c['swap'], c['d'][1]) for c in cases},
                         {(n, swap, sign) for n, swap in ((1, False), (25, False), (25, True))
                          for sign in (-1, 1)})
        for c in cases:
            dy = c['dy']
            stop = c['d'][1] * (1.25 - .112*sqrt(17))
            for name in ('all', 'wide0', 'wide8', 'wide24', 'wide96'):
                self.assertAlmostEqual(dy[name], stop, places=10)
            for name in ('object', 'block96'):
                self.assertAlmostEqual(dy[name], c['d'][1] if c['n'] == 1 else stop)
            for name in ('block8', 'v77'):
                self.assertAlmostEqual(dy[name], stop if c['swap'] else c['d'][1])

    def test_samples_and_storage(self):
        self.assertEqual(set(groups), {(o, m) for o in ('rows', 'mixed')
                                       for m in ('0', '8', '24', '96', 'tile24')})
        for (_, method), runs in groups.items():
            self.assertEqual(len(runs), 3)
            size = 24 if method == 'tile24' else int(method)
            faces = 84 * 64 * 2
            expected = 48 * (faces // size) if size else 0
            if method == 'tile24':
                expected += faces * 3 * 4
            for r in runs:
                self.assertEqual((r['faces'], r['queries'], r['indexBytes']), (faces, 192, expected))
                self.assertTrue(r['peakKiB'] >= r['beforeKiB'] > 0)
                self.assertTrue(0 <= r['buildMs'] < float('inf'))
                for view in ('normal', 'oblique'):
                    d = r[view]
                    self.assertEqual(d['hits'], 168)
                    self.assertTrue(0 <= d['maxErrorM'] <= 1e-9)
                    self.assertEqual(len(d['ms']), 13)
                    self.assertTrue(all(isfinite(t) and t > 0 for t in d['ms']))
                    self.assertEqual(d['tested'], runs[0][view]['tested'])
                    self.assertTrue(0 < d['tested'] <= faces * 192)
                    if not size:
                        self.assertEqual(d['tested'], faces * 192)


if __name__ == '__main__':
    if not unittest.main(exit=False).result.wasSuccessful():
        raise SystemExit(1)
    for (order, method), runs in groups.items():
        fields = [order, method]
        for view in ('normal', 'oblique'):
            times = [median(r[view]['ms'][4:]) for r in runs]
            fields.append(f"{runs[0][view]['tested']:,} / {median(times):.2f}")
        fields.extend([f"{median(r['buildMs'] for r in runs):.2f}", str(runs[0]['indexBytes']),
                       str(max(r['peakKiB'] for r in runs))])
        print('| ' + ' | '.join(fields) + ' |')
