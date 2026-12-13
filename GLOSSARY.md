# Glossary

**Token**: A named design value (a color, the font, a radius, a shadow) defined once in `src/app/globals.css`.

**Role**: The job a token does, such as `primary` or `muted-foreground`. Code uses the role name. It never uses the raw value.

**Design lint**: The lint rule that fails the build on a raw hex color, a raw Tailwind palette class, a text size picked by hand, or a custom class. See `docs/design/README.md`.

**Surface**: A background that holds content, such as `background`, `card` or `muted`. Text on a surface uses a `foreground` role.

**Text role**: The job a piece of text does, such as `heading` or `small`. Code picks a role from `src/components/ui/text.tsx` and never a size.

**Control**: Anything a person taps or types into: a Button, a Field or a Choice. Every control is at least 44px tall.

**Button**: The one shared button in `src/components/ui/button.tsx`. It has a variant and a size. It can show a loading state and render as a link.

**Field**: A text box or text area with its label, help text and error text built in, from `src/components/ui/field.tsx`.

**Choice**: A tappable tile that picks an option (checkbox or radio), from `src/components/ui/choice.tsx`. A `ChoiceGroup` is a set of Choices where one is picked.

**Pill**: A chip that is either on or off, such as a nav link, a tab or a status filter, from `src/components/ui/pill.tsx`. It has a tone, a size and a `selected` state. It can render as a link.

**Container**: The one wrapper that centers content, sets a maximum width and adds side padding, from `src/components/ui/container.tsx`. Its width is `page` or `prose`. The email templates in `src/emails/` have their own `Container` and `Section` from React Email. They are a different thing.

**Section**: A page block with standard vertical padding, from `src/components/ui/section.tsx`. It can keep an in-page anchor clear of the fixed header. `SectionHeader` is the centred heading and subtitle at the top of one.
