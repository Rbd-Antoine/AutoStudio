// Offline check of the render prompt (src/lib/carPrompts.ts): the car must end up parked square in
// the dealer's room, seen from the photo's own camera. Until 2026-12-14 the prompt asked both to
// keep IMAGE 1's angle and to match IMAGE 2's perspective, and the model pasted the room
// frontally behind a car seen in three-quarter view (walls and floor joints askew to the car).
//   npm run check:prompts
import assert from 'node:assert/strict'
import { buildBackgroundSwapPrompt } from '../src/lib/carPrompts'

const p = buildBackgroundSwapPrompt()

// The contradiction is gone: IMAGE 2 no longer dictates the perspective.
assert.ok(!/Match the lighting and perspective of IMAGE 2/i.test(p), 'IMAGE 2 must not set the perspective')
// IMAGE 2 is the place, not a framing to copy.
assert.match(p, /IMAGE 2 shows the PLACE/i)
// The place is rebuilt from IMAGE 1's camera, horizon included.
assert.match(p, /camera (position|height)[^.]*IMAGE 1/i)
assert.match(p, /horizon/i)
// The car is parked square to a main wall or the glass front.
assert.match(p, /parallel\s+or\s+perpendicular/i)
// Floor and wall lines run to the same vanishing points as the car's own lines.
assert.match(p, /vanishing\s+point/i)
// A car seen in three-quarter view needs the room turned with it: the reference backgrounds are
// head-on photos, and the first trials (2026-12-14) kept them head-on behind a car at 35°.
assert.match(p, /two-point\s+perspective/i)
assert.match(p, /three-quarter/i)
// Wheels on the floor, a contact shadow under each.
assert.match(p, /every wheel|all four wheels|each wheel/i)
// The vehicle rules are kept.
assert.match(p, /pixel-identical/i)
assert.match(p, /never invent or alter text/i)
// The model recognised a coupé in a trial and put its maker's emblem on a bonnet that had none.
assert.match(p, /Never\s+add\s+a\s+badge,\s+emblem,\s+logo/i)
// The dealer's own request still reaches the model.
assert.match(buildBackgroundSwapPrompt('fond plus clair'), /"fond plus clair"/)

console.log('OK : consigne de rendu (perspective, voiture intacte, demande du client)')
