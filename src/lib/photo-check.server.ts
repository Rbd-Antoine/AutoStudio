import sharp from 'sharp'
import { generateJson } from './gemini'
import type { CarRecede } from './background-reference.server'

// A photo with no vehicle in it (a document, a screenshot, a picture of the showroom only) used to
// be charged a credit, then rendered into nonsense. A small, cheap reading by the text model
// (well under a thousandth of a euro, a couple of seconds) now refuses it before any credit is
// taken. It only ever refuses on a clear "no vehicle": a failed, slow or unsure reading lets the
// render go ahead as before — this check must never stand between a dealer and a real car photo.
//
// The same reading says on which side of the picture the car's nearer end (front or back) is
// (2026-12-14): its length runs off the other way, and a showroom is then sent at that angle
// (background-reference.server.ts), so the car ends up square to its walls. Asked as the direction
// itself, a sedan facing right was read the wrong way; what is seen is read reliably. An unanswered
// or odd side keeps the head-on room, as before.

const SCHEMA = {
  type: 'OBJECT',
  properties: {
    vehicle_present: { type: 'BOOLEAN' },
    is_photograph: { type: 'BOOLEAN' },
    near_end_side: { type: 'STRING', enum: ['left', 'right', 'none'] },
  },
  required: ['vehicle_present', 'is_photograph'],
}

const PROMPT = `You check a picture uploaded to a tool that replaces the background behind a vehicle.
Answer in JSON:
- vehicle_present: true if at least one road vehicle (car, SUV, van, pickup, truck, motorcycle)
  is clearly visible as a main subject, even partly; false only if there is clearly none.
- is_photograph: true for a real photograph, false for a drawing, a document or a screenshot of text.
- near_end_side: the main vehicle is usually seen in three-quarter view: one of its ends (its
  front or its back) is nearer the camera and looks bigger than the other. On which side of the
  picture is that nearer end: "left" or "right"? "none" when the vehicle is seen straight from the
  front, the back or the side (no end clearly nearer), or when there is no vehicle.`

/** The nearer end on one side: the car's length runs off towards the other. */
const RECEDE_FROM_NEAR_END: Record<string, CarRecede> = { left: 'right', right: 'left', none: 'none' }

/** Downscaled before sending: the question needs no detail, and a smaller image answers faster. */
const CHECK_SIDE = 768
const CHECK_TIMEOUT_MS = 8_000

export type PhotoCheck =
  | { ok: true; checked: boolean; recede: CarRecede | null }
  | { ok: false; reason: 'no_vehicle'; message: string }

export const NO_VEHICLE_MESSAGE =
  "Aucun véhicule n'a été reconnu sur cette photo : aucun crédit n'a été consommé. Importez une photo où la voiture est bien visible."

/** Whether the photo may be rendered. `checked: false` = the reading did not answer (allowed). */
export async function checkVehiclePhoto(apiKey: string, base64: string): Promise<PhotoCheck> {
  let small: Buffer
  try {
    small = await sharp(Buffer.from(base64, 'base64'))
      .rotate()
      .resize({ width: CHECK_SIDE, height: CHECK_SIDE, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer()
  } catch {
    return { ok: true, checked: false, recede: null } // HEIC on a sharp build without it: not readable here
  }

  const answer = await generateJson(
    apiKey,
    [{ text: PROMPT }, { inline_data: { mime_type: 'image/jpeg', data: small.toString('base64') } }],
    SCHEMA,
    { timeoutMs: CHECK_TIMEOUT_MS },
  ) as { vehicle_present?: unknown; is_photograph?: unknown; near_end_side?: unknown } | null

  if (!answer || typeof answer.vehicle_present !== 'boolean') return { ok: true, checked: false, recede: null }
  if (answer.vehicle_present === false) return { ok: false, reason: 'no_vehicle', message: NO_VEHICLE_MESSAGE }
  return { ok: true, checked: true, recede: RECEDE_FROM_NEAR_END[String(answer.near_end_side)] ?? null }
}
