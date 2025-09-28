import { Chess } from "chess.js";
import React, { useRef, useState } from "react";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { Queen } from "./chessPieces/Queen";
import Bishop from "./chessPieces/Bishop";
import { setupPieceGsap } from "./chessboard/pieceSetup";
import { Board } from "./chessboard/Board";
import WhiteKing from "./chessPieces/WhiteKing";
import WhiteQueen from "./chessPieces/WhiteQueen";
import WhiteBishop from "./chessPieces/WhiteBishop";
import WhiteKnight from "./chessPieces/WhiteKnight";
import WhiteRook from "./chessPieces/WhiteRook";
import WhitePawn from "./chessPieces/WhitePawn";
import King from "./chessPieces/King";
import Knight from "./chessPieces/Knight";
import Rook from "./chessPieces/Rook";
import Pawn from "./chessPieces/Pawn";

gsap.registerPlugin(useGSAP); // register the hook to avoid React version discrepancies
gsap.registerPlugin(Draggable);
gsap.registerPlugin(InertiaPlugin);

const App = () => {
  const chessGameRef = useRef(new Chess());
  const chessGame = chessGameRef.current;
  // explicitly type the container ref and initialize to null to satisfy strict TS rules
  const container = useRef<HTMLDivElement | null>(null);

  const wKingRef = useRef<HTMLDivElement | null>(null);
  const wQueenRef = useRef<HTMLDivElement | null>(null);
  const wBishop1Ref = useRef<HTMLDivElement | null>(null);
  const wBishop2Ref = useRef<HTMLDivElement | null>(null);
  const wKnight1Ref = useRef<HTMLDivElement | null>(null);
  const wKnight2Ref = useRef<HTMLDivElement | null>(null);
  const wRook1Ref = useRef<HTMLDivElement | null>(null);
  const wRook2Ref = useRef<HTMLDivElement | null>(null);
  const wPawn1Ref = useRef<HTMLDivElement | null>(null);
  const wPawn2Ref = useRef<HTMLDivElement | null>(null);
  const wPawn3Ref = useRef<HTMLDivElement | null>(null);
  const wPawn4Ref = useRef<HTMLDivElement | null>(null);
  const wPawn5Ref = useRef<HTMLDivElement | null>(null);
  const wPawn6Ref = useRef<HTMLDivElement | null>(null);
  const wPawn7Ref = useRef<HTMLDivElement | null>(null);
  const wPawn8Ref = useRef<HTMLDivElement | null>(null);
  const bKingRef = useRef<HTMLDivElement | null>(null);
  const bQueenRef = useRef<HTMLDivElement | null>(null);
  const bBishop1Ref = useRef<HTMLDivElement | null>(null);
  const bBishop2Ref = useRef<HTMLDivElement | null>(null);
  const bKnight1Ref = useRef<HTMLDivElement | null>(null);
  const bKnight2Ref = useRef<HTMLDivElement | null>(null);
  const bRook1Ref = useRef<HTMLDivElement | null>(null);
  const bRook2Ref = useRef<HTMLDivElement | null>(null);
  const bPawn1Ref = useRef<HTMLDivElement | null>(null);
  const bPawn2Ref = useRef<HTMLDivElement | null>(null);
  const bPawn3Ref = useRef<HTMLDivElement | null>(null);
  const bPawn4Ref = useRef<HTMLDivElement | null>(null);
  const bPawn5Ref = useRef<HTMLDivElement | null>(null);
  const bPawn6Ref = useRef<HTMLDivElement | null>(null);
  const bPawn7Ref = useRef<HTMLDivElement | null>(null);
  const bPawn8Ref = useRef<HTMLDivElement | null>(null);

  const allRefs = React.useMemo(
    () => [
      { ref: wKingRef, kind: "King", color: "White", idx: 1 },
      { ref: wQueenRef, kind: "Queen", color: "White", idx: 1 },
      { ref: wBishop1Ref, kind: "Bishop", color: "White", idx: 1 },
      { ref: wBishop2Ref, kind: "Bishop", color: "White", idx: 2 },
      { ref: wKnight1Ref, kind: "Knight", color: "White", idx: 1 },
      { ref: wKnight2Ref, kind: "Knight", color: "White", idx: 2 },
      { ref: wRook1Ref, kind: "Rook", color: "White", idx: 1 },
      { ref: wRook2Ref, kind: "Rook", color: "White", idx: 2 },
      { ref: wPawn1Ref, kind: "Pawn", color: "White", idx: 1 },
      { ref: wPawn2Ref, kind: "Pawn", color: "White", idx: 2 },
      { ref: wPawn3Ref, kind: "Pawn", color: "White", idx: 3 },
      { ref: wPawn4Ref, kind: "Pawn", color: "White", idx: 4 },
      { ref: wPawn5Ref, kind: "Pawn", color: "White", idx: 5 },
      { ref: wPawn6Ref, kind: "Pawn", color: "White", idx: 6 },
      { ref: wPawn7Ref, kind: "Pawn", color: "White", idx: 7 },
      { ref: wPawn8Ref, kind: "Pawn", color: "White", idx: 8 },
      { ref: bKingRef, kind: "King", color: "Black", idx: 1 },
      { ref: bQueenRef, kind: "Queen", color: "Black", idx: 1 },
      { ref: bBishop1Ref, kind: "Bishop", color: "Black", idx: 1 },
      { ref: bBishop2Ref, kind: "Bishop", color: "Black", idx: 2 },
      { ref: bKnight1Ref, kind: "Knight", color: "Black", idx: 1 },
      { ref: bKnight2Ref, kind: "Knight", color: "Black", idx: 2 },
      { ref: bRook1Ref, kind: "Rook", color: "Black", idx: 1 },
      { ref: bRook2Ref, kind: "Rook", color: "Black", idx: 2 },
      { ref: bPawn1Ref, kind: "Pawn", color: "Black", idx: 1 },
      { ref: bPawn2Ref, kind: "Pawn", color: "Black", idx: 2 },
      { ref: bPawn3Ref, kind: "Pawn", color: "Black", idx: 3 },
      { ref: bPawn4Ref, kind: "Pawn", color: "Black", idx: 4 },
      { ref: bPawn5Ref, kind: "Pawn", color: "Black", idx: 5 },
      { ref: bPawn6Ref, kind: "Pawn", color: "Black", idx: 6 },
      { ref: bPawn7Ref, kind: "Pawn", color: "Black", idx: 7 },
      { ref: bPawn8Ref, kind: "Pawn", color: "Black", idx: 8 },
    ],
    []
  );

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

  const board = chessGame.board();
  console.log("board", board);

  const box = allRefs.map((r) => r);
  // place pieces on board based on chess game position
  board.forEach((row, rowIndex) => {
    row.forEach((node, colIndex) => {
      if (!node) return;
      let { square, type, color }: any = node;
      if (type === "n") type = "Knight"; // chess.js uses 'n' for knight
      if (type === "b") type = "Bishop";
      if (type === "r") type = "Rook";
      if (type === "q") type = "Queen";
      if (type === "k") type = "King";
      if (type === "p") type = "Pawn";
      if (color === "w") color = "White";
      if (color === "b") color = "Black";

      console.log("box", box);
      const indexToRemove = box.findIndex(
        (r) => r.kind === type && r.color === color
      );
      if (indexToRemove === -1) {
        console.warn(
          `setupPieceGsap: No available refs for ${color} ${type} at ${square}`
        );
        return;
      }
      const removedElement = box.splice(indexToRemove, 1)[0];
      setupPieceGsap(
        removedElement.ref,
        container,
        type,
        color,
        square,
        chessGame
      );
    });
  });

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
            {allRefs.map(({ ref, kind, color, idx }) => (
              <div
                key={`${kind}-${color}-${idx}`}
                ref={ref}
                style={{
                  position: "absolute",
                  width: 60,
                  height: 60,
                  cursor: "pointer",
                }}
              >
                {kind === "King" && color === "White" && <WhiteKing />}
                {kind === "Queen" && color === "White" && <WhiteQueen />}
                {kind === "Bishop" && color === "White" && <WhiteBishop />}
                {kind === "Knight" && color === "White" && <WhiteKnight />}
                {kind === "Rook" && color === "White" && <WhiteRook />}
                {kind === "Pawn" && color === "White" && <WhitePawn />}

                {kind === "King" && color === "Black" && <King />}
                {kind === "Queen" && color === "Black" && <Queen />}
                {kind === "Bishop" && color === "Black" && <Bishop />}
                {kind === "Knight" && color === "Black" && <Knight />}
                {kind === "Rook" && color === "Black" && <Rook />}
                {kind === "Pawn" && color === "Black" && <Pawn />}
              </div>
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
