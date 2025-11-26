import React, { useEffect, useRef } from "react";
import { setupPieceGsap } from "./pieceSetup";
import WhiteKing from "../chessPieces/WhiteKing";
import WhiteQueen from "../chessPieces/WhiteQueen";
import WhiteBishop from "../chessPieces/WhiteBishop";
import WhiteKnight from "../chessPieces/WhiteKnight";
import WhiteRook from "../chessPieces/WhiteRook";
import WhitePawn from "../chessPieces/WhitePawn";
import King from "../chessPieces/King";
import { Queen } from "../chessPieces/Queen";
import Bishop from "../chessPieces/Bishop";
import Knight from "../chessPieces/Knight";
import Rook from "../chessPieces/Rook";
import Pawn from "../chessPieces/Pawn";
import { Chess } from "chess.js";

type Props = {
  id: string;
  kind: string;
  color: string;
  square: string;
  containerRef: React.RefObject<HTMLDivElement | null>;
};

const Piece: React.FC<Props> = ({ id, kind, color, square, containerRef }) => {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // call the imperative setup for this piece when mounted/when its square changes
    setupPieceGsap(ref, containerRef, kind, color, square, null as any);
  }, [square, kind, color, containerRef]);

  return (
    <div
      ref={ref}
      style={{ position: "absolute", width: 60, height: 60, cursor: "pointer" }}
      data-piece-id={id}
      data-piece-kind={kind}
      data-piece-color={color}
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
  );
};

export default Piece;
