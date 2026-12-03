# PoseOverlay

The replay frame: the user's video with the MediaPipe skeleton drawn on top, the flagged limb thicker and with square joints.

**Use** in the replay screen and as the report thumbnail. Bones are `overlay-bone` at 3px with round joints; the flagged segment is `overlay-bone` at 7px with square joints, and a dashed `overlay-bone` line shows the reference the angle is measured against. The HUD chip naming the flagged joint is inverted (`overlay-bone` fill). HUD chips sit on `overlay-scrim` so they read over any footage. The scrubber at the bottom shows the position in the set. The dot field in the previews stands in for the video.

**The consumer provides** the video, keypoints with timestamps per frame, the flagged segment and the current rep.

**Don't** draw all 33 landmarks: draw only the joints that the exercise's rules use, plus the torso and legs for context.
