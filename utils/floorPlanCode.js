// The "share code" is just the floor plan's JSON, safely base64-encoded so it
// can be copy-pasted as plain text (e.g. over chat/email) and decoded on any
// other device — no server or account involved.
export function encodeFloorPlanCode(data) {
    const json = JSON.stringify(data);
    return btoa(unescape(encodeURIComponent(json)));
}

export function decodeFloorPlanCode(code) {
    const json = decodeURIComponent(escape(atob(code.trim())));
    return JSON.parse(json);
}

// Suggests the next seat/room code like "S1", "S2", "R1" based on how many
// of that type already exist — editable afterward by the user.
export function nextSeatCode(seats, type) {
    const count = seats.filter((s) => s.type === type).length;
    return `${type === 'room' ? 'R' : 'S'}${count + 1}`;
}