# Text

Use the `Text` component from `src/components/ui/text.tsx`. Pick a role. Never pick a size. Do not write `text-[13px]`, `text-sm sm:text-base` or a bold class by hand.

| Role         | Use                                                                                                              |
| ------------ | ---------------------------------------------------------------------------------------------------------------- |
| `title`      | The one big page title (hero)                                                                                    |
| `heading`    | Section and page headings                                                                                        |
| `subheading` | Headings inside a section or a card                                                                              |
| `body`       | Paragraphs and long text                                                                                         |
| `small`      | Captions, fine print, footer text                                                                                |
| `label`      | Form field labels                                                                                                |
| `stat`       | Numbers and totals                                                                                               |
| `price`      | The big price                                                                                                    |
| `badge`      | Small chips and tags                                                                                             |
| `control`    | Text size of buttons, inputs, links (`control`, `controlSmall`, `controlLarge`). Use `textRoles.control.classes` |

Each role starts at the phone size and grows on larger screens. Sizes use rem, so they follow the system text size.

Use `as` to change the tag. Use `ariaRole` for an ARIA role such as `alert`. The look does not change. Use `className` for layout only (margin, width, alignment), or to change the color.
