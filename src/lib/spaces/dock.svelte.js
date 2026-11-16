// Live isn't a page section — it's a dock that rides along with every page, the way Twitter
// Spaces did on desktop: a right-hand sidebar on wide screens, a bottom sheet on phones.
// This is the one shared bit of state the masthead's live pill, the sidebar, the sheet and the
// now-playing pill all read and write.

export const dock = $state({
	/** The room you're in (or previewing), or null. */
	roomId: null,
	/** Whether the room is expanded — the sheet is up on mobile / the room fills the sidebar. */
	expanded: false
});

export function openRoom(id) {
	dock.roomId = id;
	dock.expanded = true;
}

/** Collapse the room but stay in it — it shrinks to the now-playing pill. */
export function minimizeRoom() {
	dock.expanded = false;
}

export function leaveRoom() {
	dock.roomId = null;
	dock.expanded = false;
}
