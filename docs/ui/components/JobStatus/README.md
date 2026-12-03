# JobStatus

The steps between "subir" and "ver el reporte": done steps with a filled dot, the current one with a thick ring, a failure with a square and a warning icon.

**Use** on the processing screen. Done steps are `ink` with a filled dot, the active step has a thick `signal` ring and a live value in mono, pending steps are `ink-muted` with a thin ring. A failed step gets a square `alert` marker and a warning icon, says what happened in plain words and is followed by a sentence saying what to do and one secondary button.

**The consumer provides** the steps, their state and an optional mono value (size, landmarks found, current rep).

**Don't** show raw exceptions or job ids.
