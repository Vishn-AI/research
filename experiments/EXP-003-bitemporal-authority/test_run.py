import unittest
from run import authority_only, bitemporal_authority, cases, evaluate


class BitemporalProjectionTests(unittest.TestCase):
    def test_expired_authoritative_fact_is_excluded(self):
        case = cases()[0]
        self.assertTrue(authority_only(case).value)
        self.assertFalse(bitemporal_authority(case).value)
        self.assertFalse(case.expected)

    def test_knowledge_time_controls_retroactive_correction_visibility(self):
        before, after = cases()[1], cases()[2]
        self.assertTrue(bitemporal_authority(before).value)
        self.assertFalse(bitemporal_authority(after).value)

    def test_future_effective_fact_does_not_apply_early(self):
        case = cases()[3]
        self.assertFalse(bitemporal_authority(case).value)

    def test_transaction_time_retraction(self):
        before, after = cases()[4], cases()[5]
        self.assertTrue(bitemporal_authority(before).value)
        self.assertFalse(bitemporal_authority(after).value)

    def test_suite_is_deterministic_and_complete(self):
        first, second = evaluate(), evaluate()
        self.assertEqual(first, second)
        self.assertEqual(first["summary"]["latest_arrival"]["correct"], 5)
        self.assertEqual(first["summary"]["authority_only"]["correct"], 4)
        self.assertEqual(first["summary"]["bitemporal_authority"]["correct"], 6)


if __name__ == "__main__":
    unittest.main()
