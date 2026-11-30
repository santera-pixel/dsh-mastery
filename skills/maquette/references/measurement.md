# Measurement

Everything here is adaptable, not copy-paste-final. Check API names against the installed three.js
version before relying on them.

## 1. Orthographic silhouette

```js
import * as THREE from 'three';

/**
 * Flat white on transparent, orthographic, fitted to the scene.
 * Returns { data: Uint8Array RGBA, width, height, box }.
 * The mask is the alpha channel.
 */
export function silhouette(renderer, scene, opts = {}) {
  const { width = 512, height = 512, axis = 'z', fit = 1.15, flip = false, fitBox = null } = opts;
  // Pass the same fitBox to model and reference so the two images share a frame.
  // Fitting each to its own bounds hides a size error inside a perfect overlap.
  const box = fitBox ? fitBox.clone() : new THREE.Box3().setFromObject(scene);
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());

  const span = Math.max(size.x, size.y, size.z) * fit;
  const halfH = span * 0.5;
  const halfW = halfH * (width / height);

  const cam = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, 0.1, span * 6);
  const dir = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) }[axis];
  cam.position.copy(centre).addScaledVector(dir, span * 3);
  cam.lookAt(centre);
  cam.updateMatrixWorld();

  const target = new THREE.WebGLRenderTarget(width, height, {
    format: THREE.RGBAFormat,
    type: THREE.UnsignedByteType
  });
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const prevOverride = scene.overrideMaterial;
  const prevAlpha = renderer.getClearAlpha();
  const prevTarget = renderer.getRenderTarget();

  scene.overrideMaterial = white;
  renderer.setRenderTarget(target);
  renderer.setClearColor(0x000000, 0);
  renderer.clear();
  renderer.render(scene, cam);
  const data = new Uint8Array(width * height * 4);
  renderer.readRenderTargetPixels(target, 0, 0, width, height, data);
  if (flip) flipRows(data, width, height);

  scene.overrideMaterial = prevOverride;
  renderer.setRenderTarget(prevTarget);
  renderer.setClearColor(0x000000, prevAlpha);
  white.dispose();
  target.dispose();
  return { data, width, height, box };
}
```

Notes that matter:

- Render the **scene**, not a single object, so children (ears, eyes, hooves) count.
- `Box3.setFromObject` uses each mesh's geometry bounding box, which for a `SkinnedMesh` is the bind
  pose. If the pose differs from bind, compute the box from the skinned positions instead, or the
  camera will mis-frame between poses.
- Read from a render target rather than the canvas. `preserveDrawingBuffer` plus `toDataURL` works but
  forces a PNG decode before you can compare pixels.
- The mask is the alpha channel, or luminance if you cleared to black opaque.

## 2. Intersection over union

```js
// Accepts the { data } object from silhouette() or a raw RGBA array.
export function iou(a, b, { threshold = 127, channel = 3 } = {}) {
  const A = a.data || a, B = b.data || b;
  let inter = 0, union = 0;
  for (let i = 0; i < A.length; i += 4) {
    const p = A[i + channel] > threshold, q = B[i + channel] > threshold;
    if (p || q) union++;
    if (p && q) inter++;
  }
  return union ? inter / union : 0;
}
```

The two images must be the same size **and** the same framing. If you fit each image to its own
object, the IoU compares scale-invariance rather than shape, which can hide a size error. For G1,
frame both with the reference's box, or normalise both to a shared landmark pair (poll and muzzle
tip), then compare.

Report the largest mismatch, not just the score. This returns the box of differing pixels, which tells
you which part of the silhouette is wrong:

```js
export function mismatchBox(a, b, { threshold = 127, channel = 3 } = {}) {
  const w = a.width, h = a.height;
  let minX = w, minY = h, maxX = -1, maxY = -1, count = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const p = a.data[i + channel] > threshold;
      const q = b.data[i + channel] > threshold;
      if (p === q) continue;
      count++;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (!count) return { x: 0, y: 0, w: 0, h: 0, area: 0, share: 0 };
  return {
    x: minX, y: minY,
    w: maxX - minX + 1, h: maxY - minY + 1,
    area: count, share: count / (w * h)
  };
}
```

Row order from `readRenderTargetPixels` is bottom-up; flip both images before this if you want the box
in top-down coordinates.

A single number tells you pass or fail. The mismatch region tells you what to change.

## 3. Per-bone bounds

For a skinned mesh, group vertices by their dominant bone and measure each group. That is how you
measure "the head" rather than "the model".

```js
export function boneBounds(mesh, boneName, { dominance = 0.5 } = {}) {
  const names = mesh.skeleton.bones.map((b) => b.name);
  const index = names.indexOf(boneName);
  if (index < 0) throw new Error(`no bone ${boneName}; have ${names.join(', ')}`);

  const pos = mesh.geometry.attributes.position;
  const si = mesh.geometry.attributes.skinIndex;
  const sw = mesh.geometry.attributes.skinWeight;
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  let count = 0;

  for (let i = 0; i < pos.count; i++) {
    let best = -1, bestWeight = 0;
    for (let k = 0; k < 4; k++) {
      const w = sw.getComponent(i, k);
      if (w > bestWeight) { bestWeight = w; best = si.getComponent(i, k); }
    }
    if (best !== index || bestWeight < dominance) continue;
    v.fromBufferAttribute(pos, i);
    box.expandByPoint(v);
    count++;
  }
  return { box, size: box.getSize(new THREE.Vector3()), count };
}
```

Two cautions: the bounds are in the mesh's bind space, and the dominant-bone split puts the blend
band on one side of the joint. A horse head measured this way includes 10 to 15 cm of neck where the
weights blend, so report the box and the landmark error separately.

## 4. Landmarks from a parametric model

When the model is built from a station table, measure the table, not the mesh. Section radius, centre
offset and station position *are* the landmark coordinates. Mesh measurement is then a cross-check
that catches a table value that never reached the surface (a mis-mapped station, a bad weight, a
clipped normal).

## 5. The read test

```python
from PIL import Image
im = Image.open("render.png")
# the subject's height in the final frame, measured from the hero composition
h = int(round(im.height * subject_fraction))
im.resize((im.width * h // im.height, h), Image.LANCZOS).save("read-test.png")
```

Judge at `read-test.png` only. If you must crop to see a landmark, that is a G1 failure, not a
photography problem.

## 6. Reference alignment

To overlay a photo on an orthographic render:

1. Pick two landmarks visible in both (poll and muzzle tip, wheelbase ends, two window corners).
2. Scale the photo so the landmark distance matches.
3. Translate so one landmark coincides.
4. Check the second landmark. If it does not coincide, the reference is not orthographic and the
   remaining error is perspective, not model error. Say so rather than "fixing" the model against a
   perspective distortion.

Never align by eye against the whole silhouette. Landmark alignment is checkable; "that looks about
right" is not.
