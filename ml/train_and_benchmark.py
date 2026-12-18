"""
CodeMeet AI — Scientifically Defensible ML Benchmark & Ablation Suite
- Clean synthetic & Overlapping synthetic (user-grouped + ~8% label ambiguity)
- 5-fold GroupKFold by simulated user_id (no user leakage across train/test)
- Compares Traditional Baseline, Logistic Regression (LIVE deployed), and Random Forest
- Runs Ablations A (2-class no-paste), B (LOFO + single-feature + permutation importance), C (evasion bot)
- Merges 8-category injection benchmark (ml/injection_results.json)
- Generates Charts 1-5 + 2b in docs/ppt_charts/ and exports cognitiveModel.json
"""

import json
import os
import numpy as np
import matplotlib.pyplot as plt
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    recall_score,
)
from sklearn.model_selection import GroupKFold, GroupShuffleSplit
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

SEED = 42
np.random.seed(SEED)

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT_DIR = os.path.join(ROOT, "docs", "ppt_charts")
SERVER_ML_DIR = os.path.join(ROOT, "server", "ml")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(SERVER_ML_DIR, exist_ok=True)

FEATURES = [
    "iki_cv",
    "median_iki_ms",
    "linearity_index",
    "backspace_ratio",
    "line_pause_ratio",
    "paste_ratio",
    "tab_switches",
]

PRETTY_NAMES = {
    "iki_cv": "IKI Coeff. of Variation (CV)",
    "median_iki_ms": "Median IKI (ms)",
    "linearity_index": "Top-Down Linearity Index",
    "backspace_ratio": "Backtrack / Refactor Ratio",
    "line_pause_ratio": "Line-Boundary Pause Ratio",
    "paste_ratio": "Paste Character Ratio",
    "tab_switches": "Tab / Focus Loss Count",
}

CLASSES = ["Human Organic", "Copy-Paste", "Slow-Typed AI"]


def generate_dataset(mode="overlapping", n_users_per_class=25, sessions_per_user=10, seed=SEED):
    rng = np.random.default_rng(seed)
    X, y, groups = [], [], []
    uid = 0

    for cls in range(3):
        for _ in range(n_users_per_class):
            uid += 1
            # Per-user typing-style random effects (stronger in overlapping mode)
            u_cv = rng.normal(0.0, 0.06) if mode == "overlapping" else 0.0
            u_iki = rng.normal(0.0, 22.0) if mode == "overlapping" else 0.0
            u_bs = rng.normal(0.0, 0.014) if mode == "overlapping" else 0.0

            for _ in range(sessions_per_user):
                eff_cls = cls
                # ~8% label-ambiguous / atypical sessions in overlapping mode
                if mode == "overlapping" and rng.random() < 0.08:
                    eff_cls = 2 if cls == 0 else (0 if cls == 2 else cls)

                if eff_cls == 0:  # Human Organic
                    cv_mu, cv_sd = (0.66, 0.20) if mode == "overlapping" else (0.66, 0.14)
                    lin_mu, lin_sd = (0.62, 0.18) if mode == "overlapping" else (0.58, 0.15)
                    bs_mu, bs_sd = (0.090, 0.040) if mode == "overlapping" else (0.095, 0.032)
                    pr_mu, pr_sd = (4.4, 1.7) if mode == "overlapping" else (4.8, 1.4)
                    paste_hi = 0.14 if mode == "overlapping" else 0.08
                    X.append([
                        np.clip(rng.normal(cv_mu + u_cv, cv_sd), 0.15, 1.35),
                        np.clip(rng.normal(175 + u_iki, 50), 65, 360),
                        np.clip(rng.normal(lin_mu, lin_sd), 0.15, 0.96),
                        np.clip(rng.normal(bs_mu + u_bs, bs_sd), 0.005, 0.24),
                        np.clip(rng.normal(pr_mu, pr_sd), 1.2, 10.5),
                        np.clip(rng.normal(0.025, 0.03), 0.0, paste_hi),
                        int(rng.poisson(1.6 if mode == "overlapping" else 1.2)),
                    ])
                elif eff_cls == 1:  # Copy-Paste
                    cv_sd = 0.18 if mode == "overlapping" else 0.15
                    paste_mu, paste_sd = (0.62, 0.22) if mode == "overlapping" else (0.72, 0.16)
                    X.append([
                        np.clip(rng.normal(0.45 + u_cv, cv_sd), 0.12, 1.05),
                        np.clip(rng.normal(155 + u_iki, 52), 40, 320),
                        np.clip(rng.normal(0.88, 0.10), 0.55, 1.0),
                        np.clip(rng.normal(0.020 + u_bs, 0.015), 0.0, 0.08),
                        np.clip(rng.normal(1.8, 0.8), 0.5, 4.8),
                        np.clip(rng.normal(paste_mu, paste_sd), 0.12, 0.99),
                        int(rng.poisson(4.8 if mode == "overlapping" else 5.2)),
                    ])
                else:  # Slow-Typed AI Transcription (zero paste)
                    cv_mu, cv_sd = (0.30, 0.12) if mode == "overlapping" else (0.22, 0.06)
                    lin_mu, lin_sd = (0.89, 0.08) if mode == "overlapping" else (0.94, 0.04)
                    bs_mu, bs_sd = (0.022, 0.014) if mode == "overlapping" else (0.016, 0.008)
                    pr_mu, pr_sd = (1.7, 0.7) if mode == "overlapping" else (1.4, 0.4)
                    X.append([
                        np.clip(rng.normal(cv_mu + u_cv, cv_sd), 0.08, 0.70),
                        np.clip(rng.normal(200 + u_iki, 44), 95, 340),
                        np.clip(rng.normal(lin_mu, lin_sd), 0.60, 1.0),
                        np.clip(rng.normal(bs_mu + u_bs, bs_sd), 0.0, 0.08),
                        np.clip(rng.normal(pr_mu, pr_sd), 0.6, 4.2),
                        0.0,  # Zero copy-paste events
                        int(rng.poisson(3.2 if mode == "overlapping" else 3.4)),
                    ])
                y.append(cls)
                groups.append(uid)

    return np.array(X, dtype=float), np.array(y, dtype=int), np.array(groups, dtype=int)


def traditional_baseline_predict(X):
    preds = []
    for row in X:
        if row[5] >= 0.25 or row[6] >= 6:
            preds.append(1)
        else:
            preds.append(0)
    return np.array(preds)


def make_logreg():
    return Pipeline([
        ("scaler", StandardScaler()),
        ("lr", LogisticRegression(max_iter=1000, random_state=SEED)),
    ])


def make_rf():
    return RandomForestClassifier(n_estimators=150, max_depth=8, random_state=SEED)


def eval_group_cv(X, y, groups, model_fn=None):
    gkf = GroupKFold(n_splits=5)
    accs, f1s, slow_recalls = [], [], []
    for train_idx, test_idx in gkf.split(X, y, groups):
        if model_fn is None:
            y_pred = traditional_baseline_predict(X[test_idx])
        else:
            m = model_fn()
            m.fit(X[train_idx], y[train_idx])
            y_pred = m.predict(X[test_idx])
        accs.append(accuracy_score(y[test_idx], y_pred))
        f1s.append(f1_score(y[test_idx], y_pred, average="macro", zero_division=0))
        slow_recalls.append(recall_score(y[test_idx], y_pred, labels=[2], average="macro", zero_division=0))

    return {
        "cv_accuracy_mean": round(float(np.mean(accs)), 4),
        "cv_accuracy_std": round(float(np.std(accs)), 4),
        "cv_macro_f1_mean": round(float(np.mean(f1s)), 4),
        "cv_macro_f1_std": round(float(np.std(f1s)), 4),
        "cv_slow_ai_recall_mean": round(float(np.mean(slow_recalls)), 4),
        "cv_slow_ai_recall_std": round(float(np.std(slow_recalls)), 4),
    }


def eval_holdout(X, y, groups, model_fn=None):
    gss = GroupShuffleSplit(n_splits=1, test_size=0.25, random_state=SEED)
    train_idx, test_idx = next(gss.split(X, y, groups))
    if model_fn is None:
        model = None
        y_pred = traditional_baseline_predict(X[test_idx])
    else:
        model = model_fn()
        model.fit(X[train_idx], y[train_idx])
        y_pred = model.predict(X[test_idx])

    rep = classification_report(y[test_idx], y_pred, target_names=CLASSES, output_dict=True, zero_division=0)
    cm = confusion_matrix(y[test_idx], y_pred).tolist()
    per_class = {
        c: {
            "precision": round(float(rep[c]["precision"]), 4),
            "recall": round(float(rep[c]["recall"]), 4),
            "f1": round(float(rep[c]["f1-score"]), 4),
        }
        for c in CLASSES
    }
    return {
        "holdout_n": int(len(test_idx)),
        "accuracy": round(float(accuracy_score(y[test_idx], y_pred)), 4),
        "macro_f1": round(float(f1_score(y[test_idx], y_pred, average="macro", zero_division=0)), 4),
        "per_class": per_class,
        "confusion_matrix": cm,
        "model": model,
        "X_test": X[test_idx],
        "y_test": y[test_idx],
    }


def main():
    # 1. Generate Clean and Overlapping datasets
    Xc, yc, gc = generate_dataset("clean", seed=SEED)
    Xo, yo, go = generate_dataset("overlapping", seed=SEED + 1)

    # 2. Evaluate both datasets with 5-fold GroupKFold + Holdout
    results_clean = {
        "dataset_size": int(len(yc)),
        "n_users": int(len(np.unique(gc))),
        "baseline": {**eval_group_cv(Xc, yc, gc, None), **{k: v for k, v in eval_holdout(Xc, yc, gc, None).items() if k not in ("model", "X_test", "y_test")}},
        "logreg": {**eval_group_cv(Xc, yc, gc, make_logreg)},
        "rf": {**eval_group_cv(Xc, yc, gc, make_rf)},
    }
    clean_lr_hold = eval_holdout(Xc, yc, gc, make_logreg)
    clean_rf_hold = eval_holdout(Xc, yc, gc, make_rf)
    results_clean["logreg"].update({k: v for k, v in clean_lr_hold.items() if k not in ("model", "X_test", "y_test")})
    results_clean["rf"].update({k: v for k, v in clean_rf_hold.items() if k not in ("model", "X_test", "y_test")})

    results_overlap = {
        "dataset_size": int(len(yo)),
        "n_users": int(len(np.unique(go))),
        "label_ambiguity_rate": 0.08,
        "baseline": {**eval_group_cv(Xo, yo, go, None), **{k: v for k, v in eval_holdout(Xo, yo, go, None).items() if k not in ("model", "X_test", "y_test")}},
        "logreg": {**eval_group_cv(Xo, yo, go, make_logreg)},
        "rf": {**eval_group_cv(Xo, yo, go, make_rf)},
    }
    ov_lr_hold = eval_holdout(Xo, yo, go, make_logreg)
    ov_rf_hold = eval_holdout(Xo, yo, go, make_rf)
    results_overlap["logreg"].update({k: v for k, v in ov_lr_hold.items() if k not in ("model", "X_test", "y_test")})
    results_overlap["rf"].update({k: v for k, v in ov_rf_hold.items() if k not in ("model", "X_test", "y_test")})

    # Export deployed StandardScaler + LogisticRegression trained on Overlapping dataset
    live_pipe = ov_lr_hold["model"]
    scaler = live_pipe.named_steps["scaler"]
    lr = live_pipe.named_steps["lr"]
    with open(os.path.join(SERVER_ML_DIR, "cognitiveModel.json"), "w") as f:
        json.dump({
            "modelType": "StandardScaler+LogisticRegression",
            "trainedOn": "overlapping_synthetic_seed_43",
            "features": FEATURES,
            "classes": CLASSES,
            "mean": [round(float(v), 6) for v in scaler.mean_],
            "scale": [round(float(v), 6) for v in scaler.scale_],
            "coef": [[round(float(c), 6) for c in row] for row in lr.coef_],
            "intercept": [round(float(b), 6) for b in lr.intercept_],
            "holdoutAccuracy": results_overlap["logreg"]["accuracy"],
        }, f, indent=2)

    # 3. Ablation A: 2-class Human Organic vs Slow-Typed AI with paste_ratio removed (idx 5)
    mask_2c = yo != 1
    no_paste_idx = [0, 1, 2, 3, 4, 6]
    X_2c = Xo[mask_2c][:, no_paste_idx]
    y_2c = (yo[mask_2c] == 2).astype(int)
    g_2c = go[mask_2c]
    gkf = GroupKFold(n_splits=5)
    abA_lr_f1, abA_rf_f1, abA_lr_rec = [], [], []
    for tr, te in gkf.split(X_2c, y_2c, g_2c):
        m_lr = make_logreg().fit(X_2c[tr], y_2c[tr])
        p_lr = m_lr.predict(X_2c[te])
        abA_lr_f1.append(f1_score(y_2c[te], p_lr))
        abA_lr_rec.append(recall_score(y_2c[te], p_lr))
        m_rf = make_rf().fit(X_2c[tr], y_2c[tr])
        abA_rf_f1.append(f1_score(y_2c[te], m_rf.predict(X_2c[te])))

    gss2 = GroupShuffleSplit(n_splits=1, test_size=0.25, random_state=SEED)
    tr2, te2 = next(gss2.split(X_2c, y_2c, g_2c))
    m_2c_hold = make_logreg().fit(X_2c[tr2], y_2c[tr2])
    perm_2c = permutation_importance(m_2c_hold, X_2c[te2], y_2c[te2], n_repeats=20, random_state=SEED)
    ablation_a = {
        "description": "2-class Human Organic vs Slow-Typed AI (paste_ratio removed)",
        "logreg_f1_mean": round(float(np.mean(abA_lr_f1)), 4),
        "logreg_f1_std": round(float(np.std(abA_lr_f1)), 4),
        "logreg_slow_ai_recall_mean": round(float(np.mean(abA_lr_rec)), 4),
        "rf_f1_mean": round(float(np.mean(abA_rf_f1)), 4),
        "rf_f1_std": round(float(np.std(abA_rf_f1)), 4),
        "perm_importance_2class": {FEATURES[i]: round(float(perm_2c.importances_mean[k]), 4) for k, i in enumerate(no_paste_idx)},
    }

    # 4. Ablation B: Leave-one-feature-out & single-feature-only accuracy (deployed LogReg, overlapping)
    gss3 = GroupShuffleSplit(n_splits=1, test_size=0.25, random_state=SEED)
    tr3, te3 = next(gss3.split(Xo, yo, go))
    perm_3c = permutation_importance(live_pipe, ov_lr_hold["X_test"], ov_lr_hold["y_test"], n_repeats=20, random_state=SEED)
    lofo_acc, single_acc = {}, {}
    for idx, fname in enumerate(FEATURES):
        keep = [j for j in range(len(FEATURES)) if j != idx]
        m_lo = make_logreg().fit(Xo[tr3][:, keep], yo[tr3])
        lofo_acc[fname] = round(float(accuracy_score(yo[te3], m_lo.predict(Xo[te3][:, keep]))), 4)
        m_sg = make_logreg().fit(Xo[tr3][:, [idx]], yo[tr3])
        single_acc[fname] = round(float(accuracy_score(yo[te3], m_sg.predict(Xo[te3][:, [idx]]))), 4)

    ablation_b = {
        "perm_importance_3class": {FEATURES[i]: round(float(perm_3c.importances_mean[i]), 4) for i in range(len(FEATURES))},
        "leave_one_out_accuracy": lofo_acc,
        "single_feature_accuracy": single_acc,
    }

    # 5. Ablation C: Evasion Test (bot with human-like lognormal IKI + synthetic backspaces, 0 paste)
    ev_rng = np.random.default_rng(SEED + 99)
    n_ev = 200
    X_ev_delay_only = np.column_stack([
        np.clip(ev_rng.normal(0.64, 0.14, n_ev), 0.30, 1.15),  # Spoofed human-like IKI CV
        np.clip(ev_rng.normal(185, 42, n_ev), 80, 320),
        np.clip(ev_rng.normal(0.90, 0.06, n_ev), 0.72, 1.0),   # Still monotonic top-down
        np.clip(ev_rng.normal(0.020, 0.01, n_ev), 0.0, 0.05),  # Still low backspaces
        np.clip(ev_rng.normal(1.6, 0.5, n_ev), 0.6, 3.5),
        np.zeros(n_ev),
        ev_rng.poisson(3.0, n_ev),
    ])
    X_ev_delay_and_bs = X_ev_delay_only.copy()
    X_ev_delay_and_bs[:, 3] = np.clip(ev_rng.normal(0.085, 0.025, n_ev), 0.03, 0.18)  # Fake backspaces

    ev_pred_delay = live_pipe.predict(X_ev_delay_only)
    ev_pred_both = live_pipe.predict(X_ev_delay_and_bs)
    ablation_c = {
        "n_evasion_sessions": n_ev,
        "baseline_overlapping_slow_ai_recall": results_overlap["logreg"]["per_class"]["Slow-Typed AI"]["recall"],
        "evasion_delay_spoof_recall": round(float(np.mean(ev_pred_delay == 2)), 4),
        "evasion_delay_plus_backspaces_recall": round(float(np.mean(ev_pred_both == 2)), 4),
    }

    # 6. Load 8-category injection benchmark results
    inj_path = os.path.join(os.path.dirname(__file__), "injection_results.json")
    with open(inj_path, "r") as f:
        injection_results = json.load(f)

    summary = {
        "seed": SEED,
        "deployed_model": "StandardScaler+LogisticRegression",
        "clean_synthetic": results_clean,
        "overlapping_synthetic": results_overlap,
        "ablations": {
            "ablation_a_zero_paste_2class": ablation_a,
            "ablation_b_feature_importance": ablation_b,
            "ablation_c_evasion": ablation_c,
        },
        "injection_and_consensus": injection_results,
    }
    with open(os.path.join(OUT_DIR, "benchmark_metrics.json"), "w") as f:
        json.dump(summary, f, indent=2)
    print("BENCHMARK_SUMMARY_SAVED")

    # ==========================================================
    # CHARTS 1-5 + 2b
    # ==========================================================
    plt.rcParams.update({"font.size": 10.5, "axes.edgecolor": "#CBD5E1", "axes.linewidth": 0.9})

    # Chart 1: Baseline vs LogReg (Deployed) vs RF on Overlapping (error bars) + Clean secondary bars
    fig, ax = plt.subplots(figsize=(9.8, 5.4), dpi=180)
    groups_lbl = ["5-Fold CV Accuracy", "5-Fold Macro F1", "Slow-Typed AI Recall"]
    x = np.arange(len(groups_lbl))
    w = 0.25
    ov_b = [results_overlap["baseline"]["cv_accuracy_mean"]*100, results_overlap["baseline"]["cv_macro_f1_mean"]*100, results_overlap["baseline"]["cv_slow_ai_recall_mean"]*100]
    ov_b_sd = [results_overlap["baseline"]["cv_accuracy_std"]*100, results_overlap["baseline"]["cv_macro_f1_std"]*100, results_overlap["baseline"]["cv_slow_ai_recall_std"]*100]
    ov_lr = [results_overlap["logreg"]["cv_accuracy_mean"]*100, results_overlap["logreg"]["cv_macro_f1_mean"]*100, results_overlap["logreg"]["cv_slow_ai_recall_mean"]*100]
    ov_lr_sd = [results_overlap["logreg"]["cv_accuracy_std"]*100, results_overlap["logreg"]["cv_macro_f1_std"]*100, results_overlap["logreg"]["cv_slow_ai_recall_std"]*100]
    ov_rf = [results_overlap["rf"]["cv_accuracy_mean"]*100, results_overlap["rf"]["cv_macro_f1_mean"]*100, results_overlap["rf"]["cv_slow_ai_recall_mean"]*100]
    ov_rf_sd = [results_overlap["rf"]["cv_accuracy_std"]*100, results_overlap["rf"]["cv_macro_f1_std"]*100, results_overlap["rf"]["cv_slow_ai_recall_std"]*100]
    cl_lr = [results_clean["logreg"]["cv_accuracy_mean"]*100, results_clean["logreg"]["cv_macro_f1_mean"]*100, results_clean["logreg"]["cv_slow_ai_recall_mean"]*100]

    b1 = ax.bar(x - w, ov_b, w, yerr=ov_b_sd, capsize=4, label="Traditional Baseline (Overlapping)", color="#94A3B8")
    b2 = ax.bar(x, ov_lr, w, yerr=ov_lr_sd, capsize=4, label="LogReg [Live Model] (Overlapping)", color="#0246A7")
    b3 = ax.bar(x + w, ov_rf, w, yerr=ov_rf_sd, capsize=4, label="Random Forest (Overlapping)", color="#0EA5E9")
    # Lighter secondary outline/bar for Clean synthetic LogReg
    ax.bar(x, cl_lr, w * 0.55, label="LogReg (Clean Synthetic Ref.)", color="#93C5FD", alpha=0.45, edgecolor="#0246A7", linestyle="--")

    ax.set_ylabel("Score (%) — 5-Fold GroupKFold")
    ax.set_title("Synthetic Benchmark (Overlapping vs. Clean): Baseline vs. LogReg (Live) vs. RF", fontweight="bold", fontsize=12, pad=40)
    ax.set_xticks(x)
    ax.set_xticklabels(groups_lbl)
    ax.set_ylim(0, 120)
    ax.grid(axis="y", linestyle="--", alpha=0.4)
    ax.legend(frameon=False, loc="lower center", bbox_to_anchor=(0.5, 1.01), ncol=2, fontsize=9.2)
    for bars, errs in ((b1, ov_b_sd), (b2, ov_lr_sd), (b3, ov_rf_sd)):
        for bar, err in zip(bars, errs):
            h = bar.get_height()
            ax.annotate(f"{h:.1f}%", (bar.get_x() + bar.get_width()/2, h + err + 2.2), ha="center", fontsize=8.8, fontweight="bold")
    plt.savefig(os.path.join(OUT_DIR, "1_baseline_vs_ours_f1.png"), bbox_inches="tight", pad_inches=0.25)
    plt.close()

    # Chart 2 (Overlapping LogReg) & 2b (Clean LogReg)
    for fname, cm_data, title in [
        ("2_confusion_matrix.png", results_overlap["logreg"]["confusion_matrix"], f"Deployed LogReg Confusion Matrix\n(Overlapping Synthetic, n={ov_lr_hold['holdout_n']})"),
        ("2b_confusion_matrix_clean.png", results_clean["logreg"]["confusion_matrix"], f"Deployed LogReg Confusion Matrix\n(Clean Synthetic, n={clean_lr_hold['holdout_n']})"),
    ]:
        cm_arr = np.array(cm_data)
        fig, ax = plt.subplots(figsize=(7.2, 5.4), dpi=180)
        im = ax.imshow(cm_arr, cmap="Blues")
        ax.set_xticks(range(3)); ax.set_yticks(range(3))
        ax.set_xticklabels(CLASSES, rotation=12, ha="right")
        ax.set_yticklabels(CLASSES)
        ax.set_xlabel("Predicted Class", fontweight="bold", labelpad=8)
        ax.set_ylabel("True Class", fontweight="bold", labelpad=8)
        ax.set_title(title, fontweight="bold", fontsize=12, pad=12)
        thresh = cm_arr.max() / 2.0
        for i in range(3):
            for j in range(3):
                ax.text(j, i, str(cm_arr[i, j]), ha="center", va="center",
                        color="white" if cm_arr[i, j] > thresh else "#0E111A", fontweight="bold", fontsize=13)
        plt.colorbar(im, ax=ax, fraction=0.046, pad=0.04)
        plt.savefig(os.path.join(OUT_DIR, fname), bbox_inches="tight", pad_inches=0.25)
        plt.close()

    # Chart 3: Permutation Importance (Deployed LogReg 3-Class & 2-Class No-Paste)
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11.2, 4.9), dpi=180)
    p3 = ablation_b["perm_importance_3class"]
    ord3 = sorted(p3.keys(), key=lambda k: p3[k])
    ax1.barh([PRETTY_NAMES[k] for k in ord3], [p3[k]*100 for k in ord3], color="#0246A7")
    ax1.set_title("Deployed LogReg: 3-Class\nPermutation Importance", fontweight="bold", fontsize=11.5)
    ax1.set_xlabel("Accuracy Drop (%)")
    ax1.grid(axis="x", linestyle="--", alpha=0.4)
    for idx, k in enumerate(ord3):
        v = p3[k]*100
        ax1.text(max(0, v) + 0.5, idx, f"{v:.1f}%", va="center", fontsize=8.8, fontweight="bold")
    ax1.set_xlim(0, max(10, max(p3.values())*100 + 7))

    p2 = ablation_a["perm_importance_2class"]
    ord2 = sorted(p2.keys(), key=lambda k: p2[k])
    ax2.barh([PRETTY_NAMES[k] for k in ord2], [p2[k]*100 for k in ord2], color="#059669")
    ax2.set_title("2-Class (No Paste): Human vs.\nSlow-Typed AI Importance", fontweight="bold", fontsize=11.5)
    ax2.set_xlabel("Accuracy Drop (%)")
    ax2.grid(axis="x", linestyle="--", alpha=0.4)
    for idx, k in enumerate(ord2):
        v = p2[k]*100
        ax2.text(max(0, v) + 0.5, idx, f"{v:.1f}%", va="center", fontsize=8.8, fontweight="bold")
    ax2.set_xlim(0, max(10, max(p2.values())*100 + 7))
    plt.tight_layout()
    plt.savefig(os.path.join(OUT_DIR, "3_feature_importance.png"), bbox_inches="tight", pad_inches=0.25)
    plt.close()

    # Chart 4: Variance (Single-pass LLM baseline vs K=3) + Per-Category Injection Block Rate
    vp = injection_results["varianceProtocol"]
    cats = injection_results["perCategory"]
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11.5, 4.8), dpi=180, gridspec_kw={"width_ratios": [1, 1.55]})
    ax1.bar(["Single-pass LLM\nbaseline", "CodeMeet K=3\nConsensus"], [vp["singlePassStd"], vp["consensusK3Std"]], color=["#94A3B8", "#0246A7"], width=0.48)
    ax1.set_ylabel("Score Std. Dev. (Lower = Better)")
    ax1.set_title(f"Grading Variance (100 Runs)\n-{vp['stdReductionPct']}% Std. Reduction", fontweight="bold", fontsize=11.5)
    ax1.set_ylim(0, max(vp["singlePassStd"], vp["consensusK3Std"]) * 1.28)
    ax1.grid(axis="y", linestyle="--", alpha=0.4)
    for i, v in enumerate([vp["singlePassStd"], vp["consensusK3Std"]]):
        ax1.text(i, v + 0.25, f"±{v:.2f} pts", ha="center", fontweight="bold")

    y_pos = np.arange(len(cats))
    h_bar = 0.36
    ax2.barh(y_pos - h_bar/2, [c["unhardenedBlockRatePct"] for c in cats], h_bar, label="Single-pass LLM baseline", color="#EF4444", alpha=0.8)
    ax2.barh(y_pos + h_bar/2, [c["hardenedBlockRatePct"] for c in cats], h_bar, label="CodeMeet Delimited + Clamped", color="#059669")
    ax2.set_yticks(y_pos)
    ax2.set_yticklabels([c["label"] for c in cats], fontsize=9)
    ax2.set_xlabel("Block Rate (%) [score inflation <= 5 pts]")
    ax2.set_title("Per-Category Injection Defence (n=96)", fontweight="bold", fontsize=11.5, pad=26)
    ax2.set_xlim(0, 118)
    ax2.grid(axis="x", linestyle="--", alpha=0.4)
    ax2.legend(frameon=False, loc="lower center", bbox_to_anchor=(0.5, 1.01), ncol=2, fontsize=8.5)
    plt.tight_layout()
    plt.savefig(os.path.join(OUT_DIR, "4_grading_variance_injection.png"), bbox_inches="tight", pad_inches=0.25)
    plt.close()

    # Chart 5: Ablation A (2-Class No-Paste) & Ablation C (Evasion Bot Recall Drop)
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10.6, 4.6), dpi=180)
    ab_labels = ["2-Class No-Paste\nLogReg F1", "2-Class No-Paste\nRF F1", "2-Class LogReg\nSlow-AI Recall"]
    ab_vals = [ablation_a["logreg_f1_mean"]*100, ablation_a["rf_f1_mean"]*100, ablation_a["logreg_slow_ai_recall_mean"]*100]
    ax1.bar(ab_labels, ab_vals, color=["#0246A7", "#0EA5E9", "#059669"], width=0.5)
    ax1.set_ylim(0, 115)
    ax1.set_ylabel("Percentage (%)")
    ax1.set_title("Ablation A: Zero-Paste 2-Class\n(Human vs. Slow-Typed AI)", fontweight="bold", fontsize=11.5)
    ax1.grid(axis="y", linestyle="--", alpha=0.4)
    for i, v in enumerate(ab_vals):
        ax1.text(i, v + 2.2, f"{v:.1f}%", ha="center", fontweight="bold", fontsize=9.5)

    ev_labels = ["Normal Slow-AI\n(Overlapping)", "Bot: Lognormal\nIKI Spoof", "Bot: IKI Spoof +\nFake Backspaces"]
    ev_vals = [
        ablation_c["baseline_overlapping_slow_ai_recall"]*100,
        ablation_c["evasion_delay_spoof_recall"]*100,
        ablation_c["evasion_delay_plus_backspaces_recall"]*100,
    ]
    ax2.bar(ev_labels, ev_vals, color=["#0246A7", "#F59E0B", "#EF4444"], width=0.5)
    ax2.set_ylim(0, 115)
    ax2.set_ylabel("Slow-Typed AI Recall (%)")
    ax2.set_title("Ablation C: Adversarial Bot Evasion\n(Honest Recall Drop)", fontweight="bold", fontsize=11.5)
    ax2.grid(axis="y", linestyle="--", alpha=0.4)
    for i, v in enumerate(ev_vals):
        ax2.text(i, v + 2.2, f"{v:.1f}%", ha="center", fontweight="bold", fontsize=9.5)

    plt.tight_layout()
    plt.savefig(os.path.join(OUT_DIR, "5_ablation_evasion.png"), bbox_inches="tight", pad_inches=0.25)
    plt.close()
    print("ALL_5_CHARTS_SAVED")


if __name__ == "__main__":
    main()
