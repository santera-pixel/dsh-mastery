---
name: art-direction
description: Use before modelling, rendering or staging anything that has to be looked at rather than read: decide what the object must say, which three features make it that object, what to exaggerate, and what the picture's values and palette are. Load when a technically correct render is lifeless, when the subject could be swapped for another without anyone noticing, or when art choices are being improvised at the material stage.
---

# Art direction

Art direction is the part that decides what a thing is *for* before any geometry exists. Without it a
model is a mannequin: every proportion correct, nothing to look at. A viewer does not grade
correctness, they grade whether the thing is worth looking at, and whether it is unmistakably itself.

This skill produces one artifact, the brief, and one gate, G4. The brief is short on purpose: a page
that can be read aloud in a minute. If it takes longer, it is a mood board, not a direction.

## Where this sits

Art direction comes **before** the reference and before the blockout, because it decides what the
reference has to show and which masses matter. It does **not** replace maquette's silhouette gates: a
brief cannot excuse a wrong body plan, and a beautiful palette cannot rescue a wedge.

Load [maquette](../maquette/SKILL.md) for form gates G0 to G3 and
[material-mastery](../material-mastery/SKILL.md) for G5. This skill owns G4.

## The brief

Nine fields, all filled, committed to `refs/brief.md` before geometry. The blanks are the point: an
empty field is a decision not made yet.

| Field | Answer shape | Example |
| --- | --- | --- |
| Subject and reading | one sentence a stranger would say | "a bay gelding, blowing, at the top of a gallop" |
| Tier | one of the five below | stylised realistic |
| Identity landmarks | exactly three, each a place on the body | jaw line, crest arch, knee and hock zigzag |
| Deliberate deviations | at most two, each with amount and reason | head +12%, so it reads at 300 px |
| Shape language | three adjectives, plus one prohibition | tapered, arched, dry; not bulbous |
| Value plan | three values, and where each sits | dark mass under the barrel, mid flank, light topline |
| Palette | four to six swatches with roles | dominant coat, secondary points, accent brass, shadow tint |
| Light and staging | key direction and quality, rim, background value | warm key high left, brass rim behind, black ground |
| Delivery | hero view, pixel size, crop | three-quarter left, subject 380 px tall, no crop |

### Two briefs, and they are not interchangeable

`refs/brief.md` is the **direction** brief: the nine fields above. `refs/<subject>.md` is the
**reference** brief: measurements, the landmark table and the read-test list, as used by
[maquette](../maquette/SKILL.md) for G1 to G3. A build needs both, and neither stands in for the other.

This distinction has to be stated because G4 can be run against the wrong file and produce a fail that
blames the render. A mode-B reference brief supplies real numbers for G1 to G3 while declaring no
identity landmarks, no shape adjectives, no value plan and no palette. G4 tests exactly those
declarations. When they are missing, the gate is not scored low, it is **not scored at all**, and the
result is a brief defect written in this form:

```
G4: not scored. refs/brief.md is absent, and the reference brief supplies measurements and the
read-test list, not the nine fields. Defect is at step 0. Write the brief, then re-run.
```

Do not fill the gap with the read-test list, and do not fill it with landmarks of your own choosing.
Both produce a number that describes the scorer rather than the build.

The identity landmarks are the three places where, if two of them are wrong, the object is a different
object. For a horse: the head's jaw-to-muzzle profile, the arch of the neck, and the zigzag of knee over
hock. Not the mane, not the tail, not the eye. Those are costume.

### The read-test list is a second, longer list

Three identity landmarks is a **design** decision: it is the shortest honest answer to "what makes this
that thing". It is not the test. The test is the **read-test list**, and the two are different lists with
different jobs:

- The three identity landmarks are chosen by the art director, in the brief, before geometry.
- The read-test list is written in `refs/<subject>.md` as numbered bullets, one per feature that must be
  pointable at delivery size. It is often five or six long, because a rifle's identity is a barrel step,
  a squared receiver, a comb, a grip, a cheekpiece, a closed guard and a sight line.

Every bullet in the read-test list carries a **size**, and the brief converts that size to pixels at the
stated delivery width:

```
feature_px = feature_m * delivery_px_width / subject_width_m
```

Any bullet that lands under 2 px is a **brief defect**. Fix it before geometry: enlarge the feature,
scale the subject, or drop the bullet and say so. Two independent builders failed a 7 mm thumb claw that
was 2.9 px on a 135 px span, and neither of them could have passed it by modelling better.

Two rules that keep this list honest, and both were learned expensively:

1. **Quote it verbatim, including its count.** Never paraphrase it as "the five identity landmarks" when
   the brief names six. A count that comes from the prompt instead of the brief is a count the scorer will
   inherit, and a scorer that inherits a wrong count scores the wrong thing.
2. **A scorer may not substitute its own list.** In the battle test a car was scored 5 of 5 against
   landmarks the scorer chose and 1 of 5 against the brief's own, from the same two images.

## Identity versus expression

Two axes, and they must not be confused:

- **Identity landmarks** are gated. G4 tests the three of them by name, and G3 tests the longer read-test
  list they belong to. Neither is negotiable inside a tier.
- **Expressive choices** are free, provided each one is written in the deviation ledger with an amount
  and a reason. Exaggeration is not error if it is declared; error is undeclared deviation.

A model with no ledger is not stylised, it is drifting. A model with too many entries is a different
subject (see the stylisation tiers).

## Stylisation tiers and the deformation budget

The budget is per landmark dimension, not per axis, and it is a cap rather than a target.

| Tier | Budget on identity dimensions | What is exaggerated instead |
| --- | --- | --- |
| Anatomical study | 0% (measurement is the point) | nothing |
| Photoreal | 5% | nothing; the interest comes from light and material |
| Stylised realistic (miniature, figurine) | 15% | head slightly large, legs slightly thick, eyes slightly big |
| Character | 40% | proportion, gesture, expression; anatomy becomes a cue |
| Icon | no limit | silhouette alone; internal form is optional |

Crossing tiers mid-build is the usual cause of a model that is neither. Pick one in the brief.

## Line of action, asymmetry, negative space

Three cheap devices that separate a designed figure from a scanned one:

- **Line of action.** One curve through the whole figure, stated in the brief as a sentence ("the
  spine runs nose to croup in a shallow S"). If no single curve can be drawn over the silhouette, the
  pose is a stack of parts.
- **Asymmetry.** Mirror-symmetric detail reads as a toy. Let one ear sit differently, let the mane fall
  to one side, let the near foreleg carry a different angle than the far one.
- **Negative space.** Compose the holes: under the neck, between the forelegs, behind the jaw, between
  the tail and the hock. A silhouette is half shape and half the air it encloses.

## Value plan and palette

Value does the reading, colour does the feeling. Decide both before materials.

- Three values: light, mid, dark, and name the body regions each covers. A render that is one value
  everywhere reads as a diagram however good its material.
- Palette roles, not just swatches: dominant, secondary, accent, shadow tint. Four to six entries.
- Background is a value, not a default. It sets the silhouette's contrast, and it is part of the
  composition.
- Do not invent the palette at the end. A palette chosen after the material pass is a correction, and
  it shows as a colour that belongs to a different picture.

## Focal hierarchy

One place gets the most contrast-motion-detail, and it is usually the eye or the leading edge. Rank the
rest down deliberately. Equal detail everywhere means the viewer's eye has nowhere to land, which reads
as busy rather than rich.

## G4 Art-direction conformance

Scored by someone who did not build it, from the render alone, at delivery size, with the brief in
front of them but without the builder's commentary.

1. Say what the subject is, unprompted. (pass / fail)
2. Point at each identity landmark in turn. (three pass / fail)
3. Name the three shape adjectives from the image. Two of three counts as pass.
4. Identify the deliberate deviations and whether they read as intention rather than error.
5. Sample five pixels on the subject; do they fall in the declared value plan and palette families.

Pass: all three identity landmarks, plus four of the five items.
Fail response: change the design (silhouette, proportion, staging), never the material. If a landmark
cannot be pointed at, that is a maquette failure, and it goes back to G1 with the region named.

Before any of that: check that the file in front of the scorer is the direction brief. A reference brief
in its place makes all five items unscoreable, and that is a different verdict, not a low one. See "Two
briefs, and they are not interchangeable".

### Briefing a scorer

A G4 score is only comparable between builds if every scorer received the same four things and nothing
else. Send:

1. `refs/brief.md`, unedited. Add `refs/<subject>.md` only if the task also needs the read-test list.
2. The PNG at delivery size, untouched: no crop, no upscale, no second size, no annotations.
3. One instruction: score the five items, quote the list you scored against **with its count**, and give
   coordinates and values for every pixel you sampled.
4. Nothing else.

Withhold: the other arm, the condition names, the builder's commentary, the manifest, the build folder
path, and any statement of what the image is supposed to look like beyond what the brief already says.
A scorer who knows which arm is which scores the arm.

What comes back must contain the quoted list with its count, five items as pass or fail, the sampled
coordinates with values, and one verdict line. Prose without coordinates is not a score, and a scorer
who declines to score because the declarations are missing is correct, not unhelpful.

The samples are checkable on any machine with Pillow, which is what makes the score re-runnable rather
than remembered: `python ../maquette/scripts/imgmeasure.py point render.png X Y` prints the RGB and the
0-255 Rec.709 luminance of that exact pixel.


## Anti-patterns, with the check that catches each one

| Pattern | What you would see | The check that catches it | Fix |
| --- | --- | --- | --- |
| Reference-accurate and dead | every measurement passes, no line of action, no hierarchy | ask which curve runs through the whole figure; if there is none, there is no pose | state the line of action in the brief and rebuild the staging around it |
| Character by noise | surface detail doing the work of a shape decision | cover the texture: does the silhouette still say "character"? | spend the budget on proportion and gesture instead |
| Symmetry by default | left and right identical, including the ear and the mane | overlay the two halves; identical pixels are a mirrored figure | break one ear, one foreleg, the mane fall |
| Palette as an afterthought | swatches newer than the first hero render | ask when the palette was written, and against what | write it in step 0, from the reference, before materials |
| Detail where the camera is not | the far side is the most finished side | count the detail passes per facing side | move the budget to the camera-facing side |
| A brief that is a mood board | adjectives, no amounts, no landmarks, no delivery size | count the nine fields; every blank is a decision not made | fill the field or drop the subject |
| Count drift | "the five identity landmarks" over a six-bullet read-test list | diff the quoted count against `refs/<subject>.md` | quote verbatim, count included |
| Invisible silhouette | subject tone within 25 units of the declared ground | separation check at step 0, before geometry | change the subject's value or the ground's |
| Undeclared deviation | a head 12% too large that no ledger row explains | every deviation needs an amount and a reason | write it down, or reverse it |
| Tier crossing | photoreal brief, character proportions in the build | look the tier up in the budget table | pick one tier at step 0 and hold it |

## Run to the gate

The brief is finished when the nine fields are filled and G4 has five item results, not when the design
feels decided.

- Ordinary obstacles are worked through, not reported as a stop: a missing reference, a scorer who
  needs briefing again, a render that throws, a field that takes three passes to name.
- Stop for three reasons only, and say which: G4 cannot be run (no delivery-size render, no brief); the
  choice belongs to the user (subject, tier, budget, delivery size); or something outside your
  authority is blocking.
- Do not end a turn on "next I will write the palette" while the palette is still unwritten.
- Do not ask permission for the routine steps this skill prescribes.

## Report block

```
Delivery: 320 px, subject 232 px tall, three-quarter left
G4: subject named unprompted pass | landmarks 2/3 (zygomatic arch not pointable) |
    adjectives 2/3 (tapered, dry; not arched) | deviations 1/1 read as intention |
    samples 5: (70,42) 199.1 (95,55) 21.9 (103,72) 197.9 (90,108) 81.2 (74,122) 182.9
Scored against: the brief's five identity landmarks, verbatim
Evidence: scorer <id>, blind, brief only; python imgmeasure.py point b-160.png 70 42
Verdict: fail, landmarks 2 of 3 against all-three, returns to G1 for the arch
```

A pass with no coordinates is a compliment. The block exists so the next reader can check it.

## What this skill refuses to do

- It will not rescue a wrong silhouette. That is G1's job, upstream.
- It will not choose a material. That is G5's job, downstream.
- It will not accept "it looks better than the last render" as evidence of anything.
