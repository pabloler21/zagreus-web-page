# Button

Buttons for every action in the app and on the landing page, set in uppercase mono.

**Use**
- `ic-btn--primary` (`ink` fill, `on-ink` text): the one main action of a screen or section. One per view.
- `ic-btn--secondary` (`line-strong` outline): the alternative next to a primary ("Ver en GitHub" next to "Descargar APK").
- `ic-btn--ghost`: cancel and dismiss.
- `ic-btn--soon`: a store that is not live yet. A dashed outline plus the words "· próximamente". It is a note, not a disabled button: render it as a non-interactive element with `role="note"`.
- Add `ic-btn--lg` in the app for the bottom action: `button-lg` tall, full width.

**The consumer provides** the label (verb first, 1–3 words), an optional leading icon (Tabler outline, 18px) and the element (`<button>` for actions, `<a>` for links).

**Don't** put two primaries in one view or shrink below `tap-min` (48px).
