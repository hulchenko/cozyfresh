# Design system

All colors, the font, radii and shadows are defined once, in the `@theme` block of `src/app/globals.css`. Use a role by its class name. Never write a raw color, a raw shadow or a one-off radius.

Emails cannot read CSS. They read the same colors as hex from `src/lib/tokens.ts`. A unit test fails if the two drift apart.

To change a value, edit `@theme` (and the same role in `tokens.ts` if emails use it).

- [Tokens](tokens.md): color roles, font, radius, shadow, spacing
- [Text](text.md)
- [Controls](controls.md)
- [Layout](layout.md)

## Enforcement / lint

`pnpm lint` fails on raw design values in `src/app` and `src/components`. The rule is in `eslint.design-tokens.mjs`. It reads every string, so it also catches `cn()` classes and inline styles. Tests, emails, `src/lib/tokens.ts` and `src/components/ui/text.tsx` are not checked.

| Banned                                        | Use instead                                   |
| --------------------------------------------- | --------------------------------------------- |
| Hex color (`#15803d`)                         | A color role (`text-primary`)                 |
| Palette class (`bg-gray-100`, `text-red-600`) | A color role (`bg-muted`, `text-destructive`) |
| Pixel text size (`text-[13px]`)               | `Text` and a role                             |
| Named text size (`text-sm`, `lg:text-xl`)     | `Text` and a role                             |
| Custom class (`h-[26px]`, `min-[480px]:flex`) | A spacing step or a role (`h-11`, `bg-muted`) |

The error names the replacement. Find the role in the files above.

For a real exception, disable the rule on that line and give a reason. Search `no-restricted-syntax --` to review them all.

```tsx
// eslint-disable-next-line no-restricted-syntax -- partner brand color
const logo = { color: "#0078ff" };
```
