# FlagCard

One detected technique error: what went wrong, on which reps, by how much, and what to do.

**Use**
- Filled (`signal` with `on-signal` text, an inverted block): the most important error of the series. At most one filled card per screen.
- `ic-flag--quiet` (`surface` with a `line` border, underlined reps line): every other error, listed under it.

The reps line is mono ("REPS 07 · 09 · Δ 18°"). The title is the error in plain words ("El codo se adelanta", never `codo_adelantado`). The body is the recommendation, written by the rules or by the LLM coach, and must cite reps that exist.

**The consumer provides** the error title, the rep numbers, an optional measured delta and the recommendation text.

**Don't** say "peligro", "lesión" or promise to prevent injuries.
