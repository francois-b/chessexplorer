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

gsap.registerPlugin(useGSAP); // register the hook to avoid React version discrepancies
gsap.registerPlugin(Draggable);
gsap.registerPlugin(InertiaPlugin);

const App = () => {
  const chessGameRef = useRef(new Chess());
  const chessGame = chessGameRef.current;
  // explicitly type the container ref and initialize to null to satisfy strict TS rules
  const container = useRef<HTMLDivElement | null>(null);

  const queenRef = useRef<HTMLDivElement | null>(null);
  const BishopRef = useRef<HTMLDivElement | null>(null);

  // track the current position of the chess game in state to trigger a re-render of the chessboard
  const [chessPosition, setChessPosition] = useState(chessGame.fen());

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

  setupPieceGsap(queenRef, container);
  setupPieceGsap(BishopRef, container);

  return (
    <div className="app">
      <header>
        <h1>Chess — Vite + React</h1>
      </header>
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
          <div
            ref={queenRef}
            style={{
              border: "0px solid red",
              width: 60,
              height: 60,
              cursor: "pointer",
            }}
          >
            <Queen />
          </div>
          <div
            ref={BishopRef}
            style={{
              border: "0px solid red",
              width: 60,
              height: 60,
              cursor: "pointer",
            }}
          >
            <Bishop />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
