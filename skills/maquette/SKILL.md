---
name: maquette
description: Use when a 3D object must be recognised as a specific thing (creature, vehicle, face, building, plant) rather than read as a diagram; when a render has been called a toy, a blob or a primitive assembly; when detail work is not fixing a shape that still looks wrong; or when renders are being compared to each other instead of to a reference.
---

# Maquette

A maquette is the small study a sculptor makes before the finished figure. This skill is the
procedural version: decide the masses, measure them against a reference, and only then spend on
surface.

It exists because a 3D agent will otherwise iterate a render against the previous render, which
converges on local polish and never detects a wrong body plan. The horse that prompted this skill had
a correct gait, verified contact and a verified loop, and still read as a wooden toy at 700 px. Every
symptom traced to one of six errors listed in [references/form-taxonomy.md](references/form-taxonomy.md).

## The law

**Brief, silhouette, masses, edges, value, material, light.** No step may borrow credit from a later
one. Hair, pupils, nostrils, texture and lighting cannot rescue a wrong outline, a verified animation
does not imply a verified shape, and a good material does not imply a good form.

Two of those stages belong to companion skills, because they apply far beyond this one: the brief and
the read test are [art-direction](../art-direction/SKILL.md), and value, roughness and texel density
are [material-mastery](../material-mastery/SKILL.md). Maquette owns the order and the gates; the
companions own their stages. A build that skips them is correct and lifeless, which is the failure
this skill was written after.

## Gates

Run them in order. A gate is a number, not an opinion. Record the number in the response.

### G0 Reference before geometry

Acquire one of these, or stop:

- Three orthographic views (side, front, top) of the subject at a matched scale, saved in the project
  under `refs/`, or
- A landmark table: at least 8 named points with 3D coordinates or 2D coordinates plus one known
  dimension to scale by.

Sources, in order of trust: measured drawings or museum plates with a scale bar; photogrammetry or
scan data you actually have; photographs with a known dimension in frame; text descriptions from
anatomy or engineering references; your memory, last and labelled as such.

Never start from a bounding box and a sphere. That is designing a new object, not modelling the one
asked for. If the subject is invented, say so and state its design language (the rules that make it
coherent) instead of implying anatomy.

**Write the delivery size down as a number at G0.** It is the pixel size the subject is read at in the
final frame, and every later gate uses that same number: the 2 px floor, the ledger's pixel column, and
G3. A thumbnail check at half that size is a separate robustness figure, reported beside the result and
never substituted for it. In both battle-test runs the briefs specified a 320 px delivery and the blind
test scored 160 px thumbnails, which makes every small-feature failure ambiguous between a build defect
and a test defect. That ambiguity cost a rewrite cycle. One number, stated once, used everywhere.

### Three modes, declared at G0

The reference decides which gates can run, so the mode is declared before modelling rather than
discovered at G1 when a gate turns out to be unrunnable:

| Mode | Reference | Gates available | Must state |
| --- | --- | --- | --- |
| A, referenced | orthographic views, or a scaled landmark table | G1, G2, G2b, G2c, G3, G4 | source and scale |
| B, text-derived | landmarks from anatomy or engineering text, no image | G2, G2b, G2c, G3, G4, plus ratio checks | "no image reference", and where each ratio came from |
| C, invented | design language only | G2b, G2c, G3, G4, plus design-rule conformance | "invented subject", and the rules that make it coherent |

Mode B is not permission to skip measurement. It replaces silhouette overlap with published proportion
ratios, reported as numbers ("head length equals neck length equals withers to point of shoulder,
within 4%"). Comparing two renders of your own model is not a gate in any mode; that is failure
taxonomy 1, and it is the commonest way a build passes G2 and still looks wrong.

### G1 Silhouette overlap

Render the model in orthographic projection, flat white on black, at the delivery resolution. Do the
same for the reference. Threshold both to binary alpha and compute intersection over union.

| View | Minimum IoU before any surface detail |
| --- | --- |
| Side | 0.85 |
| Front | 0.80 |
| Top | 0.80 |

Note: the union of the two silhouettes, not the model's bounding box. Measure the largest mismatch
region and name it. "The head is too deep" is not a finding; "the cheek region is 22 mm too shallow
over 60 mm of length" is.

Method and code: [references/measurement.md](references/measurement.md).

### G2 Landmark error

Pick 8 to 12 landmarks. For each, the position in the reference and in the model, in the same units.
Error is the 3D distance, reported as a percentage of the subject's largest dimension.

- Pass: every landmark under 5%, and no single landmark over 8%.
- Fail: change construction, not parameters.

For a quadruped: poll, eye, muzzle tip, jaw angle, throatlatch, withers, point of shoulder, point of
hip, stifle, hock, hoof. For a head: brow, cheekbone, jaw angle, chin, nostril, lip corner, eye.

**A point table cannot see a compound error.** Two landmarks can each sit inside 5% while the distance
between them is 25% wrong, because one error pushes and the other pulls and the point check sees neither.
So G2 also measures **ratios**, not just points:

- Pick at least four inter-landmark distances that the subject's identity depends on (head length to
  neck length, chin to upper teeth, aperture width to skull width, wheelbase to overall length).
- State each ratio in the reference and in the model, and its tolerance. Default tolerance 5%. Compare
  against a stated ratio in the reference, which is stronger than comparing against a total.
- Pass: every ratio inside its tolerance. A ratio that fails while every point passes means the points
  are the wrong points: add the pair that fails to the landmark table and re-measure.

Worked failure this gate exists to catch: a skull whose every landmark measured under 5% of the cranial
length while chin-to-upper-teeth was 39.7 mm against a briefed 53 mm, a 25% error built from an alveolar
margin 8.5 mm low and a chin 4.8 mm high. The point table reported 13 of 13 passing. The subject was a
third too short in the face and the gate said nothing.

### G2b Feature ledger: a point cannot assert a hole

G2 measures positions. Most of what makes an object recognisable is not a position: it is **missing
material**: a trigger guard's loop, a rear sight's notch, a nasal aperture, an orbit, an arch opening, a
scalloped membrane edge, a step between two panels. No table of points can express "this shape encloses
air", and a model can pass every point landmark while every such feature is a flat patch. In a four-subject
blind test this was the single commonest cause of a lost read test: **every identity bullet lost at
delivery size was a void, a notch, a concavity or an edge break.**

Before modelling, write a feature ledger with one line per identity feature:

| Column | Answer |
| --- | --- |
| Name | the feature, in the brief's words |
| Type | void · notch · concavity · crease · ridge · silhouette break · material break |
| Smallest defining dimension | the width of the hole, the depth of the notch, the radius of the crease, in metres or in the brief's units |
| At delivery | that dimension converted to pixels at the delivery size stated in the brief |
| Measured | the same dimension measured on the model, same units |
| Verdict | pass / too small / absent |

- **Pass**: every ledger line is present in the model, and its smallest defining dimension is **at least
  2 px** at delivery size.
- **Absent** is a construction failure: the feature was never built. Fix the geometry.
- **Too small** is a design failure: the brief asked for something the delivery size cannot carry. Fix the
  brief (enlarge the feature, scale the subject up, or drop the feature from the identity list and say
  so), then rebuild. It is not fixable by modelling harder, and it is not the renderer's fault.
- A crease or a ridge that separates two planes passes only if the value step across it is at least the
  separation threshold in [material-mastery](../material-mastery/SKILL.md). A geometric crease in one flat
  albedo renders as nothing.

The ledger converts "does it read?" into a table of numbers at the size the thing will actually be seen.
It is the gate that G2, G3 and G5 each half-covered and none of them owned.

Two further rules follow from it, and they are the ones that actually cost failures:

1. **The brief fixes the feature list, verbatim.** The read-test list is copied character for character
   from `refs/<subject>.md`, including its count. Do not paraphrase it, summarise it, or reduce it to
   "the five identity landmarks". If the brief names six, the test is six.
2. **A feature under 2 px at delivery size is a brief defect, not a build defect.** The claw is 7 mm on a
   135 px span: 2.9 px. Two independent builders each failed it, and neither could have passed it. Catch
   this at G0, while the brief can still change.

### G2c Part inventory: the ledger has no word for a thing hung on the surface

All seven ledger types are surface and edge types: a hole, a notch, a hollow, a crease, a ridge, a break
in the outline, a change of material. **A part that protrudes from a surface is none of them.** A mirror
on a stalk, a wrist claw, a front sight blade, an ear pair, a trigger, a cheekpiece, a door handle: each
can be absent from the model and the ledger will still read complete, because the ledger has nowhere to
put it.

The second battle test measured this precisely. Both arms, built by different agents, omitted the car's
door mirrors and the bat's wrist claw. Both ledgers passed. The rifle's front blade was modelled and
measured one pixel, which the ledger accepted because it was listed as a crease rather than as a part.
Across four subjects, **every feature that both arms lost was a protruding part**, and no other type lost
uniformly.

Before modelling, inventory the parts the brief names:

| Column | Answer |
| --- | --- |
| Part | the thing, in the brief's words, with its station on the body |
| Attachment | where it meets the base form, and by what (stalk, root, hinge, flush mount) |
| Silhouette contribution | how many pixels it breaks the outline by, at delivery size |
| Closed unit | the value step, in luminance units, around its boundary |

A part passes only if it does one of two things at delivery size:

- **Breaks the silhouette** by at least 2 px. A mirror stalk on a beltline must interrupt the outline, not
  sit flush against it.
- **Closes** as a unit: a boundary with a value step of at least the separation threshold in
  [material-mastery](../material-mastery/SKILL.md), on every side that faces the camera.

A part that neither protrudes nor closes is not modelled, whatever the manifest says about it.

**The thickness rule.** A plate seen edge-on reads as a wire. The skull's zygomatic arch, a rifle's sight
guard, a ramus, a fin: if the visible edge is under 3 px at delivery, the part loses its form and reads as
a line drawn on the background. Give the visible edge 3 px of thickness, or rotate the part so a face
shows. Run 2 shipped a 3.8 mm ramus plate whose edge-on view the builder's own manifest described as
reading "as a plate rather than as bone with thickness", and the blind scorer independently called it a
wire.

### G3 Read test at delivery size

Scale the render so the subject occupies the same pixel height it will occupy in the final frame, and read it
**at the delivery size stated in the brief at G0**. A half-size thumbnail is a robustness figure; it is not
this gate, and a failure at thumbnail size is not by itself a failure at delivery.

For a hero object at 900 px wide that is often 200 to 400 px tall; a horse's head then occupies 40 to
90 px.

Ask one question per line of the feature ledger: can you point at this feature, at this size, without
cropping or zooming? If a feature is only visible when you zoom, the shape is wrong, not the camera.

- **Pass**: every ledger line pointable, by someone who did not build it.
- **Fail**: any line not pointable. Not "mostly pointable". A build that reports 3 of 5 and ships has
  failed this gate and recorded the failure as a score. Two independent builders did exactly that in the
  battle test, one of them in the same document that proved the gate was insufficient.
- The builder does not score its own read test. Self-scored G3 is an opinion with a number attached.

If a line fails because the feature is under 2 px, the ledger says so and G2b sends it back to the brief.
If it fails because the feature is squashed, shallow or the wrong silhouette, it returns to G1 and G2b
with the region named. Do not fix it at G4 with material, and do not fix it in the render by moving the
camera.

### G3b Measuring the read test instead of eyeing it

"Pointable" is a claim about pixels, so make it one. The script sits in this skill's `scripts/` directory
and is Pillow-only; it prints `key=value` lines, which means every figure in a report can be re-run by the
next reader. Paths below are relative to the skill directory:

```
python scripts/imgmeasure.py size render.png                 # exact px, confirms delivery size
python scripts/imgmeasure.py pxm render.png --subject-px 232 --subject-m 0.185
python scripts/imgmeasure.py point render.png 70 42          # RGB + 0-255 Rec.709 luma of one pixel
python scripts/imgmeasure.py rect render.png 70 70 20 20     # luma p05/p50/p95 and sd of a region
python scripts/imgmeasure.py autosep render-160.png          # subject mid-tone versus background
python scripts/imgmeasure.py outline render-160.png          # edge separation around the silhouette
python scripts/imgmeasure.py hist render-160.png --bins 4    # where the values actually sit
```

Three ways to answer a ledger line with a number rather than a shrug:

- **A gap or a hole**: sample the pixels on both sides of it with `point`, and quote the two values. If
  the far side and the near side differ by less than 25 units, there is no gap at delivery size even if
  the geometry has one.
- **A feature's size**: convert with `pxm`, once, at G0, and reuse that factor for every bullet. A
  feature the brief sizes in millimetres and the render shows in pixels is a multiplication, not a
  judgement call.
- **A shadow that reads as shape**: `rect` over the region gives p05 and p95. A p95-p05 range under 20
  units means the region is flat, and whatever "depth" the render appears to show is the silhouette
  edge, not the surface.

The command goes in the report beside the number. An unquoted measurement cannot be checked, and a
figure nobody can check is a figure that gets copied into the next report unexamined.

### G4 Art-direction conformance

Owned by [art-direction](../art-direction/SKILL.md), run after G3. Scored from the render at delivery
size by someone who did not build it: name the subject unprompted, point at the three identity
landmarks, name the brief's shape adjectives, identify the deliberate deviations as intentional, and
sample five pixels against the promised value plan and palette. Pass is all three landmarks plus four of
the five items.

A landmark that cannot be pointed at is a maquette failure, not an art failure, and it returns to G1
with the region named.

### G5 Material gate

Owned by [material-mastery](../material-mastery/SKILL.md), run before the hero render. Seven numbers:
albedo inside 0.02 to 0.92 relative luminance, roughness deviation at or above 0.08 on every organic
surface, texel density at or above 2 px per authored feature, metalness only where an environment map
exists, the three-light test passed, the subject's value histogram matching the brief within one step,
and separation at delivery size of at least 25 luminance units against the background and between every
adjacent pair of material masses, taken at all three sites that skill defines (background, subject
mid-tone, outline) because a mid-tone pass can sit beside an outline fail.

## Order of operations

0. Brief ([art-direction](../art-direction/SKILL.md)): nine fields, three identity landmarks, every
   deliberate deviation in the ledger with an amount and a reason. Write the read-test list with a size
   per bullet and convert each to pixels at the delivery width; any bullet under 2 px is fixed here, in
   the brief, before geometry exists.
1. G0. Reference or landmark table, the mode declared, and the G2b feature ledger written with a type,
   a smallest defining dimension and a pixel size for every line.
2. Blockout: 3 to 6 primary masses, neutral material, no hair, no eyes, no mouth.
3. G1, G2, G2b. Iterate masses only. The ledger is what tells you a guard is a bar and not a loop while
   the points all still pass.
4. Secondary forms: jaw, cheek, brow, crest, shoulder, haunch, and the edges that separate them.
5. G1 again.
6. Value: flat three-value render against the brief's plan. No albedo yet; if the form does not read in
   three values, it will not read with a coat on it.
7. Tertiary detail: eyes, nostrils, lips, hair, stitching, panel gaps. G1 once more.
8. Material ([material-mastery](../material-mastery/SKILL.md)): roughness and direction first, albedo
   second, then G5.
9. Light and staging, then G3 and G4 at delivery size, then publish. G3's answer is quoted with its
   `imgmeasure.py` commands (G3b), and the delivery goes out with the report block filled.

Detail added before step 4 has to be removed later. Every minute spent on a mane ribbon over a wedge
head is a minute spent building something that will be deleted. The same applies to a material pass
before step 6: a coat over an unread silhouette hides the failure from the builder and nobody else.

## Construction menu

Choose by what the form is, not by what is easy to code.

| Route | Wins when | Fails when |
| --- | --- | --- |
| Lofted skin (rings along a spine) | One continuous surface: torso, neck, tail, pipe | The subject has parts that are not one surface: skull over jaw, cheek over teeth |
| Volume union (separate closed masses, same material, overlapping) | Anatomy is a stack of named masses with hard-ish boundaries | The intersection line lands where no edge exists in the subject |
| Box model with bevels | The subject is planar: vehicles, buildings, armour, stylised heads | The subject is soft and continuous |
| Sourced asset | Another author's geometry beats your reconstruction, and you can check provenance and scale | You cannot verify what it represents, or its topology fights your rig |

Mixing is normal: a lofted neck that ends inside a unioned skull. Bury the loft's end cap inside the
skull volume so the seam never shows, and weight the last rings fully to the head bone so the cap
follows the jaw when the head turns.

### Cross-sections carry anatomy

A circular or elliptical ring cannot express a horse's head, because the head is not a tube. Use four
independent radii per station plus a centre offset:

```
section(t, u) = centre(t) + rotate(axis(t)) * point(
  up(t) * max(0, sin U) + down(t) * max(0, -sin U),
  side(t) * cos U * asymmetry(t)
)
```

- `up` and `down` differ: the skull is domed above and the jaw hangs below.
- `asymmetry` shifts the section left or right, which is how a cheekbone and a masseter read.
- A step in any radius between adjacent stations is a crease. That is how you get a jawline.

You do not need a subdivision surface to get a jaw. You need a station where `down` jumps.

### Edges, not bumps

Anatomical features read as plane changes: the jawline, the cheekbone, the brow, the crest, the
shoulder blade, the stifle, the hock. Model them as a crease (a radius step, a duplicated vertex row
with split normals, or the intersection of two volumes).

A smooth Gaussian bump on a tube is invisible. Scale check: a horse's eye is about 35 mm; at a head
height of 90 px that is 4 px of eye. A 6 mm bump is one sixth of an eye, which is under one pixel.
The head in the prompting project had 6 to 30 mm sculpt terms on a 4 m subject and none of them read.

### Primitive audit

Before finishing, list every primitive and state what its own shape asserts:

| Primitive | Asserts | Replace when |
| --- | --- | --- |
| Capsule | Constant-radius limb, no knee, ankle or pastern | The limb bends or changes thickness |
| Cone | Circular base | The base is not circular (ears, hooves, horns) |
| Sphere | A ball with no lid or socket | The eye needs lids or sits in bone |
| Cylinder | No taper | The part tapers |
| Box | Six flat planes | Nothing is flat |

If the assertion is false for the subject, the primitive is a lie that the shading will advertise.
3dviz calls this "accidental primitive-like anatomy". It is the single most common cause of a toy look.

## The two-pass rule

Two parameter passes on the same form is the limit. The third pass must change one of: the
construction route, the cross-section model, the reference, or the camera. Write down which, and why
the first two passes could not converge.

This rule exists because parameter search is seductive and unbounded. A form that has survived two
passes without reaching its gate is not mistuned, it is misconstructed.

**Record the pass count.** A manifest states how many passes it took, and a build over budget names the
construction change that restarted it. In the battle test three builders ran four, five and seven passes
against a one-build-plus-one-revision budget and reported it in a footnote, which means the rule was
quoted and not enforced. An unrecorded budget is a budget nobody kept. A build that reports seven passes
has not demonstrated the method even when the render is good: it has demonstrated patience.

## Red flags

These are the sentences that precede a wasted pass. When one appears in your reasoning, stop and run
the gate it is dodging.

| Rationalisation | What it dodges |
| --- | --- |
| "It looks better than the last one." | Better than a reference is the only comparison that counts. |
| "The silhouette is close enough, it needs detail now." | Detail cannot fix a silhouette; it hides the failure. |
| "One more bump should fix the jaw." | That is the third parameter pass. Change construction. |
| "It reads fine when I crop and zoom." | Judge at delivery size. The crop is not the deliverable. |
| "I know what this looks like." | If memory were sufficient the first version would have worked. |
| "The reference is hard to obtain, so I'll proceed." | Then declare mode B or C; an undeclared skip is the failure. |
| "The animation and the tests are solid, so the model is fine." | Motion and shape are separate claims. |
| "The material will sell it." | A material over an unread form is the material lie. Flat grey first. |
| "It looks good with the coat on." | Then the coat is carrying the form. Re-render the blockout. |
| "The brief is obvious, I'll hold it in my head." | An uncommitted brief cannot be scored, and G4 becomes an opinion. |
| "All 13 landmarks are under 5%, so the shape is right." | A point table cannot see a hole, and cannot see two errors cancelling. Run G2b and the ratios. |
| "The brief asks for it, so it must be buildable." | A feature under 2 px is a brief defect. Fix the brief at G0, not the mesh at the end. |
| "It reads 3 out of 5 at delivery size, which is nearly there." | G3 has no partial pass. Nearly pointable is the definition of not pointable. |

## Reading a failure signature

The gate tells you *that* something is wrong. The signature tells you *what*, and therefore which gate it
goes back to. Read the symptom off the delivery-size render, not off the viewport:

| Signature at delivery size | Gate | Usual cause | Goes back to |
| --- | --- | --- | --- |
| A part is present but reads as a lump | G2c | built as a box or a sphere and stuck on, no cross-section | G2c, rebuild from a profile |
| A hole reads as a dark patch | G2b | the void is shallow, or its rim is not broken by real depth | G2b, then G1 |
| The silhouette is right, the profile is wrong | G1 | one view was matched and the other never checked | G1, both views |
| Two errors cancel and the ratios pass | G2 ratio gate | a point table is blind to exactly this | G2b plus a second view |
| The form reads only with material on | material check | the blockout never passed the three-value test | step 6, flat three-value render |
| Good at 320, mush at 160 | G3b `outline` | the edge separation is under 25 units | material G0 ground, or the form's silhouette |
| The near side is finished, the far side flat | G4 staging | budget spent on the side the camera cannot see | re-stage or re-spend |
| Corners are sharp on a body that should be soft | construction menu | radius left at the primitive's default | the bevel pass, section by section |

## Run to the gate

A gate is finished when it has a number, not when the render looks better than the last one.

- Ordinary obstacles are worked through, not reported as a stop: a renderer that throws, a module that
  will not load, a crop that came back empty, an IoU that lands just under the threshold. Diagnose,
  change the route, run it again.
- Stop for three reasons only, and say which: the gate cannot be run with the tools you have; the choice
  belongs to the user (subject, tier, delivery size, budget); or something outside your authority is
  blocking.
- Do not end a turn on "next I will check the silhouette" while the silhouette is still unchecked.
  Announce the next action in the same message as doing it.
- Do not ask permission for the routine steps this skill already prescribes: a blockout, a re-render, a
  measurement, a second view.

## Report block

```
Subject: horse head, delivery 320 px, subject 232 px tall
Mode: A, reference plates at refs/horse.md
G1: IoU 0.81 front, 0.74 side (threshold 0.75, side fails)
G2: landmark error 2.1% mean, 6.4% max | ratios 3/4 within 5%, muzzle 18% short
G2b: ledger 6/6 typed | G2c: inventory 4/5 present, ears built as boxes
G3: 4 of 6 lines pointable at 320, eyes and nostrils fail
G3b: pxm 1254.1 (232 px / 0.185 m), 2 mm = 2.51 px; separation mid-tone 32.0, outline median 28.1, 45% under 25
Evidence: python scripts/imgmeasure.py outline a-160.png; rect 70 70 20 20 -> p95-p05 = 82.8
Verdict: fail, G2 side IoU and G3 eyes; returns to G1 for the eye socket
```

The block is the deliverable's cover sheet. A reader who never saw the viewport should be able to say
which gate failed and what to change from it alone.

## Proving the skill

A method is only worth its gates if the gates change outcomes. Battle-test the skill itself before
trusting it on a delivery, and report the result as numbers:

- four subjects from different form families, built by builders who did not write the skill,
- one control run per subject without the skill, same brief, same harness, same delivery size,
- one independent scorer per subject, blind to condition, scoring the brief's read-test list verbatim.

**The pass rule lives in one place: [references/battle-test.md](references/battle-test.md).** Do not
restate it here with different numbers; two copies of a threshold is how a test starts measuring the
person applying it.

### Result of the first run, recorded because it failed

Four subjects (car, bat, rifle, skull), eight builds, scored twice by independent sets, one blind set
copied from a single snapshot and hash-verified. On the pre-registered scale the skill scored **5 and the
control scored 5**: two ties, one subject each way, mean margin 0.00, skill ahead on 1 of 4 where the rule
needs 3. **That is a fail by the rule's own definition, and the skill was rewritten before any delivery
work.**

What the run proved, and what changed because of it:

| Finding | Evidence | Change |
| --- | --- | --- |
| Every lost identity bullet was a void, notch, concavity or edge break | trigger guard loop, rear-sight notch, wheel-arch crease, nasal aperture, scalloped membrane, cheekpiece edge | G2b feature ledger |
| Every feature that **both** arms lost was a protruding part | car mirrors, bat wrist claw, rifle front blade at 1 px | G2c part inventory |
| Point landmarks passed while a compound proportion was 25% wrong | 13/13 landmarks under 5%, chin-to-teeth 39.7 mm against 53 mm | ratio gate inside G2 |
| Two losses were value separation, not form | bat 7.7 luminance units from background; rifle 20 units between steel and wood | separation threshold in material-mastery |
| A briefed feature was under 3 px at delivery size and both arms failed it | 7 mm claw on a 135 px span = 2.9 px | 2 px floor at G0, brief defect |
| Builders ran 4 to 7 passes against a 1 + 1 budget and reported it as a footnote | three manifests | pass count recorded, overrun must name a construction change |
| A scorer free to choose its own landmarks scored 5/5 on a build that scored 1/5 on the brief's | car pair, two scorers, same images | the brief's list is quoted verbatim, count included |

The second run used the same four briefs and the same harness, so the comparison stayed honest. It read
9/24 named features against the skill's 14/24 and preferred the skill on 3 of 4 subjects, and it failed
its gate anyway, for two reasons that were about the test: the 0 to 3 scale cannot tell 3/6 from 5/6, and
the blind read was taken at 160 px when every brief states a 320 px delivery. Run 3 holds the briefs and
the frozen controls fixed, reads at 320, and gates on the feature count.

## Honesty

- "Verified" means a number. IoU, landmark error, read-test size, roughness deviation and texel density
  are the numbers.
- A rendered frame is evidence only for the frame you observed at the size you observed it.
- Do not describe a shape as anatomical because it has anatomical *names* attached. The jaw exists
  when the silhouette shows a jaw.
- Do not describe a surface as a substance because the material is *named* coat, hide or brass. The
  roughness map either varies or it does not.
- If the reference was memory, say memory. If the palette was chosen after the render, say so.

## Read next

- [references/form-taxonomy.md](references/form-taxonomy.md): the six failure modes, with the exact
  symptoms that exposed them, and the corrective for each.
- [references/measurement.md](references/measurement.md): orthographic silhouette rendering, IoU,
  per-bone bounds, landmark extraction. Copy-adaptable code.
- [references/worked-horse.md](references/worked-horse.md): a full case study, numbers included, of a
  rig that was right and a body that was wrong.
- [references/battle-test.md](references/battle-test.md): how to prove the skill works, with subject
  selection, scoring and failure signatures.
- [scripts/imgmeasure.py](scripts/imgmeasure.py): the measurement tool G3b quotes. `python
  scripts/imgmeasure.py --help` lists the commands.
- [../../docs/gate-hardening.md](../../docs/gate-hardening.md): the runs that exposed where these gates
  measured the scorer instead of the build, and what changed.
- [../art-direction/SKILL.md](../art-direction/SKILL.md): the brief and G4.
- [../material-mastery/SKILL.md](../material-mastery/SKILL.md): value, roughness, texel density and G5.
