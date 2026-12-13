# Layout

Do not write the page-width classes by hand (`max-w-7xl mx-auto px-4 ...`). Use `Container` and `Section`.

**Container** (`src/components/ui/container.tsx`)

Centers its content, sets a maximum width and adds side padding. The side padding is the same for every width: `px-4`, then `sm:px-6`, then `lg:px-8`.

| Width            | Max width | Use for                              |
| ---------------- | --------- | ------------------------------------ |
| `page` (default) | `7xl`     | Headers, footers, sections, admin    |
| `prose`          | `4xl`     | Long reading text (FAQ, legal pages) |

```tsx
<Container>...</Container>
<Container width="prose">...</Container>
<Container as="header" className="py-4">...</Container>
```

`page` stops at `7xl` (1280px) on every screen, and the gutter is the same in the header and the page below it. Wider screens do not get a wider page.

Use `className` for layout on top (grid, flex, vertical padding, margin). It can override the width.

**Section** (`src/components/ui/section.tsx`)

A `<section>` with vertical padding. It passes `id` and `aria-*` through.

| Prop                    | Meaning                                                                   |
| ----------------------- | ------------------------------------------------------------------------- |
| `spacing="default"`     | Standard space above and below                                            |
| `spacing="compact"`     | Less space, for short sections                                            |
| `spacing="belowHeader"` | Extra space on top, for a page whose first section sits under the header  |
| `anchor`                | Keeps the heading clear of the fixed header when a link jumps to the `id` |

`SectionSubtitle` is the centered line of body text under a section heading. `SectionHeader` is the centered heading plus that line, with the standard gap below. Use it when a section starts with both.

```tsx
<Section id="about" anchor aria-labelledby="about-heading">
  <Container>
    <Text role="heading" id="about-heading">
      About
    </Text>
    <SectionSubtitle>Short line under the heading</SectionSubtitle>
  </Container>
</Section>
```
