# Hero arm trace: design

Approved by the owner on 2026-12-04.

## Intent

A trace over the hero statue's arms that points at what the app does: it tracks the arms to score the technique. The owner drew it on a screenshot as a line through the fist, the elbow, the shoulders and the chest, and asked for a white line like cosmic light, with the joints as small stars.

## Approaches

Three were shown in the visual companion, animated over the real hero statue:

- **A · Thread of light:** a continuous 2px line with light pulses running from the hand to the other arm.
- **B · Cosmic dust:** the line made of the statue's own squares, with matter flowing along the arm and loose motes.
- **C · Constellation:** fine dots that draw themselves joint by joint, as if the tracking were finding the body, and the elbow angle as a dotted arc with its value.

The owner picked **C**: it reads most as measuring and scoring.

## Design

- **Joints,** in units of the hero light grid (`public/halftone/hero-torso.png`, 184×160): fist (41, 38), wrist (27, 60), elbow (13, 112), shoulder (60, 82), centre of the chest (98, 102), the other shoulder (149, 86), down the other arm (166, 148). They are joined in that order. They are mapped with the same fit as the statue, so the trace follows it at every size, phone included.
- **Line:** 2px `ink` (#ededea) squares every 5px along the path, each on a 4px `ground` plate at 60%, so they read over the marble.
- **Joints:** stars made of squares. A core of 4–5px with pixel arms that come and go as it twinkles (1–3 per side, at 95 / 60 / 30%), on a small `ground` plate at 70%.
- **Elbow:** a dotted arc of 2px `#bdbdb8` squares at a radius of 34px, between the forearm and the upper arm. Its label is the angle in the `data` style (DM Mono 400 14px, the design system's style for angles; the prototype used 12px), `#bdbdb8`, on a `ground` plate at 75%. The value is computed from the joints (42°), never typed.
- **Motion:** a 7s loop. It draws from the fist to the other arm in 2.6s, with a 4px head; joints light up as the head passes them, and the arc appears once the shoulder is reached. It holds, then fades out over the last 1.4s.
- **Reduced motion:** drawn complete and still (the held state).
- **Layering:** drawn on the hero statue canvas after the front half of the dust ring, so it adds no canvas and no script.

## Constraints

- No glow, blur, halo or gradient. The light comes from `ink`, motion and twinkle, within the design system's greys.
- The label shows only the computed angle. No other numbers or copy.

## Left to the builder

- The pure helpers (path length, point at a distance, phase of the loop, angle at a joint) live in their own module, with tests.
- The design system logs the trace under "Changes for the landing page".
