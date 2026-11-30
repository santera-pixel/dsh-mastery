# Battle test: is the maquette method better than no method?

The previous version of this test was invalid: it used the horse, the subject the skill
was derived from, and it gave the skill arm a reference while the control arm got none.
That measures compliance, not method. This version fixes both.

## Question

Given the same written reference brief and the same delivery size, does a builder
following maquette + art-direction + material-mastery produce a more recognisable,
better-proportioned object than a builder working from the same brief with no method?

## Subjects

Four, chosen for different form vocabularies, so a win cannot come from one lucky
trick:

| Folder | Subject | Form family | Failure it should expose |
| --- | --- | --- | --- |
| car | compact hatchback | hard surface, planar panels | box model with slab panels, wrong greenhouse |
| bat | bat in flight | thin membranes, bone inside skin | capsule body with flat triangles for wings |
| rifle | bolt-action rifle | precision, straight lines, manufactured | lofted tube, wrong receiver, no sight alignment |
| skull | human skull | bone, cavities, one continuous form | one loft with Gaussian bumps |

## Arms

- `*-skill`: reads [maquette], [art-direction] and [material-mastery], then builds.
- `*-control`: reads the brief only, builds with its own judgement.

Both arms receive the identical brief file, the identical harness, the identical
delivery size, and the same one-revision budget. Nothing else is shared, and neither
arm is told what the other is doing.

## Fixed conditions

- Brief: `refs/<subject>.md`. Mode B, text-derived, no external images.
- Geometry: procedural only. Three.js from CDN. No downloaded models or textures.
- Delivery: 320x320 capture, object at the size stated in the brief, plus a 160x160
  downscale for the read test.
- Lighting: one key plus a hemisphere fill, no bloom, no depth of field, no tone
  mapping curve beyond sRGB.
- Revision budget: one. A second revision must change the construction route and say
  which one and why.

## Scoring

One blind scorer per subject, four in parallel. Each receives two unlabelled images
(order randomised per subject by a member who does not score), the subject's brief, and
the read-test questions only. They do not know which arm is which, do not see either
manifest, and do not see this file.

Per image, the scorer answers:

1. What is it? Three words.
2. Which of the identity landmarks listed in the brief's read-test list can you point at in
   the 160 px image without zooming? Quote the brief's list verbatim, score every bullet it
   names, and report the denominator you used. A bullet the mandated camera cannot show is
   "untested, not passed" and leaves the denominator.
3. Name the single worst proportion or construction error.

The scorer does **not** choose the landmarks. A scorer that substitutes its own list scores the
list, not the build: in run 1 a car scored 5 of 5 on its own landmarks and 1 of 5 on the brief's, and on
the brief's list the preference reversed.

The captain converts those answers to 0 to 3 per image:
- 1 point: correctly identified at 160 px
- 1 point: 4 or more of the brief's named landmarks locatable
- 1 point: the worst error named by the scorer is not a construction-route failure
  (a slab panel, a capsule limb, a painted cavity)

The earlier fourth point (no landmark more than 25% off the brief) is dropped: a blind
scorer at 160 px cannot measure 25%, so that line was scoring the captain, not the build.
Landmark accuracy is read afterwards, from the manifest tables, and is reported as a
secondary, self-reported figure rather than folded into the blind score.

**Reported but not scored**: the feature-ledger completeness from each manifest â€” how many
identity features are present, and how many clear 2 px at delivery size. It is the number the
skill now gates on, so the test should show whether builders actually used it, without making
the blind preference depend on a self-reported figure.

### Known weakness of the three-point scale

Run 1 produced a third point for **none** of the eight builds: in every pair the scorer named a
construction failure as the worst error, because the briefs were chosen to expose construction
failures. A criterion that every case fails discriminates nothing, and it should be replaced, not
kept and interpreted.

It is not replaced between runs. Changing the scale after seeing the scores would make run 2
incomparable to run 1, which is the same error as changing the subjects. It is recorded here as a
defect to fix when the scale is next revised, and the per-image point breakdown is reported so a
different scale can be recomputed from the raw answers.

Aggregate: skill mean versus control mean across the four subjects.

## Pass and fail

- **Pass**: skill arm ahead on at least 3 of 4 subjects, and ahead by 0.75 points or
  more on the mean, and no subject where the control wins by more than 1 point.
- **Marginal**: ahead on 3 of 4 but by less than 0.75. Fix the specific gate that
  failed, retest that subject only.
- **Fail**: control ahead, or a tie. Then the method does not yet beat judgement and
  the skill gets rewritten before any horse work.

## Rules for reporting

- Report the per-subject scores, not just the mean.
- Name the failure signature when the skill loses: which gate did not fire, and what
  the builder did instead. That is the thing to fix.
- A win on materials with a lost silhouette is a loss. Silhouette scores first, and a
  subject where the skill wins on material but fails the landmark line is recorded as
  a construction failure.

## Run log

### Run 1 â€” failed

Four subjects, eight builds, two independent scoring sets. Set copied from one snapshot at 01:42:01 and
verified 16 of 16 byte-identical, `a.png != b.png` for every subject.

| Subject | Control | Skill | Winner |
| --- | --- | --- | --- |
| car | 1 | 1 | tie |
| bat | 1 | 1 | tie |
| skull | 2 | 1 | control +1 |
| rifle | 1 | 2 | skill +1 |
| total | 5 | 5 | tie, margin 0.00 |

Skill ahead on 1 of 4. **Fail**, and the skill was rewritten before any delivery work.

Two execution faults are worth recording because they are the ones a battle test invites:

1. **The first scoring set was not blind.** The scorer tasks were made to depend on the setter's
   task, so the arm mapping reached all four scorers before they opened an image. Their numbers are
   kept here as a cautionary figure, not as evidence: they gave skill 3, control 1. A second set was
   scored by agents with no team context and no access to the mapping, and it gave 2â€“2 with a margin
   of 0.00. The leak did not merely soften the result, it reversed the car subject.
2. **A scorer that picks its own landmarks can pass anything.** The leak-compromised car scorer used
   bumper face, beltline, arch and tyre, windscreen base, hatch tail: 5/5. The fresh scorer used the
   brief's list: 1/5. Same image. The fix is in the scoring instructions above, not in the subject.

The harness also had two defects the builders found rather than the captain: a documented
`--width/--height` that the code ignored (any builder following the brief literally would have
captured 120 px and exited 0), and a hidden document that fired no frame callback, so the 160 px
captures came out blank. Both are fixed and tested in `harness/`.

### Run 2 â€” fail again, and why

Same four briefs, same harness, same subjects, after the G2b ledger and the ratio gate. Controls
frozen from run 1 and hash-verified, so the control column is a fixed ruler. Four fresh scorers, one
per subject, each handed the brief's path rather than a transcription of it.

| Subject | Control | Skill | Raw features, control / skill |
| --- | --- | --- | --- |
| car | 1 | 2 | 0/6 vs 3/6 |
| bat | 1 | 1 | 1/6 vs 3/6 |
| rifle | 1 | 3 | 3/6 vs 5/6 |
| skull | 2 | 1 | 5/6 vs 3/6 |
| total | 5 | 7 | 9/24 vs 14/24 |

Skill ahead on 2 of 4, mean margin 0.50. **Fail** by the pre-registered rule. Without the third
point the totals are 5 and 5, margin 0.00 â€” the same number as run 1. The frozen controls scored
1, 1, 1, 2 in both runs, which says the scale is stable and the drift is not in the ruler.

Four things this run established:

1. **Raw feature count moved, the gate did not.** +5 of 24 features and a stated preference for the
   skill on 3 of 4 subjects, but the 0-to-3 scale pays the feature point only at four, so 3/6 and
   5/6 score identically and 0/6 and 3/6 both score zero. A gate that cannot resolve the effect it
   measures is a broken gate, not a passing skill.
2. **Attached parts are the blind spot, uniformly.** The ledger's types are all surface and edge
   types â€” void, notch, concavity, crease, ridge, silhouette break, material break â€” and a part hung
   on the surface (mirror on a stalk, wrist claw, front sight blade, ear pair) is none of them. Both
   arms dropped the car mirrors; both dropped the bat claw; the rifle's front blade was one pixel.
3. **The skull arm regressed by its own admission.** Its manifest records a 3.8 mm flat ramus plate
   reading "as a plate rather than as bone with thickness". The blind scorer named the same lower
   third, unprompted, as a ribbed block. Builders see intent, scorers see geometry; that gap is what
   the test exists to expose.
4. **A shared failure is not evidence about the skill.** Car bullets 4 and 6 fail in both arms. Four
   of that brief's six bullets name a feature under 3 px at 160 px delivery (1.0â€“2.9 px), and those
   briefs predate the 2 px floor. The reference, not the arm, is what failed there.

The third point is also too subjective to gate on. On the bat pair, calling the skill's smooth
capsule body a "capsule primitive" gives a tie; calling it a missing material gives the skill the
point and turns the run into 8 to 6, ahead 3 of 4, margin 0.75 â€” a pass at the threshold, on one
judgement call. Report both readings; neither decides the run.

## Run 3, pre-registered

Written after run 2 was scored and before any run-3 image exists. Two defects in the test, not in the
arms, forced a third run.

**Defect 1, the test read at half the stated delivery.** Every brief says `Delivery: 320x320 px`, and
both blind tests scored 160 px thumbnails instead. At 160 px the car brief has four of six bullets under
3 px (1.0 to 2.9 px), so no arm could pass them, and the shared failures were read as build defects. Run
3 scores at **320**, the brief's own number, as G0 now requires. The 160 thumbnail is kept as a separate
robustness figure and reported beside the result; it does not gate.

**Defect 2, the scale cannot resolve the effect.** Run 2's skill arm won +5 of 24 named features and was
preferred on 3 of 4 subjects, and lost the gate anyway because 3/6 and 5/6 score the same. So:

| | Run 3 gate |
| --- | --- |
| Primary metric | count of the brief's named features pointable at 320, scored blind, out of the brief's own count |
| Pass rule | skill ahead on at least 3 of 4 subjects, and a mean margin of at least 1.0 named feature per subject |
| Secondary | the 0 to 3 scale without the third point, reported, not gating |
| Reported only | the 160 px thumbnail count, build pass counts, separation figures |

The 0 to 3 scale is demoted because run 1 showed its third point produced zero of eight and run 2 showed
it can be flipped by one subjective call. It stays in the record so all three runs can be recomputed from
the same raw answers.

**What is held fixed.** The four briefs, byte for byte. The harness. The control arms, frozen and
hash-checked again, because a fixed ruler is the only thing that makes three runs comparable. Skill arms
rebuilt with the revised skill: the part inventory at G2c, the delivery-size rule at G0, the thickness
rule, and the 160 px floor applied at 320.

**How this run could be uninformative.** At 320 px both arms may saturate at 5 or 6 of 6, in which case
the margin is zero for a real reason: the briefs are too easy at their own delivery size, and the next
revision is to the brief, not to the skill. Say so if it happens; do not report a tie as a near-miss.

## Run 3, result: fail on margin, and the split that matters

Scored at 320, blind, four fresh readers with no team context.

| Subject | Control | Skill | Margin |
| --- | --- | --- | --- |
| car | 1/6 | 2/6 | +1 |
| bat | 2/6 | 3/6 | +1 |
| rifle | 4/6 | 5/6 | +1 |
| skull | 4/6 | 2/6 | âˆ’2 |
| total | 11/24 | 12/24 | +1 |

Ahead on 3 of 4, mean margin +0.25 against a required +1.0. **Fail.** Secondary 0 to 2: control 6, skill 5.
One adjudication: the car reader missed a near-side mirror present in both images (6x4 and 7x3 px, +137 to
+152 luma against the glass). Recounting gives control 2, skill 3 for the car; the margin is unchanged.

**The split is the finding.** The skill wins the three manufactured subjects and loses the only organic
one, by 2. Its wins are all features with a hard edge and a value step: a beltline crease, a cheekpiece
panel outline, a level front blade, a scalloped membrane with ridges running to the points. Its loss is a
face "assembled from parts â€” rods with ball joints, three dark apertures at one level, a horseshoe jaw",
against a control whose faults are caricature of present forms (a cap-brim brow, bead teeth). **Caricature
of a present form beats an assembly of correct parts.**

**Delivery size inverted the earlier result.** Run 2 read at 160: skill 14/24, control 9/24, margin +5.
Run 3 reads at the briefs' own 320: skill 12/24, control 11/24, margin +1. The controls gain more from
resolution than the skill does, because their small forms were dissolving at half size. At the size the
briefs specify the skill's advantage is one feature in twenty-four.

**G2c is right and the arms misreport it.** The car manifest claimed the door mirrors "break the flank by
4.6 px". Measured against the delivered PNG, the mirrors contribute **0 px** to the car's outline; they are
value patches on dark glass (+152). G2c offers two routes, silhouette or closing value step, and the
manifest reached for the silhouette route and reported a number that does not exist in the render. The
value-step route was available and honest. A gate cannot fix a builder that selects the flattering
measurement.

**Brief defects are now four for four.** car hood step 2 px and arch lip 2.6 px; bat eye 1.29 px; rifle
barrel step 0.68 px; skull septum 2.5 px. No arm can pass these. Revise the briefs before the next cycle,
or the next run measures the same floor again.

**What this licenses.** Not a fourth tune of these four briefs. The target is a horse, which is organic,
and the organic subject is the one the skill loses. The next test is the horse itself, built form-first:
silhouette, delivery size and local-value rules kept, the ratio table and feature ledger used as checks on
a built form rather than as the thing that generates it.

## Gate hardening pass

A separate pass, recorded in [../../docs/gate-hardening.md](../../../docs/gate-hardening.md), took these
gates and asked where they produce a number about the scorer rather than the build. Three RED runs against
the pre-edit text found: separation at G5 never said where to sample; G4 had no defined behaviour when
`refs/brief.md` is absent; and the stop rule was untested. Two of the three findings changed the skills.
The record includes the three-number separation protocol and the check that `imgmeasure.py` reproduces an
independent measurement to within a unit.