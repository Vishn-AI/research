import unittest
from run import make_case, aggregate
import random

class Exp002Tests(unittest.TestCase):
    def test_generator_reproducible(self):
        self.assertEqual(make_case(random.Random(3), 9), make_case(random.Random(3), 9))

    def test_aggregate_reproducible(self):
        self.assertEqual(aggregate(3, 100), aggregate(3, 100))

    def test_metrics_are_bounded(self):
        result = aggregate(3, 100)
        for policy in result["metrics"].values():
            for metric in policy.values():
                self.assertGreaterEqual(metric["mean"], 0.0)
                self.assertLessEqual(metric["mean"], 1.0)

if __name__ == "__main__":
    unittest.main()
