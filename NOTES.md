# Notes

## The 3 questions my screen answers
1. What is already late, and by how many days?
2. What is stuck, blocked or waiting with the client?
3. Which client and which person is carrying the most load?

## What I changed and why
- Moved up: Late, stuck and due-soon counts are now big numbers at the
  top, because the old screen only said "50 items" and the reader had
  to scan every row to find trouble.
- Sorted by trouble: Blocked and late work comes first, oldest first.
  Done work goes to the bottom. The old order hid urgent work in the
  middle of the list.
- Removed: Brand and Type as separate columns. They made the table
  wide and pushed the due date to the edge. They are now a small line
  under the title, so the information is still there.
- Added: Client load and busiest people, because a late count alone
  does not say where to act. Sunrise Foods has 4 late items and MK and
  PS carry the most late work.
- Added: Filters (All, Late, Stuck, Due soon, Done) that work on the
  real data, and due labels like "3d late" instead of only a date.
- States: ?demo=empty shows the empty state and ?demo=overloaded
  shows 5x data. Dark mode follows the system setting and the table
  scrolls sideways on a phone instead of breaking.

## What I noticed in the data
Some items look duplicated, for example the same title appears more
than once for the same client. I did not delete them because the
screen should show the data as it is, but the team should clean it.

## AI use
I used an AI assistant to help me plan the layout and write parts of
the code. I ran every change myself, tested the filters and the
empty and overloaded states, and fixed the errors that came up.