import unittest

from run import (
    evaluate, make_case, predict_authority,
    predict_flat_majority, predict_group_balanced,
)


class EvidenceDependenceTests(unittest.TestCase):
    def test_generator_is_reproducible(self):
        import random
        self.assertEqual(
            make_case(random.Random(7), 0.8),
            make_case(random.Random(7), 0.8),
        )

    def test_generator_preserves_provenance_group_sizes(self):
        import random
        _, reports = make_case(random.Random(11), 0.5)
        sizes = [sum(item["group"] == group for item in reports) for group in range(3)]
        self.assertEqual(sizes, [6, 2, 1])

    def test_group_balanced_policy_caps_repeated_upstream_evidence(self):
        reports = [
            *[{"value": True, "group": 0, "authority": 1, "source": str(i)} for i in range(6)],
            {"value": False, "group": 1, "authority": 1, "source": "b"},
            {"value": False, "group": 2, "authority": 1, "source": "c"},
        ]
        self.assertTrue(predict_flat_majority(reports))
        self.assertFalse(predict_group_balanced(reports))

    def test_group_tie_uses_highest_authority_within_group(self):
        reports = [
            {"value": False, "group": 0, "authority": 9, "source": "a"},
            {"value": True, "group": 0, "authority": 4, "source": "b"},
            {"value": False, "group": 1, "authority": 1, "source": "c"},
            {"value": False, "group": 2, "authority": 1, "source": "d"},
        ]
        self.assertFalse(predict_group_balanced(reports))

    def test_authority_policy_selects_highest_authority(self):
        reports = [
            {"value": False, "group": 0, "authority": 5, "source": "a"},
            {"value": True, "group": 1, "authority": 9, "source": "b"},
        ]
        self.assertTrue(predict_authority(reports))

    def test_evaluation_is_reproducible_and_reports_all_policies(self):
        a = evaluate(seeds=3, cases=30, correlations=(0.0, 1.0))
        b = evaluate(seeds=3, cases=30, correlations=(0.0, 1.0))
        self.assertEqual(a, b)
        for rho in ("0.0", "1.0"):
            self.assertEqual(
                set(a["within_group_copy_probability"][rho]),
                {"flat_majority", "group_balanced", "highest_authority"},
            )

    def test_invalid_parameters_are_rejected(self):
        with self.assertRaises(ValueError):
            evaluate(seeds=0, cases=10)
        with self.assertRaises(ValueError):
            evaluate(seeds=1, cases=10, correlations=(1.1,))


if __name__ == "__main__":
    unittest.main()
