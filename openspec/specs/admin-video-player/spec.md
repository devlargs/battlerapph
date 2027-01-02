# admin-video-player Specification

## Purpose

Defines the admin console's floating YouTube window: one window shared by every page that plays a video, which admins can move and resize, and whose size the console remembers.

## Requirements

### Requirement: One floating video window
Every admin page that plays a YouTube video in a floating window (the Battles list, the Add multiple battles window, New Uploads and the verse editor) SHALL use the same window: a header with the title and a close or hide button, and the video below it in a 16:9 frame. The window SHALL be draggable by its header and SHALL dock to the nearer left or right edge when let go, staying inside the screen.

#### Scenario: Same window on the Battles list and the verse editor
- **WHEN** an admin plays a battle from the Battles list and later opens a verse editor with a video
- **THEN** both windows have the same header, buttons, border and behaviour

#### Scenario: Same window on New Uploads
- **WHEN** an admin plays an upload from New Uploads
- **THEN** it plays in the same window, at the remembered size, as videos played from the Battles list

#### Scenario: Dragging docks to an edge
- **WHEN** an admin drags the window by its header and lets go on the left half of the screen
- **THEN** the window docks to the left edge at the height it was let go, kept inside the screen

### Requirement: Resizable video window
The window SHALL have a resize handle on its inner bottom corner (bottom-left when docked right, bottom-right when docked left). Dragging it SHALL change the window's width, with the height following so the video stays 16:9. The handle SHALL be reachable by keyboard and the arrow keys SHALL make the window smaller or larger. The width SHALL stay between 240 px and the smaller of 960 px and the screen width less the margins.

#### Scenario: Resizing with the pointer
- **WHEN** an admin drags the resize handle of a window docked right towards the left
- **THEN** the window grows wider and taller, stays docked right and the video keeps a 16:9 shape

#### Scenario: Resizing with the keyboard
- **WHEN** an admin focuses the resize handle and presses the right or up arrow
- **THEN** the window grows by one step; the left or down arrow shrinks it

#### Scenario: Size limits
- **WHEN** an admin drags the handle past the smallest or largest allowed width
- **THEN** the window stops at that limit

### Requirement: Remembered video window size
The console SHALL remember the last size the admin gave the window in the browser and SHALL open the window at that size on every page that shows it, including after a reload. Without a remembered size the window SHALL open at the default width. A remembered size larger than the current screen allows SHALL be shown at the largest allowed size without being forgotten.

#### Scenario: Size carries across pages
- **WHEN** an admin resizes the window on the Battles list and then opens a verse editor with a video
- **THEN** the verse editor's window opens at the size chosen on the Battles list

#### Scenario: Size survives a reload
- **WHEN** an admin resizes the window and reloads the console
- **THEN** the next window opens at that size
