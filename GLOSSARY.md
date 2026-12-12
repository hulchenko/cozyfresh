# Glossary

**Token**: A named design value (a color, the font, a radius, a shadow) defined once in `src/app/globals.css`.

**Role**: The job a token does, such as `primary` or `muted-foreground`. Code uses the role name. It never uses the raw value.

**Surface**: A background that holds content, such as `background`, `card` or `muted`. Text on a surface uses a `foreground` role.

**Text role**: The job a piece of text does, such as `heading` or `small`. Code picks a role from `src/components/ui/text.tsx` and never a size.
