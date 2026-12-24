<p align="center">
  <a href="https://unlockos.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/banner-dark.png">
      <source media="(prefers-color-scheme: light)" srcset="./.github/assets/banner-light.png">
      <img alt="UnlockOS: AI app screens for Expo and React Native. Free and open source, in dark and light." src="./.github/assets/banner-light.png" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-111111?style=flat-square"></a>
  <a href="https://www.npmjs.com/package/unlockos"><img alt="npm: unlockos" src="https://img.shields.io/npm/v/unlockos?style=flat-square&color=111111&label=npm"></a>
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo%20SDK-58-111111?style=flat-square">
  <img alt="114 free parts" src="https://img.shields.io/badge/free%20parts-114-2f6fe0?style=flat-square">
  <img alt="10 free screens" src="https://img.shields.io/badge/free%20screens-10-2f6fe0?style=flat-square">
</p>

<p align="center">
  <a href="https://unlockos.app/docs/introduction"><b>Docs</b></a>
  &nbsp;·&nbsp;
  <a href="https://unlockos.app/components"><b>Components</b></a>
  &nbsp;·&nbsp;
  <a href="#install"><b>Install</b></a>
  &nbsp;·&nbsp;
  <a href="https://unlockos.app/docs/ai"><b>AI and MCP</b></a>
  &nbsp;·&nbsp;
  <a href="https://unlockos.app/studio"><b>Studio</b></a>
  &nbsp;·&nbsp;
  <a href="https://unlockos.app/pricing"><b>Pro</b></a>
</p>

<p align="center">
  Updated December 24, 2026 · 114 parts · 10 screens
</p>

UnlockOS is a kit of animated parts and screens for AI apps, built for Expo and React Native. The source goes into your app, so you can change anything.

- **114 free parts and 10 free screens:** the composer, streamed answers, the orb, sheets, menus, fields, answer cards and more
- **Lit by what the AI is doing.** Every part uses the same lights: cool blue at rest, violet while thinking, teal while searching, magenta while creating, warm while answering
- **Dark and light,** each tuned on its own, with an animated theme switch
- **Native.** Reanimated, Skia and SVG, on iOS, Android and the web
- **Yours to edit.** Plain TypeScript files in `src/kit`. No runtime package to keep in sync
- **Made for coding agents.** An MCP server, a Claude Code skill and written design rules

Every part has a live preview at [unlockos.app](https://unlockos.app/components).

## Showcase

Recorded from [unlockos.app](https://unlockos.app). Items marked <sup>Pro</sup> are part of [UnlockOS Pro](#unlockos-pro) and are not in this repository. Everything else is free.

<table>
<tr>
<td width="50%" valign="top">
<a href="https://unlockos.app/components/orb"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/orb-dark.jpg"><img alt="Orb: A glass orb for each AI state: idle, listening, thinking, searching, creating, speaking." src="./.github/assets/showcase/orb-light.jpg" width="100%"></picture></a>
<br><a href="https://unlockos.app/components/orb"><b>Orb</b></a><br>
<sub>A glass orb for each AI state: idle, listening, thinking, searching, creating, speaking.</sub>
</td>
<td width="50%" valign="top">
<a href="https://unlockos.app/components/photo-wheel"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/photo-wheel-dark.jpg"><img alt="PhotoWheel: A ring of photos that deals in and spins under your finger with momentum." src="./.github/assets/showcase/photo-wheel-light.jpg" width="100%"></picture></a>
<br><a href="https://unlockos.app/components/photo-wheel"><b>PhotoWheel</b></a> <sup><a href="https://unlockos.app/pricing">Pro</a></sup><br>
<sub>A ring of photos that deals in and spins under your finger with momentum.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://unlockos.app/components/podium"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/podium-dark.jpg"><img alt="Podium: The top three rise in turn, the winner lit and ringed, scores counting up." src="./.github/assets/showcase/podium-light.jpg" width="100%"></picture></a>
<br><a href="https://unlockos.app/components/podium"><b>Podium</b></a><br>
<sub>The top three rise in turn, the winner lit and ringed, scores counting up.</sub>
</td>
<td width="50%" valign="top">
<a href="https://unlockos.app/components/citylight"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/citylight-dark.jpg"><img alt="Citylight: A drawn skyline: change the city and the old one sinks as the new one rises, by day or night." src="./.github/assets/showcase/citylight-light.jpg" width="100%"></picture></a>
<br><a href="https://unlockos.app/components/citylight"><b>Citylight</b></a> <sup><a href="https://unlockos.app/pricing">Pro</a></sup><br>
<sub>A drawn skyline: change the city and the old one sinks as the new one rises, by day or night.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://unlockos.app/components/weather-card"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/weather-card-dark.jpg"><img alt="WeatherCard: An answer card the model returns instead of a paragraph: now, the next hours, one line of advice." src="./.github/assets/showcase/weather-card-light.jpg" width="100%"></picture></a>
<br><a href="https://unlockos.app/components/weather-card"><b>WeatherCard</b></a><br>
<sub>An answer card the model returns instead of a paragraph: now, the next hours, one line of advice.</sub>
</td>
<td width="50%" valign="top">
<a href="https://unlockos.app/components/gen-image"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/image-reveal-dark.jpg"><img alt="GenImage: A generated image develops in place, from noise to the finished picture." src="./.github/assets/showcase/image-reveal-light.jpg" width="100%"></picture></a>
<br><a href="https://unlockos.app/components/gen-image"><b>GenImage</b></a> <sup><a href="https://unlockos.app/pricing">Pro</a></sup><br>
<sub>A generated image develops in place, from noise to the finished picture.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://unlockos.app/components/month-fill"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/month-fill-dark.jpg"><img alt="MonthFill: Logged days fill in turn, a new one pops with a ring, and today breathes until it is logged." src="./.github/assets/showcase/month-fill-light.jpg" width="100%"></picture></a>
<br><a href="https://unlockos.app/components/month-fill"><b>MonthFill</b></a><br>
<sub>Logged days fill in turn, a new one pops with a ring, and today breathes until it is logged.</sub>
</td>
<td width="50%" valign="top">
<a href="https://unlockos.app/components/city-clock"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/city-clock-dark.jpg"><img alt="CityClock: A city's local time on its skyline. When it is night there, the card turns to night." src="./.github/assets/showcase/city-clock-light.jpg" width="100%"></picture></a>
<br><a href="https://unlockos.app/components/city-clock"><b>CityClock</b></a> <sup><a href="https://unlockos.app/pricing">Pro</a></sup><br>
<sub>A city's local time on its skyline. When it is night there, the card turns to night.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://unlockos.app/components/streamed-answer"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/streamed-answer-dark.jpg"><img alt="StreamedAnswer: The answer arrives word by word, with headings, tables, math, code and citations." src="./.github/assets/showcase/streamed-answer-light.jpg" width="100%"></picture></a>
<br><a href="https://unlockos.app/components/streamed-answer"><b>StreamedAnswer</b></a><br>
<sub>The answer arrives word by word, with headings, tables, math, code and citations.</sub>
</td>
<td width="50%" valign="top">
<a href="https://unlockos.app/components/card-fan"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/card-fan-dark.jpg"><img alt="CardFan: Stacked cards fan out into a list; pick one and it springs to the top." src="./.github/assets/showcase/card-fan-light.jpg" width="100%"></picture></a>
<br><a href="https://unlockos.app/components/card-fan"><b>CardFan</b></a> <sup><a href="https://unlockos.app/pricing">Pro</a></sup><br>
<sub>Stacked cards fan out into a list; pick one and it springs to the top.</sub>
</td>
</tr>
</table>

**10 whole screens are free too:**

<table>
<tr>
<td width="25%" valign="top" align="center"><a href="https://unlockos.app/components/onboarding-screen"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/screens/onboarding-dark.jpg"><img alt="OnboardingScreen: One orb stays while pages slide under it, changing state with each page; the Continue button takes the page's light." src="./.github/assets/screens/onboarding-light.jpg" width="100%"></picture></a><br><b>Onboarding</b></td>
<td width="25%" valign="top" align="center"><a href="https://unlockos.app/components/sign-in-screen"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/screens/signin-dark.jpg"><img alt="SignInScreen: Apple, Google, or an emailed link (no passwords)." src="./.github/assets/screens/signin-light.jpg" width="100%"></picture></a><br><b>Sign In</b></td>
<td width="25%" valign="top" align="center"><a href="https://unlockos.app/components/paywall-screen"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/screens/paywall-dark.jpg"><img alt="PaywallScreen: The orb moves through its states (Pro = everything it can do); each feature carries the light of the state it unlocks." src="./.github/assets/screens/paywall-light.jpg" width="100%"></picture></a><br><b>Paywall</b></td>
<td width="25%" valign="top" align="center"><a href="https://unlockos.app/components/states-screen"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/screens/empty-dark.jpg"><img alt="StatesScreen: Copy and actions for empty, offline, error, blocked mic." src="./.github/assets/screens/empty-light.jpg" width="100%"></picture></a><br><b>States</b></td>
</tr>
<tr>
<td width="25%" valign="top" align="center"><a href="https://unlockos.app/components/code-sign-in-screen"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/screens/code-dark.jpg"><img alt="CodeSignInScreen: A one-time code by text or email: where to send it, then the code fills its boxes, resend after a countdown." src="./.github/assets/screens/code-light.jpg" width="100%"></picture></a><br><b>Code Sign In</b></td>
<td width="25%" valign="top" align="center"><a href="https://unlockos.app/components/delete-account-screen"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/screens/delete-dark.jpg"><img alt="DeleteAccountScreen: What goes with it, an optional reason, hold to delete, each step ticks off, a goodbye." src="./.github/assets/screens/delete-light.jpg" width="100%"></picture></a><br><b>Delete Account</b></td>
<td width="25%" valign="top" align="center"><a href="https://unlockos.app/components/profile-screen"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/screens/profile-dark.jpg"><img alt="ProfileScreen: Photo, name, email, phone with country, birthday and interests; Save lights up only when something changed." src="./.github/assets/screens/profile-light.jpg" width="100%"></picture></a><br><b>Profile</b></td>
<td width="25%" valign="top" align="center"><a href="https://unlockos.app/components/notify-screen"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/screens/notify-dark.jpg"><img alt="NotifyScreen: Real examples drop in, then Turn on or Not now, before the system asks." src="./.github/assets/screens/notify-light.jpg" width="100%"></picture></a><br><b>Notify</b></td>
</tr>
<tr>
<td width="25%" valign="top" align="center"><a href="https://unlockos.app/components/update-screen"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/screens/update-dark.jpg"><img alt="UpdateScreen: An update the app needs (what's new, Update now) or maintenance (when it'll be back, Check again)." src="./.github/assets/screens/update-light.jpg" width="100%"></picture></a><br><b>Update</b></td>
<td width="25%" valign="top" align="center"><a href="https://unlockos.app/components/inbox-screen"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/assets/screens/inbox-dark.jpg"><img alt="InboxScreen: Notifications by day, unread lit by their state, All or Unread, swipe to read or delete." src="./.github/assets/screens/inbox-light.jpg" width="100%"></picture></a><br><b>Inbox</b></td>
</tr>
</table>

## Contents

- [Install](#install)
  - [Requirements](#requirements)
  - [With the CLI](#with-the-cli)
  - [Copy by hand](#copy-by-hand)
- [Usage](#usage)
- [Theming](#theming)
- [Parts](#parts)
- [Screens](#screens)
- [AI tools](#ai-tools)
- [Troubleshooting](#troubleshooting)
- [How releases work](#how-releases-work)
- [Repository layout](#repository-layout)
- [UnlockOS Pro](#unlockos-pro)
- [Contributing](#contributing)
- [License](#license)

## Install

### Requirements

- **Expo SDK 58** (React Native 0.88, React 19) with TypeScript
- Works with or without Expo Router

The CLI installs the packages each part needs: `react-native-reanimated` and `react-native-worklets` for motion, `@shopify/react-native-skia` for the orb, glows and backgrounds, `react-native-svg` for icons, `expo-haptics`, and the Inter fonts.

### With the CLI

```bash
npx create-expo-app@latest my-app --template blank-typescript
cd my-app
npx unlockos setup
npx unlockos add Composer StreamedAnswer Orb
```

`setup` runs once per app. It adds the theme, icons and Skia loader, installs the packages, and makes `index.ts` load Skia before your app (needed on the web). `add` copies each part with everything it imports into `src/kit/`, and records it in `unlockos.json` so `npx unlockos update` can bring it up to date later without touching files you edited.

### Copy by hand

1. Copy `src/kit/theme`, `src/kit/icons` and `src/kit/loadSkia.ts` from this repository into your app's `src/kit/`.
2. Copy the part you want, plus the files it imports. The [component pages](https://unlockos.app/components) list them under Files.
3. Install the packages listed above with `npx expo install`.

## Usage

Put the theme at the root of your app once:

```tsx
// App.tsx
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { fontFiles } from './src/kit/theme/brand';
import { ThemeRoot } from './src/kit/theme/ThemeRoot';

export default function App() {
  const [loaded] = useFonts(fontFiles);
  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <ThemeRoot initial="dark">{/* your screens */}</ThemeRoot>
    </SafeAreaProvider>
  );
}
```

Then use parts like any local component:

```tsx
import { Button } from './src/kit/controls/Button';

<Button label="Continue" glow="idle" onPress={next} />
```

## Theming

Parts read tokens, never raw colours. Change `src/kit/theme/brand.ts` and every part follows: colours, fonts, corners, the orb look.

| AI state | Light | Use it for |
| --- | --- | --- |
| `idle` | cool blue | at rest, and the user's own things: their bubble, focus, selection |
| `thinking` | violet | reasoning, planning, waiting on the model |
| `searching` | teal | web or file search, tools that look things up |
| `creating` | magenta | making an image, a file, an artifact |
| `speaking` | warm orange | the answer arriving, text to speech, the main call to action |

- **Dark and light:** `ThemeRoot` owns the mode. `useThemeSwitch().toggle()` switches it with a circle that grows from the tap.
- **Tune it live:** pick colours, corners and the orb look in the [Studio](https://unlockos.app/studio), then run the command it gives you: `npx unlockos theme u1.…`.
- **Motion:** springs and durations live in `src/kit/theme/motion.ts`. Animations follow the system's reduced motion setting.

More in the [theming docs](https://unlockos.app/docs/theming).

## Parts

114 free parts, grouped as on the site. Click a name for the live preview, props and files.

[Theme](#theme) (3) · [Backgrounds](#backgrounds) (2) · [Orb](#orb) (2) · [Glow](#glow) (1) · [Chat](#chat) (10) · [Responses](#responses) (7) · [Prompt input](#prompt-input) (2) · [Answer cards](#answer-cards) (6) · [Indicators](#indicators) (2) · [Feedback and status](#feedback-and-status) (3) · [Mobile](#mobile) (6) · [Controls](#controls) (20) · [Forms](#forms) (10) · [Overlays](#overlays) (4) · [Display](#display) (10) · [Motion](#motion) (14) · [Charts](#charts) (2) · [Languages](#languages) (2) · [Navigation and layout](#navigation-and-layout) (5) · [Inputs](#inputs) (2) · [Icons](#icons) (1)

### Theme

| Part | What it does | Add |
| --- | --- | --- |
| [ThemeRoot](https://unlockos.app/components/theme-root) | Owns dark/light. | `npx unlockos add ThemeRoot` |
| [useThemeSwitch](https://unlockos.app/components/use-theme-switch) | { mode, busy, setMode(mode, from?), toggle(from?), transition, setTransition(t) } | `npx unlockos add useThemeSwitch` |
| [ThemeToggle](https://unlockos.app/components/theme-toggle) | Sun/moon button that starts the circle from itself. | `npx unlockos add ThemeToggle` |

### Backgrounds

| Part | What it does | Add |
| --- | --- | --- |
| [Backdrop](https://unlockos.app/components/backdrop) | An animated background lit by the state's light; children sit on top. | `npx unlockos add Backdrop` |
| [hazeBg](https://unlockos.app/components/haze-bg) | Haze: slow pools of light. | `npx unlockos add hazeBg` |

### Orb

| Part | What it does | Add |
| --- | --- | --- |
| [Orb](https://unlockos.app/components/orb) | Lumen, the liquid-glass orb shader with six states: idle, listening, thinking, searching (beam around the rim), creating (spiral), speaking. | `npx unlockos add Orb` |
| [palettes](https://unlockos.app/components/palettes) | Each state's colours, label and dot colour, for status UI. | `npx unlockos add palettes` |

### Glow

| Part | What it does | Add |
| --- | --- | --- |
| [Underglow](https://unlockos.app/components/underglow) | Lights any element from beneath in the current state's colour. | `npx unlockos add Underglow` |

### Chat

| Part | What it does | Add |
| --- | --- | --- |
| [Composer](https://unlockos.app/components/composer) | Input box lit by Underglow. | `npx unlockos add Composer` |
| [AttachmentTray](https://unlockos.app/components/attachment-tray) | Photos as thumbnails, files as chips (name, type, size). | `npx unlockos add AttachmentTray` |
| [StatusRow](https://unlockos.app/components/status-row) | A small orb with "Thinking · 3s" / "Searching · label" and a live timer, then "Thought for 3s · 5 sources". | `npx unlockos add StatusRow` |
| [StreamedAnswer](https://unlockos.app/components/streamed-answer) | Reveals streamed text at a steady pace, newest words glowing warm. | `npx unlockos add StreamedAnswer` |
| [cut](https://unlockos.app/components/cut) | The first n characters of an answer, never mid-word (what Stop keeps). | `npx unlockos add cut` |
| [parseMarkdown](https://unlockos.app/components/parse-markdown) | The small markdown parser behind StreamedAnswer: headings, lists, code, quotes, rules, tables, $$ math $$, images. | `npx unlockos add parseMarkdown` |
| [MessageBubble](https://unlockos.app/components/message-bubble) | One message. | `npx unlockos add MessageBubble` |
| [ReplyQuote](https://unlockos.app/components/reply-quote) | The message you're replying to, with a cool edge: above the composer (with ×) or inside a bubble (compact). | `npx unlockos add ReplyQuote` |
| [JumpToLatest](https://unlockos.app/components/jump-to-latest) | A round arrow that appears when you scroll up; warm with a count when new messages came in. | `npx unlockos add JumpToLatest` |
| [DateDivider](https://unlockos.app/components/date-divider) | "Today", "Yesterday", "Tue 12 Mar" between messages, and the warm "New messages" line. | `npx unlockos add DateDivider` |

### Responses

| Part | What it does | Add |
| --- | --- | --- |
| [CodeBlock](https://unlockos.app/components/code-block) | Code with colours from the state lights (keywords violet, strings teal, numbers warm, comments faint), line numbers, wrap or scroll, copy, and long code folded. | `npx unlockos add CodeBlock` |
| [highlight](https://unlockos.app/components/highlight) | The small highlighter behind it: C-like languages, Python, shell, SQL, JSON. | `npx unlockos add highlight` |
| [TableBlock](https://unlockos.app/components/table-block) | A markdown table that fits a phone: fixed rows, numbers lined up right, the first column pinned while the rest scrolls. | `npx unlockos add TableBlock` |
| [MathBlock](https://unlockos.app/components/math-block) | A $$ formula $$ shown as readable unicode (fractions, powers, roots, Greek), scrolling when long. | `npx unlockos add MathBlock` |
| [CitationSheet](https://unlockos.app/components/citation-sheet) | What citation [n] points to: site, title, the lines used, Open source. | `npx unlockos add CitationSheet` |
| [ShimmerText](https://unlockos.app/components/shimmer-text) | A band of light passing over a short label ("Searching 12 sites"), in a state's light. | `npx unlockos add ShimmerText` |
| [TypingDots](https://unlockos.app/components/typing-dots) | Three dots rising in turn, in a state's light, bare or in a bubble. | `npx unlockos add TypingDots` |

### Prompt input

| Part | What it does | Add |
| --- | --- | --- |
| [SuggestionChips](https://unlockos.app/components/suggestion-chips) | Starter prompts in a row of chips above the composer. | `npx unlockos add SuggestionChips` |
| [PromptTemplates](https://unlockos.app/components/prompt-templates) | Saved prompts by category in a sheet; [blanks] show lit, ready to fill in. | `npx unlockos add PromptTemplates` |

### Answer cards

| Part | What it does | Add |
| --- | --- | --- |
| [CardShell](https://unlockos.app/components/card-shell) | The frame every card shares: an icon in a state's light, title, body, one main action, and a warm "done" line in place of the actions. | `npx unlockos add CardShell` |
| [Checklist](https://unlockos.app/components/checklist) | Rows with tick boxes; ticked rows strike through. | `npx unlockos add Checklist` |
| [WeatherCard](https://unlockos.app/components/weather-card) | Now, today's high and low, rain, the next hours, one line of advice. | `npx unlockos add WeatherCard` |
| [ReminderCard](https://unlockos.app/components/reminder-card) | A reminder to confirm: what, when, repeat. | `npx unlockos add ReminderCard` |
| [TasksCard](https://unlockos.app/components/tasks-card) | A to-do list from the chat, ticked in place. | `npx unlockos add TasksCard` |
| [NoteCard](https://unlockos.app/components/note-card) | A note drafted from the chat, editable in place. | `npx unlockos add NoteCard` |

### Indicators

| Part | What it does | Add |
| --- | --- | --- |
| [useLoop](https://unlockos.app/components/use-loop) | The shared clock: a repeating 0→1 value that holds still with reduced motion, the state's light, an eased pulse. | `npx unlockos add useLoop` |
| [ListeningBars](https://unlockos.app/components/listening-bars) | Small marks for voice and waiting: bars that follow the mic level, a wave while speaking, a breathing ring at rest, a pulse while waiting, an arc while reconnecting. | `npx unlockos add ListeningBars` |

### Feedback and status

| Part | What it does | Add |
| --- | --- | --- |
| [ReviewPrompt](https://unlockos.app/components/review-prompt) | Ask for a review without sending unhappy people to the store: Enjoying it? | `npx unlockos add ReviewPrompt` |
| [LimitBanner](https://unlockos.app/components/limit-banner) | Out of messages until a time (with upgrade), offline with retry, a calm safety note with an action, an error inside the thread with retry. | `npx unlockos add LimitBanner` |
| [PermissionPrompt](https://unlockos.app/components/permission-prompt) | Ask for the mic, camera, notifications, photos, location or contacts, saying why first. | `npx unlockos add PermissionPrompt` |

### Mobile

| Part | What it does | Add |
| --- | --- | --- |
| [haptic](https://unlockos.app/components/haptic) | One haptic per moment: listening, thinking, found, done, error, warning, tap, switch. | `npx unlockos add haptic` |
| [PullToRefresh](https://unlockos.app/components/pull-to-refresh) | A ScrollView whose pull shows the orb filling up, then thinking while it refreshes. | `npx unlockos add PullToRefresh` |
| [SwipeRow](https://unlockos.app/components/swipe-row) | Swipe a row for actions on either side; a long swipe runs the outer one. | `npx unlockos add SwipeRow` |
| [Press](https://unlockos.app/components/press) | One press feel for the whole app: presets for button, card, icon, toggle and danger, each a spring scale plus the matching haptic. | `npx unlockos add Press` |
| [ActionBar](https://unlockos.app/components/action-bar) | Select items and a bar rises with actions; the main one has a label, each confirms in place with a check. | `npx unlockos add ActionBar` |
| [SwipeTriage](https://unlockos.app/components/swipe-triage) | A pile of cards to clear with your thumb: the card tilts from where you hold it, stamps grow in, a haptic marks the commit, a flick throws it with your speed and the pile steps up. | `npx unlockos add SwipeTriage` |

### Controls

| Part | What it does | Add |
| --- | --- | --- |
| [Button](https://unlockos.app/components/button) | Primary (ink), secondary, ghost. | `npx unlockos add Button` |
| [Toggle](https://unlockos.app/components/toggle) | Switch with a spring. | `npx unlockos add Toggle` |
| [ActionMenu](https://unlockos.app/components/action-menu) | A round button that opens into a stack of labelled actions springing up in turn; the + turns to ×. | `npx unlockos add ActionMenu` |
| [Segmented](https://unlockos.app/components/segmented) | A few equal choices with a sliding thumb. | `npx unlockos add Segmented` |
| [Slider](https://unlockos.app/components/slider) | Drag or tap anywhere on the track; the filled part takes the user's light. | `npx unlockos add Slider` |
| [TickRuler](https://unlockos.app/components/tick-ruler) | Drag a ruler sideways to pick a number: ticks swell past the needle, each step clicks, a flick coasts and settles. | `npx unlockos add TickRuler` |
| [SlideToStart](https://unlockos.app/components/slide-to-start) | Drag the knob along the pill to start or pay: the trail lights behind it, the label fades, a haptic marks the end, early release springs home, and an idle nudge shows it moves. | `npx unlockos add SlideToStart` |
| [RingSelect](https://unlockos.app/components/ring-select) | Beads on an oval: drag round it or tap one to pick; the picked bead lights in one state colour and its number rolls in the middle. | `npx unlockos add RingSelect` |
| [UploadPill](https://unlockos.app/components/upload-pill) | A file chip that fills with one state light as it uploads, then the cancel turns into a check. | `npx unlockos add UploadPill` |
| [Field](https://unlockos.app/components/field) | Labelled text field. | `npx unlockos add Field` |
| [PageDots](https://unlockos.app/components/page-dots) | Page indicator; the current dot stretches into a bar. | `npx unlockos add PageDots` |
| [SettingsGroup](https://unlockos.app/components/settings-group) | Titled cards of rows: icon, label, value, chevron, toggle, or any control on the right. | `npx unlockos add SettingsGroup` |
| [StateView](https://unlockos.app/components/state-view) | Empty, offline, error and blocked-microphone moments: the orb (dimmed when it can't do its job), a title, a line, actions. | `npx unlockos add StateView` |
| [PlanPicker](https://unlockos.app/components/plan-picker) | Plans as radio cards; the chosen one lit warm. | `npx unlockos add PlanPicker` |
| [CreditMeter](https://unlockos.app/components/credit-meter) | Credits left this period; fills with the creating light, turns warm when nearly out. | `npx unlockos add CreditMeter` |
| [AddStepper](https://unlockos.app/components/add-stepper) | A + that grows into − n + when tapped; a trash icon at 1. | `npx unlockos add AddStepper` |
| [QuizFlow](https://unlockos.app/components/quiz-flow) | Onboarding questions one at a time: a springy progress bar, single choices that move on by themselves, multi choices with Continue, then your result. | `npx unlockos add QuizFlow` |
| [CoachMarks](https://unlockos.app/components/coach-marks) | A first-run tour: the screen dims around a lit ring that springs from one spot to the next, with a tip beside it. | `npx unlockos add CoachMarks` |
| [EmptyScene](https://unlockos.app/components/empty-scene) | Animated empty states: a glyph in a pool of light with motes, each scene with its own motion (float, sweep, pulse, burst, drift, shake). | `npx unlockos add EmptyScene` |
| [AppleMark](https://unlockos.app/components/apple-mark) | Sign-in provider marks for buttons (follow each provider's button guidelines when you ship). | `npx unlockos add AppleMark` |

### Forms

| Part | What it does | Add |
| --- | --- | --- |
| [CodeInput](https://unlockos.app/components/code-input) | A one-time code in boxes: one hidden field takes typing, paste and the SMS code the phone offers; each digit pops in, the caret blinks in the next box, a wrong code shakes. | `npx unlockos add CodeInput` |
| [PhoneField](https://unlockos.app/components/phone-field) | A phone number with its country: country and dial code open a searchable list, the number groups itself for that country. | `npx unlockos add PhoneField` |
| [DateField](https://unlockos.app/components/date-field) | A field that opens a sheet: a month you page through, hour and minute wheels that tick, or both. | `npx unlockos add DateField` |
| [Select](https://unlockos.app/components/select) | A field that opens a sheet of choices with icons, a second line and a check; search for long lists. | `npx unlockos add Select` |
| [RangeSlider](https://unlockos.app/components/range-slider) | Two thumbs on one track for a range; the part between takes the user's light, each step ticks. | `npx unlockos add RangeSlider` |
| [StarRating](https://unlockos.app/components/star-rating) | Stars to tap or slide across; each newly lit star pops. | `npx unlockos add StarRating` |
| [TagInput](https://unlockos.app/components/tag-input) | Tags in one field: Enter or a comma makes a chip, backspace removes one, suggestions underneath. | `npx unlockos add TagInput` |
| [SearchSuggest](https://unlockos.app/components/search-suggest) | A search field with recent searches (removable), suggestions with the typed part in bold, and trending chips. | `npx unlockos add SearchSuggest` |
| [CardInput](https://unlockos.app/components/card-input) | A card form whose card face fills in as you type and flips for the security code; brand, spacing, expiry and checksum checks. | `npx unlockos add CardInput` |
| [PasswordField](https://unlockos.app/components/password-field) | Password with show/hide, a four-step strength meter and a checklist that ticks as you type. | `npx unlockos add PasswordField` |

### Overlays

| Part | What it does | Add |
| --- | --- | --- |
| [Sheet](https://unlockos.app/components/sheet) | Bottom sheet as tall as its content. | `npx unlockos add Sheet` |
| [Menu](https://unlockos.app/components/menu) | Opens from its trigger, below it or above it near the bottom of the screen. | `npx unlockos add Menu` |
| [Dialog](https://unlockos.app/components/dialog) | Asks one thing. | `npx unlockos add Dialog` |
| [ToastProvider](https://unlockos.app/components/toast-provider) | One toast at a time, from the top. | `npx unlockos add ToastProvider` |

### Display

| Part | What it does | Add |
| --- | --- | --- |
| [Avatar](https://unlockos.app/components/avatar) | A photo, initials, or the assistant as a small orb. | `npx unlockos add Avatar` |
| [Badge](https://unlockos.app/components/badge) | A count (99+) or a dot on an icon or avatar. | `npx unlockos add Badge` |
| [Chip](https://unlockos.app/components/chip) | Modes (Search, Think), filters, tags. | `npx unlockos add Chip` |
| [Skeleton](https://unlockos.app/components/skeleton) | Placeholders with a passing light, thinking-tinted for answers. | `npx unlockos add Skeleton` |
| [ProgressRing](https://unlockos.app/components/progress-ring) | Progress of one job, or a spinning arc while unknown. | `npx unlockos add ProgressRing` |
| [ListRow](https://unlockos.app/components/list-row) | A row for chats, files, people, notes: leading icon or avatar, subtitle, trailing text, chevron. | `npx unlockos add ListRow` |
| [RouteTrace](https://unlockos.app/components/route-trace) | A day's route on a drawn map (no map SDK): the dashed line draws itself stop to stop, pins pop as it arrives, a dot rides the front. | `npx unlockos add RouteTrace` |
| [MonthFill](https://unlockos.app/components/month-fill) | A month of days: logged ones fill in turn, a new one pops with a spreading ring, today breathes until logged. | `npx unlockos add MonthFill` |
| [Podium](https://unlockos.app/components/podium) | The top three on a podium: bars rise in turn (third place first) carrying each person, the winner lit and ringed, scores count up as they land. | `npx unlockos add Podium` |
| [CurrencyPicker](https://unlockos.app/components/currency-picker) | A pill with the symbol and code that opens a short list of currencies (symbol, code, a second line), below or above it. | `npx unlockos add CurrencyPicker` |

### Motion

| Part | What it does | Add |
| --- | --- | --- |
| [CometLayer](https://unlockos.app/components/comet-layer) | A small light flies in an arc with a short trail from one spot to another; the target bumps as it lands. | `npx unlockos add CometLayer` |
| [RollingNumber](https://unlockos.app/components/rolling-number) | Each digit rolls to its new value like an odometer, instead of jumping. | `npx unlockos add RollingNumber` |
| [StepButton](https://unlockos.app/components/step-button) | A button that turns into its result: the orb works inside it, ✓ when done (or a shake and Try again), then the next step. | `npx unlockos add StepButton` |
| [GoalBlocks](https://unlockos.app/components/goal-blocks) | Progress as blocks that fill one by one with a pop; a flare when the goal is reached. | `npx unlockos add GoalBlocks` |
| [Flare](https://unlockos.app/components/flare-2) | A burst of light in the state colour around what it wraps: a ring, rays, sparks. | `npx unlockos add Flare` |
| [GlyphSwap](https://unlockos.app/components/glyph-swap) | The icon, picture or orb squashes out and bounces in when its content changes. | `npx unlockos add GlyphSwap` |
| [Blinds](https://unlockos.app/components/blinds) | Switch between two contents in slats: each slat of the new one turns open in turn over the old, like blinds. | `npx unlockos add Blinds` |
| [HoldButton](https://unlockos.app/components/hold-button) | Hold to confirm: a light fills the button from the left; let go early and it drains back. | `npx unlockos add HoldButton` |
| [CopyValue](https://unlockos.app/components/copy-value) | A labelled value with copy: the icon squashes into a tick and a Copied chip grows out. | `npx unlockos add CopyValue` |
| [MaskedValue](https://unlockos.app/components/masked-value) | Hide a balance or key: each character flips into a dot, one after another. | `npx unlockos add MaskedValue` |
| [ConsentPill](https://unlockos.app/components/consent-pill) | A consent card that shrinks into a pill saying what was chosen, then fades. | `npx unlockos add ConsentPill` |
| [Sparkfall](https://unlockos.app/components/sparkfall) | Confetti for a win: pieces in the party colours shoot up, tumble, flutter and fall with gravity. | `npx unlockos add Sparkfall` |
| [PopButton](https://unlockos.app/components/pop-button) | Looks exactly like Button, with a press you can feel: the face dips, springs back with a small give, and its state light swells on release. | `npx unlockos add PopButton` |
| [Lanterns](https://unlockos.app/components/lanterns) | A reaction button that lets go of coloured icons; each floats up, sways and fades. | `npx unlockos add Lanterns` |

### Charts

| Part | What it does | Add |
| --- | --- | --- |
| [BarChart](https://unlockos.app/components/bar-chart) | Bars rise one after another; slide across to read each; one bar marked as now, a dashed goal. | `npx unlockos add BarChart` |
| [Sparkline](https://unlockos.app/components/sparkline) | A small line that draws itself, with the latest value and the change. | `npx unlockos add Sparkline` |

### Languages

| Part | What it does | Add |
| --- | --- | --- |
| [I18nProvider](https://unlockos.app/components/i18n-provider) | Strings per language with {placeholders} and plurals by each language's rules; numbers and dates in its format; falls back to your first language. | `npx unlockos add I18nProvider` |
| [applyDirection](https://unlockos.app/components/apply-direction) | Right to left for Arabic, Hebrew, Persian, Urdu: switches the layout (native after a reload, web at once) and flips arrows and swipes. | `npx unlockos add applyDirection` |

### Navigation and layout

| Part | What it does | Add |
| --- | --- | --- |
| [TabBar](https://unlockos.app/components/tab-bar) | Bottom navigation; a soft light slides to the active tab; badges on tabs. | `npx unlockos add TabBar` |
| [SearchBar](https://unlockos.app/components/search-bar) | Edged cool while focused; × clears; Cancel leaves search. | `npx unlockos add SearchBar` |
| [SwipeTabs](https://unlockos.app/components/swipe-tabs) | Pages you swipe between; the underline follows your finger and stretches between labels; badges. | `npx unlockos add SwipeTabs` |
| [Accordion](https://unlockos.app/components/accordion) | Answers that open in place to their own height on a spring; one at a time unless multiple. | `npx unlockos add Accordion` |
| [KeyboardSafe](https://unlockos.app/components/keyboard-safe) | Keeps a composer or form above the keyboard on iOS and Android. | `npx unlockos add KeyboardSafe` |

### Inputs

| Part | What it does | Add |
| --- | --- | --- |
| [ChatSource](https://unlockos.app/components/chat-source) | Streams ChatEvents: status, source, text, card. | `npx unlockos add ChatSource` |
| [pickAttachments](https://unlockos.app/components/pick-attachments) | Opens the system file picker (expo-document-picker); photos and files. | `npx unlockos add pickAttachments` |

### Icons

| Part | What it does | Add |
| --- | --- | --- |
| [Icon](https://unlockos.app/components/icon) | A small stroke icon set drawn with react-native-svg. | `npx unlockos add Icon` |

## Screens

Whole screens, built only from the parts above.

| Screen | What it does | Add |
| --- | --- | --- |
| [OnboardingScreen](https://unlockos.app/components/onboarding-screen) | One orb stays while pages slide under it, changing state with each page; the Continue button takes the page's light. | `npx unlockos add OnboardingScreen` |
| [SignInScreen](https://unlockos.app/components/sign-in-screen) | Apple, Google, or an emailed link (no passwords). | `npx unlockos add SignInScreen` |
| [PaywallScreen](https://unlockos.app/components/paywall-screen) | The orb moves through its states (Pro = everything it can do); each feature carries the light of the state it unlocks. | `npx unlockos add PaywallScreen` |
| [StatesScreen](https://unlockos.app/components/states-screen) | Copy and actions for empty, offline, error, blocked mic. | `npx unlockos add StatesScreen` |
| [CodeSignInScreen](https://unlockos.app/components/code-sign-in-screen) | A one-time code by text or email: where to send it, then the code fills its boxes, resend after a countdown. | `npx unlockos add CodeSignInScreen` |
| [DeleteAccountScreen](https://unlockos.app/components/delete-account-screen) | What goes with it, an optional reason, hold to delete, each step ticks off, a goodbye. | `npx unlockos add DeleteAccountScreen` |
| [ProfileScreen](https://unlockos.app/components/profile-screen) | Photo, name, email, phone with country, birthday and interests; Save lights up only when something changed. | `npx unlockos add ProfileScreen` |
| [NotifyScreen](https://unlockos.app/components/notify-screen) | Real examples drop in, then Turn on or Not now, before the system asks. | `npx unlockos add NotifyScreen` |
| [UpdateScreen](https://unlockos.app/components/update-screen) | An update the app needs (what's new, Update now) or maintenance (when it'll be back, Check again). | `npx unlockos add UpdateScreen` |
| [InboxScreen](https://unlockos.app/components/inbox-screen) | Notifications by day, unread lit by their state, All or Unread, swipe to read or delete. | `npx unlockos add InboxScreen` |

## AI tools

**MCP server.** Lets Claude Code, Cursor, Windsurf or any MCP client search the kit, read the docs and add parts to your app. No account needed for free parts.

```bash
claude mcp add unlockos -- npx -y unlockos mcp
```

For Cursor and other clients, add this to their MCP settings:

```json
{ "mcpServers": { "unlockos": { "command": "npx", "args": ["-y", "unlockos", "mcp"] } } }
```

**Design rules.** [DESIGN.md](DESIGN.md) tells an agent how to compose screens with the kit so they don't look generated. The MCP server gives it to the agent too.

**Plain text docs.** [`llms.txt`](https://unlockos.app/llms.txt) indexes the docs, and every component page has a Markdown version.

Setup for each client is in the [AI and MCP docs](https://unlockos.app/docs/ai).

## Troubleshooting

<details>
<summary><b>The web build fails: <code>Unable to resolve "react-native-web"</code></b></summary>
<br>

The blank Expo template doesn't include the web packages. Run `npx unlockos setup` again (version 0.1.1 or later installs them), or:

```bash
npx expo install react-native-web react-dom @expo/metro-runtime
```
</details>

<details>
<summary><b>The orb or a background is blank on the web</b></summary>
<br>

Skia has to load before the app on the web. `setup` writes an `index.ts` that does this. If you have your own entry file, start it with `loadSkia().then(...)` from `src/kit/loadSkia`, and keep `canvaskit.wasm` in `public/`.
</details>

<details>
<summary><b>Text shows in the system font</b></summary>
<br>

Load the kit's fonts at the root with `useFonts(fontFiles)` and wait for them before rendering, as in [Usage](#usage).
</details>

<details>
<summary><b>The CLI says "This is a Pro part"</b></summary>
<br>

The part isn't in the free kit. See [UnlockOS Pro](#unlockos-pro). After buying, run `npx unlockos login <key>` in your terminal. Never paste the key into a chat with an agent.
</details>

<details>
<summary><b>Animations don't play</b></summary>
<br>

The kit follows your system's reduced motion setting and swaps movement for fades. Turn it off to see the full motion. In Expo Go, make sure your app is on SDK 58.
</details>

## How releases work

This repository is generated from the main UnlockOS source. Each release updates the repository, the registry the CLI reads, the `unlockos` npm package and the [changelog](./CHANGELOG.md) together, so the code here always matches what the CLI installs. To update parts you've added, run `npx unlockos update`.

## Repository layout

```text
src/kit/theme/        tokens, brand, ThemeRoot, theme switch, motion
src/kit/<section>/    the parts, one folder per section
src/kit/README.md     every part with its props
src/screens/          the free screens
DESIGN.md             design rules for people and coding agents
```

## UnlockOS Pro

[UnlockOS Pro](https://unlockos.app/pricing) adds 171 more parts, 20 screens and 12 complete app templates: answer cards for travel, shopping and health, voice parts, more orb looks, bold backgrounds, theme switch shapes, and apps you can ship.

- The source of every Pro item, added with the same CLI or through the MCP server
- Every new Pro release, and updates to the ones you have
- One payment, lifetime access

Everything in this repository stays free and MIT licensed.

## Contributing

Bug reports, fixes and part ideas are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) first: this repository is generated, so changes are ported to the source rather than merged here.

## License

[MIT](./LICENSE)
