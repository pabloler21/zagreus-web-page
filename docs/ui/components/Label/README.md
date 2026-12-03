# Label

Uppercase mono labels and small tags for series numbers, camera views, counts and metadata.

**Use**
- `ic-label`: a bare label in `ink-muted` ("№ 02 · CURL", section numbers, field names).
- `ic-tag`: a chip on `surface-raised`. `ic-tag--signal` (`signal` on `signal-soft`) for counts of flagged errors only. `ic-tag--invert` for the rep count on the report. `ic-tag--alert` for an app failure, always with an icon.

**The consumer provides** the text (short, capitalised by CSS) and an optional icon.

**Don't** use a tag as a button or set long sentences in mono.
