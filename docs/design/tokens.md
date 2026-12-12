# Tokens

## Color roles

| Role                                   | Use                                             |
| -------------------------------------- | ----------------------------------------------- |
| `background`, `card`, `muted`          | Surfaces: page, raised panel, quiet panel       |
| `foreground`, `muted-foreground`       | Text and secondary text                         |
| `primary` (+ `primary-foreground`)     | Brand green: buttons, links, selected state     |
| `secondary` (+ `secondary-foreground`) | Dark button                                     |
| `accent` (+ `accent-foreground`)       | Soft sage chip, deep green text (was `*-dark`)  |
| `tint`                                 | Background of a selected choice                 |
| `destructive` (+ `-foreground`)        | Errors and cancel actions                       |
| `destructive-tint`                     | Background of an error note                     |
| `warning`, `highlight`                 | Admin status, busy days, stars                  |
| `messenger`                            | Messenger button (the brand color of Messenger) |
| `border`, `ring`                       | Lines and focus ring                            |

## Font

`font-sans` is Manrope. It is the default, so you rarely write it.

## Radius

`rounded-md` fields and buttons, `rounded-lg` small panels, `rounded-xl` and `rounded-2xl` cards, `rounded-full` pills and circles.

## Shadow

`shadow-xs` controls, `shadow-soft` cards, `shadow-lift` floating elements, `shadow-bar` the fixed bottom bar.

## Spacing

Use `SECTION` in `src/lib/styles.ts` for section rhythm.
