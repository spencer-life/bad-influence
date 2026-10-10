# Emil design review and craft improvements

Review date: 2026-10-10. Baseline: `5baa762d3cf758ce5943a076d1a2ad6328a25f7a`.
The fourteen existing project-local Emil skills were inspected at upstream
`e8a175de22ae1e49370fc144c1f3bb9aeedf988d`; their source, license and invocation
constraints remain intact. No global skills, framework or dependency was added.

## Findings and implementation

| Before | After | Why |
| --- | --- | --- |
| `public/app.js` takes the first UTF-16 unit for avatar initials | `public/initials.js` takes the first grapheme; older engines fall back to a whole code point | Valid emoji and combining-mark names retain readable decorative initials. Unit and rendered tests cover emoji, ZWJ, CJK, Arabic and accented text. |
| Eight-player final standings clip the Points column at 320px | Player names wrap; caption wraps; row headings retain a gap from numeric columns | All names and scores remain visible with the legal 18-unit name limit and scores from −650 to 850. |
| Hover styles apply on every input device | Existing hover rules require hover capability and a fine pointer; disabled controls are excluded | Touch taps do not inherit pointer-hover styling. Real-phone feel still needs hardware confirmation. |
| Primary buttons lack press feedback; choice movement overlaps the transform GSAP owns | Enabled pointer presses use a subtle 0.97 scale or independent 1px translate, 100ms press / 60ms release, using the shared strong ease-out | Feedback is immediate and interruptible. Keyboard focus and reduced-motion presses remain stationary. Utility buttons and stakes receive color feedback. |
| Reduced motion removes all CSS feedback | Movement and animation stay disabled; short color/border feedback remains | Selection and acknowledgement remain legible without vestibular movement. Live GSAP cancellation is preserved. |
| Header and fixed toast omit their respective safe-area insets | Top header and bottom toast spacing include platform safe-area values | Controls/messages stay clear of cutouts without altering scroll behavior or disabling zoom. |
| Native history disclosure lacks the project's explicit focus ring | An inset, contrasting outline appears on keyboard focus | The ring survives the card's clipping and preserves native Enter/Space disclosure behavior. |

The shell cache advances to v13 and includes the initials helper. The offline
preview includes the same helper. No synthetic fixture, data toggle or test room
is part of the application build.

## Motion opportunity gate and verdict

Primary press feedback passes: occasional action, acknowledgement purpose,
100ms press and 60ms release, no moving game data. Existing 30–50ms choice/row
staggers, 290ms question travel, published-result masks and finite devil poses
already serve the approved party-game identity and remain unchanged.

Rejected: animated countdown digits (functional data); history expansion motion
(reading/keyboard interaction); repeated mascot idle loops (distraction); extra
toast choreography (no established benefit); new gesture/spring or glass-surface
systems (no product need). Mascot descent easing is intentional physicality,
not a sluggish control entrance. No frame-rate defect was claimed without data.

Motion review verdict: approve the focused control feedback after pointer,
keyboard, reduced-motion and existing interruption checks. No broad redesign.

## Skill applicability

| Skill | Application |
| --- | --- |
| `emil-design-eng` | Broad craft review, hierarchy, controls, restraint and Before/After findings. |
| `apple-design` | Immediate feedback, agency, type hierarchy and interruption principles; no Apple visual reskin or new gestures. |
| `find-animation-opportunities` | Purpose/frequency gate; selected primary press feedback and rejected decorative additions. |
| `mobile-native` | Hover capability, touch feedback, safe areas, native controls and hardware limits. |
| `break-ui` | Dev-only isolated snapshots through the real render boundary: eight legal Unicode/long names, one-player lobby, empty history, extreme legal scores, final history; 320px and 200% zoom. |
| `improve-animations` | Read-only inventory and parallel area audits, vetted findings and ordered implementation plan. |
| `review-animations` | Explicitly requested existing/final-motion review; exact standards and accepted deliberate exceptions. |
| `animate` | Purposeful press feedback only, adapted to existing CSS/GSAP ownership. |
| `animation-vocabulary` | Inspected; no naming question needed a separate invocation. |
| `prototype` | Skipped implementation: no selected component-direction exploration; current identity is approved. |
| `pick-ui-library` | Skipped: no library gap; native controls and GSAP already fit. |
| `ask-sonner` | Skipped: no React or Sonner. |
| `animate-expo` | Skipped: browser app, no Expo/React Native. |
| `write-swift` | Skipped: no Swift code or native-platform migration. |

## Validation and limits

Local CI passes repository checks, syntax/build and 75 application tests (including
two Unicode-initial regression tests). Durable runtime restart checks pass for
classic and batch rooms, persisted choices/retries, deadlines, alarms and paused
reveals. The independent-player browser suite passes complete batch gameplay,
exact scoring, privacy, reload recovery, keyboard, narrow layouts, display mode,
console/error checks and final history. Timed motion verification covers expiry,
interruption cleanup and reduced-motion preferences.

Focused rendered checks pass complete ZWJ initials, eight-player 320px scores,
200% desktop zoom, one-player/empty-history states, native disclosure keyboard
focus and opening, pointer press feedback and stationary reduced-motion presses.
The bundled offline demo enters playable answering without page errors.

Physical phones, installed-mode cutouts/keyboards, physical screen readers,
TV-distance legibility, human sound quality and human fun remain unverified.
These are hardware/playtesting limits, not claims of automated coverage. The
existing UTF-16-based 18-unit name limit is preserved consistently on client and
server; changing that input contract is not required to repair avatar rendering.

Browser API references: [Intl.Segmenter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter)
and [hover capability](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/hover).
