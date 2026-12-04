# Carving on phones: design

Approved by the owner on 2026-12-04. It replaces the phone layout of the carving in [the landing look's design](2026-12-03-landing-look-design.md) (the sticky band at the top, about 38% tall, with the strike counter).

## Intent

On phones the carving read badly: a flat black band that was not the page's background, and a strike counter that should not show. On desktop the owner likes it as it is, so desktop does not change.

## Approaches

Three were shown in the visual companion, each in a 393px phone with the real stages and copy:

- **A · Ghost behind:** the figure fills the screen behind the text and carves itself as you scroll, in the cloud greys so the text stays readable.
- **B · Top, over the cosmos:** the current band, without the box or the counter. The cosmos shows through it, and text dissolves into squares as it passes under.
- **C · Between sections:** no fixed figure. It appears three times between sections and moves one stage each time, finishing before Descargá.

The owner picked **A**.

## Design (under 720px wide)

- **Place:** the carving stage is the whole screen, sticky behind the sections like the cosmos. The figure is centred on screen, with the desktop fit (90% of the height, at most 92% of the width).
- **Gone:** the strike counter, the black background and the border. The sections get back their normal spacing, without the band's gap at the top, and anchors land without an offset.
- **Colour:** the figure, the cutting edge and the chips use only the cloud greys, `#222221` → `#383836`. The brightest keeps `ink-muted` text at 4.5:1 or more; a test checks it.
- **Progress:** unchanged. It carves over the whole page and is done a little before the end. With reduced motion it follows the scroll without easing and without chips.
- **Taps:** they go to the content; the stage takes no pointer events.

## Calls made while building

- The figure is centred vertically only on phones; desktop keeps the bottom-aligned fit.
