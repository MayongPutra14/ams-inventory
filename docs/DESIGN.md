# DESIGN.md

# Design System & Styling Guidelines --- PT AMS

**Project:** Sistem Informasi Manajemen Operasional PT Alfiya Satama
Makmur Sejati\
**Document purpose:** Single source of truth for frontend visual styling
and reusable UI conventions.\
**Frontend stack:** React JS, Vite, Tailwind CSS, shadcn/ui,
lucide-react\
**Status:** Design system baseline for MVP

------------------------------------------------------------------------

## 1. Purpose and Scope

This document defines the visual language, design tokens, component
styling, layout conventions, and interaction states for the PT AMS web
application.

It answers **how the interface should look and behave visually**, not
what the business processes do.

Use this document as the styling reference for every frontend page and
reusable component. Apply the same tokens and patterns consistently
across Dashboard, Employee, Attendance, Production, Inventory, Delivery
Notes, Stock Opname, Reports, and supporting master-data screens.

### 1.1 In scope

-   Visual direction and interface principles.
-   Color palette and semantic colors.
-   Typography and type scale.
-   Spacing, sizing, radius, border, and shadow tokens.
-   Application shell, sidebar, header, and content layout.
-   Styling conventions for buttons, forms, tables, cards, dialogs,
    badges, navigation, and feedback.
-   Hover, focus, active, disabled, loading, empty, and error states.
-   Responsive behavior.
-   Tailwind CSS, shadcn/ui, and icon implementation conventions.

### 1.2 Out of scope

Do not define or modify business rules, database structures, API
contracts, calculations, permissions, or operational workflows in this
document. Those remain governed by `PRD.md` and `BPD_ERD.md`.

Do not introduce new product features merely to satisfy a visual
pattern. Components and controls must serve requirements already defined
in the product documentation.

------------------------------------------------------------------------

## 2. Design Direction

### 2.1 Visual identity

The application uses a **Corporate Professional** visual direction.

The interface must feel:

-   Professional and appropriate for internal company operations.
-   Clean, calm, structured, and easy to scan.
-   Modern without looking decorative or experimental.
-   Balanced in information density: neither excessively spacious nor
    crowded.
-   Consistent across all modules and screen sizes.

Use shadcn/ui as the primary visual reference. Adapt its components to
the PT AMS color identity rather than using every default style
unchanged.

### 2.2 Core principles

1.  **Clarity first:** labels, values, statuses, and actions must be
    easy to distinguish.
2.  **Consistency:** the same component type must use the same styling
    and interaction pattern throughout the application.
3.  \*\* restrained visual emphasis:\*\* use color, borders, shadows,
    and icons only when they improve comprehension.
4.  **Operational efficiency:** keep forms and data views readable and
    efficient for repeated administrative use.
5.  **Responsive by design:** desktop and mobile both require deliberate
    layouts.
6.  **Accessible interaction:** keyboard focus, readable contrast, clear
    labels, and understandable feedback are required.

### 2.3 Avoid

-   Too many competing colors.
-   Excessively bright or saturated surfaces.
-   Heavy borders or strong shadows.
-   Excessive animation.
-   Decorative gradients.
-   Unnecessary cards and nested containers.
-   Dense layouts with no visual hierarchy.
-   Decorative icons that do not communicate meaning.

Use flat surfaces, subtle separation, and restrained emphasis as the
default.

------------------------------------------------------------------------

## 3. Color System

Use CSS variables as the source of truth for colors. Components should
reference semantic tokens rather than hard-coded color values wherever
possible.

### 3.1 Brand colors

  -----------------------------------------------------------------------
  Token                   Value                   Intended use
  ----------------------- ----------------------- -----------------------
  `--brand-indigo`        `#595BB7`               Primary brand color and
                                                  main actions

  `--brand-coral`         `#F25664`               Limited accent and
                                                  selected emphasis

  `--brand-black`         `#000000`               Company identity and
                                                  selected high-emphasis
                                                  text
  -----------------------------------------------------------------------

Indigo is the primary application color. Coral is an accent, not a
second primary color. Black should be used selectively; default body
text should use the neutral text tokens for better screen readability.

### 3.2 Neutral palette

Use the Tailwind Slate scale for neutral surfaces, borders, and text.

  -----------------------------------------------------------------------
  Semantic token          Suggested value         Use
  ----------------------- ----------------------- -----------------------
  `--background`          `#F8FAFC` (`slate-50`)  Main application
                                                  background

  `--surface`             `#FFFFFF`               Cards, menus, dialogs,
                                                  table surfaces

  `--surface-muted`       `#F8FAFC` (`slate-50`)  Muted sections and
                                                  alternate table rows

  `--text-primary`        `#0F172A` (`slate-900`) Main text and headings

  `--text-secondary`      `#64748B` (`slate-500`) Supporting text and
                                                  descriptions

  `--text-muted`          `#94A3B8` (`slate-400`) Placeholder and
                                                  low-emphasis metadata

  `--border`              `#E2E8F0` (`slate-200`) Default borders and
                                                  separators

  `--border-strong`       `#CBD5E1` (`slate-300`) Stronger separation
                                                  when necessary
  -----------------------------------------------------------------------

Avoid using pure black for all body text. Use `slate-900` for primary
text and `slate-500` for secondary text.

### 3.3 Semantic colors

Semantic colors communicate status and feedback. They must not be used
as decoration.

  Meaning               Color family   Suggested token
  --------------------- -------------- -----------------
  Success               Green          `green-600`
  Warning               Amber/Yellow   `amber-600`
  Error / Destructive   Red            `red-600`
  Information           Blue           `blue-600`

For subtle status backgrounds, use the corresponding light tint (for
example, `green-50`, `amber-50`, `red-50`, or `blue-50`) with a readable
foreground. Do not rely on color alone: include a text label and, where
useful, an icon.

### 3.4 Color usage rules

-   Primary buttons, active navigation indicators, and key focus accents
    use Indigo.
-   Coral is used sparingly for brand accents, not for routine status
    messages.
-   Green, amber, red, and blue are reserved for semantic meaning.
-   Slate provides most backgrounds, text, and borders.
-   Do not use multiple saturated colors in the same component unless
    each color conveys a distinct meaning.
-   Ensure text and controls have sufficient contrast against their
    backgrounds.
-   Never communicate a critical status through color alone.

### 3.5 CSS variable baseline

Map the design tokens to the shadcn/ui variable conventions. The
following is a starting baseline; maintain the mapping centrally and
avoid duplicating values in individual components.

``` css
:root {
  --background: 210 40% 98%;          /* slate-50 */
  --foreground: 222 47% 11%;          /* slate-900 */

  --card: 0 0% 100%;
  --card-foreground: 222 47% 11%;

  --popover: 0 0% 100%;
  --popover-foreground: 222 47% 11%;

  --primary: 240 36% 53%;             /* #595BB7 */
  --primary-foreground: 0 0% 100%;

  --secondary: 210 40% 96%;           /* slate-100 */
  --secondary-foreground: 222 47% 11%;

  --muted: 210 40% 96%;
  --muted-foreground: 215 16% 47%;    /* slate-500 */

  --accent: 210 40% 96%;
  --accent-foreground: 222 47% 11%;

  --destructive: 0 84% 60%;           /* red-500/600 range */
  --destructive-foreground: 0 0% 100%;

  --border: 214 32% 91%;              /* slate-200 */
  --input: 214 32% 91%;
  --ring: 240 36% 53%;

  --radius: 0.375rem;
}
```

The brand coral (`#F25664`) should be exposed as a separate custom
token, such as `--brand-coral`, rather than replacing shadcn/ui semantic
destructive colors.

------------------------------------------------------------------------

## 4. Typography

### 4.1 Font family

Use **Poppins** throughout the application.

-   Main font: `Poppins`, sans-serif.
-   Use the same family for headings, body text, labels, buttons,
    tables, and form controls.
-   Use available font weights only when needed; avoid excessive weight
    variation.
-   Ensure a sensible sans-serif fallback is configured.

### 4.2 Type scale --- Perfect Fourth

The selected typographic scale is **Perfect Fourth**, with a ratio of
approximately `1.333` and a base size of `16px`.

  Role        Approx. size Suggested weight   Typical use
  --------- -------------- ------------------ ----------------------------------------
  Display           37.9px 600                Rare, large page-level emphasis
  H1                28.4px 600                Main page title when space allows
  H2                21.3px 600                Section heading
  H3                  16px 600                Subsection or component heading
  Body                16px 400                Main interface text
  Small               12px 400                Supporting metadata and compact labels

Use the scale as a hierarchy, not a requirement to use every size on
every page. Most operational screens should primarily use H3, Body, and
Small. Avoid oversized headings that consume valuable working space.

### 4.3 Typography rules

-   Page titles should be clear and visually stronger than section
    labels.
-   Labels must remain distinguishable from input values.
-   Use `font-semibold` for headings and important table headers, not
    for all text.
-   Use tabular numerals for quantities, dates, and other values that
    benefit from vertical alignment.
-   Avoid long passages of uppercase text.
-   Do not reduce essential table or form text below a comfortable
    readable size.
-   Use consistent line heights and avoid clipping text.

------------------------------------------------------------------------

## 5. Spacing and Sizing

### 5.1 Spacing scale

Use a `4px` base spacing unit, following the Tailwind spacing scale.

  Token          Value Typical use
  ------------ ------- ---------------------------------------------
  `space-1`        4px Icon-to-label gap or tight internal spacing
  `space-2`        8px Compact control spacing
  `space-3`       12px Form field internal grouping
  `space-4`       16px Standard component and field gap
  `space-5`       20px Related section spacing
  `space-6`       24px Card and section padding
  `space-8`       32px Separation between major sections
  `space-10`      40px Large page-level separation

Use the smallest spacing that preserves clear grouping. Do not add large
gaps simply for decoration.

### 5.2 Content width

The main content container should use:

-   Desktop and larger screens: `98%` width.
-   Mobile screens: `95%` width.
-   Center the container horizontally.
-   Prevent the content from touching the viewport edges.
-   Use consistent horizontal alignment across pages.

Example:

``` css
.page-container {
  width: 98%;
  margin-inline: auto;
}

@media (max-width: 767px) {
  .page-container {
    width: 95%;
  }
}
```

Do not add a narrow global `max-width` that conflicts with the agreed
98%/95% layout. Individual forms or reading-focused sections may use a
sensible local maximum width when appropriate.

------------------------------------------------------------------------

## 6. Shape, Border, and Shadow

### 6.1 Border radius

Use slightly rounded corners. Keep radius values restrained and
consistent.

  Token           Value Usage
  ------------- ------- ------------------------------------
  `radius-sm`       4px Small tags and compact controls
  `radius-md`       6px Inputs, buttons, standard controls
  `radius-lg`       8px Cards, menus, dialogs
  `radius-xl`      12px Larger panels when needed

Use the same radius for components of the same family. Avoid pill-shaped
styling except where a compact badge or specific control requires it.

### 6.2 Borders

-   Default border: `slate-200`.
-   Stronger border: `slate-300`, only when additional separation is
    needed.
-   Prefer one subtle border over multiple nested borders.
-   Avoid outlining every element inside a card.
-   Use separators to clarify structure, not as decoration.

### 6.3 Shadows

Use a subtle shadow for cards and floating surfaces.

-   Cards: soft, low-opacity shadow.
-   Dropdowns and popovers: slightly stronger than card shadow so they
    appear above the page.
-   Dialogs: enough elevation to separate the dialog from its overlay.
-   Do not apply heavy shadows to every component.
-   Avoid combining a strong border with a strong shadow.

------------------------------------------------------------------------

## 7. Application Layout

### 7.1 Main shell

Use a consistent application shell across authenticated pages:

1.  Fixed left sidebar for primary navigation.
2.  Main content region to the right of the sidebar.
3.  Minimal header at the top of the main content region.
4.  Centered page container using the agreed width.
5.  Page content arranged with consistent spacing.

The shell should remain visually stable when navigating between modules.

### 7.2 Sidebar

**Desktop** - Fixed to the left side of the viewport. - Full navigation
labels and icons are visible. - Use a restrained surface, preferably
white or a neutral light surface. - Separate the sidebar from the main
content with a subtle border. - Active navigation uses Indigo as the
primary indicator, with a subtle tinted background. - Inactive
navigation uses neutral text and icons. - Hover states use a subtle
neutral background. - Group related navigation items with clear spacing
and optional section labels. - Avoid excessive separators and decorative
navigation cards.

**Tablet** - The sidebar may collapse to an icon-only rail. - Provide a
clear way to expand it. - Icon-only navigation must have accessible
labels or tooltips.

**Mobile** - Convert the sidebar into a drawer opened by a menu
button. - The drawer should overlay the page without permanently
consuming content width. - Close the drawer after a navigation
selection. - Provide a clear close action and an appropriate backdrop. -
Prevent the drawer from causing horizontal page overflow.

### 7.3 Header

Use a minimal header containing:

-   Current page title.
-   User/account information.

Do not add global search, notification controls, or other header
elements unless separately required by the product scope. Breadcrumbs
are optional and should only be added when they materially help users
understand a deep page location.

### 7.4 Page heading

A page heading may contain:

-   Page title.
-   A short description when needed.
-   Primary page action, if the page has one.

Keep the title and primary action aligned consistently. Do not create a
large decorative hero section for ordinary administrative pages.

### 7.5 Page sections

-   Group related content logically.
-   Use headings to distinguish major sections.
-   Prefer a simple section layout over many nested cards.
-   Use cards only when a distinct surface improves grouping or
    comprehension.
-   Keep page-level spacing consistent across modules.

------------------------------------------------------------------------

## 8. Component Styling

Use shadcn/ui components as the default building blocks. Customize their
tokens and variants centrally. Do not create a separate visual
implementation of a component that already exists in the shared
component system without a clear reason.

### 8.1 Buttons

Support these variants:

  -----------------------------------------------------------------------
  Variant                 Visual treatment        Intended use
  ----------------------- ----------------------- -----------------------
  Primary                 Indigo filled, white    Main action
                          text                    

  Secondary               Neutral filled surface  Secondary action

  Destructive             Red filled or semantic  Delete or destructive
                          destructive style       action

  Outline                 Transparent/white       Alternative action
                          surface with subtle     
                          border                  

  Ghost                   No persistent           Low-emphasis action and
                          background              icon actions

  Link                    Text treatment          Navigation or inline
                                                  action
  -----------------------------------------------------------------------

Rules:

-   Use concise action labels with verbs.
-   Use one visually dominant primary action per action group where
    possible.
-   Button height and horizontal padding must be consistent.
-   Icons may accompany labels when they improve recognition.
-   Icon-only buttons require accessible labels and tooltips where the
    meaning is not obvious.
-   Disabled and loading states must be visually distinct and must
    prevent repeated activation.
-   Destructive actions must not be styled as ordinary primary actions.

### 8.2 Form controls

Use consistent styling for `Input`, `Textarea`, `Select`, `Checkbox`,
`RadioGroup`, `Switch`, `DatePicker`, and related controls.

**Labels and descriptions** - Place a clear label near every control. -
Use helper text only when it clarifies expected input or format. - Mark
required fields consistently. - Keep validation messages close to the
relevant field.

**Inputs** - Use a white surface with a subtle `slate-200` border. - Use
a consistent medium radius. - Use Indigo for focus ring/border
emphasis. - Placeholder text uses muted neutral color and must not
replace the label. - Keep control heights consistent within the same
form.

**Select and date controls** - Match the visual height, radius, border,
and focus behavior of text inputs. - Make the dropdown surface readable
and clearly elevated. - Ensure controls remain usable on touch screens.

**Validation** - Invalid controls use a red border or focus treatment
and a concise error message. - Do not communicate errors through color
alone. - Preserve entered values when validation fails, where
appropriate.

### 8.3 Tables

Tables are a major interface pattern for administrative data. Use a
clean, minimal-to-standard style.

**Structure** - Use a clear header row with readable labels. - Keep
column alignment consistent. - Use left alignment for text and right
alignment for numeric quantities where appropriate. - Use tabular
numerals for numeric values. - Keep row height balanced: compact enough
for operational use but not cramped. - Keep actions in a predictable
location, usually the final column.

**Zebra striping** - Odd rows: white (`#FFFFFF`). - Even rows:
`slate-50` (`#F8FAFC`). - Row hover may use a subtle neutral tint,
without overpowering the stripe pattern. - Avoid strong vertical
gridlines unless a specific data view needs them.

**Borders** - Use a subtle bottom border to separate rows. - Avoid a
heavy border around every cell. - The table header may use a subtle
neutral background or a clean white surface with a bottom border.

**Horizontal scrolling** - On narrow screens, keep the table as a table
and place it inside a horizontally scrollable wrapper. - Do not force
all columns to shrink until their contents become unreadable. - Keep the
scroll area visually contained and usable with touch and trackpad. -
Where appropriate, preserve a sensible minimum table width. - Do not
cause the entire page to overflow horizontally.

**Pagination** - Use consistent pagination controls below the table. -
Show the current page and available navigation actions clearly. - Keep
page-size controls and result counts visually secondary. - Disabled
pagination actions must have a clear disabled state.

**Table states** - Loading: show a restrained skeleton or loading
indicator. - Empty: show a concise explanation and an appropriate next
action if one exists. - Error: show a clear message and retry action
when supported. - Selected rows: use a subtle Indigo-tinted state. -
Sorting and filtering indicators must be clear and consistent.

### 8.4 Cards and panels

-   Use cards to group related content, not as the default wrapper for
    every element.
-   Use a white surface, subtle shadow, and `radius-lg`.
-   Keep padding consistent, typically 16--24px depending on content
    density.
-   Use a clear title hierarchy.
-   Avoid excessive nested cards.
-   Dashboard summary cards should remain visually restrained and should
    not all use different bright colors.

### 8.5 Dialogs and modals

Use minimal dialogs focused on the decision or task.

-   Use a clear title.
-   Add a short description only when necessary.
-   Keep the body focused on the requested action or form.
-   Place actions consistently, generally at the bottom.
-   Use Primary for the intended confirmation action and
    Outline/Secondary for cancellation.
-   Use Destructive for irreversible or destructive confirmation.
-   Keep dialog width appropriate to its content.
-   On mobile, ensure the dialog fits the viewport and its content can
    scroll when needed.
-   Do not use a modal for content that is better represented as a
    dedicated page.

### 8.6 Badges and status indicators

-   Use compact badges with restrained tinted backgrounds.
-   Use semantic colors only when they represent a real status.
-   Pair status color with a readable text label.
-   Use neutral styling for ordinary metadata.
-   Keep badge shape and padding consistent.
-   Do not use badges as decorative labels for every piece of
    information.

### 8.7 Dropdowns, popovers, and tooltips

-   Use white surfaces, subtle borders, and soft elevation.
-   Keep menu item spacing and typography consistent.
-   Provide a clear hover and keyboard-focus state.
-   Tooltips should be short and should not contain essential
    information that is otherwise unavailable.
-   Ensure menus do not get clipped by scroll containers.

### 8.8 Icons

Use **lucide-react**.

-   Use icons from the same family throughout the application.
-   Use icons to support meaning, not as decoration.
-   Keep icon size consistent within a context.
-   Align icons optically with adjacent text.
-   Use stroke styling consistently.
-   Navigation may use icon plus label; buttons may use icon only or
    icon plus label depending on clarity.
-   Avoid mixing icon libraries.

------------------------------------------------------------------------

## 9. Interaction and UI States

Every interactive component must provide consistent visual feedback.

### 9.1 Required states

  -----------------------------------------------------------------------
  State                               Styling guidance
  ----------------------------------- -----------------------------------
  Default                             Normal surface, border, and text

  Hover                               Subtle background or border change

  Focus                               Clearly visible Indigo focus ring

  Active / Selected                   Indigo emphasis or subtle
                                      Indigo-tinted surface

  Disabled                            Muted appearance and no interaction

  Loading                             Spinner or skeleton; prevent
                                      duplicate action where appropriate

  Error                               Semantic red treatment with
                                      explanatory text

  Success                             Semantic green feedback

  Empty                               Clear, calm message with an action
                                      only when relevant
  -----------------------------------------------------------------------

### 9.2 Focus and keyboard interaction

-   All interactive controls must be keyboard reachable.
-   Focus indicators must remain visible.
-   Do not remove browser focus outlines unless replacing them with an
    equally visible style.
-   Dialogs and menus must support expected keyboard behavior.
-   Interactive elements must have accessible names.

### 9.3 Feedback messages

Use toast notifications or inline feedback according to context:

-   Toasts: brief confirmation of a completed action or a non-blocking
    result.
-   Inline messages: field validation, table-level errors, and
    contextual guidance.
-   Dialogs: decisions requiring explicit confirmation.

Keep message wording concise and understandable. Avoid showing multiple
overlapping notifications for one action.

### 9.4 Confirmation patterns

Use confirmation dialogs for destructive or consequential actions. The
confirmation should state what will happen in plain language. Styling
must make the primary and destructive actions distinguishable.

------------------------------------------------------------------------

## 10. Motion and Transitions

Use **moderate** motion: enough to make interactions feel responsive,
but never enough to distract from administrative work.

Appropriate examples:

-   Subtle hover transitions.
-   Dropdown and popover appearance.
-   Dialog fade/scale transitions.
-   Sidebar drawer movement.
-   Small state transitions for buttons and controls.

Guidelines:

-   Prefer short transitions, generally around 150--200ms.
-   Use simple easing.
-   Avoid bouncing, dramatic scaling, parallax, decorative motion, or
    continuous animation.
-   Do not animate large content areas unnecessarily.
-   Respect `prefers-reduced-motion`.
-   Loading indicators may animate only while an operation is in
    progress.

------------------------------------------------------------------------

## 11. Responsive Design

Desktop and mobile have equal design priority. The application must
remain functional and visually consistent across screen sizes.

### 11.1 General rules

-   Use responsive layout utilities rather than fixed page widths.
-   Maintain the agreed content width: 98% on desktop and 95% on mobile.
-   Prevent accidental page-level horizontal overflow.
-   Allow controls to wrap or stack when horizontal space is limited.
-   Maintain readable typography and comfortable touch targets.
-   Do not hide essential actions or information solely because the
    screen is small.

### 11.2 Sidebar behavior

-   Desktop: fixed full sidebar.
-   Tablet: collapsible or icon-only sidebar.
-   Mobile: off-canvas drawer.

### 11.3 Tables on mobile

-   Keep data in a semantic table.
-   Wrap the table in a horizontal scroll container.
-   Preserve readable column widths.
-   Keep pagination accessible below the scroll container.
-   Ensure the horizontal scroll affects the table wrapper, not the full
    page.

### 11.4 Forms on mobile

-   Stack multi-column forms into one column when needed.
-   Keep labels above controls.
-   Use full-width controls when appropriate.
-   Place primary and secondary actions where they remain easy to reach.
-   Avoid dialogs that exceed viewport height; allow internal scrolling.

### 11.5 Breakpoint guidance

Use Tailwind's standard responsive breakpoints unless implementation
reveals a concrete need to adjust them:

  Breakpoint           Width General behavior
  ------------ ------------- --------------------------------
  Default        Below 640px Mobile layout
  `sm`                 640px Larger mobile / compact tablet
  `md`                 768px Tablet and sidebar adaptation
  `lg`                1024px Desktop layout
  `xl`                1280px Wider desktop
  `2xl`               1536px Large desktop

These breakpoints are implementation guidance, not separate design
themes.

------------------------------------------------------------------------

## 12. Tailwind CSS and Component Implementation Rules

### 12.1 Source of truth

-   Define shared colors, radius, and other theme values centrally using
    CSS variables and Tailwind theme configuration.
-   Prefer semantic classes/tokens such as `bg-background`,
    `text-foreground`, `border-border`, and `bg-primary`.
-   Avoid scattering raw hex values throughout JSX.
-   Keep the brand coral as a named custom token.
-   Reuse the shared spacing and radius scale.

### 12.2 shadcn/ui

-   Use shadcn/ui as the base component system.
-   Configure its theme variables to match this document.
-   Customize shared components centrally rather than patching each page
    independently.
-   Preserve accessible behavior provided by the underlying primitives.
-   Use component variants for consistent button, badge, and other
    visual treatments.
-   Avoid installing another component library for overlapping
    functionality unless there is a justified requirement.

### 12.3 Reusable components

Create and reuse shared components for repeated visual patterns, such
as:

-   Application sidebar and header.
-   Page heading and content container.
-   Buttons and icon buttons.
-   Form fields and validation messages.
-   Data table wrapper and pagination.
-   Status badges.
-   Dialog patterns.
-   Loading, empty, and error states.

A shared component should have a clear purpose and stable API. Do not
abstract a one-off element without a real reuse need.

### 12.4 Class organization

-   Keep class names readable and grouped logically.
-   Use `cn()` or the project's established class-merging utility for
    conditional classes if available.
-   Avoid long, duplicated class strings across multiple pages.
-   Do not use arbitrary values when an existing token or Tailwind
    utility expresses the same design decision.
-   Keep page-specific styling local only when it is genuinely unique.

### 12.5 Responsive and accessibility implementation

-   Use responsive Tailwind variants for layout adaptation.
-   Use semantic HTML elements.
-   Associate form labels with their controls.
-   Add accessible labels to icon-only buttons.
-   Ensure keyboard focus is visible.
-   Respect reduced-motion preferences.
-   Do not use color as the only status indicator.

------------------------------------------------------------------------

## 13. Suggested Design Token Reference

The following compact reference summarizes the baseline values.

  Category     Token / Rule      Value
  ------------ ----------------- -------------------------
  Brand        Primary           `#595BB7`
  Brand        Coral accent      `#F25664`
  Brand        Black identity    `#000000`
  Neutral      Background        `slate-50`
  Neutral      Surface           `white`
  Neutral      Main text         `slate-900`
  Neutral      Secondary text    `slate-500`
  Neutral      Border            `slate-200`
  Semantic     Success           Green
  Semantic     Warning           Amber/Yellow
  Semantic     Error             Red
  Semantic     Information       Blue
  Font         Family            Poppins
  Typography   Ratio             Perfect Fourth (1.333)
  Typography   Base              16px
  Spacing      Base unit         4px
  Radius       Small             4px
  Radius       Medium            6px
  Radius       Large             8px
  Radius       XL                12px
  Shadow       Card              Subtle
  Layout       Desktop content   98%
  Layout       Mobile content    95%
  Navigation   Desktop           Fixed sidebar
  Navigation   Tablet            Collapsible / icon rail
  Navigation   Mobile            Drawer
  Theme        MVP               Light only
  Icons        Library           lucide-react
  Components   Base library      shadcn/ui
  Styling      Framework         Tailwind CSS
  Motion       Level             Moderate, restrained

------------------------------------------------------------------------

## 14. Consistency and Quality Checklist

Before considering a page or component complete, verify:

### Visual consistency

-   [ ] Uses the PT AMS color tokens.
-   [ ] Uses Poppins and the agreed typography hierarchy.
-   [ ] Follows the spacing and radius scales.
-   [ ] Uses restrained borders and shadows.
-   [ ] Does not introduce unapproved colors or decorative gradients.
-   [ ] Uses lucide-react consistently.

### Component consistency

-   [ ] Uses shared shadcn/ui-based components where appropriate.
-   [ ] Buttons follow the defined variants.
-   [ ] Forms have consistent labels, focus, and validation states.
-   [ ] Tables follow the zebra stripe and horizontal-scroll rules.
-   [ ] Dialogs and badges follow the shared patterns.

### Interaction and accessibility

-   [ ] Hover, focus, active, disabled, and loading states are defined.
-   [ ] Keyboard focus is visible.
-   [ ] Icon-only controls have accessible labels.
-   [ ] Status is not communicated by color alone.
-   [ ] Motion is restrained and reduced-motion preferences are
    respected.

### Responsive behavior

-   [ ] Content width follows the 98% desktop / 95% mobile rule.
-   [ ] Sidebar adapts to desktop, tablet, and mobile.
-   [ ] Tables remain readable and horizontally scrollable on mobile.
-   [ ] Forms and dialogs fit narrow screens.
-   [ ] No unintended page-level horizontal overflow exists.

------------------------------------------------------------------------

## 15. Final Implementation Principle

When a visual decision is not explicitly described in this document,
choose the simplest option that:

1.  Matches the Corporate Professional direction.
2.  Reuses existing design tokens and shared components.
3.  Maintains consistency with other pages.
4.  Improves clarity and usability.
5.  Does not introduce new business behavior or expand the MVP scope.

**The goal is a cohesive, restrained, accessible, and practical
interface for PT AMS---not a visually complex dashboard.**
