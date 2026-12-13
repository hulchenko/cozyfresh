# Controls

Use the shared controls. Do not write a raw `<button>`, `<input>` or `<textarea>`. Every control is at least 44px tall on phones (`min-h-11`). Button, Field and Choice have two sizes only: default and `lg`. Pill has its own sizes, listed below.

Hover styles use Tailwind `hover:`. It only applies on devices that can hover, so touch screens never get stuck on a hover look.

**Button** (`src/components/ui/button.tsx`)

Variants: `primary` (default), `secondary`, `quiet`, `destructive`, `link`.

```tsx
<Button variant="secondary" size="lg" loading={pending}>Save</Button>
<Button render={<a href="/book" />}>Book now</Button>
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

**Pill** (`src/components/ui/pill.tsx`)

A chip that is on or off: nav links, tabs, status filters. Say what it is with `tone` (`nav`, `cta`, `tab`, `outline`, `primary`, `warning`, `destructive`, `link`) and `size` (`sm`, `lg`, `icon`, `bare`). Say if it is on with `selected`.

```tsx
<Pill render={<Link href="/faq" />} selected={isActive} aria-current={isActive ? "page" : undefined}>FAQ</Pill>
<Pill tone="destructive" selected={status === "cancelled"} onClick={pick}>Cancelled</Pill>
```

It is a button by default, with `type="button"`. A disabled Pill (`disabled` or `aria-disabled`) is dimmed and ignores the pointer. Pass `aria-current` yourself on links. Pill text sizes come from the `controlSmall` and `controlLarge` Text roles. Every size is at least 44px tall. `icon` is also 44px wide. `selected` only changes the look, so set `aria-current` or `aria-pressed` yourself.

**Exceptions**: the carousel dots, the "Your estimate" opener and the hidden honeypot inputs stay raw. The Messenger button keeps its brand color.
