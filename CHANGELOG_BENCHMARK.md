# CHANGELOG_BENCHMARK.md — Benchmark Rigor & Honesty Update

## Why We Changed the Benchmark
The initial synthetic benchmark produced `100.0%` accuracy and a `0`-error confusion matrix because classes had wide margins and no user-level correlation. A reviewer would rightly treat that as a classifier recovering its own data generator. We rebuilt the benchmark with overlapping class tails, per-user random effects, `8%` label ambiguity, user-grouped `GroupKFold` cross-validation, ablations (including adversarial evasion), and an 8-category prompt-injection suite.

## Old Numbers vs. New Honest Numbers

| Metric | Old (Clean Only) | New — Clean Synthetic | New — Overlapping Synthetic (Primary) |
|---|---|---|---|
| **Evaluation Split** | Random 75/25 | 5-Fold `GroupKFold` (by `user_id`) | 5-Fold `GroupKFold` (by `user_id`) + 8% ambiguity |
| **Deployed Model Shown** | Random Forest (mismatch with live LogReg) | `StandardScaler + LogisticRegression` | `StandardScaler + LogisticRegression` (consistent) |
| **5-Fold CV Accuracy** | `100.0%` (RF) | `100.0% ± 0.0%` | **`92.0% ± 1.2%`** (LogReg) · `93.2% ± 0.7%` (RF) |
| **5-Fold Macro F1** | `100.0%` (RF) | `100.0% ± 0.0%` | **`92.0% ± 1.2%`** (LogReg) · `93.1% ± 0.5%` (RF) |
| **Slow-Typed AI Recall (CV)** | `100.0%` | `100.0% ± 0.0%` | **`90.8% ± 2.3%`** (LogReg) |
| **Ablation A (2-Class No-Paste F1)** | Not measured | — | **`87.7% ± 4.0%`** (LogReg) |
| **Ablation C (Evasion Bot Recall)** | Not measured | — | `92.0%` → `97.0%` (delay spoof) → **`76.5%`** (delay + fake backspaces) |
| **Prompt-Injection Block Rate** | `100%` (aggregate claim) | — | **`87.5%`** overall across `96` attacks / `8` categories (`100%` tag/weight/override; **`58.3%`** semantic persuasion) |
| **100-Run Grader Variance** | `±8.66` → `±5.54` (`36%`) | — | `±8.99` → **`±5.25` pts (`41.6%` reduction)** |
