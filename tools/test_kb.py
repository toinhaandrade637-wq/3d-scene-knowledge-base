"""Regression tests for record eligibility and duplicate visual evidence."""
from datetime import date, timedelta
import unittest

import kb
from verify_lihua import identical_pairs


class KnowledgeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.items = kb.read_json(kb.METHODS)
        cls.sample = dict(id="T001", topic="材质", name="同机位", scope="静物",
                          test="保持光向，改变粗糙度", trigger="材质或驱动变化",
                          source="lab/README.md", status="采用", evidence="工程建议",
                          reviewed="2026-12-24", review_on="2027-01-07")

    def test_index(self):
        self.assertEqual(kb.render(kb.validate(self.items)), kb.INDEX.read_text(encoding="utf-8"))

    def test_duplicate(self):
        with self.assertRaisesRegex(ValueError, "编号重复"):
            kb.validate([self.sample, self.sample.copy()])

    def test_cycle_and_missing_replacement(self):
        old = dict(self.sample, status="已替换", replacement="T002")
        with self.assertRaisesRegex(ValueError, "缺少替代项"):
            kb.validate([old])
        with self.assertRaisesRegex(ValueError, "替代链循环"):
            kb.validate([old, dict(old, id="T002", replacement="T001")])
        kb.validate([old, dict(self.sample, id="T002")])

    def test_cannot_promote_lead_without_evidence(self):
        with self.assertRaisesRegex(ValueError, "仅有公开线索"):
            kb.validate([dict(self.sample, evidence="公开线索")])

    def test_review_boundary_and_history(self):
        due = date.fromisoformat(self.sample["review_on"])
        self.assertEqual(kb.status(self.sample, due - timedelta(days=1)), "采用")
        self.assertEqual(kb.status(self.sample, due), "到期待查")
        for state in ("待复核", "已替换"):
            self.assertEqual(kb.status(dict(self.sample, status=state), due), state)

    def test_door_comparisons(self):
        photos = {"a.webp":"X", "a-open.webp":"X", "a-closed.webp":"Y",
                  "b.webp":"Q", "b-closed.webp":"Q", "orphan-open.webp":"X"}
        self.assertEqual(identical_pairs(photos), [("a.webp","a-open.webp"),("b.webp","b-closed.webp")])


if __name__ == "__main__":
    unittest.main()
