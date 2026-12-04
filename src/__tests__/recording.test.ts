/// <reference types="jest" />
import { initialRec, liveElapsed, recReducer, RecContext, RecEvent } from '@/features/recording/stateMachine';

const run = (events: RecEvent[], from: RecContext = initialRec) => events.reduce(recReducer, from);

describe('recording state machine', () => {
  it('walks the happy path idle → saved', () => {
    const s = run([{ type: 'PREPARE' }, { type: 'READY', at: 0 }, { type: 'STOP', at: 5000 }, { type: 'SAVED', uri: 'file:///take.m4a' }]);
    expect(s.state).toBe('saved');
    expect(s.elapsedMs).toBe(5000);
    expect(s.uri).toBe('file:///take.m4a');
  });

  it('excludes paused time and counts segments', () => {
    const s = run([{ type: 'PREPARE' }, { type: 'READY', at: 0 }, { type: 'PAUSE', at: 1000 }, { type: 'RESUME', at: 9000 }, { type: 'STOP', at: 10000 }]);
    expect(s.state).toBe('finalizing');
    expect(s.elapsedMs).toBe(2000);
    expect(s.segments).toBe(2);
  });

  it('auto-pauses on interruption, keeping the partial take', () => {
    const s = run([{ type: 'PREPARE' }, { type: 'READY', at: 0 }, { type: 'INTERRUPTED', at: 3000, reason: 'phone-call' }]);
    expect(s.state).toBe('paused');
    expect(s.elapsedMs).toBe(3000);
    expect(s.lastInterruption).toBe('phone-call');
  });

  it('moves to error from any active state and keeps elapsed', () => {
    const s = run([{ type: 'PREPARE' }, { type: 'READY', at: 0 }, { type: 'FAIL', message: 'disk full' }]);
    expect(s.state).toBe('error');
    expect(s.error).toBe('disk full');
  });

  it('ignores invalid transitions instead of throwing', () => {
    expect(run([{ type: 'STOP', at: 1 }]).state).toBe('idle');
    expect(run([{ type: 'PREPARE' }, { type: 'SAVED', uri: 'x' }]).state).toBe('preparing');
    expect(run([{ type: 'FAIL', message: 'x' }]).state).toBe('idle');
  });

  it('only resets from terminal states', () => {
    const rec = run([{ type: 'PREPARE' }, { type: 'READY', at: 0 }, { type: 'RESET' }]);
    expect(rec.state).toBe('recording');
    const saved = run([{ type: 'PREPARE' }, { type: 'READY', at: 0 }, { type: 'STOP', at: 1 }, { type: 'SAVED', uri: 'u' }, { type: 'RESET' }]);
    expect(saved).toEqual(initialRec);
  });

  it('computes live elapsed while recording', () => {
    const s = run([{ type: 'PREPARE' }, { type: 'READY', at: 1000 }]);
    expect(liveElapsed(s, 4500)).toBe(3500);
  });
});
