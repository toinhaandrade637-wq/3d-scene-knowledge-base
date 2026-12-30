"""河段体积、局部细化和串行显存口径。"""
import contextlib
import io
import unittest

from river_budget import main, particles_million


def run_cli(*args):
    with contextlib.redirect_stdout(io.StringIO()) as out:
        main(args)
    return out.getvalue()


class RiverBudgetTest(unittest.TestCase):
    def test_reference_is_formula_not_table(self):
        self.assertAlmostEqual(particles_million(20, .04), 2.5)

    def test_resolution_scales_cubically(self):
        base = particles_million(20, .04)
        self.assertAlmostEqual(particles_million(20, .02), base * 8)
        self.assertAlmostEqual(particles_million(20, .05), base * .512)

    def test_serial_does_not_add_or_subtract_overlap(self):
        for local, peak in [("1", "0.5"), ("2.5", "0.5"), ("5", "1")]:
            self.assertIn(f"较大阶段估约 {peak} GB",
                          run_cli("20", ".04", "--fine", local, ".02"))

    def test_reserve(self):
        for gpu, message in [("8", "余量约 5.5 GB"), ("2.5", "已到估算边界"),
                             ("2", "超出 0.5 GB")]:
            self.assertIn(message, run_cli("20", ".04", "--gpu-gb", gpu))

    def test_invalid_input(self):
        for args in [("0", ".04"), ("-1", ".04"), ("nan", ".04"), ("20", "inf"),
                     ("20", "1e-200"), ("20", ".04", "--fine", "21", ".02"),
                     ("20", ".04", "--fine", "2", ".04"),
                     ("20", ".04", "--gpu-gb", "nan")]:
            with self.subTest(args=args), contextlib.redirect_stderr(io.StringIO()):
                with self.assertRaises(SystemExit) as failure:
                    run_cli(*args)
                self.assertEqual(failure.exception.code, 2)


if __name__ == "__main__":
    unittest.main()
