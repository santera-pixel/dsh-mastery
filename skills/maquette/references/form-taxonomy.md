# Failure taxonomy

Five ways a form fails, each with the symptom that exposed it and the corrective. All five were
present in one project that had a verified gait, verified contact and 16 passing tests.

## 1. Comparing the render to the previous render

**Symptom.** Each version is judged "better than the last". Nobody can say what it is better *than*
except the last attempt. The shape drifts toward whatever the last change emphasised.

**Why it happens.** A reference takes work to acquire. The previous render is free and always
available.

**Corrective.** G0. One side-by-side image, model left, reference right, same scale, same view. If
the reference is a photo, scale it using one known dimension and crop both to the same landmark pair
so the overlay is meaningful.

**Tell.** You have made four renders and never once opened the reference next to the model.

## 2. One construction for a subject with several masses

**Symptom.** A single continuous surface where the subject has parts with different owners. Sculpt
terms start fighting: two overlapping bumps create a notch between them, a third bump is added to
hide the notch, and the notch moves.

**Why it happens.** A loft is easy to parametrise and easy to skin. Once the section function exists,
every problem looks like a section problem.

**Corrective.** Decide the masses first and name them. A horse's head is not a tube: it is a skull
(domed, wide at the temples), a jaw (a separate bar hanging under it), a muzzle (a block), and cheeks
(masseter between mandible and zygomatic arch). Skull and jaw are separate volumes; the jawline is
where they meet.

**Tell.** You are adding a fourth Gaussian to fix a crease.

## 3. Detail before silhouette

**Symptom.** Ribbon hair, eyelid arcs, nostril ellipsoids, lip dots and a catchlight on a form that
still reads as a wedge. The details are correct individually and collectively invisible.

**Why it happens.** Detail is satisfying, fast, and easy to verify in a crop. Silhouette work is slow
and its failures are embarrassing.

**Corrective.** The order of operations. Detail is forbidden while G1 is failing. A crop that makes a
detail legible is evidence about the crop, not about the render.

**Tell.** Your last three commits touched material, hair or eyes, and none touched `proportions`.

## 4. Smooth bumps standing in for sharp anatomy

**Symptom.** Small radial deltas (millimetres) meant to create a jaw, brow or cheek. The result is a
soft lump, or worse, a crease where two deltas overlap.

**Why it happens.** Anatomy has names, and it is tempting to attach a number to every name. But
anatomical features are *edges*: boundaries between planes, where the surface changes direction
quickly.

**Corrective.** Model the edge: a radius step between adjacent stations, a duplicated vertex row with
split normals, or the intersection of two volumes. Then check the scale arithmetic below.

**Scale arithmetic.** A feature is legible when it is at least 2 px at delivery size. Work out the
pixels per millimetre first.

```
px_per_mm = subject_px_height / subject_mm_height
legible   = feature_mm * px_per_mm >= 2
```

A 90 px head on a 590 mm head: 0.153 px/mm. A 6 mm bump is 0.9 px. Invisible. A 35 mm eye is 5.4 px,
which is why the eye read and the jaw did not.

**Tell.** You are tuning a delta below 2 px.

## 5. One view

**Symptom.** The side view is good and the object is wrong. Depth, cross-sections and the join between
parts were never examined.

**Why it happens.** The hero camera is the one that matters for delivery, so it is the only one
rendered.

**Corrective.** Three orthographic views at G1, every time. Front and top catch what side hides: a
shallow torso, a head that is a flat plate in section, a leg that is offset from the shoulder.

**Tell.** Your render log has one camera position in it.

## 6. A point table that cannot see a hole

**Symptom.** Every landmark passes and the object is still not recognised. The features that fail are
the ones made of *missing* material: the loop of a trigger guard, the notch of a rear sight, a nasal
aperture, an eye socket, a wheel arch, the scallops between a bat's fingers, the step of a cheekpiece.
Measured on the model they are flat patches; measured on the landmark table they are invisible, because
none of them is a point.

**Why it happens.** Landmarks are positions, and a position is a single number pair. "This shape encloses
air" and "this edge steps 30 units in value" are statements about topology and about material, and a
point table has no column for either. A closely related version: two landmarks can be individually
inside tolerance while the distance between them is 25% wrong, because one error pushes and the other
pulls, and a per-point threshold sees neither error.

**Corrective.** The G2b feature ledger: one line per identity feature with a type (void, notch,
concavity, crease, ridge, silhouette break, material break), a smallest defining dimension, and that
dimension in pixels at delivery size. A feature under 2 px is a brief defect and returns to the brief, not
to the mesh. Beside the point landmarks, measure at least four inter-landmark ratios with their own
tolerances.

**Tell.** The build's own notes say a feature "is there but too small to resolve", or a manifest reports
13 of 13 landmarks passing and a read test at 3 of 5. Both numbers are true, and together they say the
gate is measuring the wrong thing.

**Evidence.** The four-subject battle test in [battle-test.md](battle-test.md): a skull passed 13 of 13
landmarks with a nasal aperture half the briefed width and a third of its height; a rifle's trigger guard
was a flat bar, not a loop; a wheel-arch lip had no crease; a bat's membrane "read as a flat paddle". The
losing bullet in almost every pair was a void, a notch, a concavity or an edge break.

## Bonus: the primitive default

Capsules for limbs, cones for ears, spheres for eyes, cylinders for necks. Each primitive asserts
something about the subject (see the table in SKILL.md) and the shading advertises the assertion. The
fix is not "use more primitives"; it is to ask what the subject's own section and profile are, then
build that.

---

## Why a workflow skill did not prevent any of this

The 3dviz skill used in that project says the right things at the level of principle: reason about
silhouette and proportions, treat a blockout as a hypothesis, "accidental primitive-like anatomy is a
reason to revisit construction". It did not prevent the failure, and the reason is structural rather
than a defect: it is a decision framework. It routes (kit, custom, sourced asset), it sets intent, it
asks for inspection, and it deliberately declines to be a pass/fail gate: "this is a prompt for
spatial judgment, not a minimum-thickness rule, fixed view count or pass/fail gate".

That is a defensible design for a general skill, and it leaves four things unspecified:

1. **How to acquire and use a reference.** "Useful references" is an instruction without a procedure.
2. **How to measure.** No bounds, no IoU, no landmark error, no display-size arithmetic.
3. **What a pass looks like.** No threshold, so refinement has no stopping condition and no forced
   rebuild.
4. **What construction suits organic anatomy.** The routing table covers kits, assets and custom
   geometry; it does not say that a skull over a jaw is a union, or that a section with four radii
   can carry a cheekbone.

Maquette is the missing substrate: reference first, three numbers, a construction menu, and a stop
rule that turns a third parameter pass into a rebuild.
