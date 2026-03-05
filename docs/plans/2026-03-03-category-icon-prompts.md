# Category Icon Prompt System — All 67 Categories

> **Purpose**: Complete prompt instruction document for generating consistent category icons across all 67 Taskly service categories using gpt-image-1.5.

---

## Brand Style Guide

### Colors
| Role | Color | Hex |
|------|-------|-----|
| Primary (teal) | Teal | `#0D6B6E` |
| Accent (terracotta) | Terracotta | `#D8784E` |

Only these two colors are used. No other fill colors, no black, no white, no gray.

### Constraints
- **Style**: Flat 2-color, solid fills only
- **Model**: gpt-image-1.5
- **Background**: Transparent
- **Size**: 1024×1024
- **Output format**: PNG
- **Output path**: `public/icons/categories/{slug}.png`

### Design Principles
- Nordic Scandinavian aesthetic: simple, functional, restrained
- Every icon is a single centered object composition
- No gradients, no strokes, no outlines, no drop shadows
- No text, no people, no hands, no faces
- Must read clearly at 64×64 display size
- Generous padding on all sides

---

## Prompt Template

Every prompt is assembled from four parts:

```
STYLE_PREFIX + SUBJECT_DESCRIPTION + COLOR_ASSIGNMENT + CONSTRAINT_SUFFIX
```

### STYLE_PREFIX (identical for all 67)

```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained.
```

### COLOR_ASSIGNMENT pattern

```
The [primary element] is filled with solid teal (#0D6B6E). The [accent element] is filled with solid terracotta (#D8784E). No other colors. Transparent background.
```

### CONSTRAINT_SUFFIX (identical for all 67)

```
No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

## Generation Instructions

For each icon below, copy the **Full prompt** text and generate with:
- **Model**: gpt-image-1.5
- **Size**: 1024×1024
- **Background**: Transparent
- **Output**: `public/icons/categories/{slug}.png`

---

## All 67 Category Prompts

### Group 1: Bad & Våtrom (6)

**Differentiation**: Bathtub vs membrane roll vs tile grid vs toilet vs floor plan vs water-shield. No two icons share the same primary shape.

---

#### 1. Baderom (`baderom`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A freestanding bathtub with a curved shower head above it, water droplets falling from the shower head. The bathtub body is filled with solid teal (#0D6B6E). The shower head and water droplets are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 2. Membranlegging (`membranlegging`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A roll of waterproof membrane being unrolled across a flat surface, showing the rolled portion and the laid-flat portion with visible overlap seam. The membrane roll is filled with solid teal (#0D6B6E). The laid-flat sheet and seam line are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 3. Flislegging (`flislegging`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A grid of four square tiles arranged in a 2×2 pattern with visible grout lines between them, a notched trowel placed diagonally in front. The four tiles are filled with solid teal (#0D6B6E). The notched trowel is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 4. Sanitærarbeid (`sanitararbeid`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A toilet viewed from the side in a simplified profile silhouette, with a small water valve handle next to it. The toilet body is filled with solid teal (#0D6B6E). The valve handle is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 5. Baderomsdesign (`baderomsdesign`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A top-down floor plan outline showing a rectangular room with a bathtub shape in one corner and a circular sink shape in another, drawn with thick geometric lines. The floor plan outline and bathtub shape are filled with solid teal (#0D6B6E). The sink circle is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 6. Våtromstetting (`vatromstetting`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A large water droplet shape with a checkmark/shield symbol overlaid on it, representing waterproofing and sealing. The water droplet is filled with solid teal (#0D6B6E). The shield/checkmark overlay is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

### Group 2: Kjøkken & Garderobe (5)

**Differentiation**: Full kitchen counter vs isolated countertop slab vs wardrobe cabinet vs wall shelves vs appliance front.

---

#### 7. Kjøkken (`kjokken`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A kitchen counter in side profile with upper cabinets above and a range hood in the center, simplified to geometric rectangles. The cabinet bodies and counter are filled with solid teal (#0D6B6E). The range hood is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 8. Benkeplater (`benkeplater`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A thick rectangular countertop slab shown in three-quarter perspective, with a clean beveled front edge. The countertop slab is filled with solid teal (#0D6B6E). The beveled front edge is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 9. Garderobeløsninger (`garderobelosninger`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A tall wardrobe cabinet with two sliding doors, one door slightly open revealing a hanging clothes rod inside. The cabinet body and doors are filled with solid teal (#0D6B6E). The hanging rod and a single hanger shape are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 10. Innredningssnekker (`innredningssnekker`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A set of floating wall shelves — three horizontal planks at different heights mounted on a vertical support, with a small decorative object on one shelf. The shelves and vertical support are filled with solid teal (#0D6B6E). The small decorative object is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 11. Hvitevareinstallasjon (`hvitevarer`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. Front view of a dishwasher or washing machine as a rounded rectangle with a circular door window and a small control panel at top. The machine body is filled with solid teal (#0D6B6E). The circular door window is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

### Group 3: Gulv & Overflater (6)

**Differentiation**: Mallet+planks (generic install), herringbone pattern (parkett), click-lock cross-section (laminat), flexible roll (vinyl), pour/puddle (epoxy), sanding machine (sliping). Each icon depicts either the material's unique visual characteristic or the installation process.

---

#### 12. Gulvlegging (`gulvlegging`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. Three wooden floor planks laid side by side with a rubber mallet positioned above, about to tap one plank into place. The three planks are filled with solid teal (#0D6B6E). The rubber mallet is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 13. Parkett (`parkett`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A section of herringbone parquet floor pattern — six short rectangular planks arranged in a classic zigzag herringbone formation. The parquet planks are filled with solid teal (#0D6B6E). One accent plank in the pattern is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 14. Laminat (`laminat`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. Cross-section cutaway of a single click-lock laminate plank showing the top surface layer and the click-joint profile at the edge, viewed from the side. The plank body is filled with solid teal (#0D6B6E). The click-joint profile detail is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 15. Vinylgulv (`vinylgulv`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A partially unrolled roll of flexible vinyl flooring, showing the roll cylinder and the flat portion curling outward. The roll cylinder is filled with solid teal (#0D6B6E). The unrolled flat portion is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 16. Epoxygulv (`epoxygulv`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A paint-pour bucket tipped on its side with a smooth glossy puddle spreading outward in an organic shape, representing a self-leveling epoxy pour. The bucket is filled with solid teal (#0D6B6E). The smooth puddle is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 17. Gulvsliping (`gulvsliping`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A floor sanding machine in simplified side profile — a wide flat base with a handle rising up at an angle. The machine base is filled with solid teal (#0D6B6E). The handle is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

### Group 4: Tak & Fasade (7)

**Differentiation**: Full roof vs building front vs gutter/downspout vs wall cross-section vs balcony railing vs roof patch vs skylight.

---

#### 18. Takarbeid (`takarbeid`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A house roof silhouette in profile — a triangular gable roof with overlapping shingle rows visible, and a small chimney on one side. The roof shape and shingles are filled with solid teal (#0D6B6E). The chimney is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 19. Fasade (`fasade`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. Front elevation of a simple house facade — a rectangular wall with two symmetrical windows and a centered front door, viewed straight on. The wall and windows are filled with solid teal (#0D6B6E). The front door is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 20. Takrenner (`takrenner`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A roof edge in profile with an L-shaped gutter channel attached, and a vertical downspout pipe descending from it with water droplets at the bottom. The gutter channel and downspout are filled with solid teal (#0D6B6E). The water droplets are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 21. Etterisolering (`etterisolering`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A wall cross-section showing three visible layers: outer cladding, insulation batting (shown as a wavy pattern), and inner wall surface. The outer cladding and inner wall are filled with solid teal (#0D6B6E). The insulation layer is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 22. Balkongrenovering (`balkongrenovering`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A balcony viewed from the side — a horizontal slab projecting outward with a vertical railing of three simple balusters. The slab and railing posts are filled with solid teal (#0D6B6E). The top handrail is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 23. Taktetting (`taktetting`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A triangular roof section with a circular patch area highlighted on the surface, a small tube of sealant pointed at the patch. The roof surface is filled with solid teal (#0D6B6E). The patch area and sealant tube are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 24. Takvindu (`takvindu`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A sloped roof surface with a rectangular skylight window set into it, the window slightly open at the top hinge. The roof slope is filled with solid teal (#0D6B6E). The skylight window frame is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

### Group 5: Hage & Utendørs (8)

**Differentiation**: Spade+seedling vs landscape clipboard vs deck platform vs fence+gate vs drainage cross-section vs garage front vs tree stump+saw vs paving stones.

---

#### 25. Hagearbeid (`hagearbeid`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A garden spade stuck into a small mound of soil with a leafy seedling growing beside it. The spade and soil mound are filled with solid teal (#0D6B6E). The seedling leaves are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 26. Hagedesign (`hagedesign`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A landscape plan drawn on a clipboard — a rectangular plan view showing a winding garden path, circular tree canopies, and a rectangular patio area. The clipboard and plan outline are filled with solid teal (#0D6B6E). The winding path line is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 27. Terrasse & Platting (`terrasse`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A wooden deck platform shown in three-quarter perspective, with parallel plank lines visible and two small step risers at the front edge. The deck planks are filled with solid teal (#0D6B6E). The step risers are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 28. Gjerde & Port (`gjerde`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. Three vertical fence posts connected by two horizontal rails, with a small gate section in the middle that is slightly open. The fence posts and rails are filled with solid teal (#0D6B6E). The gate section is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 29. Drenering (`drenering`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A cross-section of ground showing a perforated drainage pipe buried in gravel, with arrows showing water flow direction downward into the pipe. The ground section and pipe are filled with solid teal (#0D6B6E). The water flow arrows are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 30. Garasje & Carport (`garasje`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. Front view of a garage building — a rectangular structure with a large segmented garage door and a peaked roof. The building and roof are filled with solid teal (#0D6B6E). The garage door is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 31. Trefelling (`trefelling`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A tree stump with visible growth rings and a two-person crosscut saw leaning against it. The tree stump/trunk is filled with solid teal (#0D6B6E). The saw blade is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 32. Utemiljø & Steinlegging (`utemiljo`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A section of paving stones laid in a running bond pattern — six rectangular pavers arranged in an offset brick-like formation, with sand joints visible between them. The paving stones are filled with solid teal (#0D6B6E). One accent paver is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

### Group 6: Elektro & Teknikk (7)

**Differentiation**: Lightning bolt+plug vs EV charger vs solar panel vs house+wifi vs security camera vs pendant lamp vs breaker panel. Each technology has its own iconic object.

---

#### 33. Elektriker (`elektriker`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A large lightning bolt symbol with a power plug silhouette at its base. The lightning bolt is filled with solid teal (#0D6B6E). The power plug is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 34. Elbil-lader (`elbil-lader`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. An electric vehicle charging connector plug (chunky gun-shaped handle) with a lightning bolt symbol on its face. The charging plug body is filled with solid teal (#0D6B6E). The lightning bolt symbol is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 35. Solceller (`solceller`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A rectangular solar panel grid tilted at an angle, with a small sun symbol (circle with short rays) above it. The solar panel is filled with solid teal (#0D6B6E). The sun symbol is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 36. Smart-hjem (`smart-hjem`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A house silhouette outline with a Wi-Fi signal arc (three curved lines) emanating from the roof peak. The house silhouette is filled with solid teal (#0D6B6E). The Wi-Fi arcs are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 37. Alarm & Sikkerhet (`alarm-sikkerhet`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A security camera in profile — a cylindrical lens body mounted on a wall bracket, with two small signal-wave arcs in front of the lens. The camera body and bracket are filled with solid teal (#0D6B6E). The signal arcs are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 38. Belysning (`belysning`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A pendant ceiling lamp — a conical lampshade hanging from a cord, with three short light-ray lines emanating downward from the bulb. The lampshade and cord are filled with solid teal (#0D6B6E). The light-ray lines are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 39. Sikringsskap & Jordfeil (`sikringsskap`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. Front view of an electrical breaker panel box with its door open, showing a column of small rectangular breaker switches inside. The panel box body is filled with solid teal (#0D6B6E). The breaker switches are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

### Group 7: Rør & VVS (7)

**Differentiation**: Pipe wrench vs heat pump box vs cracked leaking pipe vs drain cover vs vertical tank vs wall radiator vs floor cross-section with coils. Each shows completely different hardware.

---

#### 40. Rørlegger (`rorlegger`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A large pipe wrench gripping a horizontal pipe fitting, viewed from the side. The pipe wrench is filled with solid teal (#0D6B6E). The pipe fitting is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 41. Varmesystemer (`varmesystemer`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. An outdoor heat pump unit — a rectangular box with a large circular fan grille on the front face, viewed from a three-quarter angle. The heat pump body is filled with solid teal (#0D6B6E). The circular fan grille is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 42. Vannlekkasje (`vannlekkasje`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A horizontal pipe with a crack or break in the middle, with three water droplets falling from the crack. The pipe is filled with solid teal (#0D6B6E). The water droplets and crack mark are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 43. Avløp & Kloakk (`avlop`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A circular drain cover viewed from above, with radial slot openings in the grate, and a small swirl of water going down the center. The circular drain cover is filled with solid teal (#0D6B6E). The water swirl is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 44. Varmtvannsbereder (`varmtvannsbereder`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A tall cylindrical hot water tank standing upright with two small pipe connections at the top and a temperature gauge on the front. The tank body is filled with solid teal (#0D6B6E). The temperature gauge is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 45. Sentralvarme (`sentralvarme`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A wall-mounted panel radiator viewed from the front — a wide rectangular shape with vertical fin lines inside. The radiator body is filled with solid teal (#0D6B6E). Two small heat-wave lines rising from the top are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 46. Gulvvarme (`gulvvarme`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A cross-section of a floor showing a surface layer on top and a serpentine heating pipe/coil running underneath in a zigzag pattern. The floor surface layer is filled with solid teal (#0D6B6E). The serpentine heating coil is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

### Group 8: Maling & Overflatebehandling (6)

**Differentiation**: Paint roller vs wallpaper sheet vs brush on wood grain vs putty knife vs house+roller vs decorative pattern swatch. Maling vs Fasademaling: interior = just roller mid-stroke, exterior = house silhouette + roller.

---

#### 47. Maling (`maling`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A paint roller with a thick cylindrical roller head, shown mid-stroke leaving a wide painted stripe behind it. The roller handle and frame are filled with solid teal (#0D6B6E). The roller head and paint stripe are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 48. Tapetsering (`tapetsering`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A section of wallpaper being applied to a wall — a rectangular sheet partially attached with the bottom corner curling away from the wall surface. The wall surface is filled with solid teal (#0D6B6E). The wallpaper sheet is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 49. Beis & Lakk (`beis-lakk`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A flat paintbrush lying across the top of a wood plank, the plank showing visible wood grain lines running horizontally. The wood plank with grain lines is filled with solid teal (#0D6B6E). The paintbrush is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 50. Sparkling (`sparkling`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A wide putty knife / sparkling knife with a flat rectangular blade and a short handle, shown at a slight angle as if smoothing a surface. The blade is filled with solid teal (#0D6B6E). The handle is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 51. Fasademaling (`fasademaling`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A simplified house silhouette in side view with a large paint roller positioned next to the wall, painting the exterior. The house silhouette is filled with solid teal (#0D6B6E). The paint roller and paint coverage area are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 52. Dekorasjonsmaling (`dekorasjonsmaling`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A square paint swatch or sample tile showing a geometric decorative pattern — concentric diamonds or a simple stenciled motif. The outer swatch border is filled with solid teal (#0D6B6E). The decorative pattern inside is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

### Group 9: Snekker & Bygg (8)

**Differentiation**: Hammer+saw vs house+extension vs glass veranda vs small shed vs window frame vs door vs brick wall vs concrete mixer. Each is a fundamentally different structure or tool.

---

#### 53. Snekker (`snekker`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A claw hammer crossed over a handsaw in an X arrangement, both tools simplified to geometric shapes. The hammer is filled with solid teal (#0D6B6E). The handsaw is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 54. Tilbygg & Påbygg (`tilbygg`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A house silhouette with a smaller rectangular extension attached to one side, showing the original roofline and the new lower addition roof. The original house is filled with solid teal (#0D6B6E). The extension addition is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 55. Verandabygging (`verandabygging`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A glass-enclosed veranda structure — a rectangular room with large window panels on the front and side, and a flat or sloped roof. The structural frame and roof are filled with solid teal (#0D6B6E). The glass window panels are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 56. Bod & Loftutbygging (`bod-loft`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A small pitched-roof shed or storage building viewed from front, with a single door. The building body is filled with solid teal (#0D6B6E). The door is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 57. Vinduer (`vinduer`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A window frame with four panes divided by a cross muntin — the classic four-pane window viewed from front. The outer frame is filled with solid teal (#0D6B6E). The cross muntin dividers are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 58. Dører (`dorer`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A single door with a rectangular panel design and a round door handle, viewed from the front. The door body and panels are filled with solid teal (#0D6B6E). The door handle is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 59. Murerarbeid (`murerarbeid`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A section of brick wall showing six bricks arranged in a running bond pattern (offset rows), with a mason's trowel placed in front. The bricks and mortar lines are filled with solid teal (#0D6B6E). The mason's trowel is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 60. Betongarbeid (`betongarbeid`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A concrete mixer drum on wheels, viewed from the side — the drum shape tilted at an angle with its opening facing right. The mixer drum is filled with solid teal (#0D6B6E). The wheels and frame are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

### Group 10: Service & Annet (7)

**Differentiation**: Spray bottle vs moving box vs key vs bug shield vs glass pane vs welding mask vs wrench+screwdriver. Each service is inherently distinct.

---

#### 61. Renhold (`renhold`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A spray bottle next to a sparkling-clean surface with three small sparkle stars indicating cleanliness. The spray bottle is filled with solid teal (#0D6B6E). The sparkle stars are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 62. Flytting & Transport (`flytting`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A moving box (cardboard box with open top flaps) with a small dolly/hand truck beside it. The box is filled with solid teal (#0D6B6E). The dolly/hand truck is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 63. Låsesmed (`lasesmed`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A large old-fashioned key with a round bow (top loop) and a simple bit (teeth), shown in profile. The key shaft and bit are filled with solid teal (#0D6B6E). The bow (top ring) is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 64. Skadedyrkontroll (`skadedyrkontroll`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A shield shape with a small bug/insect silhouette in the center, representing pest protection. The shield is filled with solid teal (#0D6B6E). The bug silhouette is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 65. Glassmaker (`glassmaker`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A rectangular glass pane or window pane shown at a slight angle, with a glass cutter tool positioned at one corner. The glass pane is filled with solid teal (#0D6B6E). The glass cutter is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 66. Sveiser (`sveiser`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A welding mask (auto-darkening helmet) viewed from the front, with two small spark dots on either side. The welding mask is filled with solid teal (#0D6B6E). The spark dots are filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

#### 67. Annet (`annet`)

**Full prompt**:
```
Minimal flat vector icon with clean geometric shapes. Single centered object composition. Solid flat color fills only — no gradients, no strokes, no outlines, no drop shadows. Nordic Scandinavian design aesthetic: simple, functional, restrained. A wrench crossed with a screwdriver in an X arrangement, representing general handyman services. The wrench is filled with solid teal (#0D6B6E). The screwdriver is filled with solid terracotta (#D8784E). No other colors. Transparent background. No text, no letters, no labels, no watermarks, no borders, no background shape. No people, no hands, no faces. No gradients or color transitions. Object is centered on the canvas with generous padding on all sides. The icon should read clearly at 64x64 pixels.
```

---

## Quick Reference: Slug → Number

| # | Slug | Group |
|---|------|-------|
| 1 | `baderom` | Bad & Våtrom |
| 2 | `membranlegging` | Bad & Våtrom |
| 3 | `flislegging` | Bad & Våtrom |
| 4 | `sanitararbeid` | Bad & Våtrom |
| 5 | `baderomsdesign` | Bad & Våtrom |
| 6 | `vatromstetting` | Bad & Våtrom |
| 7 | `kjokken` | Kjøkken & Garderobe |
| 8 | `benkeplater` | Kjøkken & Garderobe |
| 9 | `garderobelosninger` | Kjøkken & Garderobe |
| 10 | `innredningssnekker` | Kjøkken & Garderobe |
| 11 | `hvitevarer` | Kjøkken & Garderobe |
| 12 | `gulvlegging` | Gulv & Overflater |
| 13 | `parkett` | Gulv & Overflater |
| 14 | `laminat` | Gulv & Overflater |
| 15 | `vinylgulv` | Gulv & Overflater |
| 16 | `epoxygulv` | Gulv & Overflater |
| 17 | `gulvsliping` | Gulv & Overflater |
| 18 | `takarbeid` | Tak & Fasade |
| 19 | `fasade` | Tak & Fasade |
| 20 | `takrenner` | Tak & Fasade |
| 21 | `etterisolering` | Tak & Fasade |
| 22 | `balkongrenovering` | Tak & Fasade |
| 23 | `taktetting` | Tak & Fasade |
| 24 | `takvindu` | Tak & Fasade |
| 25 | `hagearbeid` | Hage & Utendørs |
| 26 | `hagedesign` | Hage & Utendørs |
| 27 | `terrasse` | Hage & Utendørs |
| 28 | `gjerde` | Hage & Utendørs |
| 29 | `drenering` | Hage & Utendørs |
| 30 | `garasje` | Hage & Utendørs |
| 31 | `trefelling` | Hage & Utendørs |
| 32 | `utemiljo` | Hage & Utendørs |
| 33 | `elektriker` | Elektro & Teknikk |
| 34 | `elbil-lader` | Elektro & Teknikk |
| 35 | `solceller` | Elektro & Teknikk |
| 36 | `smart-hjem` | Elektro & Teknikk |
| 37 | `alarm-sikkerhet` | Elektro & Teknikk |
| 38 | `belysning` | Elektro & Teknikk |
| 39 | `sikringsskap` | Elektro & Teknikk |
| 40 | `rorlegger` | Rør & VVS |
| 41 | `varmesystemer` | Rør & VVS |
| 42 | `vannlekkasje` | Rør & VVS |
| 43 | `avlop` | Rør & VVS |
| 44 | `varmtvannsbereder` | Rør & VVS |
| 45 | `sentralvarme` | Rør & VVS |
| 46 | `gulvvarme` | Rør & VVS |
| 47 | `maling` | Maling & Overflatebehandling |
| 48 | `tapetsering` | Maling & Overflatebehandling |
| 49 | `beis-lakk` | Maling & Overflatebehandling |
| 50 | `sparkling` | Maling & Overflatebehandling |
| 51 | `fasademaling` | Maling & Overflatebehandling |
| 52 | `dekorasjonsmaling` | Maling & Overflatebehandling |
| 53 | `snekker` | Snekker & Bygg |
| 54 | `tilbygg` | Snekker & Bygg |
| 55 | `verandabygging` | Snekker & Bygg |
| 56 | `bod-loft` | Snekker & Bygg |
| 57 | `vinduer` | Snekker & Bygg |
| 58 | `dorer` | Snekker & Bygg |
| 59 | `murerarbeid` | Snekker & Bygg |
| 60 | `betongarbeid` | Snekker & Bygg |
| 61 | `renhold` | Service & Annet |
| 62 | `flytting` | Service & Annet |
| 63 | `lasesmed` | Service & Annet |
| 64 | `skadedyrkontroll` | Service & Annet |
| 65 | `glassmaker` | Service & Annet |
| 66 | `sveiser` | Service & Annet |
| 67 | `annet` | Service & Annet |

## Verification Checklist

- [ ] All 67 slugs match `src/data/categories.ts`
- [ ] Every prompt uses identical STYLE_PREFIX
- [ ] Every prompt uses identical CONSTRAINT_SUFFIX
- [ ] Every prompt assigns teal (#0D6B6E) to primary element
- [ ] Every prompt assigns terracotta (#D8784E) to accent element
- [ ] No two icons within a group share the same primary shape
- [ ] Test batch (6 icons from different groups) passes visual QA
- [ ] All icons render clearly at 64×64 display size
- [ ] `SLUGS_WITH_PNG` in `category-icon.tsx` expanded to all 67 slugs
