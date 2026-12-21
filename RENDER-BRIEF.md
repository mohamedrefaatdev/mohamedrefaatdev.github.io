# Render brief — the on-model renders

Written 21 December 2026, from comparing the Dec 20 worn crops with the Dec 21 generation-5 renders.
Every rule below comes from something that actually went wrong in the 3:07–8:49 batch. Follow it in the
midnight pass before anything is keyed.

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
