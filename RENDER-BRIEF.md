# Render brief — the fixed frame and the 49 renders

Written 21 December 2026. Rewritten at 7:58 PM from his voice note, which replaces the twelve-piece plan.
Every rule below comes from something that actually went wrong in a batch today. Follow it before anything
is keyed.

## 0. THE FIXED FRAME — read this before you generate anything

His words at 7:58 PM: «ابدأ من الأول تاني. خد كل الصور… لازم الجسم قياسات الجسم في الموديل نفسه تكون
واحدة، عشان قياسات التيشيرتات تكون واحدة، عشان قياسات البناطيل تكون موازية ليها وواحدة زي بعضها،
والكوتشيات تكون في الإحداثيات المظبوطة للرجلين».

The reason everything so far looked pasted is that every render was made in its own framing. Stop that.
There is one body, one canvas, one set of coordinates, and every render is made inside it.

### The canvas
- 1024 x 1536 px, portrait, transparent background.
- The body: `k2-body.webp` — him, square to camera, arms down, white vest recoloured to skin tone.
  Its figure occupies y 57 to 1450, x 292 to 713. That is the only body. Do not re-pose it, do not re-frame
  it, do not generate a new model, do not change the lighting.
- Everything below is in those pixel coordinates, on that canvas, and does not move.

### The coordinate table
| piece | box (x0, y0, x1, y1) | meaning |
|---|---|---|
| body | 292, 57, 713, 1450 | head top 57, sole 1450 |
| tops (t-shirt, shirt, polo, hoodie, pullover, sweatshirt) | 289, 286, 717, 756 | shoulder line 286, hem 756 |
| jackets | 288, 285, 718, 785 | shoulder 285, hem 785 (29px longer than a top) |
| bottoms (trousers, jeans) | 333, 730, 673, 1420 | waistband 730, ankle 1420 |
| shoes | 356, 1375, 653, 1471 | shoe top 1375, sole 1471 |
| accessory (scarf n06) | 368, 296, 638, 466 | neck |

These numbers are not invented: every cut-out in the repo (`k2-*.webp`) was already authored to exactly
these boxes — 27 tops share one box, 3 jackets another, 6 bottoms another, 3 shoes another. The frame
already exists; the renders have to land in it instead of replacing it.

### The seam lines the renders must hit
- A top's hem sits at **y 756**; a jacket's hem at **y 785**; a bottom's waistband at **y 730**.
  So a top always meets a bottom with 26px of overlap at the waist, and a jacket covers the top's hem.
- The ankle line is **y 1420** and the shoe top **y 1375**: shoes always overlap the trouser cuff.
- Any top with any bottom, and any jacket with any top, therefore meet at a seam that already lines up,
  with no scaling and no measuring at run time.

### Verification, per render, before it is accepted
1. Open the render on a 1024x1536 canvas.
2. Measure the garment's silhouette bounding box.
3. It must match its row in the table within ±6px on every edge. If it does not, the render is wrong and is
   re-made — do not rescale it afterwards, because a rescaled render reintroduces exactly the problem.
4. The figure must be the same body: head top 57 (±6), sole 1450 (±6), and the shoulders at the same x span.

### What gets rendered, in this order
1. **The fixed frame itself, proven.** Three pieces — one tee, one trouser, one shoe — rendered alone on the
   body in the frame, then composited at their coordinates with no scaling. If the seams do not line up,
   the frame is wrong and everything after it is wasted. Stop and fix the frame first.
2. **All 49 pieces alone, worn.** Every piece on the model by itself. Not a product shot, not a cut-out laid
   on, not copy-paste. His words: «ما تكونش باين إن هي صورة ملزوقة… تكون باين إن الموديل لابسها.» He rejected
   the jacket too: «الجاكيت اللي على الشمال ما هواش مظبوط قد كده».
3. **The jacket states.** Three per jacket — half-zipped, fully zipped, wide open («تلات قفلات»). In each
   one the tee underneath must read correctly, not disappear.
4. **The layering rules.** Pullover under a tee: the collar and sleeve show according to which is longer, so
   a high-collar pullover shows its neck above the tee and a short one does not.

49 pieces alone plus the frame proof fits inside the 210-a-day cap. Do not spend renders on combinations.

## 1. Reference each garment from its own photo, on the fixed body
- Reference the piece itself — its product photo (`p*.webp`) or its cut-out (`k2-<id>.webp`) — plus the body
  `k2-body.webp`. Ask for that garment worn on that body, in that pose, in that frame.
- Do not reference a previous generation's render: `w-f26.jpg` was keyed as the sage BOSS jacket outfit and
  came back with a pink bomber over a grey hoodie. A wrong reference is the only way that happens.

## 2. Framing is the coordinate table, not an opinion
- Render at 1024x1536 so the card is not upscaling.
- Fill the frame as the table says. Generation 5 spent a third of the canvas on empty floor and air, which is
  why the garment read small and flat on the card.

## 3. Pose and state: the fixed body, unchanged
- Square to camera, arms down at the sides, same lighting, same background removal.
- Jacket zipped closed in the default state, as in the Dec 20 crops. Gen 5 opened it over a white tee, which
  reads as hanging off him at small scale. The open states are their own renders, per section 0.

## 4. Shoes come from the same render as the legs
- Shoes must be worn on the feet, in the same photo, at the shoe box in the table.
- No separate shoe cut-out pasted over the legs (the Dec 20 composite's shoes floated and read wrong).

## 5. File names the app already looks for
- A top: `w-n_u_<id>.jpg`. A bottom: `w-n_l_<id>.jpg`.
- Any other name is invisible to the app and the work is wasted.

## 6. Key by inspection, not by request
- After a render comes back, look at it and check against that piece's crop: colour, logo/print, hem length,
  sleeve length, shoe.
- Only then add it to `w-full82.js` and the `__FULL__` key set, keyed to the pieces the render actually shows.
- If a render does not show the requested pieces, do not key it and do not guess a file for the key. Drop the
  key; the try-on card shows «لسه مفيش صورة للطقم ده على الموديل» instead, which is honest.
- Every key already in the set is a claim that the file shows that outfit. One wrong key is worse than a
  missing one.

## Do not
- Do not put a cut-out garment on the body and call it a render. That is the look he rejected at 4:26 PM.
- Do not rescale, crop or re-frame a render to make it fit the coordinate table. Re-make it in the frame.
- Do not key a render whose silhouette misses its box in the table.
- Do not spend renders on combinations. The pieces alone are the work.
