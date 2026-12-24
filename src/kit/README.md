# UnlockOS kit

Animated parts for AI apps in Expo / React Native. Every part comes in dark and light, and every part is lit by what the AI is doing:

| State | Light |
|---|---|
| idle, the user | cool blue |
| thinking | violet |
| searching | teal |
| creating | magenta |
| writing, speaking | warm orange |

In dark mode surfaces are lit by the orb's glow. In light mode the light comes from beneath, as a coloured shadow.

```
src/kit/       the parts (this folder)
src/screens/   Voice, Chat, Create, Library, Onboarding, Sign in, Paywall, Settings, States, Welcome, Widget maker, Milestone, Progress: built only from these parts
src/demo/      demo content, the .env reader, the states grid and the parts gallery: the preview app's, not the kit's
```

**See every part live:** run `npx expo start --web --port 8099` and open the **Parts** tab, or go straight to `http://localhost:8099/?rec=parts`. Each part sits in its own tile, works when you tap it, and switches with the theme toggle.

## Setup

- Packages: `npx expo install react-native-reanimated react-native-worklets @shopify/react-native-skia react-native-svg expo-haptics expo-clipboard expo-document-picker expo-audio react-native-safe-area-context @expo-google-fonts/inter`
- On web, Skia has to load before any part is imported. Copy `loadSkia.ts` and `loadSkia.web.ts`, and start the app as in the preview's `index.ts`.
- Load the fonts: `const [loaded] = useFonts(fontFiles)` (from `theme/brand.ts`; Inter 400, 500 and 600 by default).
- Wrap the app in `<ThemeRoot initial="dark">`. It provides the theme and the animated theme switch.

```tsx
import { ThemeRoot, Orb, Composer } from './src/kit';
```

Each folder also works on its own. Copy it together with `theme/` and `icons/`, plus the folders listed under "Needs" below.

## Make it yours

The quickest way: **UnlockOS Studio** (unlockos.app/studio, or `?studio` on the preview). Pick a preset or your own colour per state, see every part and screen in it, then copy `brand.ts` or a prompt for your coding agent.

Everything the kit draws takes its colours, fonts and card corners from one file: `theme/brand.ts`. Change a value there and every part follows, the orb included.

- **Per theme (`dark`, `light`):** background, ink, raised surfaces, field, chip, bubble, drawer, code block.
- **One colour per AI state:** `user` (the person, or the AI at rest), `thinking`, `searching`, `creating`, `speaking`. Lines, tints, faded text and selected states are worked out from these and from `ink`, so you don't set them one by one.
- **`glow`:** the light each state casts under the composer, buttons and cards.
- **`ember`:** the colours streamed words arrive in. **`tones`:** budget bar segments.
- **`orb`:** each state's deep, body and shine tones, plus its status dot. Every look (lumen, corona, glimmer, sheen, ember, lantern, wisp, neon) reads them.
- **`fonts` and `fontFiles`:** the family names and the files to load. To use another font, install it with `npx expo install`, import it there, and keep the names in step.
- **`radius`:** card and message-bubble corners.

Keep the idea when you rebrand: each state casts its own light. Five states in one colour lose the "what is it doing" signal.

## Parts

### Theme: `theme/`
| Part | What it does | Main props |
|---|---|---|
| `brand.ts` | The one file to rebrand (see "Make it yours"). `brand`, `fontFiles`. | |
| `tokens.ts` | Builds every colour the parts use from `brand.ts`: `c.*`, the light per state (`light`), word colours (`ember`), card tones, `F` (fonts), `R` (corners), `alpha(hex, a)`. `useTheme()`, `useStyles(makeStyles)`. | |
| `ThemeRoot` | Owns dark/light. Switching grows the new theme out of a point as a circle (800 ms). Native: Skia snapshot. Web: View Transitions. Instant with reduced motion. Pass another shape from `transitions/` to change it. | `initial`, `transition` |
| `useThemeSwitch()` | `{ mode, busy, setMode(mode, from?), toggle(from?), transition, setTransition(t) }` | |
| `ThemeToggle` | Sun/moon button that starts the circle from itself. | `size`, `variant: 'plain' \| 'filled'` |

### Theme switch shapes: `transitions/`
| Part | What it does | Main props |
|---|---|---|
| `twinkle`, `daybreak`, `louvre`, `aperture`, `flicker`, `lightwave`, `TRANSITIONS` | (`transitions/shapes.ts`) More shapes for the theme switch (the circle, bloom, is built in). Twinkle: a diamond. Daybreak: a slanted edge sweeping away from the toggle. Louvre: slats opening row by row from the toggle's row. Aperture: a turning hexagon. Flicker: square pixels dissolving in a dither. Lightwave: rings that widen until they merge. Same on native (Skia path) and web (`clip-path: path()`). Write your own: a worklet returning an SVG path. | `<ThemeRoot transition={louvre}>` |
| `flare`, `beam`, `sunrise`, `sparkle` | (`transitions/shapes.ts`) Flare: the new theme spreads from the toggle like light through ink, with a soft living edge. Beam: a band opens from the middle of the screen. Sunrise: a wavy edge rises toward the toggle. Sparkle: square tiles light up one by one, spreading from the toggle. | `<ThemeRoot transition={flare}>` |
| `sweep`, `eclipse`, `prism`, `candle` | (`transitions/shapes.ts`) Sweep: a clock hand turns once around the toggle, filling in behind it. Eclipse: the new theme's disc slides in from the far corner and grows over the toggle. Prism: the screen breaks into triangles that turn, spreading from the toggle. Candle: the new theme runs down from the top in drips of different lengths. | `<ThemeRoot transition={eclipse}>` |
| `DaylightToggle`, `DAYLIGHT_LOOKS` | Theme switch buttons with a small scene each, in ink: horizon (the sun sets behind a line, the moon rises), orbit (they swap along an arc), coin (it flips), dial (a switch whose knob turns from sun to moon as stars come out), stars (the sun folds into a crescent, stars pop), bulb (a lamp lit warm, its cord dips, it goes out). Starts the same switch as ThemeToggle. | `look`, `size`, `filled` |

### Backgrounds: `backgrounds/`
| Part | What it does | Main props |
|---|---|---|
| `Backdrop` | An animated background lit by the state's light; children sit on top. It moves faster as the assistant gets busier, and with a voice level when you pass one. Holds still with reduced motion. | `effect`, `glow`, `level`, `style` |
| `hazeBg`, `glintBg` | (`backgrounds/free.ts`) Haze: slow pools of light. Glint: a dot grid lit by a wandering focus; the voice sends rings through it. | |
| `footlightBg`, `shimmerBg`, `duskBg`, `BACKGROUNDS` | (`backgrounds/more.ts`) Footlight: beams rising from the bottom edge. Shimmer: a lit topographic map. Dusk: a lit line the voice ripples, water below. | |
| `phosphorBg`, `radianceBg`, `beaconBg`, `facetBg`, `filamentBg`, `BOLD` | (`backgrounds/bold.ts`) Bold, flat two-tone (the state's light and a companion), one per state, for splash, onboarding and voice screens. Phosphor (thinking): a dithered pixel field. Radiance (listening): rings rolling up from the mic. Beacon (searching): a beam over a lattice, sources flare. Facet (creating): tiles fill in one by one. Filament (speaking): a braid of strands the voice pulls apart. | |
| `fireflyBg`, `auroraBg`, `afterglowBg`, `lodestarBg`, `NIGHT` | (`backgrounds/night.ts`) Soft light on dark, tinted shade on light. Firefly: points of light drift and blink; busier states wake more of them. Aurora: curtains of light fold slowly; the voice ripples them. Afterglow: one light breathes at a steady pace (about 4 s in, 6 s out), for calm and focus screens. Lodestar: a fine grid bends toward the orb; the voice deepens the pull. | |
| `sheenBg`, `causticBg`, `halftoneBg`, `meteorBg`, `coronaBg`, `LUMEN` | (`backgrounds/lumen.ts`) Finer light for hero, splash, paywall and voice screens. Sheen: hundreds of fine lines flow like silk, a brighter ribbon drifting through. Caustic: the net of light on the floor of a pool; the voice stirs it. Halftone: a printed dot screen that waves of light swell. Meteor: thin streaks fall on a slant, more as the state gets busier. Corona: dashed rings of light turn around the orb's spot, alternate ways; the voice widens them. | |

### Orb: `orb/`
| Part | What it does | Main props |
|---|---|---|
| `Orb` | Lumen, the liquid-glass orb shader with six states: idle, listening, thinking, searching (beam around the rim), creating (spiral), speaking. Moves with a real voice level when you pass one. | `state`, `size`, `muted`, `onPress`, `level` (SharedValue 0..1), `levelFor`, `look` |
| `OrbLookProvider`, `useOrbLook` | (`orb/looks.ts`) Brings the shaders for every look and sets the look of every orb inside it (status rows, send buttons, buttons too). An orb's own `look` prop wins. | `look` |
| `ORB_LOOKS`, `OrbLook` | The eight looks with a label and a note, for a picker: **lumen** (liquid glass, the default), **corona** (a waveform ring; thinking = two chasing arcs, searching = a comet, creating = rings gathering inward), **glimmer** (a turning globe of lit dots; thinking = flares, searching = a band, creating = a twist), **sheen** (a liquid-metal blob reflecting a studio; creating = a vortex), **ember** (a coal with glowing cracks the voice fans; thinking = heat pulses, creating = sparks), **lantern** (a paper lantern lit by a flame inside; searching = a band across the paper), **wisp** (coloured smoke in a glass; thinking swirls it), **neon** (a wireframe globe in neon lines; thinking = pulses round the equator, searching = a sweeping meridian). Every look has all six states, both themes and the muted look. | |
| `palettes`, `lightPalettes` | Each state's colours, label and dot colour, for status UI. | |

### Glow: `glow/`
| Part | What it does | Main props |
|---|---|---|
| `Underglow` | Lights any element from beneath in the current state's colour. Pulses while searching or creating. Place it as the first child of a wrapper. | `w`, `h`, `glow`, `focused`, `radius`, `side`, `below` |

### Chat: `chat/` (needs `orb/`, `glow/`, `cards/`, `inputs/chat.ts` for types)
| Part | What it does | Main props |
|---|---|---|
| `Composer` | Input box lit by `Underglow`. The send button holds a tiny orb; it becomes Stop while streaming. Attachments sit above the text. | `value`, `onChange`, `onSend`, `onStop`, `streaming`, `glow`, `placeholder`, `room`, `attachments`, `onAttach`, `onRemoveAttachment` |
| `AttachmentTray` | Photos as thumbnails, files as chips (name, type, size). Items pop in and out. With `onRemove` it's the composer's tray; without, the sent message's. | `items`, `onRemove`, `align` |
| `HistoryDrawer` | Past conversations sliding in from the left, grouped by day (Today, Yesterday, Previous 7 days, Earlier), searchable. The open one is marked in the user's light. | `open`, `onClose`, `conversations`, `activeId`, `onSelect`, `onNew`, `footer` |
| `StatusRow` | A small orb with "Thinking · 3s" / "Searching · label" and a live timer, then "Thought for 3s · 5 sources". Tap to open the sources. | `phase`, `label`, `sources`, `startedAt`, `thoughtMs` |
| `StreamedAnswer` | Reveals streamed text at a steady pace, newest words glowing warm. Renders headings, lists, quotes, tables, math, images, highlighted code, **bold**, `code`, tappable [1] citations (`onCite(n, source)`: open a `CitationSheet` at the screen's root) and answer cards. Once done: copy (to the clipboard), thumbs up/down, retry and follow-ups. | `parts`, `streaming`, `instant`, `followUps`, `onFollowUp`, `onRetry`, `renderCard`, `renderTool`, `onVote`, `onDecide`, `shownRef`, `sources`, `onCite` |
| `defaultCard`, `defaultTool`, `cardRenderer`, `CARD_KINDS` | The kit's answer cards and ToolApproval, for `renderCard` / `renderTool` (in `cards/defaults.tsx`, so the free chat parts don't carry the cards). `cardRenderer(onAction)` draws every card kind and reports their buttons; `CARD_KINDS` lists the kinds to tell the model. | |
| `cut(parts, n)` | The first `n` characters of an answer, never mid-word (what Stop keeps). | |
| `parseMarkdown` | The small markdown parser behind `StreamedAnswer`: headings, lists, code, quotes, rules, tables, $$ math $$, images. Safe on half-streamed text. | |
| `MessageBubble` | One message. Swipe it sideways to reply (a haptic at the threshold), hold it for actions. Shows a quoted reply, a time, and sending / failed with retry. | `text`, `mine`, `quote`, `meta`, `status`, `onReply`, `actions`, `onRetry` |
| `ReplyQuote` | The message you're replying to, with a cool edge: above the composer (with ×) or inside a bubble (`compact`). | `author`, `text`, `compact`, `onClose`, `onPress` |
| `BranchSwitcher` | "‹ 2 / 3 ›" under an edited message or a regenerated answer. | `index`, `count`, `onChange`, `noun` |
| `JumpToLatest` | A round arrow that appears when you scroll up; warm with a count when new messages came in. | `visible`, `unread`, `onPress`, `bottom` |
| `EditMessage` | Edit a sent message in place: the text in a lit field, Cancel / Save. | `initial`, `onSave`, `onCancel`, `saveLabel` |
| `VoiceMessage` | A voice note: play/pause, a waveform you can drag to seek, the length, and the transcript under it. | `duration`, `progress`, `playing`, `onToggle`, `onSeek`, `levels`, `mine`, `transcript` |
| `useVoicePlayback(uri)` | Plays a voice note with expo-audio; returns the props `VoiceMessage` needs. | |
| `ImageMessage`, `FileMessage` | (`chat/MediaMessage.tsx`) Photos in a message as a grid of one to four (+N on the last), and a file as a row with its type, name and size. | `uris`, `onOpen`, `width` / `name`, `bytes`, `onOpen` |
| `DateDivider`, `UnreadDivider`, `dayLabel` | (`chat/Dividers.tsx`) "Today", "Yesterday", "Tue 12 Mar" between messages, and the warm "New messages" line. | `date` / `count` |
| `ChatSearch` | Search across every chat: results grouped by chat with the match lit, tap to jump to that message. | `chats`, `onOpen(chatId, index)`, `onCancel` |
| `ShareChat` | A sheet to share a chat: make a link (copy it, or stop sharing) or copy the whole chat as text. | `open`, `onClose`, `title`, `messageCount`, `getLink`, `onRevoke`, `asText`, `shared` |

### Responses: `chat/` (the parts inside an answer)
| Part | What it does | Main props |
|---|---|---|
| `CodeBlock` | Code with colours from the state lights (keywords violet, strings teal, numbers warm, comments faint), line numbers, wrap or scroll, copy, and long code folded. | `text`, `lang`, `numbers`, `wrap`, `open`, `fold` |
| `highlight` | (`chat/highlight.ts`) The small highlighter behind it: C-like languages, Python, shell, SQL, JSON. | |
| `TableBlock` | A markdown table that fits a phone: fixed rows, numbers lined up right, the first column pinned while the rest scrolls. | `head`, `rows`, `align`, `sticky` |
| `MathBlock`, `texToText` | A $$ formula $$ shown as readable unicode (fractions, powers, roots, Greek), scrolling when long. No math engine needed. | `tex`, `raw` |
| `CitationSheet` | What citation [n] points to: site, title, the lines used, Open source. Render it last in the screen's root view, like any Sheet. | `source`, `n`, `onClose`, `onOpen` |
| `SourceCarousel` | An answer's sources as small numbered cards in a row. | `sources`, `onOpen`, `active` |
| `ShimmerText` | A band of light passing over a short label ("Searching 12 sites"), in a state's light. | `text`, `glow`, `duration` |
| `TypingDots` | Three dots rising in turn, in a state's light, bare or in a bubble. | `glow`, `size`, `bubble` |
| `ReadAloudText` | Karaoke for read-aloud: spoken words in ink, the current one lit warm, tap a word to read from there. | `text`, `at`, `onSeek` |
| `AnswerPager` | Swipe sideways between regenerated answers, with ‹ 2 / 3 › under them. | `count`, `index`, `onChange`, `renderPage` |
| `AnswerChart` | A small bar or line chart in an answer. One colour, faint grid, tap a bar or point to read it. | `data`, `kind`, `title`, `format`, `highlight` |

### Prompt input: `prompt/`
| Part | What it does | Main props |
|---|---|---|
| `ModelPicker` | The model name in the header; tap for a sheet of models with what each is for. Locked ones open your paywall. | `models`, `value`, `onChange`, `onLocked`, `variant` |
| `SuggestionChips` | Starter prompts in a row of chips above the composer. | `items`, `onPick`, `inset` |
| `SlashMenu`, `MentionMenu`, `findTrigger`, `applyTrigger` | (`prompt/TriggerMenu.tsx`) Type / for commands or @ for people and files: a filtered menu above the composer; picking replaces what you typed. | `query`, `items`, `onPick` |
| `DictationBar` | Dictation in place of the composer: a moving level trace, the words so far, cancel and done. | `level`, `partial`, `onDone`, `onCancel` |
| `HoldToTalk` | Hold to record, let go to send, slide left to cancel; a timer and a ring that follows your voice. | `onStart`, `onSend`, `onCancel`, `level`, `size` |
| `CameraButton` | Take a photo or choose from the library (library only on web). | `onPhotos`, `onDenied`, `size` |
| `takePhoto`, `pickPhotos` | (`inputs/camera.ts`) The camera and photo library, as attachments. | |
| `PromptTemplates`, `firstBlank` | Saved prompts by category in a sheet; [blanks] show lit, ready to fill in. | `open`, `onClose`, `templates`, `onPick` |
| `KeyboardBar` | Tools riding on top of the keyboard, with Done. | `tools`, `done` |
| `PastedChip`, `pastedAsFile`, `pastedText` | (`prompt/PastedText.tsx`) A long paste becomes an attachment chip instead of flooding the composer. | `file`, `onOpen`, `onRemove` |
| `ImagePromptBar` | Image settings above an image prompt: shape drawn to scale, style, how many. | `value`, `onChange`, `aspects`, `styles`, `maxCount` |
| `TokenMeter` | How much of the context or plan is used: a small ring for the composer or a bar with numbers. Cool, then warm past 80%, red when full. | `used`, `limit`, `variant`, `unit` |
| `ModeToggles` | Search (teal), Think (violet), Create (magenta) chips under the composer; each takes its state's light when on. | `value`, `onChange`, `modes`, `single`, `onLocked` |
| `RewriteEditor` | Select words and pick Rewrite, Shorter, Friendlier or Fix: the suggestion shows under the text, old words struck through; keep it or leave it. Wire `onRewrite` to your server. | `value`, `onChange`, `onRewrite`, `glow` |

### Answer cards: `cards/`
| Part | What it does | Main props |
|---|---|---|
| `ToolApproval` | The assistant asks before it acts: what it will do, the details, Deny / Allow. Lit cool while it waits for you; the orb thinks while it runs; then one result line, or "Nothing was done". | `call`, `status` (pending, running, done, failed, denied), `result`, `onDecide` |
| `CompareCard` | Options stacked for a phone, each with a few stats. The pick arrives last, lit warm, with a reason. | `data: { options, pick?, reason? }`, `onSelect` |
| `EmailDraftCard` | A drafted email (to, subject, body). Copy copies it; the main button opens it in the mail app, or calls your `onSend`. | `data: { to, subject, body }`, `onSend` |
| `BudgetCard` | A total, an animated bar of what's spent vs. the cap, and one row per item. | `data: { items: { label, note?, amount }[], cap, currency? }` |
| `CardShell`, `CardRow`, `CardFacts` | The frame every card shares: an icon in a state's light, title, body, one main action, and a warm "done" line in place of the actions. Build your own cards on it. | `icon`, `glow`, `eyebrow`, `title`, `sub`, `right`, `action`, `secondary`, `done` |
| `SlotPicker` | Days, then that day's times; taken times struck through. | `days`, `value`, `onChange` |
| `Checklist` | Rows with tick boxes; ticked rows strike through. | `items`, `onToggle`, `glow` |
| `WeatherCard` | Now, today's high and low, rain, the next hours, one line of advice. | `data: { place, temp, sky, summary, high, low, rain?, hours?, note? }` |
| `PlaceCard` | A place: kind, rating, price, distance, open or closed. Directions, call. | `data`, `onAction` |
| `FlightCard` | Times and airports with a route line, duration, stops, price. Select. | `data`, `onAction` |
| `HotelCard` | Photo, area, a night and total, perks, policy. Reserve. | `data`, `onAction` |
| `BookingCard` | Pick a time from a `SlotPicker` and book it. | `data: { place, what, days }`, `onAction` |
| `RideCard` | From → to with ride options to choose. Request. | `data`, `onAction` |
| `PackageCard` | Where a parcel is: steps filled up to now, the latest scan, arrival. | `data`, `onAction` |
| `EventCard` | A calendar tile, time, place, who. Add to calendar. | `data`, `onAction` |
| `ReminderCard` | A reminder to confirm: what, when, repeat. Set, change. | `data`, `onAction` |
| `ContactCard` | A person with phone and email. Call, message. | `data`, `onAction` |
| `TasksCard` | A to-do list from the chat, ticked in place. Save. | `data: { title, items }`, `onAction` |
| `ItineraryCard` | A day as a timeline of stops, the current one lit. Save. | `data: { title, stops, now? }`, `onAction` |
| `RecipeCard` | Ingredients that scale with servings, ticked as you gather them. Start cooking. | `data`, `onAction` |
| `WorkoutCard` | Moves with sets or times, ticked off. Start. | `data`, `onAction` |
| `HabitCard` | A run of days, the streak, log today. | `data: { name, days, streak, today? }`, `onAction` |
| `SplitCard` | A shared bill: who owes what, who gets back. Send requests. | `data`, `onAction` |
| `ReceiptCard` | A receipt read from a photo or email: lines, tax, total. Save. | `data`, `onAction` |
| `ShoppingListCard` | A list by aisle, ticked off in the shop. | `data: { title, groups }`, `onAction` |
| `ProductCard` | A suggestion: photo, price (and old price), why it fits. Add to cart. | `data`, `onAction` |
| `CheckoutCard` | An order waiting for you. Nothing is paid until you confirm: the first tap arms it, the second reports `confirm`. | `data`, `onAction` |
| `PollCard` | Vote, then see the shares with yours lit. | `data: { question, options, voted? }`, `onAction` |
| `QuizCard` | One question at a time, right or wrong with why, then the score. | `data: { questions }`, `onAction` |
| `FlashcardsCard` | Tap to flip; knew it or not yet. | `data: { title, cards }`, `onAction` |
| `DefinitionCard` | A word: sound, senses with examples, similar words, origin. | `data`, `onAction` |
| `TranslationCard` | The original small, the translation large, how to say it. Hear it, copy. | `data`, `onAction` |
| `MathStepsCard` | A worked problem one step at a time, then the answer. | `data: { problem, steps, answer }` |
| `LessonCard` | A course unit: lessons done, the next one lit. Continue. | `data`, `onAction` |
| `NewsCard` | Headlines on a topic with source and time. | `data: { topic, stories }`, `onAction` |
| `MediaCard` | A film, show, book or album: poster, facts, where to get it. | `data`, `onAction` |
| `NowPlayingCard` | What's playing, with play/pause and skip. | `data`, `onAction` |
| `MeetingSummaryCard`, `DocSummaryCard` | (`cards/SummaryCard.tsx`) A meeting as decided / to do / still open; a document as gist, key points, things to watch. | `data`, `onAction` |
| `NoteCard` | A note drafted from the chat, editable in place. Save. | `data`, `onAction` |
| `FormCard` | The few details the assistant still needs, as a small form. Never for passwords or card numbers. | `data: { title, fields }`, `onAction` |
| `RatingsCard` | Reviews in short: score, spread, praise and complaints. | `data` |
| `HealthLogCard` | A day's numbers as rings against goals. | `data`, `onAction` |
| `MedicationCard` | Today's doses to tick off and how much is left. Reminders only. | `data`, `onAction` |

From a `ChatSource`, cards arrive as `{ type: 'card', card: { kind, data } }` (kinds: `compare`, `email`, `budget` and every key of `CARD_KINDS`) and `StreamedAnswer` draws them. A tool call is different: the source calls `await approve(call)` (passed in its options), the screen shows a `ToolApproval` and resolves `true` or `false` when the user taps; the source then reports `{ type: 'tool', id, status: 'running' | 'done' | 'failed', result }`. Stopping the answer counts as a no.

### Voice: `voice/` (needs `orb/`, `inputs/`)
| Part | What it does | Main props |
|---|---|---|
| `CallStatus` | Assistant name, a dot in the state's colour, the state (or Muted / Connected) and mm:ss. | `title`, `state`, `running`, `muted`, `startedAt` |
| `Caption` | Live caption; the newest spoken words are the faintest. The user's words are smaller. | `text`, `progress` (0..1), `mine` |
| `CallButton` | Round call control with a label. `tone="end"` is the red hang-up. | `icon`, `label`, `onPress`, `active`, `big`, `tone` |
| `useLiveVoice` | Mic level, end of turn on silence, barge-in, speech-to-text, replies from any `ChatSource`. Returns a `VoiceSession`. | `chat`, `transcriber`, `silenceMs`, `threshold`, `bargeIn` |
| `useDemoVoice` | A scripted call (listening → thinking → searching → speaking) for previews. | `enabled` |
| `VoicePicker` | Voices as cards with a tint and a note; tap to choose, play to hear a sample. Locked voices call `onLocked`. | `voices`, `value`, `onChange`, `onPreview`, `previewing`, `onLocked` |
| `SpeedControl` | Speech speed as a row of stops (0.75× to 2×). | `value`, `onChange`, `speeds` |
| `TranscriptView` | The call as text: turns with who and when, the live turn still writing. | `turns`, `assistantName` |
| `VoiceRecorder` | Record, pause, stop; live level bars and a time limit; save or discard. | `state`, `seconds`, `level`, `onRecord`, `onPause`, `onStop`, `onDiscard`, `onSave`, `max` |
| `HandsFreeToggle` | Hands-free on or off: the assistant listens again after each reply. | `value`, `onChange` |
| `AudioRoute` | Where the sound goes: phone, speaker, headphones, Bluetooth. | `routes`, `value`, `onChange` |

### Image: `image/`
| Part | What it does | Main props |
|---|---|---|
| `GenImage` | Diffusion-style reveal. Noise while waiting, then the real image resolves out of it, then a light sweep. Without `image` it reveals a generated demo scene; `still` draws that scene finished, without animating (grids). | `size`, `run`, `image` (SkImage, `null` = waiting), `expectedMs`, `onDone`, `radius`, `still` |
| `REVEALS`, `Reveal`, `sceneEffects`, `imageEffects` | (`image/sceneShader.ts`) The reveals, for `GenImage reveal=`: **diffuse** (noise settles into the image, the default), **exposure** (develops out of black like a print in the tray), **scanline** (a print head draws it line by line), **focus** (a lens pulls from soft bokeh to sharp), **tilelight** (tiles turn over one by one, catching the light). Each waits without showing shapes until the real image arrives. | `reveal` |

### Indicators: `indicators/`
| Part | What it does | Main props |
|---|---|---|
| `useLoop`, `useLight`, `wave` | (`indicators/loop.ts`) The shared clock: a repeating 0→1 value that holds still with reduced motion, the state's light, an eased pulse. | `ms`, `still` |
| `ListeningBars`, `SpeakingWave`, `BreathingRing`, `WaitingPulse`, `ReconnectArc` | (`indicators/basic.tsx`) Small marks for voice and waiting: bars that follow the mic level, a wave while speaking, a breathing ring at rest, a pulse while waiting, an arc while reconnecting. | `size`, `glow`, `level` |
| `ActivityIndicator`, `ACTIVITIES`, `ACTIVITY_GLOW` | (`indicators/activity.tsx`) One mark per thing the assistant does, by name: listening, thinking, searching, reading, planning, creating, speaking, remembering, calculating, comparing, translating, coding, waiting, connecting, done. | `activity`, `size`, `glow` |
| `ThinkingOrbit`, `PageFlip`, `SourceStack`, `ReadingScan`, `PlanningList`, `BrushStroke`, `SparkBurst`, `Remembering`, `Abacus`, `ScalePans`, `GlyphMorph`, `CodingCaret` | The marks `ActivityIndicator` picks from, to use alone. | `size`, `glow` |

### Agent: `agent/`
| Part | What it does | Main props |
|---|---|---|
| `ToolCallRow` | One tool call: icon, label, status, time; tap to see the arguments and the result. | `run` |
| `PlanSteps` | The agent's plan, steps ticking off as it works: to do, doing, done, skipped, failed. | `title`, `steps` |
| `TaskList` | Background tasks with progress; open, cancel or retry each. | `tasks`, `onOpen`, `onCancel`, `onRetry` |
| `LivePill` | A small dark pill that floats while the agent works, with its state and time; tap to expand. | `visible`, `state`, `label`, `startedAt`, `onPress`, `expanded`, `detail` |
| `BrowserAgentView` | Watch the agent use a website: the page, the address, a cursor and the current action. | `screenshot`, `url`, `action`, `cursor`, `ratio` |
| `TerminalStream` | Commands and output streaming in, errors in red, a caret while running. | `lines`, `running`, `title`, `height` |
| `DiffView` | Changes to a file in hunks; accept or reject each. | `file`, `hunks`, `onDecide` |
| `AgentTimeline` | Several agents side by side: one lane each, spans for what they did when. | `lanes`, `now`, `scale` |
| `ConnectorsList` | Apps the assistant can reach: on/off, and a fix button when one needs signing in again. | `items`, `onToggle`, `onFix` |
| `ApprovalsInbox` | Everything waiting for your yes or no, in one list. | `items`, `onDecide`, `onOpen` |
| `PlanEditor` | The agent's plan, yours to edit before it runs: rewrite, reorder, remove or add steps, then Run and watch each step light up. | `steps`, `onChange`, `onRun`, `status`, `running` |

### Media: `media/`
| Part | What it does | Main props |
|---|---|---|
| `VariationsGrid` | Generated images in a grid: choose one, remix it, open it. | `images`, `selected`, `onSelect`, `onRemix`, `onOpen` |
| `InpaintCanvas` | Paint a mask over an image to change just that part; brush sizes, undo. | `uri`, `strokes`, `onChange`, `ratio`, `sizes` |
| `BeforeAfter` | Drag a handle to compare two images. | `before`, `after`, `ratio`, `labels` |
| `ZoomLoupe` | Hold on an image to see a magnified loupe under your finger. | `uri`, `ratio`, `zoom`, `size` |
| `ImageReferences` | Reference images for a prompt, each with a role (style, subject, pose). | `items`, `onAdd`, `onRemove`, `onRole`, `max` |
| `RenderQueue` | Images and videos being made, with progress; open, cancel or retry. | `items`, `onOpen`, `onCancel`, `onRetry` |
| `MediaDetails` | A sheet with how an image was made: prompt, model, size, seed; reuse, share, save. | `info`, `onClose`, `onReuse`, `onShare`, `onSave` |
| `PhotoWheel` | A ring of photos that deals in, drifts and spins under your finger with momentum; anything in the middle. | `photos`, `size`, `tile`, `speed`, `children` |
| `PhotoStack` | A fanned stack of three photos that spreads when pressed; title, count and an avatar. | `photos`, `title`, `sub`, `avatar`, `onPress`, `width` |
| `PhotoCarousel` | Big cards that tilt and shrink away from the centre, snap one by one, with a filmstrip whose thumb lifts as you swipe. | `items`, `index`, `onIndex`, `cardWidth`, `cardHeight`, `renderCard`, `thumb` |
| `FlipPostcard`, `StampArt`, `STAMPS` | A photo postcard that flips to a written back; the stamp drops in and gets postmarked. | `photo`, `place`, `flipped`, `message`, `onMessage`, `from`, `to`, `stamp`, `postmark` |
| `PhotoStrip` | A photobooth strip of three frames that flash and develop one by one when it becomes active. | `photos`, `label`, `active`, `width` |
| `PolaroidDeck`, `Polaroid` | Polaroids on graph paper take turns: the front one slides off and tucks in at the back while the next settles forward and the caption follows. `scatter` throws them across the page. | `items`, `interval`, `scatter`, `onChange`, `card` |
| `AudioPlayer` | A generated track or voice clip: level bars you can scrub, play and pause. | `title`, `sub`, `duration`, `position`, `playing`, `onToggle`, `onSeek`, `levels` |
| `VideoControls` | Controls over any video (pair with expo-video): tap to show, play and pause, drag to seek, double-tap a side to skip 10 s, speed, captions, full screen; they fade while playing. | `playing`, `position`, `duration`, `onPlay`, `onPause`, `onSeek`, `rate`, `onRate`, `captions`, `onCaptions` |
| `CameraFrame` | A camera screen around any camera view (pair with expo-camera): flash, flip, zoom chips, modes, a shutter that squeezes and flashes, the last shot, a grid. | `onShutter`, `onFlip`, `flash`, `onFlash`, `zooms`, `zoom`, `onZoom`, `modes`, `mode`, `lastShot` |
| `DocViewer` | Paper pages with marked passages; give it a highlight id and it scrolls there and pulses it, for cited answers. | `pages`, `highlights`, `focus`, `title`, `height` |

### Feedback and status: `feedback/`
| Part | What it does | Main props |
|---|---|---|
| `ReviewPrompt` | Ask for a review without sending unhappy people to the store: Enjoying it? Yes → stars → the store (4–5); Not really → a private note to you. | `open`, `onClose`, `onRate`, `onFeedback` |
| `FeedbackSheet` | After a thumbs down (or up): reasons to tick and a note. | `vote`, `onClose`, `onSend`, `reasons` |
| `MemoryChip` | "Saved to memory" with undo, then it fades. | `visible`, `text`, `onUndo`, `onOpen`, `hideAfter` |
| `IslandAlert` | A short alert that grows out of the top of the screen from a camera-sized pill into a card, rolls its amount, then folds back. | `fire`, `title`, `sub`, `lead`, `amount`, `format`, `hold` |
| `LimitBanner`, `OfflineBanner`, `SafetyNotice`, `InlineError` | (`feedback/Banners.tsx`) Out of messages until a time (with upgrade), offline with retry, a calm safety note with an action, an error inside the thread with retry. | `visible`, `resetsAt`, `onUpgrade`, `retrying`, `onRetry`, `text` |
| `PermissionPrompt` | Ask for the mic, camera, notifications, photos, location or contacts, saying why first. | `kind`, `onAllow`, `onLater`, `title`, `why` |

### Mobile: `mobile/`
| Part | What it does | Main props |
|---|---|---|
| `haptic` | (`mobile/haptics.ts`) One haptic per moment: listening, thinking, found, done, error, warning, tap, switch. | `moment` |
| `PullToRefresh` | A ScrollView whose pull shows the orb filling up, then thinking while it refreshes. | `refreshing`, `onRefresh` |
| `SwipeRow` | Swipe a row for actions on either side; a long swipe runs the outer one. | `left`, `right` |
| `PreviewMenu` | Hold to lift a preview over a blurred screen, with actions below. | `renderPreview`, `actions`, `onOpen` |
| `SplashOrb` | The launch screen: the orb wakes and the app name fades in. | `name`, `onDone`, `size` |
| `NotificationPreview`, `LiveActivityPreview`, `WidgetPreview` | (`mobile/SystemPreviews.tsx`) How the app looks outside itself: a notification, a Live Activity, a home-screen widget (ask, last answer, voice). | `kind`, `size` |
| `BiometricLock` | Lock the app behind Face ID or a fingerprint, with a fallback. | `app`, `method`, `onUnlock`, `error`, `onFallback` |
| `AskAboutThis` | The share-sheet screen: something shared from another app, with suggestions to ask about it. | `item`, `app`, `onSend`, `onCancel`, `suggestions` |
| `Press`, `PRESS`, `feel` | (`mobile/press.tsx`) One press feel for the whole app: presets for button, card, icon, toggle and danger, each a spring scale plus the matching haptic. | `as`, `style`, Pressable props |
| `ActionBar` | Select items and a bar rises with actions; the main one has a label, each confirms in place with a check. | `count`, `actions`, `onClear`, `noun`, `glow` |
| `SwipeTriage` | A pile of cards to clear with your thumb: the card tilts from where you hold it, stamps grow in, a haptic marks the commit, a flick throws it with your speed and the pile steps up. Undo flies it back. | `items`, `renderItem`, `onSwipe`, `onUndo`, `left`, `right` |
| `CheckOffList`, `CheckItem` | Tick a row and it fills, dims and slides away; the rows below close the gap; Undo waits with a draining ring and springs it back. | `items`, `onDone`, `doneLabel`, `icon`, `undoFor`, `empty` |
| `Regroup`, `RegroupItem` | The same items sorted two ways: tiles in sections become one ranked list with bars, and each item travels to its new place. | `items`, `mode`, `groups`, `rankedTitle`, `onPress` |
| `DropDock`, `DockCard` | Drag cards into a dock where they shrink into slots; their homes keep a tick. Tap works both ways. | `cards`, `docked`, `onChange`, `max`, `hint` |
| `MapLocate` | Finding you on a drawn map: a lens drifts over the streets, then glides to the spot and closes into a dot with pulsing rings; the line under it swaps to "Found you in …". No map SDK. | `place`, `at`, `looking`, `found`, `here`, `glow` |

### Companions: `companions/`
| Part | What it does | Main props |
|---|---|---|
| `Moonstone`, `Nimbus`, `Firefly`, `Wick`, `COMPANIONS` | (`companions/characters.tsx`) Characters with a face. Moonstone: a smooth stone with a light moving inside. Nimbus: a small cloud that rains when sad. Firefly: its tail glows in the state light. Wick: a candle whose flame is its mood. Seven moods (idle, listening, thinking, talking, sleeping, happy, sad); they blink, look around, follow your finger, squash when tapped, and talk from the voice level. | `mood`, `level`, `size`, `lookAt`, `onPress`, `glow` |
| `CompanionPicker`, `CompanionId` | (`companions/CompanionPicker.tsx`) Pick a companion: the new one pops onto the stage with confetti and a happy face, and a ring slides to its chip. | `value`, `onChange`, `options`, `size` |
| `useCompanion`, `useBlink`, `useGaze`, `useMouth`, `Face`, `CompanionFrame`, `eyePath`, `mouthPath`, `MOODS`, `MOOD_GLOW` | (`companions/companion.ts`, `companions/Face.tsx`) The companion kit, to draw your own character: eyes that blink and follow, a mouth that talks, the frame that breathes and takes touches. | `mood`, `level`, `lookAt` |

### Controls: `controls/`, `settings/`, `states/`, `paywall/`, `onboarding/`
| Part | What it does | Main props |
|---|---|---|
| `Button` | Primary (ink), secondary, ghost. `glow` lights it from beneath for the one main action on a screen; `loading` swaps the icon for a thinking orb. Takes a kit icon name or any element (brand marks). | `label`, `onPress`, `variant`, `icon`, `glow`, `loading`, `disabled`, `size` |
| `Toggle` | Switch with a spring. On = the user's light (cool), with a soft glow in dark mode. | `value`, `onChange`, `label` |
| `ActionMenu` | A round button that opens into a stack of labelled actions springing up in turn; the + turns to ×. | `actions`, `icon`, `label`, `scrim` |
| `Segmented` | A few equal choices with a sliding thumb. | `options`, `value`, `onChange`, `label` |
| `Slider` | Drag or tap anywhere on the track; the filled part takes the user's light. Screen readers can step it. | `value`, `onChange`, `min`, `max`, `step`, `label`, `format` |
| `TickRuler` | Drag a ruler sideways to pick a number: ticks swell past the needle, each step clicks, a flick coasts and settles. | `value`, `onChange`, `min`, `max`, `step`, `major`, `format` |
| `SlideToStart` | Drag the knob along the pill to start or pay: the trail lights behind it, the label fades, a haptic marks the end, early release springs home, and an idle nudge shows it moves. | `label`, `onDone`, `doneLabel`, `icon`, `glow`, `resetKey` |
| `RingSelect`, `RingItem` | Beads on an oval: drag round it or tap one to pick; the picked bead lights in one state colour and its number rolls in the middle. For seats, teeth, slots, sizes. | `items`, `value`, `onChange`, `caption`, `width`, `height`, `glow` |
| `UploadPill` | A file chip that fills with one state light as it uploads, then the cancel turns into a check. | `name`, `meta`, `progress`, `done`, `onCancel`, `glow` |
| `Field` | Labelled text field. Focus takes the cool light; an error replaces the hint. Passes any TextInput prop through. | `label`, `icon`, `error`, `hint`, … |
| `PageDots` | Page indicator; the current dot stretches into a bar. | `count`, `index`, `color` |
| `SettingsGroup`, `SettingsRow` | Titled cards of rows: icon, label, value, chevron, toggle, or any control on the right. Destructive rows ask for a second tap within 3 s. | `label`, `icon`, `value`, `onPress`, `toggle`, `right`, `destructive`, `confirmLabel` |
| `StateView` | Empty, offline, error and blocked-microphone moments: the orb (dimmed when it can't do its job), a title, a line, actions. | `kind`, `title`, `body`, `actions`, `size` |
| `PlanPicker` | Plans as radio cards; the chosen one lit warm. Prices are strings from your store. | `plans`, `value`, `onChange` |
| `CreditMeter` | Credits left this period; fills with the creating light, turns warm when nearly out. | `used`, `total`, `unit`, `note` |
| `SeatPicker` | A team plan: pick seats and monthly or yearly; the total counts to its new value and the per-seat price follows. | `seats`, `onSeats`, `period`, `onPeriod`, `price`, `format` |
| `AddStepper` | A + that grows into − n + when tapped; a trash icon at 1. For carts and quantities. | `value`, `onChange`, `min`, `max`, `label` |
| `QuizFlow` | Onboarding questions one at a time: a springy progress bar, single choices that move on by themselves, multi choices with Continue, then your result. | `questions`, `onDone`, `renderResult`, `onSkip` |
| `CoachMarks`, `useSpot` | (`onboarding/CoachMarks.tsx`) A first-run tour: the screen dims around a lit ring that springs from one spot to the next, with a tip beside it. | `steps`, `visible`, `onDone` |
| `EmptyScene`, `SCENES` | (`states/EmptyScene.tsx`) Animated empty states: a glyph in a pool of light with motes, each scene with its own motion (float, sweep, pulse, burst, drift, shake). Four scenes: no results, offline, all done, first run. | `scene`, `size` |
| `MORE_SCENES` | (`scenes/more.ts`) Fourteen more scenes for `EmptyScene`: inbox zero, no messages, photos, notes, events, empty cart, files, voice, saved, locked, error, paid, sent, no tasks. | — |
| `AppleMark`, `GoogleMark` | Sign-in provider marks for buttons (follow each provider's button guidelines when you ship). | `size`, `color` |

### Forms: `forms/`
| Part | What it does | Main props |
|---|---|---|
| `CodeInput` | A one-time code in boxes: one hidden field takes typing, paste and the SMS code the phone offers; each digit pops in, the caret blinks in the next box, a wrong code shakes. | `value`, `onChange`, `onComplete`, `length`, `error`, `secure` |
| `PhoneField`, `COUNTRIES`, `formatPhone`, `Country` | A phone number with its country: country and dial code open a searchable list, the number groups itself for that country. | `country`, `onCountry`, `value`, `onChange`, `error` |
| `DateField` | A field that opens a sheet: a month you page through, hour and minute wheels that tick, or both. Min, max, week start, locale. | `label`, `value`, `onChange`, `mode`, `min`, `max`, `minuteStep` |
| `Select`, `SelectOption` | A field that opens a sheet of choices with icons, a second line and a check; search for long lists. | `label`, `options`, `value`, `onChange`, `search` |
| `RangeSlider` | Two thumbs on one track for a range; the part between takes the user's light, each step ticks. | `value`, `onChange`, `min`, `max`, `step`, `format`, `minGap` |
| `StarRating` | Stars to tap or slide across; each newly lit star pops. Read-only without onChange. | `value`, `onChange`, `max`, `size`, `glow` |
| `TagInput` | Tags in one field: Enter or a comma makes a chip, backspace removes one, suggestions underneath. | `label`, `tags`, `onChange`, `suggestions`, `max` |
| `SearchSuggest` | A search field with recent searches (removable), suggestions with the typed part in bold, and trending chips. | `value`, `onChange`, `onSubmit`, `recent`, `suggestions`, `trending` |
| `CardInput`, `cardBrand`, `luhn` | (`forms/CardInput.tsx`) A card form whose card face fills in as you type and flips for the security code; brand, spacing, expiry and checksum checks. For the look only: take real numbers with your payment provider's fields and never store or log them. | `onChange`, `glow` |
| `PasswordField`, `passwordScore`, `PASSWORD_RULES` | (`forms/PasswordField.tsx`) Password with show/hide, a four-step strength meter and a checklist that ticks as you type. | `value`, `onChange`, `label`, `rules`, `checklist` |

### Inspect: `inspect/`
| Part | What it does | Main props |
|---|---|---|
| `ContextView` | What's in the model's context: a stacked bar by kind, a marker where it gets tight; tap a kind to see what takes the room. | `parts`, `limit`, `warnAt` |
| `RagSteps` | Retrieval step by step: the question, passages found with scores, the ones kept after reranking, then the answer. | `query`, `stage`, `chunks`, `answer` |
| `ModelArena` | Two hidden models answer one prompt; vote A, B or tie, then see who was who. | `prompt`, `a`, `b`, `onVote`, `streaming`, `onNext` |

### Scan: `scan/`
| Part | What it does | Main props |
|---|---|---|
| `DocumentToData` | A receipt or form turned into fields: a light sweeps the page while your model reads, values type in one by one, unsure ones lit warm to check; tap any to fix. | `image`, `fields`, `reading`, `onChange`, `onConfirm` |
| `QrFrame` | A scanning window over the camera: the outside dims, corners breathe, a line sweeps; when a code is read the corners snap in and a check pops. | `found`, `hint`, `foundLabel`, `box`, `glow` |

### Overlays: `overlays/`
| Part | What it does | Main props |
|---|---|---|
| `Sheet` | Bottom sheet as tall as its content. Drag down or tap outside to close. Its top edge can carry a state's light. Render it last in the screen's root view. | `open`, `onClose`, `title`, `glow` |
| `Menu` | Opens from its trigger, below it or above it near the bottom of the screen. Icons, ticks, red items, dividers. | `items`, `label`, `children(open)`, `width` |
| `Dialog` | Asks one thing. An action that returns a promise shows the thinking orb until it settles. Tapping outside closes it. | `open`, `onClose`, `title`, `body`, `icon`, `glow`, `actions` |
| `ToastProvider`, `useToast` | One toast at a time, from the top. The dot carries the light of what happened; one action at most. | `text`, `icon`, `glow`, `action`, `duration` |

### Display: `display/`
| Part | What it does | Main props |
|---|---|---|
| `Avatar` | A photo, initials, or the assistant as a small orb. A lit ring for who's talking or live. | `uri`, `name`, `orb`, `ring`, `size` |
| `Badge` | A count (99+) or a dot on an icon or avatar. Red, or a state's light. | `count`, `hidden`, `glow` |
| `Chip` | Modes (Search, Think), filters, tags. Selected chips take their state's light; × removes. | `label`, `icon`, `selected`, `onPress`, `onRemove`, `glow` |
| `Skeleton`, `SkeletonLines` | Placeholders with a passing light, thinking-tinted for answers. Still with reduced motion. | `width`, `height`, `radius`, `glow`, `lines` |
| `ProgressRing` | Progress of one job, or a spinning arc while unknown. | `value`, `size`, `stroke`, `glow`, `label` |
| `ListRow` | A row for chats, files, people, notes: leading icon or avatar, subtitle, trailing text, chevron. | `title`, `subtitle`, `leading`, `trailing`, `chevron`, `onPress`, `onLongPress` |
| `RouteTrace`, `RouteStop` | A day's route on a drawn map (no map SDK): the dashed line draws itself stop to stop, pins pop as it arrives, a dot rides the front. | `stops`, `current`, `onStop`, `height`, `seed` |
| `MonthFill` | A month of days: logged ones fill in turn, a new one pops with a spreading ring, today breathes until logged. | `days`, `startsOn`, `filled`, `today`, `selected`, `onDay` |
| `Podium`, `PodiumPerson` | The top three on a podium: bars rise in turn (third place first) carrying each person, the winner lit and ringed, scores count up as they land. Change `period` and they rise again. | `people`, `period`, `format`, `glow`, `height` |
| `CurrencyPicker`, `Currency` | A pill with the symbol and code that opens a short list of currencies (symbol, code, a second line), below or above it. The chevron turns as it opens. Free. | `options`, `value`, `onChange`, `label`, `width` |
| `Citylight`, `CITIES`, `CityId` | A drawn city skyline (San Francisco, London, Paris, Zurich, Tokyo) that follows a choice: change `city` and the old one sinks while the new one rises, far then near; at night the sun sets, the moon rises, windows and landmarks light and stars twinkle. In `kit/scenes`. | `city`, `night`, `height`, `fade`, `children` |
| `CityClock`, `zoneTime` | A city's local time on its skyline: night there turns the card to night. Minutes roll. In `kit/scenes`. | `city`, `timeZone`, `at`, `label`, `note`, `nightFrom`, `nightTo`, `height` |
| `Postmark` | A perforated stamp with a city scene: flip `stamped` and a rubber stamp drops on the corner with a thunk and a buzz, leaving an inked postmark with the date. In `kit/scenes`. | `city`, `stamped`, `date`, `value`, `width`, `behind`, `onStamped` |
| `DriverTrack` | A car coming to you on a drawn map (no map SDK): the route lights as it's travelled, the car turns along the roads, the pickup pulses, the minutes roll and become "Here". In `kit/scenes`. | `progress`, `minutes`, `route`, `arrivedLabel`, `width`, `height`, `glow` |
| `Bouquet`, `StemTray`, `FLOWERS` | A bouquet that builds itself: each stem springs out of the vase and the rest fan out to make room; wrap it and paper and a bow slide up. `StemTray` adds stems. In `kit/scenes`. | `stems`, `wrapped`, `width`, `height`, `glow` |
| `ReceiptPrint` | A paper receipt that feeds out of a slot a line at a time, a buzz per line, with a torn zigzag edge. For a bill, a week's hours, an order. In `kit/scenes`. | `title`, `lines`, `total`, `print`, `width`, `onPrinted` |
| `MonthDial` | A dial of the twelve months: drag it round and it ticks past each month, then settles with the chosen one lit at the top and its name in the middle. In `kit/time`. | `value`, `onChange`, `sub`, `size`, `glow`, `labels` |

### Motion: `motion/`
| Part | What it does | Main props |
|---|---|---|
| `CometLayer`, `useComet`, `useBump` | (`motion/Comet.tsx`) A small light flies in an arc with a short trail from one spot to another; the target bumps as it lands. For "saved to memory", credits, an image going to the library. | `fly(from, to, { glow, icon, onLand })` |
| `RollingNumber` | Each digit rolls to its new value like an odometer, instead of jumping. | `value`, `format`, `style` |
| `StepButton` | A button that turns into its result: the orb works inside it, ✓ when done (or a shake and Try again), then the next step. Its width springs between labels. | `label`, `onPress`, `doneLabel`, `nextLabel`, `onNext`, `block` |
| `GoalBlocks` | Progress as blocks that fill one by one with a pop; a flare when the goal is reached. | `value`, `total`, `blocks`, `caption`, `onComplete` |
| `DotGoal` | A savings goal as a field of dots: new money pours in as a diagonal wave, a full field ripples corner to corner. | `value`, `total`, `columns`, `rows`, `dot`, `onComplete` |
| `Fireflies`, `Firefly` | Floating bubbles (faces, logos) drifting on their own loops; `gather` pulls them into the middle and grows one. | `items`, `height`, `gather`, `focus`, `wander` |
| `BadgeShelf`, `Medal`, `BadgeItem` | A shelf of medals (our own medallion art), earned in colour and the rest as dashed outlines. Tap one and it flies up big; swipe to the next, Back puts it home. | `badges`, `columns`, `onShare` |
| `Flare` | A burst of light in the state colour around what it wraps: a ring, rays, sparks. | `fire`, `glow`, `size` |
| `GlyphSwap` | The icon, picture or orb squashes out and bounces in when its content changes. | `swapKey`, `size` |
| `Blinds` | Switch between two contents in slats: each slat of the new one turns open in turn over the old, like blinds. For a month, a photo, a plan. | `k`, `width`, `height`, `slats`, `radius` |
| `Unfold` | A row or card grows into its own full screen and shrinks back into place on close. | `closed`, `opened`, `radius` |
| `TrailTabBar` | TabBar where a streak of light runs from the old tab to the new one. | `tabs`, `value`, `onChange`, `glow` |
| `SpendConfirm` | Spending credits start to finish: approve, the button confirms, a credit flies to the balance, the digits roll down, the result flares. | `title`, `cost`, `balance`, `onConfirm`, `unit` |
| `HoldButton` | Hold to confirm: a light fills the button from the left; let go early and it drains back. For delete, send, claim. | `label`, `onConfirm`, `doneLabel`, `glow`, `duration` |
| `CopyValue` | A labelled value with copy: the icon squashes into a tick and a Copied chip grows out. | `label`, `value`, `display`, `mono` |
| `MaskedValue` | Hide a balance or key: each character flips into a dot, one after another. | `value`, `hidden`, `onToggle`, `style` |
| `ConsentPill` | A consent card that shrinks into a pill saying what was chosen, then fades. | `title`, `body`, `onAnswer`, `allowLabel`, `linger` |
| `PlanSwitch` | Paywall card with a plan switch: the thumb slides, the price rolls, the badge pops, features swap in. | `plans`, `value`, `onChange`, `onSelect`, `format` |
| `StreakWeek` | Streak days light up in order, the count rolls, and the reward is claimed with a flare and a stamp. | `days`, `reward`, `claimed`, `onClaim` |
| `CardFan` | Stacked cards fan out into a list; pick one and it springs to the top. | `cards`, `value`, `open`, `onOpen`, `onChange` |
| `TearTicket` | A ticket whose stub you pull down to tear off along the perforation; tapping tears it too. | `children`, `stub`, `onTear`, `tornLabel` |
| `ScrubChart` | A line chart you scrub: a ruler and lit dot follow the finger, the headline number rolls. | `points`, `labels`, `title`, `format`, `glow` |
| `Sparkfall` | Confetti for a win: pieces in the party colours shoot up, tumble, flutter and fall with gravity. Wrap what it celebrates. | `fire`, `count`, `height`, `colors` |
| `PopButton` | Looks exactly like Button, with a press you can feel: the face dips, springs back with a small give, and its state light swells on release. | `label`, `onPress`, `icon`, `glow`, `variant`, `depth`, `block`, `side` |
| `Lanterns` | A reaction button that lets go of coloured icons; each floats up, sways and fades. Hold it for a stream; the count rolls. | `count`, `onReact`, `icons`, `rise`, `label` |
| `Motes`, `MoteShape` | A swarm of coloured dots that pours into a new shape on its own springs: ring, bars, heart, tick, star or scattered. For thinking, building, done. | `shape`, `size`, `count`, `colors`, `alive` |
| `PrismWall` | A curved wall of app tiles drifting in alternate directions, each icon on a chip lit by a state light, faded at the edges. For a welcome screen. | `width`, `height`, `icons`, `rows`, `speed`, `fade` |
| `WidgetDrop`, `DropApp` | Add to Home, shown: the widget preview arcs into its slot on a home grid, lands with a ring in its state light, and the apps around it make room. | `added`, `children`, `width`, `apps`, `glow`, `onLanded` |
| `LevelHalo` | An XP ring lit by one state light: points fill it, a full ring bursts with confetti, the level rolls up and the ring starts again. | `xp`, `per`, `size`, `unit`, `glow` |

### Charts: `charts/`
Colours come from `series.ts` (`seriesColor`), checked for colour-blind separation in both themes; values and labels stay in text colours.

| Part | What it does | Main props |
|---|---|---|
| `BarChart` | Bars rise one after another; slide across to read each; one bar marked as now, a dashed goal. | `data`, `height`, `glow`, `format`, `current`, `goal`, `title` |
| `Sparkline` | A small line that draws itself, with the latest value and the change. | `points`, `width`, `height`, `label`, `value`, `delta`, `invert` |
| `DonutChart` | Slices sweep round with gaps; tap a slice or its row to see its share in the middle. | `data`, `size`, `thickness`, `format`, `centerLabel`, `legend` |
| `Gauge` | A 240° arc that fills on a spring, a needle, rolling digits, the band the value is in. | `value`, `min`, `max`, `label`, `format`, `bands`, `glow` |
| `YearHeatmap` | A square per day in one light, darker for more; tap a day to read it. | `values`, `end`, `weeks`, `format`, `glow`, `cell` |
| `ActivityRings` | Nested rings fill toward their goals in turn; past the goal, a brighter lap. | `rings`, `size`, `legend` |

### Services: `services/`
Adapters for the services most apps add before launch. Each takes the SDK you install (react-native-purchases, @supabase/supabase-js, expo-notifications), so the kit itself depends on none of them. Only public keys go in the app.

| Part | What it does | Main props |
|---|---|---|
| `revenueCat`, `usePro` | (`services/purchases.ts`) RevenueCat for PaywallScreen: plans with store prices, purchase, restore, Pro on or off as it changes. | `apiKey`, `entitlement`, `userId` |
| `supabaseAuth`, `useSession` | (`services/auth.ts`) Supabase sign in for CodeSignInScreen and SignInScreen: email or phone codes, Apple and Google ID tokens, sign out, delete account through an Edge Function. | `client` |
| `useSynced` | (`services/sync.ts`) usePersisted that also syncs to a Supabase table per user, with Row Level Security; keeps working offline. | `client`, `userId`, `key`, `initial` |
| `notifications` | (`services/push.ts`) expo-notifications for NotifyScreen: ask, the push token, reminders at a time or daily, where a tapped notification goes. | `Notifications` |

### Languages: `i18n/`
| Part | What it does | Main props |
|---|---|---|
| `I18nProvider`, `useI18n` | (`i18n/i18n.tsx`) Strings per language with {placeholders} and plurals by each language's rules; numbers and dates in its format; falls back to your first language. | `strings`, `locale` |
| `applyDirection`, `isRTL`, `mirror` | (`i18n/i18n.tsx`) Right to left for Arabic, Hebrew, Persian, Urdu: switches the layout (native after a reload, web at once) and flips arrows and swipes. | `rtl` |

### Insights: `insights/`
| Part | What it does | Main props |
|---|---|---|
| `UsageWeek` | A week of use: bars grow in; tap a day and its number rolls, the orb takes that day's state, its list crossfades in. | `days`, `format`, `title`, `glow` |

### Navigation and layout: `nav/`, `layout/`
| Part | What it does | Main props |
|---|---|---|
| `TabBar` | Bottom navigation; a soft light slides to the active tab; badges on tabs. Fits Expo Router's custom tab bar. | `tabs`, `value`, `onChange`, `glow` |
| `SearchBar` | Edged cool while focused; × clears; Cancel leaves search. | `value`, `onChange`, `placeholder`, `onSubmit`, `onCancel` |
| `SwipeTabs` | Pages you swipe between; the underline follows your finger and stretches between labels; badges. | `tabs`, `height`, `initial`, `onChange` |
| `Accordion` | Answers that open in place to their own height on a spring; one at a time unless `multiple`. | `items`, `multiple`, `initial` |
| `KeyboardSafe` | Keeps a composer or form above the keyboard on iOS and Android. | `offset` |

### Screens: `src/screens/`
Templates built only from kit parts, each with demo defaults so it runs on its own:
- **Voice**: the orb full screen, live captions, mute / end / type; talks over replies; a scripted demo, then your mic.
- **Chat**: streaming answers with thinking and sources, answer cards, tool approval, attachments, history drawer, follow-ups.
- **Image**: prompt to image with the reveal, steps, variations, errors with retry.
- **Onboarding**: one orb stays while pages slide under it, changing state with each page; the Continue button takes the page's light.
- **Sign in**: Apple, Google, or an emailed link (no passwords). Loading per button, email check, "Check your inbox".
- **Paywall**: the orb moves through its states (Pro = everything it can do); each feature carries the light of the state it unlocks. Plan picker, trial terms per plan, purchase loading, "You're on Pro". Prices are examples.
- **Settings**: account, credits, theme (runs the circle reveal), haptics, voice, privacy (with a two-tap delete), about, sign out.
- **Library**: past images in a grid (`GenImage still` for the demo, `Image` for real URIs), a viewer with the prompt, like, remix, share, save, and a Liked filter.
- **States**: copy and actions for empty, offline, error, blocked mic.
- **Welcome**: a joyful first run: a drifting wall of colourful tiles, then pick a companion, then a confetti send-off. Every line fades up on its own spring.
- **Widget maker**: ask for a widget, watch a swarm of coloured dots think it through (ring, bars, star, tick), then the widget arcs onto the Home Screen and its number rolls.
- **Milestone**: after a goal: the XP ring fills past the line and bursts, the level rolls up, the session's numbers count in, and a full week is claimed.
- **Progress**: a week that feels alive: totals count in, a chart you scrub, a goal that fills block by block, friends' cheers that float up, and a tab bar with a light trail.
- **Pocket money**: a kid's money that feels earned: the balance rolls, a goal fills dot by dot (and rains confetti when reached), jobs pay when ticked off with an alert dropping from the top, and a sheet writes money in or out on a tick ruler.
- **Plant care**: Today clears thirsty plants with one tap and Undo; Plants sorts the shelf by room or by thirst with every pot travelling to its place; Journal fills the month. Plants are drawn, no images.
- **Location onboarding**: the system dialog drawn out first with the right answer lit, then the map looks for you and says where you are, then you pin your places and each drops onto the map.
- **Trip welcome**: polaroids of places take turns on graph paper; slide the plane to start and they scatter as you go in.
- **Leaderboard**: the top three rise on a podium (again when you change the period), the rest in a list with your row lit, and a badges shelf in a sheet.
- **Local pricing**: a paywall card in the buyer's currency; the skyline moves to that currency's city as the price rolls, and the card's theme switch turns it to night.
- **Time zones**: a team's cities on their skylines at local time; drag Plan a time and every clock moves, night where people will be asleep.
- **Passport**: pick a trip and a rubber stamp lands on its city with a thunk; collected stamps fill the book below.
- **Ride**: pick a ride, book it, and watch the car come along the route on a drawn map with the minutes rolling down, then the driver card says they're here.
- **Bouquet**: tap stems into a vase and they fan out, wrap it in paper and a bow, see the bill, send it.
- **Year planner**: turn a dial of months; each month's scene opens in slats like blinds, with its plans underneath.
- **Code sign in**: a one-time code by text or email: where to send it, then the code fills its boxes, resend after a countdown.
- **Delete account**: what goes with it, an optional reason, hold to delete, each step ticks off, a goodbye. App Store review asks for it.
- **Profile**: photo, name, email, phone with country, birthday and interests; Save lights up only when something changed.
- **Notifications ask**: real examples drop in, then Turn on or Not now, before the system asks.
- **Update required**: an update the app needs (what's new, Update now) or maintenance (when it'll be back, Check again).
- **Inbox**: notifications by day, unread lit by their state, All or Unread, swipe to read or delete.

The auth, purchase and storage calls are yours: each screen takes them as props and shows loading and errors.

### Templates: `src/templates/`
Whole apps made only of kit parts and screens: onboarding, sign in, tabs, pushed screens, a paywall. Each ships as an Expo Router app (route files plus API routes that keep your model key on the server: put AI_API_KEY in .env to go live) and runs on sample answers until a model is set up. Data is saved on the device. Its `config.ts` holds the name, the model server, the prompts, the plans and the data. `<XApp />` runs the same screens without a router.
- **AI assistant**: Chat and Voice stream from your model; Tasks (approvals, background tasks, connected apps, memory) and You. Free messages counted per week, then a banner and the paywall. Ships as an Expo Router app: routes in src/app (tabs, /paywall, /welcome) and API routes that keep your model key on the server; offline demo answers until AI_API_KEY is set. `<AssistantApp />`, config in `templates/assistant/config.ts`.
- **Travel**: Trips (the next trip with a countdown, weather, checklist, past trips you swipe away), a trip page (days, flight, stay, budget), a planner chat where your model sends day plans and packing lists as cards (3 free plans a month, then the paywall), a voice concierge. Ships as an Expo Router app: routes in src/app (tabs, /trip/[id], /paywall, /welcome) and API routes that keep your model key on the server; an offline planner answers until AI_API_KEY is set. `<TravelApp />`.
- **Image studio**: Create calls your image model and reveals the picture (exposure reveal); each image costs a credit and lands in the Library (saved on the device). A Queue, and an editor: paint a mask to change one part, compare before and after, how it was made. Monthly credits and the paywall. Ships as an Expo Router app: routes in src/app (tabs, /edit, /paywall, /welcome) and API routes that keep your model key on the server; demo artwork until AI_API_KEY is set. `<ImageStudioApp />`.
- **Shop**: Shop (a deal, categories, a product grid with quick add), a product page (colours, why people keep it, Add to bag), a shopping assistant that recommends from your catalogue (prices come from your data, never the model) and adds to the same bag, a Bag with quantities, free-delivery progress and swipe to remove, a checkout that waits for a second tap, Orders with tracking, a Club plan with free delivery. Bag and orders saved on the device. Ships as an Expo Router app: routes in src/app (tabs, /product/[id], /checkout, /paywall, /welcome) and API routes that keep your model key on the server; an offline assistant answers until AI_API_KEY is set. Products are drawn until you add photos. `<ShopApp />`.
- **Voice notes**: Record with the real microphone (level meter, pause, up to 30 minutes); your speech-to-text model transcribes it and your chat model writes a title, a summary, decisions, actions and open questions. Notes list with swipe to delete, a note page with playback, the summary card and the transcript, Ask across every note (answers name their note). 5 free notes, then the paywall. Saved on the device. Ships as an Expo Router app: routes in src/app (tabs, /note/[id], /process, /paywall, /welcome) and API routes that keep your model key on the server; put AI_API_KEY in .env to go live, sample notes until then. `<QuillApp />` runs the same screens without a router.
- **Meal scanner**: Today (calorie ring, protein, carbs and fat against goals, meals you swipe away, the week), Scan (camera or photo library; your vision model returns each food, its portion, calories and macros; change portions, pick the meal), a nutrition coach chat that sees today's log, 3 free scans a day then the paywall. Saved on the device. Ships as an Expo Router app: routes in src/app (tabs, /review, /paywall, /welcome) and API routes that keep your model key on the server; put AI_API_KEY in .env to go live, sample answers until then. `<MorselApp />` runs the same screens without a router.
- **Photo rolls**: a shared trip album. A cover with a wheel of every photo you spin, each friend's roll as a fanned stack, a roll you swipe through with a filmstrip, a postcard studio (pick a stamp, the card flips, the stamp lands and gets postmarked, write on the back), photobooth strips that develop as they come into view. Ships with a sample trip and 24 photos (Pixabay licence); swap in your own in `trip.ts`. `<TidebookApp />`.
- **Chat with documents**: a Library of PDF, Word and text files (add with the file picker; plain text is read on the device, PDF and Word text comes from your server via `readText` in config.ts), each document on paper pages with its key points; tap a point and it scrolls to the lines and pulses them. Ask answers from one document or all of them and quotes its source. 3 free documents, then the paywall. Ships as an Expo Router app: routes in src/app (tabs, /doc/[id], /paywall, /welcome) and API routes that keep your model key on the server; sample documents and answers until AI_API_KEY is set. `<MarginApp />`.
- **AI tutor**: Learn (cards due today, decks with what's known, a streak and twelve weeks of study days), a study session (flip the card, then Again, Good or Easy; known cards come back later, missed ones tomorrow), a new deck made from pasted notes by your model, and a Tutor chat that explains in steps and checks you with quiz cards. 3 free decks, then the paywall. Ships as an Expo Router app: routes in src/app (tabs, /study/[id], /new, /paywall, /welcome) and API routes; sample decks until AI_API_KEY is set. `<ChalkApp />`.
- **Character chat**: four characters drawn by the kit's companions, each with a persona for your model; in a chat the character listens while you type, thinks while it waits and talks while the reply streams. Recent chats, and your own characters (look, name, traits) on Pro. 30 free messages a day. Ships as an Expo Router app: routes in src/app (tabs, /chat/[id], /create, /paywall, /welcome) and API routes; sample replies until AI_API_KEY is set. `<KindredApp />`.
- **Fitness coach**: Today (rings for move, exercise and water, habits you tick with a seven-day trail and a streak, the week's exercise), a no-gear workout with a timer and a cue per move that fills the rings, and a coach chat that sees today and answers with workout cards. 5 free coach messages a day. Ships as an Expo Router app: routes in src/app (tabs, /workout, /paywall, /welcome) and API routes; sample answers until AI_API_KEY is set. `<PacelineApp />`.
- **Mood journal**: pick a mood (five orbs in the kit's lights), answer the day's prompt or write freely, tag it; your model replies with a short, gentle reflection. Entries by month with swipe to delete; Insights with the month's moods, what goes with good days and every day as a grid. Kept on the device only. 3 free reflections a week. Ships as an Expo Router app: routes in src/app (tabs, /write, /entry/[id], /paywall, /welcome) and API routes; sample reflections until AI_API_KEY is set. `<DriftbookApp />`.

### Inputs: `inputs/`
Connects the parts to real models. See [inputs/README.md](inputs/README.md).

| Part | What it does |
|---|---|
| `ChatSource`, `openAICompatible`, `anthropic` | Streams `ChatEvent`s: status, source, text, card. |
| `ImageSource`, `openAIImages`, `endpoint` | Prompt in, image URI out. |
| `useMicLevel` | Mic level 0..1 as a SharedValue (expo-audio on native, Web Audio on web). |
| `pickAttachments`, `Attachment` | Opens the system file picker (expo-document-picker); photos and files. Attachments ride along on `ChatMessage.attachments`; the built-in adapters send text only for now. |
| `browserTranscriber` | Speech-to-text with the browser's SpeechRecognition (web only for now). |

### Icons: `icons/`
`Icon` draws a small stroke icon set with react-native-svg (`name`, `size`, `color`, `stroke`).

## Catalogue

`catalogue.json` lists every part and screen for the MCP server and the CLI: description and props (from the tables above), the files to copy and the npm packages (from the imports), free or pro. Rebuild it after changing a part: `node tools/catalogue.mjs`. It fails if a part in this README isn't in the code, and warns if a free part needs a pro file (the free half ships on GitHub on its own).

## Status

- Checked on web, in dark and light. Not yet run on an iPhone or Android device.
- The Studio (`src/studio/`, at `?studio` in the preview and at unlockos.app/studio) tunes all of this live and hands back `brand.ts`, the code and a prompt. `ThemeProvider` takes a `brand` for that, so a look can change at runtime.
- Next: sending attachments and tool calls through the built-in adapters; the MCP server.
