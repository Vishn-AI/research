import unittest
from engine import generate_case, event_sourced, bitemporal, provenance_temporal, run_suite

class Experiment006Tests(unittest.TestCase):
    def test_generator_is_reproducible(self):
        self.assertEqual(generate_case(17), generate_case(17))

    def test_b3_abstains_on_unresolved_conflict(self):
        from engine import Case, Observation
        case = Case("conflict", True, (
            Observation("a", "ledger", "ledger", True, 1, 1),
            Observation("b", "bank", "bank", False, 1, 2),
        ), 4)
        self.assertIsNone(provenance_temporal(case))

    def test_correction_supersedes_prior_assertion(self):
        from engine import Case, Observation
        case = Case("correction", True, (
            Observation("a", "ledger", "ledger", False, 1, 1),
            Observation("b", "ledger", "ledger", True, 1, 3, "correction", "a"),
        ), 4)
        self.assertTrue(provenance_temporal(case))

    def test_duplicate_delivery_is_idempotent_for_deduplicating_baselines(self):
        from engine import Case, Observation
        event = Observation("a", "ledger", "ledger", True, 1, 1)
        case = Case("duplicate", True, (event, event), 4)
        clean = Case("clean", True, (event,), 4)
        self.assertEqual(event_sourced(case), event_sourced(clean))
        self.assertEqual(bitemporal(case), bitemporal(clean))
        self.assertEqual(provenance_temporal(case), provenance_temporal(clean))

    def test_suite_has_all_four_baselines(self):
        result = run_suite(range(20))
        self.assertEqual(len(result), 4)
        self.assertTrue(all("invalid_action" in row for row in result.values()))

if __name__ == "__main__":
    unittest.main()
