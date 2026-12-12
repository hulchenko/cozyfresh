# Design tokens

All colors, the font, radii and shadows are defined once, in the `@theme` block of `src/app/globals.css`. Use a role by its class name. Never write a raw color, a raw shadow or a one-off radius.

Emails cannot read CSS. They read the same colors as hex from `src/lib/tokens.ts`. A unit test fails if the two drift apart.

To change a value, edit `@theme` (and the same role in `tokens.ts` if emails use it).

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

## Text

Use the `Text` component from `src/components/ui/text.tsx`. Pick a role. Never pick a size. Do not write `text-[13px]`, `text-sm sm:text-base` or a bold class by hand.

| Role         | Use                                 |
| ------------ | ----------------------------------- |
| `title`      | The one big page title (hero)       |
| `heading`    | Section and page headings           |
| `subheading` | Headings inside a section or a card |
| `body`       | Paragraphs and long text            |
| `small`      | Captions, fine print, footer text   |
| `label`      | Form field labels                   |
| `stat`       | Numbers and totals                  |
| `badge`      | Small chips and tags                |

Each role starts at the phone size and grows on larger screens. Sizes use rem, so they follow the system text size.

Use `as` to change the tag. The look does not change. Use `className` for layout only (margin, width, alignment), or to change the color.

## Controls

Use the shared controls. Do not write a raw `<button>`, `<input>` or `<textarea>`. Every control is at least 44px tall on phones (`min-h-11`). There are two sizes only: default and `lg`.

Hover styles use Tailwind `hover:`. It only applies on devices that can hover, so touch screens never get stuck on a hover look.

**Button** (`src/components/ui/button.tsx`)

Variants: `primary` (default), `secondary`, `quiet`, `destructive`, `link`.

```tsx
<Button variant="secondary" size="lg" loading={pending}>Save</Button>
<Button asChild><a href="/book">Book now</a></Button>
```

`loading` disables the button and shows a spinner. A plain button has `type="button"`. Pass `type="submit"` to submit a form.

**Field** (`src/components/ui/field.tsx`)

```tsx
<Field
  id="email"
  label="Email"
  hint="We send updates here"
  error={errors.email}
/>
```

The label floats. Use `multiline` for a text area. The error is announced to screen readers.

**Choice** (`src/components/ui/choice.tsx`)

```tsx
<Choice label="Oven" checked={oven} onChange={setOven} />
<ChoiceGroup name="size" legend="Size" value={size} onChange={setSize} options={options} />
```

`Choice` is a checkbox by default. Use `type="radio"` for one pick. `ChoiceGroup` wraps radio Choices.

**Exceptions**: the carousel dots and the "Your estimate" opener are raw buttons. The Messenger button keeps its brand color.
