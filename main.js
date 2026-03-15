// === Constants ===
// Background and foreground colors for the canvas rendering
const BACKGROUND = "#101010"
const FOREGROUND = "#50FF50"

// Set canvas dimensions
game.width = 600
game.height = 580
const ctx = game.getContext("2d")

/**
 * Clears the entire canvas by filling it with the background color.
 * Called at the start of each frame to reset the display.
 */
function clear() {
    ctx.fillStyle = BACKGROUND
    ctx.fillRect(0, 0, game.width, game.height)
}

/**
 * Draws a square point at the given screen coordinates.
 * @param {Object} param0 - The screen position with x and y properties.
 */
function point({x, y}) {
    const s = 20;
    ctx.fillStyle = FOREGROUND
    ctx.fillRect(x - s/2, y - s/2, s, s)
}

/**
 * Draws a line between two screen-space points.
 * @param {Object} p1 - The start point with x and y properties.
 * @param {Object} p2 - The end point with x and y properties.
 */
function line(p1, p2) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = FOREGROUND
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
}

/**
 * Converts normalized coordinates (-1 to 1) to screen pixel coordinates.
 * Maps x from [-1, 1] to [0, canvas.width] and y from [-1, 1] to [canvas.height, 0].
 * @param {Object} p - Normalized point with x and y properties.
 * @returns {Object} Screen-space point with x and y in pixels.
 */
function screen(p) {
    return {
        x: (p.x + 1)/2*game.width,
        y: (1 - (p.y + 1)/2)*game.height,
    }
}

/**
 * Projects a 3D point onto a 2D plane using perspective division.
 * @param {Object} param0 - A 3D point with x, y, and z properties.
 * @returns {Object} A 2D point with x and y after perspective projection.
 */
function project({x, y, z}) {
    return {
        x: x/z,
        y: y/z,
    }
}

/**
 * Translates a 3D point along the z-axis by a given offset.
 * @param {Object} param0 - A 3D point with x, y, and z properties.
 * @param {number} dz - The distance to translate along the z-axis.
 * @returns {Object} A new 3D point with the z value offset by dz.
 */
function translate_z({x, y, z}, dz) {
    return {x, y, z: z + dz};
}

/**
 * Rotates a 3D point around the y-axis (in the xz-plane) by a given angle.
 * @param {Object} param0 - A 3D point with x, y, and z properties.
 * @param {number} angle - The rotation angle in radians.
 * @returns {Object} A new 3D point rotated in the xz-plane.
 */
function rotate_xz({x, y, z}, angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return {
        x: x*c-z*s,
        y,
        z: x*s+z*c,
    };
}

// === State Variables ===
let dz = 1;            // Distance offset along z-axis (depth)
let angle = 0;         // Current rotation angle in radians
let rotationSpeed = Math.PI; // Rotation speed in radians per second

// === User Controls ===
// Arrow Up / W: increase rotation speed
// Arrow Down / S: decrease rotation speed (minimum 0)
document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp' || event.key === 'w') {
        rotationSpeed += 0.1;
    } else if (event.key === 'ArrowDown' || event.key === 's') {
        rotationSpeed = Math.max(0, rotationSpeed - 0.1);
    }
});

// Make canvas focusable so it can receive keyboard events
game.tabIndex = 0;
game.focus();

// === Cube Geometry ===
// 8 vertices of a cube centered at the origin with side length 0.5
const vs = [
    {x:  0.25, y:  0.25, z:  0.25},
    {x: -0.25, y:  0.25, z:  0.25},
    {x: -0.25, y: -0.25, z:  0.25},
    {x:  0.25, y: -0.25, z:  0.25},

    {x:  0.25, y:  0.25, z: -0.25},
    {x: -0.25, y:  0.25, z: -0.25},
    {x: -0.25, y: -0.25, z: -0.25},
    {x:  0.25, y: -0.25, z: -0.25},
]

// Face and edge definitions using vertex indices
const fs = [
    [0, 1, 2, 3],  // Front face
    [4, 5, 6, 7],  // Back face
    [0, 4],         // Connecting edges
    [1, 5],
    [2, 6],
    [3, 7],
]

let lastTime = null;

/**
 * Displays the current rotation speed as text on the canvas.
 * Provides real-time visual feedback to the user.
 */
function displayRotationSpeed() {
    ctx.fillStyle = FOREGROUND;
    ctx.font = "16px monospace";
    ctx.fillText(`Rotation Speed: ${rotationSpeed.toFixed(2)} rad/s`, 10, 25);
    ctx.fillText("W/↑: Speed Up | S/↓: Slow Down", 10, 50);
}

/**
 * Main animation loop. Updates the rotation angle based on elapsed time,
 * clears the canvas, draws the cube wireframe, and displays the rotation speed.
 * @param {number} timestamp - The current time provided by requestAnimationFrame.
 */
function frame(timestamp) {
    // Calculate delta time, capping at 100ms to prevent large jumps
    const dt = lastTime === null ? 0 : Math.min((timestamp - lastTime) / 1000, 0.1);
    lastTime = timestamp;

    // Update rotation angle based on speed and elapsed time
    angle += rotationSpeed * dt;

    clear()

    // Draw cube wireframe by iterating over faces and edges
    for (const f of fs) {
        for (let i = 0; i < f.length; ++i) {
            const a = vs[f[i]];
            const b = vs[f[(i+1)%f.length]];
            line(screen(project(translate_z(rotate_xz(a, angle), dz))),
                 screen(project(translate_z(rotate_xz(b, angle), dz))))
        }
    }

    // Show rotation speed overlay
    displayRotationSpeed();

    requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
