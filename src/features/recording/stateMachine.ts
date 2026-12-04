/**
 * Recording state machine (Part 8). Pure and side-effect free so it can be
 * unit-tested; the audio/camera adapters subscribe and perform effects.
 *
 * idle → preparing → recording ⇄ paused → finalizing → saved
 *  any active state → error ; error/saved → idle (reset)
 * An interruption (call, audio-focus loss, headphones unplugged) auto-pauses
 * so the partial take is preserved rather than lost.
 */
export type RecState = 'idle' | 'preparing' | 'recording' | 'paused' | 'finalizing' | 'saved' | 'error';

export type RecEvent =
  | { type: 'PREPARE' }
  | { type: 'READY'; at: number }
  | { type: 'PAUSE'; at: number }
  | { type: 'INTERRUPTED'; at: number; reason: string }
  | { type: 'RESUME'; at: number }
  | { type: 'STOP'; at: number }
  | { type: 'SAVED'; uri: string }
  | { type: 'FAIL'; message: string }
  | { type: 'RESET' };

export type RecContext = {
  state: RecState;
  /** Accumulated recorded ms, excluding paused spans. */
  elapsedMs: number;
  segmentStartedAt: number | null;
  /** Each resumed span is its own segment file so a crash loses at most one segment. */
  segments: number;
  uri: string | null;
  error: string | null;
  lastInterruption: string | null;
};

export const initialRec: RecContext = { state: 'idle', elapsedMs: 0, segmentStartedAt: null, segments: 0, uri: null, error: null, lastInterruption: null };

const ACTIVE: RecState[] = ['preparing', 'recording', 'paused', 'finalizing'];

export function recReducer(ctx: RecContext, ev: RecEvent): RecContext {
  if (ev.type === 'FAIL' && ACTIVE.includes(ctx.state)) {
    return { ...closeSegment(ctx, null), state: 'error', error: ev.message };
  }
  if (ev.type === 'RESET' && (ctx.state === 'saved' || ctx.state === 'error' || ctx.state === 'idle')) return initialRec;

  switch (ctx.state) {
    case 'idle':
      if (ev.type === 'PREPARE') return { ...initialRec, state: 'preparing' };
      break;
    case 'preparing':
      if (ev.type === 'READY') return { ...ctx, state: 'recording', segmentStartedAt: ev.at, segments: 1 };
      break;
    case 'recording':
      if (ev.type === 'PAUSE') return { ...closeSegment(ctx, ev.at), state: 'paused' };
      if (ev.type === 'INTERRUPTED') return { ...closeSegment(ctx, ev.at), state: 'paused', lastInterruption: ev.reason };
      if (ev.type === 'STOP') return { ...closeSegment(ctx, ev.at), state: 'finalizing' };
      break;
    case 'paused':
      if (ev.type === 'RESUME') return { ...ctx, state: 'recording', segmentStartedAt: ev.at, segments: ctx.segments + 1, lastInterruption: null };
      if (ev.type === 'STOP') return { ...ctx, state: 'finalizing' };
      break;
    case 'finalizing':
      if (ev.type === 'SAVED') return { ...ctx, state: 'saved', uri: ev.uri };
      break;
  }
  return ctx; // invalid transitions are ignored, never throw mid-performance
}

function closeSegment(ctx: RecContext, at: number | null): RecContext {
  if (ctx.segmentStartedAt == null || at == null) return { ...ctx, segmentStartedAt: null };
  return { ...ctx, elapsedMs: ctx.elapsedMs + Math.max(0, at - ctx.segmentStartedAt), segmentStartedAt: null };
}

export function liveElapsed(ctx: RecContext, now: number) {
  return ctx.elapsedMs + (ctx.segmentStartedAt != null ? Math.max(0, now - ctx.segmentStartedAt) : 0);
}
