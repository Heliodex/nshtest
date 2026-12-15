# Design

## Tokens

Semantic theme classes only – no raw colors in presentation code: `bg-background`/`text-foreground` (the page), `bg-primary`/`text-primary-foreground` (the primary action and the selected filter), `bg-muted`/`text-muted-foreground` (secondary fills and captions), `border-border` rules, `border-input` fields, `text-destructive`/`border-destructive` for removal, `rounded-(--radius)` corners. Type: `text-xl font-semibold` figures, `text-lg` titles, body text, `text-xs` captions. Spacing: `p-3`/`p-4` page padding, `gap-2`/`gap-3` component gaps. Depth is bevelled, defined as named shadows in `nsh.json`: raised controls (buttons, the selected filter pill, slider thumb, checkbox) carry `shadow-raised` (soft light at the top, shadow underneath) and invert to `shadow-pressed` with a step down while held, sunken fields (inputs, the select trigger, the filter well, the slider track) carry `shadow-sunken` (shadow at the top, soft light below), and floating surfaces (the dialog card, the select popup) carry `shadow-floating`; the danger secondary's bevel is red-tinted (`shadow-raised-danger`/`pressed-danger`) so its light reads red instead of white. The switch stays flat with no shadow inside: on hover the whole switch lightens (border brightens, brightness filter lifts it; colour changes only, no size change), and checkboxes do the same on their indicator. Secondary buttons are filled (`bg-muted`, danger secondary `bg-destructive/10`) with a firmer `border-foreground/25` so they read against the page; in dark mode the primary button is a dark gray (`dark:bg-[#404040]`) that still stands out from the page and the secondaries, with white text.

## Motion inventory

| Change                            | Tool                                                                      |
| --------------------------------- | ------------------------------------------------------------------------- |
| Row / button press                | native `active:` state (`active:shadow-pressed`, `active:translate-y-px`) |
| Filter chip selection             | `transition-colors` between muted and primary                             |
| Done switch                       | thumb `transition-transform`, track `transition-colors`                   |
| Slider drag                       | native thumb/range placement, thumb `transition duration-150`             |
| Page push/pop                     | the navigation stack's native transition                                  |
| Count, step, priority, stats text | discrete swap (a number changing is not animated)                         |
| Remove confirmation               | the in-tree confirm dialog (spring in, fade out)                          |

## Targets

One shared layout: compact pointer controls on desktop/web, ≥44pt rows and buttons for touch, and every control is an `nsh/base` component so the terminal backend renders it as cells with its key scheme. The list is virtualized (`List` with a key per task) so long lists recycle rows.
