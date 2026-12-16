# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Beginners learning the saxophone (alto in E♭ or tenor in B♭) on their own, in Spanish (Rioplatense voice: "tocá", "elegí"). [inferred] Mostly adults or teenagers practising at home with the instrument in their hands, a laptop or phone propped on a music stand or table nearby, glancing between the screen and the horn. [inferred] Many do not read music yet and know notes as Do, Re, Mi, not C, D, E.

## Product Purpose

A guided, step-by-step way to go from assembling the sax to playing first songs: see which keys to press for every written note on an animated 3D saxophone, hear the real pitch for the chosen sax, read the note on a staff, then play songs ordered by difficulty, and import one's own sheet music. Success is a learner who can find a fingering in seconds and play a first melody on day one.

## Positioning

Fingerings taught with Spanish solfège names on a 3D horn that presses its own keys, paired with a staff and a hands panel that says which finger does what; songs are ordered easiest first and transposed for the learner's own sax.

## Operating Context

Practice sessions at home, instrument in hand, eyes moving between screen and sax; short daily routines (long tones, a scale, a song). Keyboard arrows step semitones; space plays and pauses songs. Imported scores live in the browser (localStorage).

## Capabilities and Constraints

- Routes: `/` (Empezá por acá: first-day path and basics), `/notas` (note explorer, staff, hands, quiz), `/canciones` and `/canciones/[id]` (library songs by level with playback, tempo, count-in, loop, step mode), `/populares` (famous AR/US sax songs, metadata only), `/importar` (text notes, MusicXML, photo/PDF via API).
- Next.js 16, React 19, three.js via @react-three/fiber; Noto Music glyphs for notation; API in `api/` is out of scope for visual work.
- Written pitch is always shown; sound uses concert pitch for the selected sax.
- No accounts, no backend storage for the web client.

## Brand Commitments

Name "Saxofón Paso a Paso". Spanish UI in Rioplatense voice. No other binding visual commitments. [inferred]

## Evidence on Hand

Real lesson content in `web/src/app/page.tsx`, song library in `web/src/lib/songs.ts`, popular songs in `web/src/lib/popular.ts`. No photography, testimonials, or user numbers exist; none may be invented.

## Product Principles

1. The learner's next action is always obvious: one note, one song, one step at a time. [inferred]
2. The instrument is the teacher: the 3D sax, staff and hands panel agree with each other at every moment. [inferred]
3. Plain Spanish over jargon; every musical term is explained where it first appears. [inferred]
4. Readable from a music stand: large note names, high contrast, nothing that competes with the fingering. [inferred]

## Accessibility & Inclusion

WCAG AA contrast, visible focus, keyboard control of notes and playback, `prefers-reduced-motion` respected, works on phones.
