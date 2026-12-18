---
name: Lektie
description: The book as a journey on a vivid cartoon countryside map with bright, chunky controls.
colors:
  primary: "#38A81A"
  primary-edge: "#2B8512"
  primary-tint: "#DDF6D0"
  blue: "#1888D8"
  blue-edge: "#106AAD"
  blue-tint: "#DDF0FF"
  blue-deep: "#1474BE"
  danger: "#E5484D"
  danger-edge: "#B8343A"
  danger-tint: "#FFE4E4"
  gold: "#FFC83D"
  gold-edge: "#E0A100"
  on-gold: "#5A4300"
  streak: "#FF9F1A"
  on-accent: "#FFFFFF"
  background: "#FFFFFF"
  surface: "#F4F6F8"
  border: "#E3E8EE"
  text: "#38414A"
  text-muted: "#66717D"
  locked: "#E3E8EE"
  locked-edge: "#C5CDD6"
  night-background: "#131F24"
  night-surface: "#1C2A31"
  map-sky: "#A8E0FB"
  map-grass: "#A4DC6C"
  map-road: "#FFE7AE"
  map-water: "#4DBDF5"
  map-roof: "#F4694C"
typography:
  headline:
    fontFamily: "Nunito_900Black"
    fontSize: "26px"
    fontWeight: 900
  title:
    fontFamily: "Nunito_900Black"
    fontSize: "21px"
    fontWeight: 900
    lineHeight: 1.24
  body:
    fontFamily: "Nunito_600SemiBold"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: 1.41
  label:
    fontFamily: "Nunito_900Black"
    fontSize: "17px"
    fontWeight: 900
    letterSpacing: "0.6px"
  stat:
    fontFamily: "Nunito_900Black"
    fontSize: "19px"
    fontWeight: 900
  caption:
    fontFamily: "Nunito_800ExtraBold"
    fontSize: "13px"
    fontWeight: 800
rounded:
  md: "16px"
  pill: "28px"
  full: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  tap: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
    height: "52px"
  button-blue:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  button-neutral:
    backgroundColor: "{colors.background}"
    textColor: "{colors.blue}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  button-white:
    backgroundColor: "{colors.on-accent}"
    textColor: "{colors.blue-deep}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  button-disabled:
    backgroundColor: "{colors.locked}"
    textColor: "{colors.text-muted}"
  bubble-blue:
    backgroundColor: "{colors.blue-deep}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.md}"
    padding: "16px"
  bubble-gold:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.on-gold}"
    rounded: "{rounded.md}"
    padding: "16px"
  tab-bar:
    backgroundColor: "{colors.background}"
    rounded: "{rounded.pill}"
    padding: "6px"
  tab-active:
    backgroundColor: "{colors.blue-tint}"
    textColor: "{colors.blue}"
    typography: "{typography.caption}"
  path-node:
    backgroundColor: "{colors.blue}"
    rounded: "{rounded.full}"
    size: "76px"
---

# Design System: Lektie

## Overview

**Creative North Star: "The Road Through the Book"**

The book is a journey. The reader and their companion follow a road across a cartoon countryside, one chapter node at a time: rolling hills in two greens, a river with a plank bridge, and one plump landmark per chapter (houses, haystacks, a windmill, trees, mushrooms). Landmarks are built like the buttons: simple rounded shapes, flat vivid colour, a darker bottom edge and a soft ground shadow. Nodes and the companion stay on top because they are larger and the only blue, gold and white things on the trail. Everything is drawn as SVG in `src/ui/MapScenery.tsx`.

The road carries meaning: solid where the reader has been, stepping stones ahead.

### Four looks

The reader picks one under Profil (parents: Djeca) -> Izgled; it changes the whole app and stays on the phone. Names never mention age. Tokens are in `theme.ts` (`themes`), each with a night twin. The numbers in this file describe **Pustolovina**.

| Look | For | Map | Controls |
|---|---|---|---|
| **Bajka** (`fairytale`) | young children | same countryside in mint, pink and lavender, with a smiling sun (a sleeping moon at night), rainbow, flowers, castle | violet (#8F4BDB) instead of Path Blue |
| **Pustolovina** (`adventure`), default | older children | cartoon countryside | as described here |
| **Izlet** (`hiking`) | anyone | autumn in the mountains: snowy peaks, orange trees, cabins, a tent with a campfire, a turquoise river | teal (#0E8C94) instead of Path Blue |
| **Suton** (`sunset`) | high school, adults | sunset over islands; the coast steps down in layers from coral to plum, with cypresses, stone houses and a lighthouse (`SunsetMap.tsx`) | navy (#3A4BA8) and a deeper green (#1F8A5C), 2px edges, sentence-case labels, no bounce |

Right, wrong and done stay green, red and gold in every look. A map never changes without its controls: the muted map next to vivid buttons was rejected.

One custom design on every phone; only safe areas, haptics and system gestures differ by platform. Dark mode is the same map at night. All copy is Croatian, short and encouraging, never punishing. Rejected: a plain white list of chapters, the cream-paper "bookish" look, the first map (neon grass, sun, flowers, dashed highway: too childlike) as the default, and a muted map with vivid controls.

**Key Characteristics:**
- Cartoon countryside map as the home screen, one round node per chapter plus a trophy for the final quiz.
- Chunky 3D chrome: flat colour faces with a darker solid bottom edge that presses in.
- Nunito everywhere, black weight for anything a child should read at a glance.
- White chrome (top bar, tab bar, tooltip) floats over the coloured map.
- Big targets, one obvious next step per screen.

## Colors

Saturated primaries with a darker "edge" and a pale "tint" for each accent; colour always means the same thing.

### Primary
- **Go Green** (#38A81A, edge #2B8512, tint #DDF6D0): the main action and right answers.
- **Path Blue** (#1888D8, edge #106AAD, tint #DDF0FF): the current step, links, active tab, info.
- **Deep Blue** (#1474BE): any blue surface that carries body text (banner, chapter bubble).

### Secondary
- **Star Gold** (#FFC83D, edge #E0A100, ink #5A4300): finished chapters. Text on gold is always the dark ink, never white.
- **Oops Red** (#E5484D, edge #B8343A, tint #FFE4E4): wrong answers; and the exam countdown, only when the exam is 3 days or fewer away.
- **Streak Orange** (#FF9F1A): the streak flame only.

### Neutral
- **Paper White** (#FFFFFF) background and chrome; **Cloud** (#F4F6F8) surface; **Fence** (#E3E8EE) borders and locked nodes (edge #C5CDD6); **Ink** (#38414A) text; **Pencil** (#66717D) muted text.
- **Map** colours (sky #A8E0FB, grass #A4DC6C, road #FFE7AE, water #4DBDF5, roof #F4694C, and the rest in `theme.ts` `map`) are only for the illustration.

### Named Rules
**The Meaning Rule.** Green = do it / right, red = wrong, gold = done, blue = you are here / info. Never use an accent for decoration outside the map.

**The Contrast Rule.** Body text on a coloured surface needs 4.5:1, so blue text surfaces use Deep Blue. White on Green, Path Blue or Red is allowed only for large black-weight labels (17px+, 3:1 minimum).

**The Night Map Rule.** Dark mode swaps every token in `theme.ts` for its night twin (background #131F24, surface #1C2A31, night sky, darker grass and roofs). Never invert or grey out the illustration.

## Typography

**Font:** Nunito (Expo Google Fonts) in three weights: SemiBold 600 for body, ExtraBold 800 for small labels, Black 900 for titles, numbers and buttons. Round and friendly, readable for young readers.

### Hierarchy
- **Headline** (900, 26px): empty-state and screen titles.
- **Title** (900, 20-21px, line-height ~1.24): banner book title, bubble titles.
- **Stat** (900, 19px): top bar numbers (streak, review, exam days).
- **Body** (600, 17px, line-height 24px): every sentence. Nothing a child must read is smaller than 15px.
- **Label** (900, 17px, +0.6 tracking, UPPERCASE): button labels and the KRENI! tooltip.
- **Caption** (800, 13-15px): tab labels, banner meta line.

**The Uppercase Button Rule.** Button labels are uppercase Nunito Black (sentence case in Suton, `th.caps`); body copy never is.

## Layout

- Phone-only, single column. Screen padding 16px; bubbles and banner inset 16px from the edges.
- Spacing steps used: 4, 6, 8, 12, 14, 16, 24px.
- Map: nodes 148px apart vertically, winding left and right (up to 80px, scaled to width), sky band 230px at the top.
- The tab bar floats 14px from the sides and at least 12px above the bottom; tab screens pad their bottom by `TAB_BAR_SPACE` (120px).
- On open the map scrolls so the next node sits mid-screen; tapping a node scrolls it to ~30% from the top so its bubble clears the tab bar.

## Elevation & Depth

Depth comes from solid bottom edges, not shadows.

**Shadow Vocabulary**
- **3D edge:** a 4px (buttons), 5px (bubbles, banner, tab bar) or 8px (map nodes) bottom border in the accent's edge colour. Pressed: the edge shrinks and the face moves down by the same amount.
- **Float:** the tab bar only: `shadowOpacity 0.12, shadowRadius 12, offset 0 6` (Android `elevation: 6`).

**The Press-In Rule.** Every tappable chunky element has a darker bottom edge that collapses on press. Flat elements without an edge are not tappable (except top bar chips and tab items).

## Shapes

- 16px radius for buttons, bubbles and the banner; 28px for the tab bar, 20px for tab items; 14px for the tooltip; circles for map nodes.
- Chrome uses 2px borders (white top bar bottom border, tab bar, bubbles, tooltip, neutral button).
- Popovers have a small rotated-square arrow pointing at their node.
- Icons: brand icons and illustration are drawn SVG (`TabIcons.tsx`, `MapScenery.tsx`), multicolour, never emoji.

## Components

### Buttons
Chunky and pressable. 16px radius, min height 52px (48 + 4px edge), 10x16px padding, uppercase Label type.
- **Primary** green face, white label. **Blue** for the current step. **Neutral** white face, 2px Fence border, blue label. **White** on coloured bubbles, label in the bubble's ink (Deep Blue or gold ink).
- Pressed: edge collapses. Disabled: Fence face, Pencil label, no edge feedback.

### Map nodes (signature)
Round 3D circles, 76px (final quiz trophy 92px) with an 8px bottom edge. Gold with a star = done; blue with book or pencil = current; Fence grey with a lock = locked. The next step wears a 7px white halo ring and a bouncing white "KRENI!" tooltip; the companion stands beside it. Every node has a screen-reader label with chapter, title and state.

### Companion (Suputnik)
The AI companion who walks through the book with the reader. Not Hlapić: he is the hero of this one book, the companion stays for every book. Shown on the map, in chat, on empty screens and as the profile picture, always in the reader's outfit (hat, shirt, bag). By default a little traveler with a yellow backpack. The apron and the bundle on a stick are options, never the default. A boy or a girl (two braids); the Croatian words follow: Suputnik / Suputnica. The face and round shape never change, so the companion stays recognisable. The same in all four looks.

### Voice
The microphone takes the place of the send button while the message box is empty. While listening, the box becomes a Path Blue pill with moving bars, "Slušam…" and the time, between a grey ✕ and a green ✓. Spoken text is never sent by itself: "Provjeri tekst pa pošalji."

### Bubbles
Popover under a tapped node: Deep Blue (current), Gold (done) or Cloud grey (locked), 2px border plus 5px edge, 16px padding, Title + Body, then one white button.

### Top bar
White, 2px bottom border, three chips (streak, review count, exam countdown), each 48px tall with icon + Stat number. Review is blue when something is due, Pencil when not.

### Tab bar
Floating white pill, 2px border, 5px bottom edge, soft float shadow. Four tabs (students: Putovanje, Ponavljanje, Razgovor, Profil; parents: Djeca, Putovanje, Ponavljanje, Razgovor) with 30px drawn multicolour icons and Caption labels. Active tab: Path Blue tint fill, 2px Path Blue border, Ink label.

### Banner
Deep Blue card at the top of the sky with the book title (Title, white) and "author · pročitano x/y".

## Do's and Don'ts

### Do:
- **Do** keep every tap target at least 48pt (`MIN_TAP`).
- **Do** give every chunky element its darker bottom edge (4px buttons, 5px bubbles and bars, 8px nodes) and collapse it on press.
- **Do** use Deep Blue (#1474BE) for blue surfaces with body text.
- **Do** draw new icons and illustration as multicolour SVG in the map's palette, with a night variant.
- **Do** respect reduced motion: the KRENI! bounce (6px, 500ms each way) does not start when it is on.
- **Do** write short, encouraging Croatian copy ("Bravo!", "Pokušaj ponovno").
- **Do** pair colour with an icon or word for right/wrong and state.

### Don't:
- **Don't** go toy-like on the Pustolovina map (smiling sun, faces on things, neon grass, striped highway), and don't go dusty or flat either: the user rejected both. The sun belongs to Bajka, and no look is muted: a grown-up look is calmer in shape, not in colour.
- **Don't** use emoji as icons.
- **Don't** put white body text on Path Blue, Green or Red, or white anything on Gold.
- **Don't** use red to alarm early: the exam countdown turns red only at 3 days or fewer.
- **Don't** add soft drop shadows to cards or buttons; the tab bar is the only floating element.
- **Don't** render dark mode as a grey list; it is the map at night.
- **Don't** add a second primary action next to a node's one button.

Android has not been checked on a device yet; the system above is verified on iOS captures only.
