---
name: material-mastery
description: Use when surfaces must read as a specific substance rather than a colour: animal hide, keratin, hair, wet eye, brass, leather, dust. Load when a model looks plastic, waxy or painted, when adding texture is not fixing the read, or when choosing roughness, metalness, sheen and texture scale for a physical material.
---

# Material mastery

A material is an argument about what a surface is made of. Shading advertises that argument to the
viewer directly, which is why a wrong material is louder than a wrong polygon: it says "this is
manufactured" or "this is a costume" on every frame.

The law here is one line: **value first, material second, light third.** Materials do not create form,
they describe it. A surface cannot pay for a shape that is not there, and a shiny surface cannot pay
for one either.

## Value structure before any material

Render the blockout with a flat mid-grey material. If the form does not read in that render, stop: the
problem is upstream, in maquette. Then render with three flat values only, placed according to the
brief's value plan. Only then author albedo.

A DCC habit worth stealing: check the notan first, as a thumbnail. A horse that reads as a horse at
64 px in three values will read at any size. One that needs its coat texture to be legible is being
carried by texture, and texture does not survive the delivery size.

## What materials assert

Same discipline as the primitive audit: every parameter makes a claim, and the claim is either true of
the subject or a lie the shading will publish.

| Parameter | Asserts | Lies when |
| --- | --- | --- |
| Uniform roughness across a large surface | manufactured, moulded, or wet | the subject is hide, stone, wood, cloth |
| `clearcoat`, high | sealed, varnished, wet | nothing on the object was sealed |
| `sheen`, moderate | fibre, velvet, dust bloom | the surface is bare skin or metal |
| `metalness: 1` with no environment | flat grey plastic | the subject is metal |
| Pure black albedo | a hole or an absence | the subject is dark hair, coal, rubber |
| Pure white albedo | a light source | the subject is white cloth, chalk, snow |
| Roughness below 0.15 everywhere | polished, artificial | the subject is an animal |
| A noise map at one frequency | a rendered texture, not a material | the subject has grain, weave or hair direction |

## Albedo discipline

- Keep base colour inside 0.02 to 0.92 relative luminance. `#000000` and `#ffffff` are not materials.
- Large areas live between 0.15 and 0.75. Contrast comes from light and roughness, not from pushing
  albedo to the ends.
- One colour per material, then a map for variation. A gradient of five browns is a palette; a single
  brown with a roughness map is a surface.
- Check the albedo under the delivery light, not in the material editor. Tone mapping lifts and crushes
  values, and a hex that looks correct in isolation is a different colour after ACES.

## Texel density and scale arithmetic

The two-pixel rule applies to texture exactly as it applies to geometry:

```
px_per_metre = subject_px_height / subject_height_m
features_needed_px = feature_m * px_per_metre >= 2
```

A 380 px horse that is 1.6 m tall is 238 px/m. A 20 mm hair strand is 4.8 px, so hair cards are
legible; a 2 mm pore is 0.5 px, so pore maps are decoration for the artist, not for the viewer. Choose
texture resolution from the smallest feature that must read, and set repeats from real-world size so
the pattern does not change scale between objects.

## Roughness is the craft

Roughness variation is what separates a substance from a colour, and it is the channel most often left
flat. Practical ranges, for physically based renderers, before tone mapping:

| Substance | Roughness | Notes |
| --- | --- | --- |
| Short animal coat | 0.45 to 0.75, streak map along hair flow | `sheen` 0.2 to 0.5, sheen colour warmer and lighter than albedo |
| Long hair, mane, tail | 0.55 to 0.8 | alpha-tested cards, never one plane with noise |
| Keratin, hoof | 0.28 to 0.45, slightly glossy at the coronet | clearcoat 0.2 to 0.4 locally |
| Eye | 0.05 to 0.15 | clearcoat 1.0; the catchlight is geometry or a light, not a decal |
| Wet muzzle, nostrils | 0.1 to 0.25 | small area, high contrast, reads as life |
| Brass, polished | 0.25 to 0.4, metalness 1 | needs a real environment; otherwise grey plastic |
| Leather | 0.5 to 0.7 | lower on wear edges, higher in creases |
| Ground, dust, ash | 0.85 to 0.95 | value variation beats normal detail |

Streak maps matter more than noise maps on an animal: hair has direction, and a directional roughness
or normal perturbation along the flow reads as coat from any angle, where isotropic noise reads as
sand.

## The three-light test

Before believing a material, render it three times, once per light, with the other two off:

1. **Key alone.** Does the form read? If not, the material is compensating for a shape, which is the
   lie in the next section.
2. **Fill alone.** Are the shadow values still legible, or has everything gone to black?
3. **Rim alone.** Is the silhouette separated from the background? This is the only light that proves
   the outline, and the outline is what maquette gated.

Then all three together: nothing may blow out to pure white or crush to pure black on a surface that
is not a light source.

## The material lie

If a material makes a wrong form look acceptable, it is a lie and it will fail the moment the camera
moves. The test: patch the object flat grey, and re-render from the same camera. If the silhouette
stops reading, the material was the whole performance.

For a dark studio scene the commonest version is the rim light: a brass edge on a bad flank looks
sculptural until the light moves. Judge the form in the key-alone render, not in the hero render.

## Separation is a number

Value structure inside the object is half the job. The other half is whether the object is separated
from what is behind it and from itself, at the size it will be seen:

- **Subject against background.** Sample the subject's mid-tone and the background, in 0-255 sRGB
  luminance, on the shipped render at delivery size. Below **25 units** the outline goes soft when the
  image is downscaled, and the silhouette that maquette gated stops being visible.
- **Adjacent masses on the same object.** Steel against walnut, membrane against body, limb against
  torso. Below **25 units** the two masses read as one, and the form work that separated them is spent
  for nothing.

**Check the background at G0, not at G5.** If the brief fixes a background value, compare the subject's
declared mid-tone against it before modelling. A brief asking for a mid-grey car on a mid-grey ground is
asking for an invisible silhouette, and no material pass fixes that: the car either changes value or the
ground does. In run 2 of the battle test a hatchback's own numbers failed the separation gate at 16.9 and
18.0 units purely because the fixed background sat 17 units from its body, and the same model would have
passed against a background at 62 or 138 without changing a single polygon. That is a brief defect
surfacing at the last gate, which is the most expensive place to find it.

### The three numbers, taken the same way twice

"Separation is 28" is not a measurement until the site is stated. A mid-tone can clear the threshold
while the lit edge fails, and two people sampling "the mid-tone" by hand get different numbers. Take
all three on the shipped render at delivery size:

1. **Background.** Four corner patches, 12 by 12 px. They agree to within a unit, or the background is
   not flat and has to be measured where it actually is.
2. **Subject mid-tone.** The median luminance of every pixel more than 8 units from the background, not
   a patch you chose because it looked representative. This is the number the 25-unit rule is written
   against.
3. **The outline.** The median absolute delta between a point 3 px inside the silhouette and a point 3 px
   outside it, around the whole perimeter, plus the percentage of that perimeter under 25 units. The
   outline passes when **no more than a quarter of its samples sit under 25**; the median is context, not
   the verdict, because half the rim can be bright while the lit quarter is not.

The third one is not optional, and it is the one a rule that stops at the mid-tone leaves out. A measured
skull cleared step 2 at 32.0 units, with the lit crown of its vault only 15.7 units from the ground and
**45%** of the silhouette perimeter under 25. The mid-tone was honest and the outline still went soft: the
eye reads the outline, so the outline is what the number has to describe. That share moves only between
41.7% and 49.5% across mask thresholds from 4 to 12, so it is a property of the render, not the sampling.

A patch under 12 by 12 px is not a patch. At 160 px delivery, a 7 px patch moves by several units from
antialiasing alone, which is a fifth of the threshold.

**Use the script, not a spreadsheet.** [../maquette/scripts/imgmeasure.py](../maquette/scripts/imgmeasure.py)
runs all three on a PNG with Pillow and prints key=value lines: `autosep` for steps 1 and 2, `outline`
for step 3, `rect` and `sep` for any named patch pair, `hist` for the value distribution, `point` for a
single pixel with its coordinates, `crops` for a nearest-neighbour zoom that adds no invented values.
Quote the command beside the number, in the report, so the next reader can re-run it instead of
believing it. If that path does not resolve in your install, copy the file next to the render; do not
substitute an eyeball for it.

25 is not arbitrary and not a preference: it is the value at which the two pairs in the maquette battle
test sorted exactly the way four independent scorers sorted them. A bat body 7.7 units from its
background lost its wing edges at 160 px and lost the pair; a bat 93 units from its background kept
them. A rifle whose steel sat 20 units from its walnut read as one dark mass at delivery size; one at
63 units did not.

Separation is cheap and it is upstream of texture: it costs a light, an albedo step or a background
value, and no amount of detail buys it back. Measure it at delivery size, because that is where the
downscale eats the edge.

## G5 Material gate

Report all seven numbers:

1. No albedo outside 0.02 to 0.92 relative luminance, checked on the shipped maps.
2. Roughness standard deviation at or above 0.08 on every organic surface. A constant is a fail.
3. Texel density at or above 2 px for every authored feature at delivery size.
4. Metalness above 0 only where an environment map exists, and the metal visibly reflects it.
5. Three-light test passes: form reads in key alone, shadows in fill alone, silhouette in rim alone.
6. Value histogram of the subject matches the brief's three-value plan within one step.
7. Separation at delivery size: subject to background and every adjacent material pair at or above 25
   units of sRGB luminance, measured on the shipped render, not on the material in isolation. All three
   sites from "The three numbers" are reported: background, subject mid-tone, and the outline median
   with the share of the perimeter under 25. A mid-tone pass beside an outline share over 25% is a fail.

A material that passes 1 to 4 but fails 5 is compensating for form, and the fix is upstream. A render
that passes 1 to 6 and fails 7 is a good surface that cannot be seen.

## Anti-patterns, with the number that names each one

A general instruction to "make it look real" fails, because every one of these looks plausible to the
person who made it. Name the pattern, name the measurement that proves it, and the fix follows:

| Pattern | What it looks like | The measurement that names it | Fix |
| --- | --- | --- | --- |
| Painted clay | rich albedo, one roughness value everywhere | roughness deviation under 0.08 on a hide | streak map along the flow, two roughness values per material |
| Glazed ceramic | hide, cloth and stone with the same hard highlight | clearcoat above 0 on a surface the brief calls hide, stone or cloth | clearcoat only on keratin, wet muzzle, eye |
| Grey plastic metal | brass reads matte, nothing reflects it | metalness above 0 with no environment map, or the metal's luma matching a dielectric neighbour | add a real environment, or set metalness to 0 |
| Sand | texture that looks the same from any angle | the normal map's autocorrelation is the same along the flow and across it | directional streak map, keyed to hair flow |
| Editor-zoom texture | pores, weave and scratches nobody sees at delivery | feature size in px at delivery, from `pxm` | author only what lands at or above 2 px, drop the rest |
| Material as concealment | the form reads only in the hero render | flat grey re-render: separation drops below 25 or the silhouette stops reading | fix the form upstream, in maquette G1 to G3 |
| Pure black and white | `#000` and `#fff` in the base colour | albedo outside 0.02 to 0.92 on the shipped maps | clamp into range, get the contrast from light |

## Run to the gate

The material pass is finished when G5 has seven numbers, not when the render looks plausible.

- Ordinary obstacles are worked through, not reported as a stop: a render that throws, a missing
  module, a locked file, a crop that came back empty, a number that lands on the wrong side of the
  threshold. Diagnose, change the route, run it again.
- Stop for three reasons only, and say which: a gate cannot be run with the tools you have; the choice
  belongs to the user (subject, tier, budget); or something outside your authority is blocking.
- Do not end a turn on "next I will measure X" while X is still unmeasured. Announce the next action in
  the same message as doing it.
- Do not ask permission for the routine steps this skill already prescribes.

## Report block

End with this, filled. A reader who was not in the session reads the last block and nothing else, so it
carries the numbers, not a summary of the effort:

```
Delivery: 320 px, subject 232 px tall, shipped render at that size
G5: albedo 0.04-0.86 ok | roughness sd 0.14 ok | texel 2.6 px ok | metalness 0 with no env ok
    three-light: key ok, fill ok, rim ok
    histogram: p10 44.7 p50 122.0 p90 172.4, plan mid-heavy, within one step
    separation: mid-tone 32.0 (bg 150.0, subject median 118.0), outline median 28.1, 45% under 25  <- fail
Evidence: python imgmeasure.py autosep a-160.png; python imgmeasure.py outline a-160.png
Verdict: fail, 45% of the outline under 25, fix the background value at G0 and re-run
```

A report that says "the material reads nicely" after seven numbers is fine. A report with no numbers is
an opinion with a keyboard.

## What this skill refuses to do

- It will not fix a silhouette, a proportion or a body plan.
- It will not make a flat-roughness `MeshStandardMaterial` read as skin.
- It will not accept "it looks better with the coat on" as evidence.
