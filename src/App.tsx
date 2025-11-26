import React, { useRef, useState, useEffect } from "react";
import gameStore from "./rx/gameStore";
import { Chess } from "chess.js";

import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import Piece from "./chessboard/Piece";
import { Board } from "./chessboard/Board";

gsap.registerPlugin(Draggable);
gsap.registerPlugin(InertiaPlugin);

const App = () => {
  // use reactive gameStore instead of local Chess instance
  const chessGame = null as any;
  // explicitly type the container ref and initialize to null to satisfy strict TS rules
  const container = useRef<HTMLDivElement | null>(null);

  // create persistent piece entities once from the initial board
  const initialChess = new Chess();
  const makeInitialPieces = (board: any[][]) => {
    const pieces: { id: string; kind: string; color: string; square: string }[] = [];
    const counters: Record<string, number> = {};

    board.forEach((row, rowIndex) => {
      row.forEach((node, colIndex) => {
        if (!node) return;
        let { type, color } = node as any;
        let kind = type;
        if (type === "n") kind = "Knight";
        if (type === "b") kind = "Bishop";
        if (type === "r") kind = "Rook";
        if (type === "q") kind = "Queen";
        if (type === "k") kind = "King";
        if (type === "p") kind = "Pawn";
        if (color === "w") color = "White";
        if (color === "b") color = "Black";

        const square = (() => {
          const file = String.fromCharCode("a".charCodeAt(0) + colIndex);
          const rank = String(8 - rowIndex);
          return `${file}${rank}`;
        })();

        const keyBase = `${kind}-${color}`;
        counters[keyBase] = (counters[keyBase] || 0) + 1;
        const id = `${keyBase}-${counters[keyBase]}`;

        pieces.push({ id, kind, color, square });
      });
    });

    return pieces;
  };

  const initialPiecesRef = React.useRef(makeInitialPieces(initialChess.board()));
  const [pieces, setPieces] = useState(initialPiecesRef.current);

  // track the current position of the chess game in state to trigger a re-render of the chessboard
  // const [chessPosition, setChessPosition] = useState(chessGame.fen());

  // // make a random "CPU" move
  // function makeRandomMove() {
  //   // get all possible moves`
  //   const possibleMoves = chessGame.moves();

  //   // exit if the game is over
  //   if (chessGame.isGameOver()) {
  //     return;
  //   }

  //   // pick a random move
  //   const randomMove =
  //     possibleMoves[Math.floor(Math.random() * possibleMoves.length)];

  //   // make the move
  //   chessGame.move(randomMove);

  //   // update the position state
  //   setChessPosition(chessGame.fen());
  // }

  // initialize a local chess instance solely to derive the initial board layout
  const [board, setBoard] = useState<any[][]>(() => initialChess.board());

  // keep board in sync with the reactive store's FEN
  useEffect(() => {
    const sub = gameStore.fen$.subscribe((fen: string) => {
      try {
        const c = new Chess(fen);
        setBoard(c.board());
      } catch (err) {
        console.error("Failed to parse FEN from store:", err);
      }
    });
    return () => sub.unsubscribe();
  }, []);
  console.log("board", board);

  // keep the persistent piece entities' squares in sync with the reactive store
  useEffect(() => {
    const sub = gameStore.fen$.subscribe((fen: string) => {
      try {
        const c = new Chess(fen);
        const b = c.board();

        // allocate squares to the persistent pieces by matching kind/color in scan order
        const updated = initialPiecesRef.current.map((p) => ({ ...p }));
        const allocCounters: Record<string, number> = {};

        b.forEach((row, rowIndex) => {
          row.forEach((node, colIndex) => {
            if (!node) return;
            let { type, color }: any = node;
            if (type === "n") type = "Knight";
            if (type === "b") type = "Bishop";
            if (type === "r") type = "Rook";
            if (type === "q") type = "Queen";
            if (type === "k") type = "King";
            if (type === "p") type = "Pawn";
            if (color === "w") color = "White";
            if (color === "b") color = "Black";

            const file = String.fromCharCode("a".charCodeAt(0) + colIndex);
            const rank = String(8 - rowIndex);
            const square = `${file}${rank}`;

            const keyBase = `${type}-${color}`;
            const nth = (allocCounters[keyBase] = (allocCounters[keyBase] || 0) + 1);

            // find the nth piece of this kind/color in the initial array
            let found = 0;
            for (let i = 0; i < updated.length; i++) {
              if (updated[i].kind === type && updated[i].color === color) {
                found++;
                if (found === nth) {
                  updated[i].square = square;
                  break;
                }
              }
            }
          });
        });

        setPieces(updated);
        setBoard(c.board());
      } catch (err) {
        console.error("Failed to parse FEN from store:", err);
      }
    });
    return () => sub.unsubscribe();
  }, []);

  return (
    <div className="app">
      <header>
        <h1>Chess — Vite + React</h1>
      </header>
      <div style={{ display: "flex", flexDirection: "row" }}>
        <main style={{ width: "480px", height: "480px", position: "relative" }}>
          <Board />
          <div
            ref={container}
            style={{
              position: "absolute",
              border: "0px solid black",
              height: " 100%",
              width: " 100%",
            }}
          >
            {pieces.map((p) => (
              <Piece
                key={p.id}
                id={p.id}
                kind={p.kind}
                color={p.color}
                square={p.square}
                containerRef={container}
              />
            ))}
          </div>
        </main>
        <div style={{ border: "1px solid red" }}>yo</div>
      </div>
      hey
    </div>
  );
};

export default App;
