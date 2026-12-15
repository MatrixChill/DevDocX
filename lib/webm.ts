/**
 * Minimal WebM/Matroska metadata reader.
 *
 * MediaRecorder writes an EBML segment; Chromium refuses to load some `blob:`
 * URLs into a `<video>`, so validating an export through a video element can
 * fail even when the file is well formed. This parser reads the EBML header,
 * Info (duration) and Tracks (pixel dimensions) directly.
 */

export type WebmMetadata = {
  width: number;
  height: number;
  duration: number;
  durationKnown: boolean;
};

const EBML = 0x1a45dfa3;
const SEGMENT = 0x18538067;
const INFO = 0x1549a966;
const TRACKS = 0x1654ae6b;
const TRACK_ENTRY = 0xae;
const VIDEO = 0xe0;
const TIMECODE_SCALE = 0x2ad7b1;
const DURATION = 0x4489;
const PIXEL_WIDTH = 0xb0;
const PIXEL_HEIGHT = 0xba;

type ElementId = { id: number; length: number };
type ElementSize = { value: number | null; length: number };

function readId(view: DataView, offset: number): ElementId | null {
  if (offset >= view.byteLength) return null;
  const first = view.getUint8(offset);
  let length = 1;
  let mask = 0x80;
  while (length <= 4 && (first & mask) === 0) {
    length += 1;
    mask >>= 1;
  }
  if (length > 4 || offset + length > view.byteLength) return null;
  let id = 0;
  for (let index = 0; index < length; index += 1) id = id * 256 + view.getUint8(offset + index);
  return { id, length };
}

function readSize(view: DataView, offset: number): ElementSize | null {
  if (offset >= view.byteLength) return null;
  const first = view.getUint8(offset);
  let length = 1;
  let mask = 0x80;
  while (length <= 8 && (first & mask) === 0) {
    length += 1;
    mask >>= 1;
  }
  if (length > 8 || offset + length > view.byteLength) return null;
  let value = first & (mask - 1);
  let allOnes = value === mask - 1;
  for (let index = 1; index < length; index += 1) {
    const byte = view.getUint8(offset + index);
    value = value * 256 + byte;
    if (byte !== 0xff) allOnes = false;
  }
  return { value: allOnes ? null : value, length };
}

function readUint(view: DataView, offset: number, length: number) {
  let value = 0;
  for (let index = 0; index < length; index += 1) value = value * 256 + view.getUint8(offset + index);
  return value;
}

function readFloat(view: DataView, offset: number, length: number) {
  if (length === 4) return view.getFloat32(offset, false);
  if (length === 8) return view.getFloat64(offset, false);
  return 0;
}

type State = WebmMetadata & { timecodeScale: number };

function walk(view: DataView, start: number, end: number, state: State, depth: number) {
  let offset = start;
  while (offset < end) {
    const id = readId(view, offset);
    if (!id) return;
    const size = readSize(view, offset + id.length);
    if (!size) return;
    const dataStart = offset + id.length + size.length;
    if (dataStart > end) return;
    const dataEnd = size.value === null ? end : Math.min(end, dataStart + size.value);
    if (dataEnd <= offset) return;

    switch (id.id) {
      case SEGMENT:
      case INFO:
      case TRACKS:
      case TRACK_ENTRY:
      case VIDEO:
        if (depth < 8) walk(view, dataStart, dataEnd, state, depth + 1);
        break;
      case TIMECODE_SCALE:
        state.timecodeScale = readUint(view, dataStart, dataEnd - dataStart);
        break;
      case DURATION:
        state.duration = readFloat(view, dataStart, dataEnd - dataStart);
        break;
      case PIXEL_WIDTH:
        state.width = readUint(view, dataStart, dataEnd - dataStart);
        break;
      case PIXEL_HEIGHT:
        state.height = readUint(view, dataStart, dataEnd - dataStart);
        break;
      default:
        break;
    }

    if (size.value === null) return;
    offset = dataEnd;
  }
}

/** Returns null when the file has no complete EBML header or no video track. */
export function parseWebmMetadata(buffer: ArrayBuffer): WebmMetadata | null {
  if (buffer.byteLength < 16) return null;
  const view = new DataView(buffer);
  const header = readId(view, 0);
  if (!header || header.id !== EBML) return null;
  const state: State = {
    width: 0,
    height: 0,
    duration: 0,
    durationKnown: false,
    timecodeScale: 1_000_000,
  };
  walk(view, 0, view.byteLength, state, 0);
  if (state.width <= 0 || state.height <= 0) return null;
  const seconds = state.duration > 0 ? (state.duration * state.timecodeScale) / 1_000_000_000 : 0;
  return {
    width: state.width,
    height: state.height,
    duration: Number.isFinite(seconds) ? seconds : 0,
    durationKnown: Number.isFinite(seconds) && seconds > 0.05,
  };
}
