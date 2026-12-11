---
name: Roadworks Cockpit
description: A calm internal tool for planning and approving motorway roadworks, table first, with functional 3D views of the road.
colors:
  blue: "#0b5cad"
  blue-hover: "#094a8c"
  blue-tint: "#e8f1fb"
  ink: "#1f2933"
  muted: "#52606d"
  bg: "#f4f6f8"
  surface: "#ffffff"
  line: "#e4e7eb"
  line-strong: "#cbd2d9"
  hover: "#e9edf1"
  gray-bg: "#eef1f4"
  green: "#0f6b35"
  green-bg: "#e3f6ea"
  amber: "#7a5000"
  amber-bg: "#fff4d6"
  amber-line: "#f0c75e"
  amber-ink: "#4d3500"
  red: "#b42318"
  red-bg: "#fdecec"
  red-line: "#f1b8b3"
  red-ink: "#7a1a12"
  fill-active: "#2f9e5b"
  fill-requested: "#f0b429"
  fill-approved: "#3b82c4"
  fill-draft: "#d5dbe1"
  fill-rejected: "#c3cad3"
  fill-conflict: "#e5484d"
  asphalt: "#58636e"
  work-zone: "#77828d"
  beacon-red: "#d92d20"
  marking-yellow: "#f2c200"
  lamp-amber: "#ffb300"
typography:
  headline:
    fontFamily: "'Segoe UI', system-ui, -apple-system, Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: "32px"
    fontFeature: "tnum"
  title:
    fontFamily: "'Segoe UI', system-ui, -apple-system, Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: "24px"
    fontFeature: "tnum"
  title-sm:
    fontFamily: "'Segoe UI', system-ui, -apple-system, Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.5
    fontFeature: "tnum"
  body:
    fontFamily: "'Segoe UI', system-ui, -apple-system, Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  label:
    fontFamily: "'Segoe UI', system-ui, -apple-system, Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.5
    fontFeature: "tnum"
  button:
    fontFamily: "'Segoe UI', system-ui, -apple-system, Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1
    fontFeature: "tnum"
  compact:
    fontFamily: "'Segoe UI', system-ui, -apple-system, Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1
    fontFeature: "tnum"
  meta:
    fontFamily: "'Segoe UI', system-ui, -apple-system, Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  meta-strong:
    fontFamily: "'Segoe UI', system-ui, -apple-system, Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.5
    fontFeature: "tnum"
  mono:
    fontFamily: "Consolas, 'Cascadia Mono', 'SF Mono', Menlo, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  xs: "2px"
  sm: "4px"
  md: "8px"
  lg: "12px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.surface}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.blue-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  button-secondary-hover:
    backgroundColor: "{colors.bg}"
  button-danger:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.red}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  button-danger-hover:
    backgroundColor: "{colors.red-bg}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  button-ghost-hover:
    backgroundColor: "{colors.hover}"
  button-wide:
    width: "100%"
    height: "40px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "36px"
  badge-active:
    backgroundColor: "{colors.green-bg}"
    textColor: "{colors.green}"
    typography: "{typography.meta-strong}"
    rounded: "{rounded.pill}"
    padding: "2px 10px 2px 8px"
  badge-requested:
    backgroundColor: "{colors.amber-bg}"
    textColor: "{colors.amber}"
    typography: "{typography.meta-strong}"
    rounded: "{rounded.pill}"
    padding: "2px 10px 2px 8px"
  badge-approved:
    backgroundColor: "{colors.blue-tint}"
    textColor: "{colors.blue}"
    typography: "{typography.meta-strong}"
    rounded: "{rounded.pill}"
    padding: "2px 10px 2px 8px"
  badge-draft:
    backgroundColor: "{colors.gray-bg}"
    textColor: "{colors.muted}"
    typography: "{typography.meta-strong}"
    rounded: "{rounded.pill}"
    padding: "2px 10px 2px 8px"
  badge-completed:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    typography: "{typography.meta-strong}"
    rounded: "{rounded.pill}"
    padding: "2px 10px 2px 8px"
  badge-rejected:
    backgroundColor: "{colors.red-bg}"
    textColor: "{colors.red}"
    typography: "{typography.meta-strong}"
    rounded: "{rounded.pill}"
    padding: "2px 10px 2px 8px"
  demo-label:
    backgroundColor: "{colors.gray-bg}"
    textColor: "{colors.muted}"
    typography: "{typography.meta}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  topbar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    padding: "0 20px"
    height: "56px"
  rail:
    backgroundColor: "{colors.bg}"
    padding: "16px 12px"
    width: "220px"
  nav-item:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "40px"
  nav-item-hover:
    backgroundColor: "{colors.hover}"
  nav-item-current:
    backgroundColor: "{colors.blue-tint}"
    textColor: "{colors.blue}"
    typography: "{typography.label}"
  filter-tab:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    typography: "{typography.body}"
    padding: "10px"
  filter-tab-active:
    textColor: "{colors.blue}"
    typography: "{typography.label}"
  segment:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
    typography: "{typography.compact}"
    padding: "0 10px"
    height: "30px"
  segment-active:
    backgroundColor: "{colors.blue-tint}"
    textColor: "{colors.blue}"
  panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
  table-header:
    textColor: "{colors.muted}"
    typography: "{typography.meta-strong}"
    padding: "10px 12px"
  table-cell:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    padding: "10px 12px"
  table-row-selected:
    backgroundColor: "{colors.blue-tint}"
  alert-conflict:
    backgroundColor: "{colors.amber-bg}"
    textColor: "{colors.amber-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
  banner-error:
    backgroundColor: "{colors.red-bg}"
    textColor: "{colors.red-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "12px 14px"
  dialog:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "20px 22px 18px"
    width: "min(480px, calc(100vw - 32px))"
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
  toast-error:
    backgroundColor: "{colors.red-ink}"
  callout:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    typography: "{typography.meta}"
    padding: "5px 8px"
---

# Design System: Roadworks Cockpit

## Overview

**Creative North Star: "The Ledger with a Road View"**

A calm, familiar internal tool where nothing needs explaining. It follows the category standard for admin tools on purpose: a white top bar, a cool gray navigation rail, white panels with hairline borders, one blue, and the table first with the details beside it. Density is moderate (36px controls, 14px text) and tuned so a 1280 × 720 window still shows the filters, the table and the decision buttons.

The road view is the one extension of that canon, and every piece of it is functional. Depth is spent only where it shows what a table can't: the road section in the detail panel shows which lanes close and where the beacons and the barrier trailer stand; the route view ribbon shows where works sit along the motorway, how many lanes they close (block height) and where they overlap (a red cap); the form's preview draws the new section as a translucent blue volume over existing works. The isometric diorama on the sign-in page is the only decorative scene, and its caption says it's a synthetic illustration.

The app is unofficial and its data is synthetic: no operator name or logo anywhere, and "Demo data" stays visible in the top bar, on the sign-in page and on the reset action. Confirmed rejections: controls with no feature behind them, advice the data can't back, and WebGL.

**Key Characteristics:**
- Flat white panels with 1px hairlines on a cool gray canvas; shadows only on floating layers.
- One blue for action, focus, selection and the user's own new section.
- Status as dark text on its own tint in the interface; saturated fills only inside the 3D views.
- System UI type (Segoe UI stack) at a 14px working size, with tabular numerals throughout.
- One 8px radius; pills for status, counts and labels.
- Functional CSS 3D road views with full-sentence text equivalents; one captioned decorative diorama.
- Designed at 1440 × 900, verified at 1280 × 720; reduced motion stops every animation.

## Colors

Cool neutrals and one working blue carry the interface, a strict set of status pairs carries meaning, and the road scenes add a few physical materials.

### Primary
- **Working Blue** (#0b5cad): the one accent. Primary buttons, links, the focus ring, the current rail item's text, the pressed filter tab's underline, the sorted column's arrow, the product mark, the Approved badge and the user's own new section in the 3D preview.
- **Pressed Blue** (#094a8c): hover on primary buttons only.
- **Selection Tint** (#e8f1fb): the fill of current and selected things: the current rail item, the pressed segment, the selected table row, the avatar, the Approved badge.

### Neutral
- **Ink** (#1f2933): primary text, and the dark surface of toasts and the route view callout. The dialog backdrop is Ink at 45%.
- **Slate** (#52606d): secondary text: subtitles, second lines in cells, column headers, legends, hints, idle filter tabs, the reset action.
- **Cool Canvas** (#f4f6f8): the page background, which is also the rail (it has no fill of its own); hover on secondary buttons.
- **Paper White** (#ffffff): panels, the top bar, controls, the sign-in panel, the dialog.
- **Hairline** (#e4e7eb): panel borders, row dividers, the edges of top bar and rail, section dividers.
- **Control Edge** (#cbd2d9): borders of inputs, secondary buttons and the segmented control; the outline of the Completed badge.
- **Hover Gray** (#e9edf1): hover fill of rail items, the reset action and ghost buttons.
- **Quiet Gray** (#eef1f4): the Draft badge, the "Demo data" label, code chips, skeleton bars.

### Status
Every status is a pair, dark text on its own tint, and always carries its label.
- **Active:** Forest (#0f6b35) on Mint (#e3f6ea).
- **In review** (Requested): Umber (#7a5000) on Cream (#fff4d6). The conflict alert adds an Amber Edge (#f0c75e) border and Deep Umber (#4d3500) text; the rail's Review queue count uses the badge pair.
- **Approved:** Working Blue on Selection Tint.
- **Draft:** Slate on Quiet Gray. **Completed:** Slate with a Control Edge outline and no fill.
- **Rejected and errors:** Signal Red (#b42318) on Blush (#fdecec). Error boxes and the danger button take a Blush Edge (#f1b8b3) border; Oxblood (#7a1a12) is the text in error boxes and the fill of error toasts.

### 3D fills and road materials
- **Status fills**, never behind text: Active Green (#2f9e5b), Review Amber (#f0b429), Approved Blue (#3b82c4), Draft Gray (#d5dbe1), Rejected Gray (#c3cad3), and Overlap Coral (#e5484d) for the route view's conflict cap. A block's front face is one shade darker than its top and its sides two, so every block reads as a solid under one light. On the road section the same fills sit at 78–88% opacity.
- **Asphalt** (#58636e): the road plane and the route view ribbon. **Work-Zone Gray** (#77828d): the finely striped work zone on closed lanes.
- **Beacon Red** (#d92d20): the red/white guide beacons and barrier board, and the -45° overlap hatch on the road.
- **Marking Yellow** (#f2c200): the temporary yellow line along a closure. **Lamp Amber** (#ffb300): the blinking warning lamps.

### Named Rules
**The One Blue Rule.** Working Blue is the only accent: it marks what you can act on, where you are and what you picked. Green, amber and red only ever carry a state (status, conflict, error).

**The Pair Rule.** In the interface a status is always dark text on its own tint, with a dot and a label. Saturated fills appear only in the 3D views, where no text sits on them.

**The Red Signal Rule.** Apart from the road's physical red/white objects, red means error, rejection or overlap, nothing else.

## Typography

**Body Font:** Segoe UI (with system-ui, -apple-system, Roboto, Helvetica Neue, Arial, sans-serif)
**Mono Font:** Consolas (with Cascadia Mono, SF Mono, Menlo, monospace), for the demo credentials only.

**Character:** The operating system's own UI face: familiar, neutral and legible at small sizes. Segoe UI on Windows, the system face on macOS and Linux. One family; hierarchy comes from size, the 600 weight and Ink versus Slate.

### Hierarchy
- **Headline** (600, 24px, 32px): page titles such as Roadworks and New roadworks.
- **Title** (600, 18px, 24px): the record title in the detail panel; dialog titles use the same size.
- **Title Small** (600, 15px, 1.5): panel and form-section headings (Route view, Conflict check, Location) and the product name.
- **Body** (400, 14px, 1.5): the working size for cells, values, alerts, descriptions and navigation. The document base is 15px/1.5.
- **Label** (600, 14px, 1.5): field labels and the current rail item. **Button** is the same at line-height 1.
- **Compact** (400, 13px, 1): the controls in the route view head.
- **Meta** (400, 12px, 1.5): second lines in cells, legends, hints, definition terms, the km scale. **Meta Strong** (600, 12px, 1.5): column headers, badges, the record ID, avatar initials.
- **Mono** (400, 13px, 1.4): the demo credentials on the sign-in page.

### Named Rules
**The Tabular Rule.** Numerals are tabular everywhere (set once on the body), so kilometers, dates and counts align. Never switch it off.

**The One Family Rule.** No second typeface, no uppercase labels, no letter-spacing. Hierarchy comes from size, the 600 weight and Ink versus Slate.

**The Dot and Dash Rule.** US number and date formats (km 115.0; Dec 15, 2026), an unspaced en dash for ranges (km 115.0–120.6; Dec 15–Dec 17) and a spaced middle dot between facts on one line (A 10 · km 115.0–120.6 · towards AK Schönefeld).

## Layout

An app frame: a sticky 56px top bar and, below it, a 220px rail beside fluid content (padding 20px top, 24px sides, 32px bottom). Spacing runs on 4px with 2px half-steps: 8, 12 and 16px do most of the work, 20 and 24px are gutters, and 6, 10 and 14px sit inside controls (label gap, cell padding, button padding).

- **List screen:** page head (title, count and data timestamp, primary action right) → toolbar (status filter left; motorway select and a 228–260px search right; one shared hairline) → split: the main column (route view panel above the table panel, 16px apart) and a 380px detail aside, 20px gap.
- **Form screen:** breadcrumb → page head → split: the form panel and a 380px Conflict check aside. Each form section is a 170px heading column beside a two-column field grid (14px row gap, 16px column gap); wide fields span both columns. The action bar sits right-aligned at the bottom.
- **Sign-in:** a 460px white panel (product mark, form, demo accounts, demo footnote pinned to the bottom) beside the diorama field.
- **Sticky parts:** the top bar; the rail, with its own scroll; the detail and Conflict check asides, 16px below the top bar.
- **Detail height:** the detail aside ends at the bottom of the window wherever it starts. Its maximum height is measured from its real top, its body scrolls inside, and the footer with the decision buttons stays in view.

### Responsive
Targets are desktop 1440 × 900 and 1280 × 720, the default test viewport. Phones aren't a target.
- **≤1366px:** rail 200px; detail aside 320px; Conflict check aside 340px; table cells 8px 6px; filter tabs 10px 8px; form headings stack above their fields; road section 160px with 11px tags; route view stage 112px instead of 132px, with the perspective origin moved (-70% → -112px) so the projection stays the same.
- **≤1100px:** both splits become one column and the asides stop sticking; the sign-in panel fills the width and the diorama is hidden.

### Named Rules
**The Table-First Rule.** Lists lead with the table; a selected record opens in the aside beside it (with its own URL), never in a modal or a separate layout.

**The Buttons-in-View Rule.** At both target sizes the selected record's decision buttons are visible without scrolling the page.

## Elevation & Depth

The chrome is flat. Panels, bars and controls sit on a 1px border with no shadow, and depth never ranks the interface. Shadows mark only what floats above the page, all in one cool navy tint (rgb 16 24 40). Real depth is reserved for the road: CSS 3D perspective in the road section and the route view, and an isometric SVG on the sign-in page.

### Shadow Vocabulary
- **Modal** (`box-shadow: 0 24px 48px -12px rgba(16, 24, 40, 0.35)`): the dialog, over an Ink 45% backdrop.
- **Toast** (`box-shadow: 0 8px 20px rgba(16, 24, 40, 0.25)`): toasts.
- **Callout** (`box-shadow: 0 4px 10px rgba(16, 24, 40, 0.2)`): the route view callout.
- **Skip link** (`box-shadow: 0 2px 8px rgba(16, 24, 40, 0.2)`): the skip link while it has focus.
- **Scene tag** (`box-shadow: 0 1px 2px rgba(16, 24, 40, 0.12)`): the km and direction tags on the road section.
- **More below** (`box-shadow: 0 -10px 12px -8px rgba(16, 24, 40, 0.22)`): the detail footer while more content sits below it; fades in over 0.15s.

### The 3D views
- **Road section:** perspective 430px from slightly above (origin 50% -12%); the road plane tilts 74° and runs from Start (near) to End (far). Beacons, the barrier board and cars stand upright on it. Lane separators flow toward the viewer (1.6s loop); the board's two lamps blink (1.2s, stepped).
- **Route view:** perspective 640px; the ribbon tilts 57°. Each roadworks is a solid block whose height is 14px plus 12px per closed lane (6px for Rejected). Hover, focus and selection lift a block 7px (0.2s ease-out); the selected block also gets a white ring on its top face and the dark callout, keyboard focus a blue ring.
- **Sign-in diorama:** a true isometric SVG (30°) on a soft radial backdrop with a blurred ground shadow; the works truck's beacon and the board's lamps blink.
- **Reduced motion:** lane flow, blinking, the skeleton shimmer and the block lift all stop.

### Named Rules
**The Flat Chrome Rule.** Panels, bars and buttons never carry a shadow at rest or a gradient. The only chrome shadow is the detail footer's "more below" hint.

**The Functional Depth Rule.** Every 3D view encodes data: km position, closed lanes as height, status as color, overlap as red. Each has a full-sentence text equivalent. The sign-in diorama is the one decorative scene, hidden from assistive technology and captioned "Illustration · synthetic scene".

## Shapes

One gently rounded corner (8px) runs through the whole interface: buttons, inputs, panels, alerts, banners, toasts, rail items, conflict cards, the segmented control and the road section. Pills (999px) are reserved for status badges, the Review queue count, the "Demo data" label and the road tags; circles for the 32px avatar and the 6px dot in every badge. The dialog alone steps up to 12px; code chips and skeleton bars use 4px, legend swatches 2px. Full-bleed bars (top bar, rail) are square.

- **Lines:** 1px for structure, Hairline for containers and rows, Control Edge for controls. 2px is reserved for state: the pressed filter tab's underline, the focus outline and the invalid field's red edge.
- **Patterns:** -45° red/white stripes mark the physical beacons and the barrier board; the same angle in translucent Beacon Red marks overlaps; work zones are fine horizontal stripes of Work-Zone Gray.
- **3D objects** use small physical radii (1–5px) for beacons, cars and the ribbon's edge; these belong to the illustration, not the UI scale.
- **Product mark:** a 28px Working Blue tile with 6px corners and a white road-in-perspective glyph. It's the app's own mark, not an operator's.

**The 8px Rule.** Every control and container uses 8px; pills only for status, counts and labels; the dialog is the only rounder surface.

## Components

### Buttons
- **Character:** compact, familiar, text first; an icon leads only in the rail.
- **Shape:** 8px corners, 36px tall, 14px side padding, 14px/600 label, never wrapping. The sign-in button is full width at 40px.
- **Primary:** Working Blue with white text; hover Pressed Blue. One per region: the page action, the form submit, the approval.
- **Secondary:** white, Ink text, Control Edge border; hover Cool Canvas. Everything that isn't the main action: Sign out, Try again, Reset filters, Save as draft, Cancel in dialogs.
- **Danger:** white, Signal Red text, Blush Edge border; hover Blush. Only for Reject; never a filled red button.
- **Ghost:** no fill, Ink text; hover Hover Gray. Low-stakes exits: Cancel in the form, Hide in the route view.
- **Focus / busy:** the global 2px Working Blue outline at 2px offset; busy or disabled buttons drop to 60% opacity with a progress cursor.
- **Order:** least to most committal, primary rightmost: Cancel · Save as draft · Submit for review, and Reject · Approve.

### Badges
- **Style:** pill, 12px/600, 2px 10px 2px 8px padding, a 6px dot in the text color before the label, never wrapping. Requested reads "In review".
- **States:** the six status pairs in Colors. In the table, a record waiting for review that has a conflict gets a 16px amber warning triangle after its badge.

### Cards / Containers
- **Corner Style:** 8px.
- **Background:** Paper White on Cool Canvas.
- **Shadow Strategy:** none; see Elevation & Depth.
- **Border:** 1px Hairline.
- **Internal Padding:** 16px in the asides and the route view, 10–12px in table cells, 18px 24px in form sections, 28px in standalone notices. Conflict hits are small bordered cards (8px 12px).

### Inputs / Fields
- **Style:** 36px, white, 1px Control Edge, 8px corners, 10px side padding, 14px text, placeholder in a lighter slate; the border darkens slightly on hover. Textareas are 80px and resize vertically.
- **Labels:** above the field, 14px/600 with a 6px gap; "(optional)" follows in Slate at 400; hints are 12px Slate below.
- **Focus:** the global 2px Working Blue outline.
- **Error:** a Signal Red border plus a 1px ring (a 2px red edge), a red 14px message with a 16px error icon under the field, and a summary at the top of the form that lists each problem as a link to its field.
- **Choices:** radios inline with the blue accent at 16px; selects share the field style.

### Navigation
- **Top bar:** 56px, white, hairline below, sticky. Left: the product mark and name. Right: the "Demo data" label, the signed-in user (avatar with initials, name, role in 12px Slate) and the Sign out button next to them. Identity and sign-out sit together because that's the familiar pattern.
- **Rail:** 220px on Cool Canvas with a hairline right edge. Items are 40px with an 18px line icon (1.6 stroke), 12px gap and 14px Ink text; hover Hover Gray; the current item is Selection Tint with Working Blue 600 text. Review queue shows its open count as an amber pill. Below a divider, "Reset demo data" in Slate keeps its full label and wraps rather than truncates, because the README tells people to click exactly that.
- **Status filter:** underline tabs on the toolbar's hairline: 14px Slate labels with their counts; the pressed tab turns Working Blue and 600 with a 2px underline. They toggle a filter; they don't change page.
- **Segmented control:** two joined 30px buttons (13px) in an 8px Control Edge frame; the pressed one is Selection Tint with Working Blue 600 text.
- **Breadcrumb:** 14px Slate, the link in Working Blue without underline.
- **Nothing without a feature:** there is no global search, no Export and no Overview or Route map view. The product has no such features, controls without one would mislead test writing and agent-driven exploration, and a single search box keeps role-based locators unambiguous.

### Table
- **Header:** 12px/600 Slate, sentence case. Sortable headers are buttons with a ↕ glyph that becomes a Working Blue ↑ or ↓ on the sorted column. The arrows are decorative; the header itself carries the sort state.
- **Cells:** 14px, top-aligned, with an optional 12px Slate second line (direction, junctions, working hours). The record ID is 600 Ink and turns blue and underlined on hover.
- **Rows:** the whole row selects its record; hover is a barely visible tint (#f8fafc); the selected row is Selection Tint.
- **Caption:** visually hidden, but it stays the table's accessible name and states the sort order.
- **Wrapping:** no hyphenation; long words stay whole and the Section column wraps at spaces.
- **States:** a footer with the count in 14px Slate; six shimmering skeleton rows while loading; an empty state with a title, one line of help and a secondary "Reset filters"; a Blush error banner with an icon and a secondary retry button.

### Detail panel
- **Head:** the record ID (12px/600 Slate) with its badge and a 32px close control; the title (18px); a Slate location line (motorway · km range · direction).
- **Body:** the road section and its legend, then alerts, then a two-column definition list (12px Slate terms, 14px values; long values span both columns).
- **Alerts:** a conflict is Cream with an Amber Edge, a 20px warning icon, a bold lead line and a "Show" link that selects the other record. A decision note is Quiet Gray (Approved) or Blush (Rejected) and names who decided and when.
- **Footer:** the decision buttons, right-aligned on white above a hairline. The soft "more below" shadow appears while the body has more to scroll, so it's clear the buttons sit on top of content.
- **Empty:** a 56px road-and-barrier pictogram and one Slate sentence.

### Dialog, toasts, banners
- **Dialog:** up to 480px wide, 12px corners, the Modal shadow over an Ink 45% backdrop; an 18px title, 14px Slate text, an optional field or conflict alert, and buttons on the right: secondary cancel, then a primary or danger confirm. Rejecting requires a reason; its error shows under the field.
- **Toasts:** bottom right, Ink with 14px white text, 8px corners, the Toast shadow, up to 420px wide; errors in Oxblood. They leave after six seconds.
- **Banners and summaries:** Blush with a Blush Edge border and Oxblood text.

### Route view (signature)
- **Head, one row:** "Route view" (15px/600), the motorway select showing numbers only, a Slate subtitle with the motorway's name and the visible range that truncates with an ellipsis, the Section / Whole route segmented control, and a ghost Hide toggle that collapses the body.
- **Stage:** 132px above 1366px, 112px at or below. It can't go lower: a full closure of three lanes (a 50px block) plus the conflict cap needs the height. The callout is clamped inside the stage.
- **Ribbon:** one half per direction, dashed lane lines, km ticks every 1, 5 or 10 km depending on the span, and a km scale below.
- **Blocks:** one per roadworks on its direction's half (both halves for "both directions"), colored by status, with height for closed lanes. The selected record's overlap is a red cap spanning both records. Blocks are buttons named in full sentences.
- **Callout:** an Ink chip (12px text, 6px corners, a small arrow) above the selected block: ID · km range, plus "Conflict" when the record has one.
- **Modes:** Section shows the selected record ±8 km; Whole route shows the whole motorway.
- **Footnote line:** starts with the count of roadworks in view, then "Height = closed lanes" and the direction in front; the legend sits beside it.

### Road section (signature)
- **Frame:** 180px (160px at ≤1366px), 8px corners, in the detail panel and the form's Conflict check.
- **Scene:** a sky-to-verge backdrop; the asphalt plane with a guard rail, white edge lines, dashed separators and a shoulder strip.
- **Closure:** work zone stripes on the closed lanes, the yellow temporary line, eight red/white guide beacons, and the barrier trailer board (red/white stripes, a blue arrow disc, two blinking lamps) at the near end. Overlaps are hatched in Beacon Red.
- **Traffic:** up to two cars in open lanes, one of them Working Blue.
- **Tags:** white pills for Start km (near left), End km (far center) and the direction (near right, truncating).
- **Form preview:** the new section is a translucent Working Blue volume over existing works in their status fills; until the stretch is complete, a pale overlay says what to enter. It updates shortly after typing stops.
- **Conflict list:** under the preview, facts only: which records overlap, on which km and, once both dates are valid, in which period. There's no "free from" tip line, because the app has no planning rules that could back such advice.

### Sign-in diorama (signature)
An isometric SVG of a motorway stretch with a closure: verge slab, asphalt, markings, guard rail, beacons, cones, the barrier trailer, a works truck with a beacon glow and three cars on a soft radial backdrop. The caption "Illustration · synthetic scene" sits bottom right in 12px Slate. It's hidden from assistive technology and below 1100px.

## Do's and Don'ts

### Do:
- **Do** keep the table first and the details beside it in a 380px aside (320px at ≤1366px).
- **Do** keep Sign out in the top bar, next to the signed-in user.
- **Do** keep the label "Reset demo data" whole in the rail; let it wrap rather than truncate.
- **Do** keep the route view head on one row (title, motorway select with numbers only, a subtitle with name and range that truncates, the toggle) and start the footnote line with the count of roadworks in view.
- **Do** size the route view stage 132px above 1366px and 112px at or below, moving the perspective origin with it and clamping the callout inside the stage.
- **Do** end the detail panel at the bottom of the window, measured from its real top, and show the footer shadow while more content sits below.
- **Do** keep the table caption visually hidden but present as the table's accessible name.
- **Do** order actions from least to most committal, with the primary on the right.
- **Do** give every 3D view a full-sentence text equivalent, and label synthetic content ("Demo data", "Illustration · synthetic scene").
- **Do** stop all motion under reduced motion: lane flow, lamp blink, skeleton shimmer and the block lift.
- **Do** check every screen at 1440 × 900 and at 1280 × 720.

### Don't:
- **Don't** add global search, Export, Overview or Route map views, or any other control without a feature behind it; keep one search box.
- **Don't** add a second accent color or use green, amber or red as decoration.
- **Don't** set text on the 3D status fills or use them as badge backgrounds; in the interface, status is dark text on its tint.
- **Don't** give panels, bars or buttons a shadow at rest or any gradient.
- **Don't** add advice lines, such as "free from …", to the conflict list; it states facts only.
- **Don't** hyphenate table cells.
- **Don't** make the route view stage lower than 112px.
- **Don't** show an operator name or logo, or present synthetic data as real.
- **Don't** use WebGL; the 3D views are CSS 3D and SVG.
- **Don't** add uppercase labels, letter-spacing or a second typeface.
