# Case evidence: a horse with the right gait and the wrong body

Measured evidence from the project that set this skill's thresholds. It is useful because the
mechanical work was verified and the form still failed, which is the situation the gates exist for.
Numbers here are measurements from the delivered model, not estimates.

## What was actually verified

- Seamless loop: phase 0 and phase 1 bit-identical, ground advanced exactly one stride per cycle.
- Foot contact: hoof slide under 1e-6 m per stance after the sole-level correction; the earlier 0.28 m
  fore and 0.37 m hind slip was a units bug (plant speed passed where ground rate was expected).
- IK: worst joint residual 9.96e-11 m after a 5-cycle warm start, 3.2e-5 m over 720 samples.
- 16/16 tests, two of which were tautologies in the first version and were replaced.

None of that is visible in a still frame. The still frame is what the user judged, and it read as a
wooden toy.

## The numbers

Measured from the live scene (bind space, vertices whose dominant bone is `head`, 1561 vertices):

| Dimension | Model | Typical riding horse | Verdict |
| --- | --- | --- | --- |
| Head length (poll to muzzle) | 0.587 m | 0.55 to 0.65 m | in range |
| Head depth (crest to jaw) | 0.421 m | about 0.30 m at the cheek | too deep, and smooth |
| Head width (across the cheeks) | 0.212 m | about 0.20 m | in range |

So the head was not too small and not too shallow. It was **too deep in one continuous sweep**, which
is why it read as a wedge: the extra depth was spread evenly along the whole length instead of
concentrated at a jaw.

At delivery, the head was about 210 px in a 1600x1000 capture, about 120 px in a 900 px viewport.

```
1600 px capture: 0.36 px/mm   eye 35 mm = 12.5 px   6 mm = 2.1 px
900 px viewport: 0.20 px/mm   eye 35 mm =  7.1 px   6 mm = 1.2 px
```

Every sculpt term was 6 to 30 mm. At laptop size the small ones are 1 to 2 px, which is a soft lump
or nothing.

## What it looked like, and why

- **Head.** One loft from the withers to the muzzle. The section tapers smoothly from the jaw to the
  nose, so there is no jaw bar, no muzzle block, and the nose ends in a rounded cap that reads as a
  cone tip. The eye sits on a smooth wall with no socket.
- **Neck.** Constant thickness into the head, so the head looks like a small wedge on a pipe.
- **Legs.** Capsule chains with hard material bands at the joints, which reads as bandages.
- **Tail.** Ribbons that still end in wires at the tips.
- **Mane.** Improved from 128 cones to 40 stations of ribbon locks, still heavy over the withers.

## Recorded attempts, in order

This sequence is the evidence behind the two-pass rule: five passes, all on the surface, none on the
construction.

1. **Sculpt terms on the loft.** Cheek +24 mm, mandible -30 mm, throatlatch -6 mm, brow +8 mm, lip
   -20 mm, chin -20 mm. Result: a soft cheek and a V notch at the throat. The notch was two negative
   Gaussians meeting (mandible at 1.09 with sigma 0.09, throatlatch at 0.975 with sigma 0.038). Adding
   a term to hide the notch moved it.
2. **Finer stations.** 132 to 220 stations, 1.4 cm apart. Result: smoother, not more horse.
3. **Hair rebuild.** Ribbon geometry instead of cones. Result: real improvement, and it did nothing
   for the head.
4. **Eye furniture.** Lid ring, lid arc, catchlight, surface-sampled placement. Result: the eye read
   as a glossy bead, because the bead sat on a wall with no socket.
5. **Mouth dots** sampled on the actual skin. Result: 9 dots of 3.6 mm on a 590 mm head, invisible at
   delivery size, and placed 16 cm too far back along the jaw.

Five passes on the surface, none on the construction. That is the two-pass rule being violated
repeatedly, and it is why the last render still looked like a toy.

## The corrective under maquette

1. **G0.** Get a side, front and top reference with a scale. The head length is 0.59 m, so the
   reference can be normalised to that.
2. **G1.** Silhouette the current head alone. The side IoU would have failed on the jaw region, the
   front would have failed on the muzzle, and both failures would have been named regions rather than
   "does not look right".
3. **Construction.** Stop lofting the head. Build:
   - a skull volume: domed, widest at the temples, ending at the brow;
   - a jaw bar: a rounded rod from the throatlatch to the chin, hanging under the skull, meeting the
     cheek at a real angle;
   - a muzzle block: flat-sided, deeper than the nose behind it, with a blunt front;
   - cheeks: masseter mass filling the space between jaw and skull.
   The neck loft ends inside the skull volume, weighted fully to the head bone.
4. **Edges.** The jawline is the intersection of jaw and cheek. The brow is a step, not a bump. The
   nostril is a comma-shaped recess, not an ellipsoid stuck on.
5. **G3.** Judge at 120 px head height before believing any of it.

## Ratios worth checking, not trusting

A horse-art reference sheet states that head length, neck length and the distance from withers to point
of shoulder are roughly equal. That came from a search snippet whose PDF could not be fetched, so treat
it as a hypothesis to verify against your own reference plate. If it holds, it is a cheap sanity check:
three equal lengths on the side view.

## What not to conclude

- Not "the model needed more polygons". It had 220 stations and 30 radial segments.
- Not "the material was wrong". The same material read fine on the barrel.
- Not "the animation was irrelevant". It was the one part that worked, and it made the still frame
  worse by implying a real animal.
