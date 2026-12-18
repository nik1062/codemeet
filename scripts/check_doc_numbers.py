"""
Verifies that key numbers in PPT_10_SLIDES_OUTLINE.md, PROJECT_ABSTRACT_2_3_PAGES.md,
and benchmark_protocol.md match docs/ppt_charts/benchmark_metrics.json.
Exits with code 1 if any expected metric string is missing or out of sync.
"""

import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
METRICS_PATH = os.path.join(ROOT, "docs", "ppt_charts", "benchmark_metrics.json")

with open(METRICS_PATH, "r", encoding="utf-8") as f:
    m = json.load(f)

ov_lr = m["overlapping_synthetic"]["logreg"]
ov_rf = m["overlapping_synthetic"]["rf"]
ov_base = m["overlapping_synthetic"]["baseline"]
ab_a = m["ablations"]["ablation_a_zero_paste_2class"]
ab_c = m["ablations"]["ablation_c_evasion"]
inj = m["injection_and_consensus"]
vp = inj["varianceProtocol"]

def pct1(val):
    return f"{val * 100:.1f}%"

REQUIRED_TOKENS = {
    os.path.join(ROOT, "docs", "PPT_10_SLIDES_OUTLINE.md"): [
        pct1(ov_base["cv_accuracy_mean"]),
        pct1(ov_lr["cv_accuracy_mean"]),
        pct1(ov_rf["cv_accuracy_mean"]),
        pct1(ov_lr["cv_slow_ai_recall_mean"]),
        pct1(ab_a["logreg_f1_mean"]),
        pct1(ab_c["evasion_delay_plus_backspaces_recall"]),
        f"{inj['overallHardenedBlockRatePct']:.1f}%",
        f"{vp['stdReductionPct']:.1f}%",
        f"{vp['singlePassStd']:.2f}",
        f"{vp['consensusK3Std']:.2f}",
    ],
    os.path.join(ROOT, "docs", "PROJECT_ABSTRACT_2_3_PAGES.md"): [
        pct1(ov_base["cv_accuracy_mean"]),
        pct1(ov_lr["cv_accuracy_mean"]),
        pct1(ov_lr["cv_slow_ai_recall_mean"]),
        pct1(ab_a["logreg_f1_mean"]),
        pct1(ab_c["evasion_delay_plus_backspaces_recall"]),
        f"{inj['overallHardenedBlockRatePct']:.1f}%",
        f"{vp['stdReductionPct']:.1f}%",
    ],
    os.path.join(ROOT, "docs", "benchmark_protocol.md"): [
        f"{vp['singlePassStd']:.2f}",
        f"{vp['consensusK3Std']:.2f}",
        f"{vp['stdReductionPct']:.1f}%",
    ],
}

failures = []
for doc_path, tokens in REQUIRED_TOKENS.items():
    with open(doc_path, "r", encoding="utf-8") as f:
        text = f.read()
    for tok in tokens:
        if tok not in text:
            failures.append(f"MISSING '{tok}' in {os.path.relpath(doc_path, ROOT)}")

if failures:
    print("DOC_NUMBER_CHECK_FAILED:")
    for err in failures:
        print(" -", err)
    sys.exit(1)

print("DOC_NUMBER_CHECK_OK: All docs match benchmark_metrics.json")
