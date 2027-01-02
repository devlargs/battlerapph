# Design

## Timing

Only a line's start time is stored. A line is taken to last until the next line starts, but no longer than 0.1 seconds per character, so a pause or cheering after a bar does not stretch it. A rhyme starts at its share of the line's characters. Real word times can replace this estimate later without changing the look.

## Following the video

The player reports its position every 250 ms, and the lyrics already redraw then. On each report, every rhyme due by now or before the next report is marked, with a CSS transition delay for the time left. This is smooth without a second clock, and it follows pausing, seeking and playback speed, because nothing is scheduled further than one report ahead. While paused nothing is scheduled.

## Look

The fill is the rhyme's own colour as a background that grows from 0 to 100% width, with the page background as the text colour. The rhyme colours are already readable as text on that background, so the inverse is too, in both themes. Lines already said are filled by CSS alone, without animation, so jumping ahead does not animate hundreds of lines. With reduced motion the fill appears at once.
