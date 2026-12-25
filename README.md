**[Open EcoEvidence on GitHub Pages](https://aghajani76m.github.io/ecoaire-evidence-explorer/)** · [Evidence table](evidence.csv) · [Extraction notes](AUDIT.md)

![Study overview and findings](preview.png)

# EcoEvidence · Biotic resistance in freshwater plants

**Main finding:** In Brazil, native plants reduced the invader’s relative growth rate by 18.9% compared with bare sediment. Adding more species **among planted units** did not show a clear additional benefit. The distinction between presence and richness changes which prediction the evidence addresses.

Does adding native species limit invasion? Two experiments let us compare the same growth measure. A Connecticut survey changes both the unit of analysis and the meaning of success. We follow [Hi Knowledge: Biotic resistance → Native species richness](https://v2020.hi-knowledge.org/invasion-biology/charts/Chart_01.svg). [Expert workbook](https://v2020.hi-knowledge.org/invasion-biology/excel/Hi-K_Biotic_resistance.xlsx), checked 24 December 2026: Relevant papers, row 28 matches Capers (Freshwater, Questioned). Other mappings and all individual assessments are ours.

## One-minute tour

1. **Growth:** scroll to 02 or use the Growth shortcut. Read across the relative growth row: Presence, Including zero and Planted only. Each cell gives a result and links to the original test. The comparison changes; these are published tests, not refits.
2. **Compare studies:** choose Netherlands + Brazil, then Evidence. Compare A06 with B09 before B13.
3. **Evidence:** open B13, follow the PDF locator, then press Escape. Return to **Findings → Species count** to see why 60 and 63 differ.
4. **Check claims:** identify what changed in a rewrite. These are authored exercises, not automatic reviews. **Sources** groups all 27 findings by study and supports filtering.

![Study comparison](compare.png)

### Trace one result

In **Knowledge map**, all 27 results appear by default. Hover or focus to preview paths, click to pin, or click empty space to clear. Filter to Brazil → Relative growth rate and select B13. Escape returns to that evidence node. The highlighted edges identify the selected record; gray edges show other links, not causal paths. Narrow screens list the same paths. Copy the address to reproduce filters after reload. Search text is included in that address.

![Brazil growth contrasts and highlighted B13](network.png)

## Method

**Selection.** All three studies concern freshwater aquatic plants and report native species richness alongside an invasion outcome. The Netherlands and Brazil experiments allow a comparison of relative growth while changing the invader and growing conditions. The Connecticut field survey tests whether the pattern extends to species counts at different spatial scales. The three papers were chosen for these contrasts, not their statistical significance.

This purposive comparison is not a systematic review. We mapped authors’ questions (H), predictors, contrasts and outcomes (O), sampling and setting (C), and published findings (E) to individual locators. We transcribed reported tests, not raw observations. Presence is not additional richness; growth is not attachment or a species inventory. The experiments share a lead author but differ in species and conditions. Country is not an isolated treatment.

Labels apply to the stated directional prediction, not a whole publication. A significant aligned result supports it; a significant opposite result contradicts it. Otherwise a performed test is inconclusive, not proof of equivalence. Use the authors’ threshold (0.05 in A/B; reported Bonferroni decisions in C). Unperformed and unavailable tests are separate. Allocation and native productivity are secondary outcomes. Do not rank effects by p-values, compare significance as a slope test, or count related findings as independent votes.

In C, 37 inconclusive, 16 negative and 7 positive correlations partition 60 lakes with sampled invaders. Three further survey detections enter the lake totals; county totals use eight units. Nonrandom sampling and shared habitats restrict causal interpretation. The claims exercise borrows the distinction between neutral and logic-changing edits from [Dycke & Gurevych](https://arxiv.org/abs/2508.21422v2), not their automatic evaluation pipeline.

## Reproduce

Open index.html directly, or run `python3 -m http.server 8000 --bind 127.0.0.1` here. No server API, accounts or build dependencies. app.js renders the views; style.css and lake.svg provide the presentation.

Edit only [analysis.json](analysis.json). Run `python3 build.py` to validate and export data.js and [evidence.csv](evidence.csv), then `python3 build.py --check` to detect drift. No optimized Python (-O). The optional --workspace flag also refreshes the parent review copies; omit it in a standalone checkout.

Dictionary: studies contains authors’ questions, mapped predictions, design, locators and limits. evidence.id joins keys, pairs, checks and sensitivity. contrast identifies the comparison; reference, outcome, unit, n and groups describe measurements (successes, total). stat and p record the reported test and threshold relation; effect is separate. Null means unavailable or inapplicable. For C01–03 n counts lakes, not plots; count is the subset. role, assessment and reason are interpretive. pdf_page is one-based. CSV nested objects are JSON strings.

### Optional browser checks

In a Python virtual environment, from the repository root:

```sh
python3 build.py --check
python3 -m pip install -r requirements-test.txt
python3 -m playwright install chromium
python3 test_ui.py
```

Set `DEMO_URL` to test a hosted copy, `CHROME_BIN` to use an existing Chromium executable or `CAPTURE=1` to refresh screenshots. Local check: Python 3.12.3, Playwright 1.51.0, Chromium 131.0.6778.0. Tests covered six widths (320–1440 px), light and dark themes, 12 growth cells, graph paths and mobile fallback, all 27 evidence dialogs, keyboard focus return, claims, filters and status fallback. These tests do not certify external URLs or screen-reader behavior.

## Publications

If a publisher blocks access, try the full texts for [study A](https://pmc.ncbi.nlm.nih.gov/articles/PMC5811644/), [study B](https://pmc.ncbi.nlm.nih.gov/articles/PMC7101304/) or the public PDF for C below. The [evidence audit](AUDIT.md) lists figure, table and page references. The interactive comparisons work offline.

- Petruzzella A, Manschot J, van Leeuwen CHA, Grutters BMC, Bakker ES (2018). [Mechanisms of Invasion Resistance of Aquatic Plant Communities](https://doi.org/10.3389/fpls.2018.00134). Frontiers in Plant Science 9:134.
- Petruzzella A, Rodrigues TASSR, van Leeuwen CHA, Esteves FA, Figueiredo-Barros MP, Bakker ES (2020). [Species identity and diversity effects on invasion resistance of tropical freshwater plant communities](https://doi.org/10.1038/s41598-020-62660-1). Scientific Reports 10:5626.
- Capers RS, Selsky R, Bugbee GJ, White JC (2007). [Aquatic plant community invasibility and scale-dependent patterns in native and invasive species richness](https://doi.org/10.1890/06-1911.1). Ecology 88:3135–3143. [Public PDF](https://portal.ct.gov/-/media/CAES/OAIS/Publications/Community-Structure/CapersEcologypdf.pdf).

## Assistance and reuse

ChatGPT/Codex assisted with literature screening, extraction, statistical transcription checks, interpretation, writing, implementation and browser tests. UI/UX Pro Max informed layout and accessibility decisions. The applicant chose the hypothesis and directed revisions. Automated and AI-assisted checks do not constitute independent human verification.

No open-source license has been granted yet. Code and original artwork remain subject to their authors’ rights. Publications and the workbook retain their own terms. No full PDFs are bundled. fig1d.png is a crop of [Petruzzella et al. (2020), Fig. 1d](https://doi.org/10.1038/s41598-020-62660-1), © The Author(s) 2020, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The fits and points are unchanged. Other diagrams are schematic or use published counts. [Audit notes](AUDIT.md).
