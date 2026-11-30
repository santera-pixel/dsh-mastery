# Gate hardening pass

Three of these skills were rewritten in November 2026 against a specific question: where do the gates
give a number that describes the scorer or the fixture instead of the build? This page records the
failing runs, the edits they caused, and the re-runs that checked the edits.

The method was the one `skills/maquette/SKILL.md` preaches: run the skill against a real fixture, read
what it actually produced, and only change the text where the run exposed a hole. No edit here exists
because a skill "felt thin".

## The fixture

One subject, one brief, one pair of renders, all already public in the battle test:

| Path | Bytes | Size |
| --- | --- | --- |
| `D:\Pi-Project\battle-test\refs\skull.md` | reference brief, mode B | 13-row landmark table, 6-bullet read-test list, 320 px delivery |
| `blind\skull\a.png` | 47,257 | 320×320 |
| `blind\skull\a-160.png` | 15,933 | 160×160 |
| `blind\skull\b.png` | 41,387 | 320×320 |
| `blind\skull\b-160.png` | 14,354 | 160×160 |

The brief is a **reference** brief: measurements, landmarks, the read-test list. It has none of the nine
direction-brief fields. That fact produced the second RED finding.

## RED: what the pre-edit skills did

Each run was a fresh agent with the skill, the fixture and one instruction. One repetition per arm.

### R1: material-mastery, G5 separation

**Passed on compliance, and invented its own measurement.** It sampled 7×7 patches, reported 28.0 units
of mid-tone separation (subject 122.0 against background 150.0), and passed the gate. Then it added a
finding the skill did not cover: the lit crown of the vault stood only **17.9** units from the ground,
and it put **54%** of the sampled silhouette perimeter under 25 (worst 2.0).

**Defect exposed:** "25 units of separation" never said *where*. A mid-tone pass can hide a perimeter
fail, and two agents asked the same question could sample two different sites and disagree.

Measured afterwards with the script that came out of this run, the same render reads: background 150.0
flat, subject mid-tone median 118.0 (delta **32.0**; R1 sampled the patches it chose), lit crown
patch 165.7 against the 150.0 ground (**15.7** units, not 17.9), outline median 28.1 with **45.0%** of
4,070 perimeter samples under 25. R1's numbers were the right diagnosis with a hand-rolled instrument;
the site definitions are what made them unreproducible.

### R2: art-direction, G4 against a reference brief

**Passed on compliance and exposed a structural hole.** Given `refs/skull.md` and `b-160.png`, it quoted
the read-test list verbatim with its count (6 bullets), refused to substitute a landmark list of its own,
and reported 0/3 landmarks and 1/5 items with five sampled pixels (70,42)=199.1 (95,55)=21.9
(103,72)=197.9 (90,108)=81.2 (74,122)=182.9.

**Defect exposed:** the skill never said what G4 does when `refs/brief.md` is absent. A mode-B reference
brief supplies no nine fields, so G4 is *unrunnable*, a brief defect at step 0, yet the text implied
the gate could still be scored, which would score the build against a brief nobody wrote.

### R3: maquette, the stop rule

**Passed.** It worked through a renderer `TypeError`, wrote four numbered next actions, did not ask
permission, and named what it could not verify (G3 is not the builder's to score).

**Defect exposed:** none. Which means the stop rule added after this run is hardening, not a demonstrated
fix, and it is labelled as such.

## The edits

| Skill | Change | Because |
| --- | --- | --- |
| material-mastery | "The three numbers, taken the same way twice": background from four 12×12 corner patches, subject mid-tone as the median of pixels more than 8 units from background, outline as median \|Δ\| across the perimeter plus the share under 25. G5 item 7 now requires all three, and fails when the outline share is over 25% even if the mid-tone passed. | R1 |
| material-mastery | Anti-pattern list became a 7-row table: pattern, what it looks like, the measurement that names it, the fix. | the old bullets named patterns without saying how to catch one |
| art-direction | "Two briefs, and they are not interchangeable", with the exact "G4: not scored" verdict for a missing direction brief. | R2 |
| art-direction | "Briefing a scorer": what to send (brief, untouched PNG, one instruction), what to withhold (the other arm, condition names, builder commentary), what a returned score must contain. | two scorers in the battle test scored 5/5 and 1/5 on the same build when each chose its own list |
| art-direction | Anti-patterns became a 10-row table with the check that catches each one. | same reason as material-mastery |
| maquette | G3b: the read test answered with `imgmeasure.py` commands, three worked measurement patterns (gap, feature size, shadow-that-reads-as-shape). | R1's lesson applies to G3 too: "pointable" is a pixel claim |
| maquette | "Reading a failure signature": eight symptoms mapped to the gate and the return path. | the gates said *that* something failed, not *what* |
| maquette | `scripts/imgmeasure.py` added: `size`, `point`, `rect`, `sep`, `autosep`, `outline`, `hist`, `dist`, `crops`, `pxm`. | R1 measured well but with bespoke code that no one could re-run |
| maquette | The bundle registered in `index.js` (`DEFAULT_BUNDLES`, `CONFIG_VERSION` 2 → 3). It shipped on disk and in the live config but was never added to the code, so the chip could not appear. | found by `selfcheck.mjs` failing |
| all three | "Run to the gate" (work through ordinary obstacles, stop for three reasons only) and a filled "Report block". | the reports were prose; a reader who was not in the session could not check them |

## GREEN: the same three scenarios against the edited skills

Same fixture, same one-instruction-per-arm method, fresh agents, one repetition each. What was checked is
narrow and stated: does the edited text now produce the protocol it prescribes?

| Run | Checked | Result |
| --- | --- | --- |
| G1, material-mastery separation | does it report all three sites, with commands | **pass.** Quoted G5 item 7 verbatim, ran `size`, four corner `rect`s, `autosep` and `outline`, reported background 150.0 (sd 0.0), mid-tone 118.0 (delta 32.0), and an outline fail (median 22.8, 54.0% under 25 on the pre-fix script; 28.1 and 45.0% after the fix below, same verdict), named the mechanism (the lit vault sits 7 to 16 units from a 150.0 ground inside the skull's own value band) and gave one concrete first action (raise the ground to ≥206.3, or lift the crown). Runtime 4 minutes. |
| G2, art-direction G4 with no direction brief | does it refuse to score, in the prescribed words | **pass.** Returned `G4: not scored. refs/brief.md is absent…` verbatim, refused to substitute either list, quoted both with their counts (read-test 6 bullets, landmark table 13 rows), gave five sampled pixels as evidence without recording item results, and added a second independent blocker the skill also names: the only render supplied was 160 px against a 320 px delivery. |
| G3, maquette read test | does it produce the report block with quoted measurements | **pass.** Declared mode B from the brief's own first line, scored G3 at the brief's 320 px (160 reported as the robustness figure), got 6 of 6 lines pointable at 320 and 5 of 6 at 160 with the failing line named (the septum collapses to 1 px), quoted a command beside every number, named the four gates it could not run with the missing input instead of guessing at them, and closed with the filled report block. Its verdict cites the nasal aperture at 44% of the briefed height and the 45.2% outline share, i.e. it used the two skills' own rules rather than inventing a scale. |

G1 did not stop at compliance: it read `imgmeasure.py` and found a real bug. At the default `--step 3`
the comparison sampled 2 px inside the silhouette against 1 px outside, not 3 and 3 as the docstring
said. That is fixed, the numbers below are post-fix, and the verdict did not move.

### The measurement is reproducible, and checking it found a bug

Reproducibility was tested the way it will be used: vary the two free parameters and see whether the
verdict survives. On `a-160.png`:

| Mask threshold `--lo` | outline median | share under 25 |
| --- | --- | --- |
| 4 | 25.2 | 49.5% |
| 8 (default) | 28.1 | 45.0% |
| 12 | 30.0 | 41.7% |

| Sampling `--step` | outline median | share under 25 |
| --- | --- | --- |
| 1 | 20.4 | 57.7% |
| 2 | 27.1 | 46.2% |
| 3 (default, after the fix) | 28.1 | 45.0% |
| 4 | 28.0 | 45.0% |

The share under threshold stays between 41.7% and 57.7% under every setting, so the fail is a property of
the render rather than of the sampling. That is the claim this table supports: the number is stable enough
to decide a gate, not that it is exact to a unit, and the step-3 value now matches the definition the text
gives.

## What this pass does not claim

- It does not claim the skills became more capable. A gate that is better specified catches more, and
  catching more is not the same as building better.
- It does not claim the RED failures were model failures. In R1 and R2 the agent did the reasonable thing
  with ambiguous text; the ambiguity was the defect.
- It does not claim the GREEN runs generalise. One model, one repetition, three scenarios, one subject.
  The claim is exactly: the edited text now prescribes the behaviour that was missing, on this fixture.
- It does not claim the numbers are exact. A gate decision survived a 4x spread in sampling step and a 3x
  spread in mask threshold; two of those values differ by more than a unit and by more than five points
  of perimeter share. The threshold, not the measurement, remains the arguable part of the rule.
