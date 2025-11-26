import { BehaviorSubject, Subject } from 'rxjs';
import { Chess } from 'chess.js';

// A small reactive wrapper around chess.js

export type MoveRequest = { from: string; to: string };
export type MoveResult = { ok: boolean; move?: any; error?: any };

const game = new Chess();

export const fen$ = new BehaviorSubject<string>(game.fen());
export const ascii$ = new BehaviorSubject<string>(game.ascii());

// requests to move
export const moveRequest$ = new Subject<MoveRequest>();
// results of attempted moves
export const moveResult$ = new Subject<MoveResult>();

export const isLegalMove = (from: string, to: string) => {
  try {
    const c = new Chess(game.fen());
    const m = c.move({ from, to });
    return !!m;
  } catch (err) {
    return false;
  }
};
moveRequest$.subscribe((req: MoveRequest) => {
  try {
    const m = game.move({ from: req.from, to: req.to });
    if (m) {
      fen$.next(game.fen());
      ascii$.next(game.ascii());
      moveResult$.next({ ok: true, move: m });
    } else {
      moveResult$.next({ ok: false });
    }
  } catch (err) {
    moveResult$.next({ ok: false, error: err });
  }
});

export default {
  fen$,
  ascii$,
  moveRequest$,
  moveResult$,
};
