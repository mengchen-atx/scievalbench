# SciEvalBench — Experimental Diagnosis Benchmark

Static interactive project website for **SciEvalBench** (*Can agents tell a failed experiment from a true negative?*).

- **Live Demo (GCS)**: https://storage.googleapis.com/mengchen-scibench-demo/index.html
- **GitHub Pages**: https://mengchen-atx.github.io/scievalbench/

## Page Structure

1. **Hero** — Benchmark overview (`100`-point budget, paired clean-twin blind test, deterministic auto-grading with zero LLM judge, `24`-pair / `48`-task Official Split target).
2. **Interactive Dual-Swimlane Workflow** — Pure SVG + vanilla JS 8-stage animation comparing **Lane A (Clean Twin)** vs. **Lane B (Failed Run)** with mechanical root-cause gate (`⑤`), live budget deduction (`100 → 75 → 35`), `1×/2×` playback, reduced-motion support, and `< 700px` stacked mobile layout.
3. **Four Authentic Experimental Cases** — Gene Knockdown + Immunoblot, Chromatin ChIP-seq, YCharOS WT/KO Antibody Validation Blot, and Protocol Titration CUT&Tag (public dev/showcase examples permanently excluded from the sealed Official Split).
4. **3-Condition Causal Ablation & 6-Model Pilot** — Full Data vs. Blots/Records Removed vs. Prompt-Only (`2 pairs × 3 repeats = 6 paired attempts` per model across 3 Gemini and 3 Claude models), with full transcript audit notes.
5. **Landscape Comparison** — Positioning alongside life-science benchmarks (`LifeSciBench`, `BioBasicsBench`, `BioMysteryBench`, `CompBioBench`, `EpiBench`) and interactive lab simulators (`LabDojo`, `OPTICSLAB`).
6. **Data Sources & Scale Plan** — Three verified public archives (`ENCODE`, `GEO` titration studies, `YCharOS` WT/KO blots) supporting the `24`-pair (`48`-task) Official Split.
