# RepBars

A bar per rep, height proportional to the rep's score, with flagged reps in `signal` and a diamond marker above.

**Use** on the report screen under the score, and in the landing page's phone mockup. Neutral bars are `rep-neutral`; flagged bars are `signal` (far lighter on night, far darker on marble) and always carry the marker. The axis repeats the rep numbers in mono; flagged numbers turn `signal` and medium weight. `is-selected` outlines the rep being replayed.

**The consumer provides** the list of reps (score 0–10 → `--h` as a percentage) and which are flagged. Tapping a bar opens that rep in the replay.

**Don't** add a y-axis, gridlines or a legend: the score sits above and the flags are in the cards below.
