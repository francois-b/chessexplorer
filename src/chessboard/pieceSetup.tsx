import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Draggable } from "gsap/Draggable";
import { Chess } from "chess.js";

type File = string; // 'a' through 'h'
type Rank = string; // '1' through '8'

let centeringTween: any;
let scalingTween: any;

const GRAB_SCALE_TWEEN_OPTIONS = {
  scale: 1.1,
  duration: 0.07,
};

// Convert 0-based indices to algebraic notation pair (e.g. 0,0 -> ['a', '8'])
const convertIndicesToFileRank = (
  fileIndex: number,
  rankIndex: number
): [File, Rank] => {
  const fileLetter = String.fromCharCode("a".charCodeAt(0) + fileIndex);
  const rankNumber = String(8 - rankIndex);
  return [fileLetter, rankNumber];
};

// Given container position and mouse position, return the file/rank (e.g. 'e4')
const convertCoordinatesToFileRank = (
  containerX: number,
  containerY: number,
  mouseX: number,
  mouseY: number
): [File, Rank] => {
  const px = mouseX - containerX;
  const py = mouseY - containerY;

  let fileIndex = Math.floor(px / 60);
  let rankIndex = Math.floor(py / 60);

  // clamp to board 0..7
  fileIndex = Math.max(0, Math.min(7, fileIndex));
  rankIndex = Math.max(0, Math.min(7, rankIndex));

  const file = String.fromCharCode("a".charCodeAt(0) + fileIndex);
  const rank = String(8 - rankIndex);
  return [file, rank];
};

// Convert algebraic notation (e.g. 'e4') to 0-based coordinates [fileIndex, rankIndex]
const convertAlgebraicToIndices = (square: string): [number, number] => {
  const fileIndex = square.charCodeAt(0) - "a".charCodeAt(0); // 'a' is 0, 'b' is 1, etc...
  const rankIndex = 8 - parseInt(square[1]); // '8' is 0, '7' is 1, etc...
  return [fileIndex, rankIndex];
};

// Given container and piece refs, and event coordinates, return the file/rank indices (0-7)
const convertEventCoordonatesToFileAndRank = (
  containerRef: any,
  eventX: any,
  eventY: any
) => {
  const parentBoundingRect = containerRef.current?.getBoundingClientRect();

  // destination based on pointer release position
  const destFileIndex = Math.floor((eventX - parentBoundingRect.left) / 60);
  const destRankIndex = Math.floor((eventY - parentBoundingRect.top) / 60);

  return [destFileIndex, destRankIndex];
};

// Setup GSAP Draggable and initial position for a chess piece
export const setupPieceGsap = (
  pieceRef: React.RefObject<HTMLDivElement | null>,
  containerRef: React.RefObject<HTMLDivElement | null>,
  kind: string,
  color: string,
  square = "", // a8, b7, c6, etc...
  chessGame: Chess
) => {
  useGSAP(
    () => {
      const [columnIndex, rowIndex] = convertAlgebraicToIndices(square);

      // initial placement based on square
      if (pieceRef.current) {
        gsap.set(pieceRef.current, {
          x: columnIndex * 60,
          y: rowIndex * 60,
          scale: 1.0,
        });
      } else {
        console.warn(
          `setupPieceGsap: pieceRef is null for ${color} ${kind} at ${square}`
        );
      }

      Draggable.create(pieceRef.current!, {
        type: "x,y",
        bounds: containerRef.current!,
        inertia: false,
        minimumMovement: 1,
        onPress(event: PointerEvent) {
          centeringTween && centeringTween.kill(); // kill any in-progress tween to avoid conflicts

          // Use the press event coordinates and native DOM APIs to compute origin square
          if (!containerRef.current) return;
          const parentRect = containerRef.current.getBoundingClientRect();

          // prefer clientX/Y for pointer events
          const evX = (event as PointerEvent).clientX;
          const evY = (event as PointerEvent).clientY;

          const [file, rank] = convertCoordinatesToFileRank(
            parentRect.left,
            parentRect.top,
            evX,
            evY
          );

          // Store on element for later use (onPointerUp / move)
          pieceRef.current!.dataset.originSquare = `${file}${rank}`;

          (event.target as HTMLElement).setPointerCapture(event.pointerId);
          scalingTween = gsap.to(pieceRef.current, GRAB_SCALE_TWEEN_OPTIONS);

          let self = this; // save a reference to the Draggable instance because we'll need to reference it inside the tween's onUpdate
          let bounds = pieceRef.current!.getBoundingClientRect();
          // calculate the center of the element in terms of the global (page) coordinates which includes scroll
          let cx = bounds.left + bounds.width / 2 + window.pageXOffset;
          let cy = bounds.top + bounds.height / 2 + window.pageYOffset;
          let delta = {
            x:
              (Number(gsap.getProperty(pieceRef.current, "x")) as number) -
              self.pointerX,
            y:
              (Number(gsap.getProperty(pieceRef.current, "y")) as number) -
              self.pointerY,
          };

          centeringTween = gsap.to(delta, {
            x: delta.x - (cx - self.pointerX),
            y: delta.y - (cy - self.pointerY),
            duration: 0.1,
            onUpdate() {
              // now position the element in relation to the pointer's position
              // which accommodates if the user starts dragging BEFORE the tween
              // is done.
              gsap.set(pieceRef.current, {
                x: self.pointerX + delta.x,
                y: self.pointerY + delta.y,
              });
              self.update(); // updates the Draggable so that its x/y are aligned with the current pointer position.
            },
          });
        },
        onRelease(event: PointerEvent) {
          centeringTween.kill();
          scalingTween.kill();

          const [destFileIndex, destRankIndex] =
            convertEventCoordonatesToFileAndRank(
              containerRef,
              event.x,
              event.y
            );

          const [destFile, destRank] = convertIndicesToFileRank(
            destFileIndex,
            destRankIndex
          );

          // Origin: read from dataset (set on pointerdown) or fallback to initial square prop
          const originSquare = pieceRef.current!.dataset.originSquare as string;

          // Attempt the move via chess.js — move returns a move object on success or null/undefined on failure
          // API: this modifies state that's encapsulated in chessGame. We could wrap this in a callback to inform the app of state changes.
          try {
            const moveResult = chessGame.move({
              from: originSquare,
              to: `${destFile}${destRank}`,
            });

            console.log("chessGame", chessGame.ascii());

            // Valid move: snap piece to destination square
            gsap.to(pieceRef.current, {
              scale: 1.0,
              duration: 0,
              x: destFileIndex * 60,
              y: destRankIndex * 60,
            });
          } catch (err) {
            console.error("Error making move:", err);
            // invalid move: snap back to origin square
            // compute origin coordinates

            const [originFileIndex, originRankIndex] =
              convertAlgebraicToIndices(originSquare);

            gsap.to(pieceRef.current, {
              scale: 1.0,
              duration: 0,
              x: originFileIndex * 60,
              y: originRankIndex * 60,
            });
          }
        },
      });
    },
    { scope: containerRef }
  );
};
