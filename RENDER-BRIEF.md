# Render brief — the on-model renders

Written 21 December 2026, updated 4:27 PM with the render order, from comparing the Dec 20 worn crops with the Dec 21 generation-5 renders.
Every rule below comes from something that actually went wrong in the 3:07–8:49 batch. Follow it in the
midnight pass before anything is keyed.

## 0. ORDER — tops first, then bottoms (4:27 PM, 21 December)
The pasted top is what he rejected, not the bottom. His words at 4:27 PM: «في الصورة اليمين خلي بالك
البنطلون مظبوط والكوتشي مظبوط، بس التيشيرت هو اللي مش مظبوط». So the bottom half built from a worn lower
crop is accepted as-is; a top built from a cut-out is not.

Render in this order and do not skip ahead:
1. The six t-shirts: p01, p03, p21, p23, p24, p25.
2. The two sweatshirts: p06, p07.
3. The four bottoms with no worn lower crop: p10, p18, p19, p20.

Eight edits before the first bottom. One render per piece, worn on him, in the Dec 20 crop framing
(head to ankle for a bottom, head to hem for a top). Once those eight tops exist, every top in the
wardrobe has a worn photo of itself and no combination needs a pasted top.

### Reference images for these twelve — they have no worn crop of their own
Rule 1 below cannot be followed literally for these twelve: the whole reason they are being rendered is that
`w-n_u_<id>.jpg` / `w-n_l_<id>.jpg` does not exist for them. Use instead:
- the garment cut-out `k2-<id>.webp` (transparent, 1024x1536, the garment already fitted to a body box), and
- the body photo `k-base.webp` (him, full body, same studio, white vest).
Ask for the garment worn on that body, same pose and background, then follow rules 2-4 below.
All thirteen files were checked reachable at 6:05 PM on 21 December (HTTP 200):
https://mohamedrefaatdev.github.io/k2-p01.webp, k2-p03, k2-p21, k2-p23, k2-p24, k2-p25,
k2-p06, k2-p07, k2-p10, k2-p18, k2-p19, k2-p20, and k-base.webp.

### File names the app already looks for
The app does not need a code change to pick a render up. Save each result as:
- a top: `w-n_u_<id>.jpg`
- a bottom: `w-n_l_<id>.jpg`
Then the piece has a worn crop of itself and every pairing that uses it builds from two crops. Any other name
is invisible to the app and the work is wasted.

## 1. Garment reference: the Dec 20 worn crop, never the flat product shot
- Reference each garment from `w-n_u_<id>.jpg` (upper body) or `w-n_l_<id>.jpg` (lower body). These already
  show that exact garment on that exact model in that studio, in the right pose.
- Do not reference the flat product shot (`p*.webp`) and do not reference a previous generation's render.
- Why: `w-f26.jpg` was keyed as the sage BOSS jacket outfit and came back with a pink bomber over a grey
  hoodie. A wrong reference is the only way that happens.

## 2. Framing: head to ankle, body fills the frame
- Generation 5 spends roughly a third of the 900x1350 on empty floor and air, which is why the garment reads
  small and flat on the card. The Dec 20 crops fill the frame with the body.
- Frame head-to-ankle with the body filling the frame, feet just inside the bottom edge.
- Render at 1024x1536 so the card is not upscaling. The crops are 320px wide and go soft at card size.

## 3. Pose and state: match the crops
- Square to camera, arms down at the sides.
- Jacket zipped closed, as in the crops. Gen 5 opens it over a white tee, which reads as hanging off him at
  small scale.
- No layering that the outfit does not define.

## 4. Shoes come from the same render
- Shoes must be worn on the feet, in the same photo, matching the shoe in the outfit.
- No separate shoe cut-out pasted over the legs (the Dec 20 composite's shoes floated and read wrong).

## 5. Key by inspection, not by request
- After a render comes back, look at it and check against that piece's crop: colour, logo/print, hem length,
  sleeve length, shoe.
- Only then add it to `w-full82.js` and the `__FULL__` key set, keyed to the pieces the render actually shows.
- If a render does not show the requested pieces, do not key it and do not guess a file for the key. Drop the
  key; the try-on card shows «لسه مفيش صورة للطقم ده على الموديل» instead, which is honest.
- Every key already in the set is a claim that the file shows that outfit. One wrong key is worse than a
  missing one.

## Do not
- Do not restore the Dec 20 two-crop composite as the live try-on. It sits on him properly at the shoulder and
  hem, but the waist seam, the duplicated hands and the scale jump are what he called broken.
- Do not regenerate anything before the version question is settled.
