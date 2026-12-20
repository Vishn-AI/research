import unittest
import random
from run import evaluate, generate_case, ndcg_at_k, precision_at_k, run_seed

class ExperimentTests(unittest.TestCase):
    def test_generator_is_reproducible(self):
        self.assertEqual(generate_case(random.Random(7), "initial"),
                         generate_case(random.Random(7), "initial"))

    def test_perfect_ranking_has_unit_ndcg(self):
        self.assertAlmostEqual(ndcg_at_k([(0.9, 1), (0.8, 1), (0.1, 0)]), 1.0)

    def test_precision_at_k(self):
        self.assertAlmostEqual(precision_at_k([(0.9, 1), (0.8, 0), (0.7, 1)], 2), 0.5)

    def test_metrics_are_bounded(self):
        result = evaluate([0.5, 0.2, 0.1, 0.2],
                          [((1, 0, 0, 0), 1), ((0, 1, 0, 0), 0)])
        self.assertTrue(all(0 <= value <= 1 for value in result.values()))

    def test_seed_reproducibility(self):
        self.assertEqual(run_seed(11, 80, 0.1), run_seed(11, 80, 0.1))

if __name__ == "__main__":
    unittest.main()
