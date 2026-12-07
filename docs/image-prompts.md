# GetSet — campagnefotografie (prompts en specificaties)

Alle foto's zijn conceptvisualisaties, gegenereerd met Figma AI (model `gpt-image-2.5-flare`) in het Figma-bestand **"GetSet — campagnefotografie website"**. Ze zijn bedoeld tot de echte producten en verpakkingen definitief zijn. Er staan bewust geen logo's of teksten op de verpakkingen: AI-tekst is vaak onleesbaar en het echte logo mag niet nagemaakt worden.

Gedeelde stijl: diep donkerblauw en matzwart, antraciet, subtiele accenten in elektrisch geel (#FFDF00) en turquoise (#00C9BD), low-key studio- of avondlicht, zachte realistische schaduwen, subtiel randlicht, geen neon, geen tekst, geen watermerk.

Per foto maakt `tools/convert_images.py` twee WebP-bestanden: `<naam>.webp` (groot) en `<naam>-sm.webp` (klein, voor mobiel en miniaturen). De website verwacht beide.

| Bestand | Map | Bron (px) | Groot / klein (breedte) | Plek op de site |
|---|---|---|---|---|
| hero-getset | assets/images/hero | 1536×864 | 1536 / 900 | Homepage, hero |
| category-padel | assets/images/categories | 1024×1280 | 1024 / 600 | Homepage, "Choose your sport" |
| category-running | assets/images/categories | 1024×1280 | 1024 / 600 | Homepage, "Choose your sport" |
| padel-banner | assets/images/categories | 1792×768 | 1792 / 900 | Sportpakketten, header bij filter Padel |
| running-banner | assets/images/categories | 1792×768 | 1792 / 900 | Sportpakketten, header bij filter Hardlopen |
| getset-concept | assets/images/lifestyle | 1024×1280 | 1024 / 600 | Homepage, "Less searching. More sporting." |
| brand-statement | assets/images/lifestyle | 1536×864 | 1536 / 900 | Homepage, brand statement |
| about-getset | assets/images/lifestyle | 1280×1024 | 1280 / 700 | Over ons, "Ons verhaal" |
| lifestyle-getset | assets/images/lifestyle | 1024×1280 | 1024 / 600 | Over ons, "Het GetSet-concept" |
| padel-starter-pack (+ -flatlay) | assets/images/products | 1024×1024 | 1024 / 512 | Productkaart, productpagina |
| padel-pro-pack (+ -flatlay) | assets/images/products | 1024×1024 | 1024 / 512 | Productkaart, productpagina |
| running-starter-pack (+ -flatlay) | assets/images/products | 1024×1024 | 1024 / 512 | Productkaart, productpagina |
| running-performance-pack (+ -flatlay) | assets/images/products | 1024×1024 | 1024 / 512 | Productkaart, productpagina |

## Prompts

**hero-getset** (16:9) — Photorealistic premium sports advertising product photograph, wide cinematic 16:9. An opened luxury matte-black rigid gift box (sports starter kit) placed in the RIGHT half of the frame, lid leaning against it, containing neatly arranged real padel equipment: a modern black carbon padel racket with a subtle electric yellow (#FFDF00) edge accent, three yellow padel balls, a slim matte black grip spray can, a rolled white overgrip, a folded charcoal microfiber sports towel with a thin turquoise (#00C9BD) stripe, and a matte black sports water bottle with a turquoise cap. Deep midnight-navy to black seamless studio background. The LEFT 45% of the image is almost empty, very dark and calm (negative space for headline text). Dramatic low-key studio lighting from upper right, soft realistic shadows, subtle cool rim light on the racket and box edges, realistic material textures. High contrast, shallow depth of field, shot on medium-format camera, 50mm, commercial campaign quality. Absolutely no text, no logos, no letters, no watermark. No neon, no glow effects, no people.

**category-padel** (4:5) — Photorealistic commercial sports campaign photograph, vertical 4:5. A padel player mid-forehand on a modern indoor padel court at night, glass walls and dark blue court surface, cinematic low-key lighting with overhead court lights creating rim light. Player wears plain black athletic shirt and shorts with subtle electric yellow details on shoes and wristband, holds a modern black padel racket, a yellow padel ball in motion. Player in the upper and middle part of the frame, the bottom 35% darker court floor (space for text). Natural athletic pose, anatomically correct hands and body, realistic textures, shallow depth of field, deep navy and black palette, high contrast, 35mm. No visible logos, no text, no watermark, no neon glow.

**category-running** (4:5) — Photorealistic commercial running campaign photograph, vertical 4:5. A runner in full stride on a wet city street at blue hour, modern concrete and glass architecture, cool deep-navy ambient light with warm streetlight reflections on wet asphalt, subtle rim light. Dark charcoal technical top and black tights with subtle turquoise details on modern running shoes. Runner in the upper-middle part of the frame, moving left to right, bottom 35% darker street. Natural running form, anatomically correct, slight background motion blur, high contrast, 35mm. No visible logos, no text, no watermark, no neon glow.

**Productfoto's** (1:1, vaste basis voor alle vier) — Photorealistic e-commerce studio product photograph, square 1:1, part of a consistent product series. Seamless dark charcoal-navy (#0B1B33) studio background with soft gradient, camera at 35 degree high angle, centered composition. An opened matte-black rigid sports kit box with the lid standing upright behind it, a thin [yellow | turquoise] stripe on the box edge. [inhoud] Soft large key light from upper left, gentle fill, realistic soft contact shadows, subtle rim light, realistic material textures. Commercial catalog quality. No text, no logos, no letters, no watermark, no people.
- padel-starter-pack (geel): one modern black padel racket with subtle yellow accent, three yellow padel balls, one rolled white overgrip, one folded charcoal microfiber sports towel. Simple, clean presentation.
- padel-pro-pack (geel, "slightly larger, more premium version"): black carbon padel racket, three yellow padel balls, slim matte-black grip spray can, three rolled white overgrips, folded charcoal towel, matte-black water bottle with yellow cap.
- running-starter-pack (turquoise): rolled black running socks with turquoise heel, matte-black water bottle with turquoise cap, black neoprene running armband phone holder, reflective slap wristband and reflective clip-on band. No phone.
- running-performance-pack (turquoise, "more premium"): running socks, black running waist belt with zip pocket, water bottle with turquoise cap, reflective slap band and reflective strap, folded charcoal towel, running armband phone holder. No phone.

**…-flatlay** (1:1) — Photorealistic top-down flat-lay e-commerce photograph, square 1:1, part of a consistent product series. Seamless dark charcoal-navy (#0B1B33) background. Neatly arranged with even spacing: [dezelfde inhoud als de productfoto] and a closed matte-black rigid kit box with a thin [yellow | turquoise] edge stripe. Soft even studio lighting from above, subtle soft shadows, realistic textures. Clean catalog style. No text, no logos, no letters, no watermark, no people.

**getset-concept** (4:5) — Photorealistic premium close-up product detail photograph, vertical 4:5. Tight diagonal composition on a matte black surface: the corner of a matte-black kit box with a thin yellow edge stripe, the carbon-weave face of a black padel racket, a folded charcoal terry towel with a thin turquoise stripe, a matte-black grip spray can and part of a matte-black water bottle with turquoise cap. Emphasis on material quality, shallow depth of field with the racket face sharp, dramatic low-key side light, macro 100mm. No text, no logos, no watermark, no people.

**brand-statement** (16:9) — Photorealistic wide cinematic sports campaign photograph. An athlete crouched on one knee tying the laces of black running shoes at the edge of an empty dark sports space before training, side view, early morning blue light through tall industrial windows, strong rim light. Plain black training clothes, face turned away (anonymous), subtle turquoise shoe detail. Athlete in the RIGHT third; left and center dark and calm (space for headline). Mood of preparation and beginning. Film grain, anamorphic look. No text, no logos, no watermark, no neon.

**about-getset** (5:4) — Photorealistic lifestyle photograph. Over-the-shoulder close view of a person's hands opening a matte-black kit box on a wooden bench in a modern locker room, revealing a black padel racket, yellow padel balls and a folded charcoal towel; thin yellow stripe on the lid. Only hands and forearms visible, black training top, face not visible. Soft window light mixed with low-key ambient light, shallow depth of field, anatomically correct hands. No text, no logos, no watermark.

**lifestyle-getset** (4:5) — Photorealistic lifestyle still-life. An open black sports duffel bag on a dark concrete floor next to a wooden locker-room bench with gear: black padel racket, matte-black bottle with turquoise cap, rolled black running socks, charcoal towel with turquoise stripe, black running waist belt and a closed matte-black kit box with a thin yellow edge stripe. Moody side window light, realistic textures. No people, no text, no logos, no watermark.

**padel-banner** (21:9) — Photorealistic ultra-wide cinematic banner. An empty modern indoor padel court at night from a low angle behind the glass back wall, dark blue surface with white lines, net in the middle, overhead lights reflecting on the glass. A black padel racket and three yellow padel balls on the court floor in the right third. Left half darker and calm (space for title). No people, no text, no logos, no watermark, no neon.

**running-banner** (21:9) — Photorealistic ultra-wide cinematic banner. A runner seen from the side crossing a modern concrete pedestrian bridge at blue hour, glass office towers behind, wet ground with city-light reflections. Runner small-to-medium in the right third, dark technical clothes with subtle turquoise shoe details. Left half darker and calm. Slight motion blur, cinematic grade. No text, no logos, no watermark, no neon.
