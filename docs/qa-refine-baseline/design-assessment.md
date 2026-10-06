# Baseline visual assessment

Reviewed the browser suite's captured desktop and mobile screens at 1440px, 1024px, 768px, 390px, and 320px. This is an independent visual pass; the browser suite result is in [browser-game.md](browser-game.md).

## Refinements supported by the captures

1. **Give the timed setup controls enough room at 1024px.** In [home-timed-1024.png](screenshots/home-timed-1024.png), the three selects are forced into narrow columns: “After hours” and “60 sec / question” are visibly cut off, and the wrapped “Answering pace” label starts higher than its select. The explanatory copy is also squeezed under the row. A two-column controls layout with pace on its own full-width row would restore readable values and aligned labels.

2. **Shorten the tablet introduction before the entry form.** In [home-tablet.png](screenshots/home-tablet.png), at 768×900 the name field begins below the first viewport because the header and full hero occupy most of the page. The two-column desktop layout has already collapsed, but the hero remains at near desktop scale. A modest tablet-specific reduction in hero spacing/type or a more compact introductory block would bring the first form field into view sooner.

3. **Reduce the reveal headline just enough to compose in two lines.** [exposure-paused-desktop.png](screenshots/exposure-paused-desktop.png) shows “WHO’S ABOUT TO BE EXPOSED?” in three very large lines. The red reveal card and mascot read clearly, but the headline consumes most of the card and pushes supporting question context toward its lower edge. Slightly smaller type should retain the theatrical emphasis while restoring a clearer hierarchy between headline and question.

## Choices that read well and should be retained

- The paper background, warm bordered panels, Georgia hero typography, and restrained red accents form a coherent identity in [home-wide.png](screenshots/home-wide.png). The large split-color homepage headline establishes the tone without obscuring the form on wide screens.
- At 390px and 320px, the introduction and setup card become a clear single-column flow. The answer cards, primary action, and phase tracker remain legible with no horizontal overflow in [home-390px.png](screenshots/home-390px.png), [home-320px.png](screenshots/home-320px.png), and [phase-tracker-320px.png](screenshots/phase-tracker-320px.png). The two-line CTA at 320px is a reasonable narrow-screen wrap.
- The final score table adapts cleanly to mobile, with all columns and all five review prompts visible in [final-history-390px.png](screenshots/final-history-390px.png). The devil illustration and short supporting line balance the large result headline without competing with the standings.
