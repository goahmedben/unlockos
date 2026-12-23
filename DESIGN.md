# UnlockOS design rules

For coding agents building screens with the kit. Follow these, and the screens won't look generic.

## The one idea: each AI state casts its own light
| State | Light | Token | When |
|---|---|---|---|
| idle, the user | cool blue | `glow="idle"`, `light.idle` | at rest, the user's turn, the user's things (their bubble, focus, selection) |
| thinking | violet | `thinking` | reasoning, planning, waiting on the model |
| searching | teal | `searching` | web or file search, reading sources, tools that look things up |
| creating | magenta | `creating` | making an image, a file, an artifact |
| speaking | warm orange | `speaking` | the answer arriving, TTS, the main call to action, "done" |

- Drive every lit part from one state value. Orb, Underglow, StatusRow, Backdrop, Chip and Sheet all take `state` or `glow`. When the state changes, the whole screen changes light together.
- Never paint five states in one colour. Never invent a sixth colour for a state.
- **Dark:** surfaces are lit by the glow from beneath (Underglow), never by borders or outer neon.
- **Light:** the same light shows as a soft coloured shadow beneath, never as a glow.

## Use the kit, don't restyle it
- Take colours, fonts and corners from the theme: `const { c, light, mode } = useTheme()`, `useStyles(makeStyles)`. No hex values in screens.
- To change the look, edit `kit/theme/brand.ts`, or tune it in the Studio (unlockos.app/studio) and paste the result.
- Wrap the app in `<ThemeRoot>`. Switch themes with `<ThemeToggle>` or `useThemeSwitch().toggle(origin)`, never by swapping colours yourself.
- Icons come from `kit/icons/Icon`, not emoji and not another icon set.

## Screens that don't look AI-made
- One main action per screen. It's the only one lit from beneath (`Button variant="primary"`).
- Real content, specific and short: "Table for 2 at 20:30, Casa Lume", not "Your AI-powered dining assistant".
- No hero gradients, centred glowing headlines, uppercase eyebrows, 4-benefit grids or slogans.
- No fake buttons. Every control does something, or it isn't there.
- Show what the AI is doing, in words, with a timer: StatusRow ("Searching 4 sources · 3s"), not a lone spinner.
- Stream answers (StreamedAnswer). Cards (compare, email, budget, approval) arrive last, then the warm "done" light.
- Ask before acting: ToolApproval for anything that sends, buys, deletes or books.

## Motion
- Use the kit's timings. State changes fade in about 0.9 s; nothing bounces.
- Every animated part has a reduced-motion path; keep it when you compose parts.
- On the web, Skia canvases count against the browser's limit of about 16 WebGL contexts. Don't render dozens of Orbs or Backdrops at once; mount them only when they're on screen.

## Mobile
- Respect safe areas (SafeAreaProvider) and the keyboard (KeyboardSafe, Composer).
- Haptics are already in the parts that need them; don't add more on top.
- Touch targets are at least 44 pt.

## Workflow
1. `search_parts` for what the screen needs, then `get_part` for props and the import line.
2. `add_parts` to copy them into the project (files land in `src/kit/…`).
3. Compose the screen from those parts and theme tokens only.
4. Run `npx tsc --noEmit` and open it in both themes.
