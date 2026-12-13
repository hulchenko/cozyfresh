# Tokens

## Color roles

| Role                               | Use                                             |
| ---------------------------------- | ----------------------------------------------- |
| `background`, `card`, `muted`      | Surfaces: page, raised panel, quiet panel       |
| `foreground`, `muted-foreground`   | Text and secondary text                         |
| `primary` (+ `primary-foreground`) | Brand green: buttons, links, selected state     |
| `accent` (+ `accent-foreground`)   | Soft sage chip, deep green text (was `*-dark`)  |
| `tint`                             | Background of a selected choice                 |
| `destructive` (+ `-foreground`)    | Errors and cancel actions                       |
| `destructive-tint`                 | Background of an error note                     |
| `warning`, `highlight`             | Admin status, busy days, stars                  |
| `messenger`                        | Messenger button (the brand color of Messenger) |
| `border`, `ring`                   | Lines and focus ring                            |

## Font

| Role        | Use                                          |
| ----------- | -------------------------------------------- |
| `font-sans` | Manrope. The default, so you rarely write it |

## Radius

| Role           | Use                |
| -------------- | ------------------ |
| `rounded-md`   | Fields and buttons |
| `rounded-lg`   | Small panels       |
| `rounded-xl`   | Cards              |
| `rounded-2xl`  | Large cards        |
| `rounded-full` | Pills and circles  |

## Shadow

| Role          | Use                  |
| ------------- | -------------------- |
| `shadow-xs`   | Controls             |
| `shadow-soft` | Cards                |
| `shadow-lift` | Floating elements    |
| `shadow-bar`  | The fixed bottom bar |

## Spacing

Defined in `src/lib/styles.ts`.

| Role                   | Use                                                  |
| ---------------------- | ---------------------------------------------------- |
| `SECTION.paddingFAQ`   | Extra top padding for the FAQ section (fixed header) |
| `SECTION.anchorOffset` | Keeps an anchored heading clear of the fixed header  |
| `SECTION.header`       | Wrapper of a section heading                         |
| `SECTION.subtitle`     | Text under a section heading                         |
| `SECTION.container`    | Page width and side padding                          |
| `LANDING.column`       | Narrow single column of the ad landing page          |
| `HIGHLIGHT.wrapper`    | A highlighted word                                   |
| `HIGHLIGHT.underline`  | The underline under a highlighted word               |

## Breakpoints

| Role                   | Use                                |
| ---------------------- | ---------------------------------- |
| `xs`                   | 480px and wider: large phones      |
| `sm`, `md`, `lg`, `xl` | Tailwind defaults: 640px to 1280px |

## Utilities

Defined with `@utility` in `src/app/globals.css`.

| Role             | Use                                                   |
| ---------------- | ----------------------------------------------------- |
| `floating-field` | A field with a label that moves up on focus or input  |
| `object-y-*`     | Vertical crop of a photo, in percent (`object-y-25`)  |
| `pb-safe`        | Bottom padding that clears the phone's home indicator |
