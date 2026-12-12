# Controls

Use the shared controls. Do not write a raw `<button>`, `<input>` or `<textarea>`. Every control is at least 44px tall on phones (`min-h-11`). There are two sizes only: default and `lg`.

Hover styles use Tailwind `hover:`. It only applies on devices that can hover, so touch screens never get stuck on a hover look.

**Button** (`src/components/ui/button.tsx`)

Variants: `primary` (default), `secondary`, `quiet`, `destructive`, `link`.

```tsx
<Button variant="secondary" size="lg" loading={pending}>Save</Button>
<Button asChild><a href="/book">Book now</a></Button>
```

`loading` disables the button and shows a spinner. Pass `type="submit"` to submit a form.

**Field** (`src/components/ui/field.tsx`)

```tsx
<Field
  id="email"
  label="Email"
  hint="We send updates here"
  error={errors.email}
/>
```

Use `multiline` for a text area.

**Choice** (`src/components/ui/choice.tsx`)

```tsx
<Choice label="Oven" checked={oven} onChange={setOven} />
<ChoiceGroup name="size" legend="Size" value={size} onChange={setSize} options={options} />
```

`Choice` is a checkbox by default. Use `type="radio"` for one pick. `ChoiceGroup` wraps radio Choices.

**Exceptions**: the carousel dots, the "Your estimate" opener, the CSS-only "Show more reviews" toggle and the hidden honeypot inputs stay raw. The Messenger button keeps its brand color.
