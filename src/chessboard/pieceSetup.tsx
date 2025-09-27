import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Draggable } from "gsap/Draggable";
import { Chess } from "chess.js";

let centeringTween: any;
let scalingTween: any;

const GRAB_SCALE_TWEEN_OPTIONS = {
  scale: 1.1,
  duration: 0.07,
};

const indicesToLetterNumber = (fileIndex: number, rankIndex: number) => {
  // convert to algebraic: file a-h, rank 8-1 (y=0 -> rank 8)
  const fileLetter = String.fromCharCode("a".charCodeAt(0) + fileIndex);
  const rankNumber = String(8 - rankIndex);
  return [fileLetter, rankNumber];
};

const computeSquareFromRefs = (
  containerRef: React.RefObject<HTMLDivElement | null>,
  pieceRef: React.RefObject<HTMLDivElement | null>
) => {
  // calculate which square this piece is on when picked up
  const parentBoundingRect = containerRef.current?.getBoundingClientRect();
  const elBoundingRect = pieceRef.current?.getBoundingClientRect();

  const px =
    elBoundingRect!.left + elBoundingRect!.width / 2 - parentBoundingRect!.left;
  const py =
    elBoundingRect!.top + elBoundingRect!.height / 2 - parentBoundingRect!.top;

  const fileIndex = Math.floor(px / 60); // 0..7
  const rankIndex = Math.floor(py / 60); // 0..7 (0 is top row)

  const [file, rank] = indicesToLetterNumber(fileIndex, rankIndex);

  console.log("Picked up piece from", `${file}${rank}`, {
    fileIndex,
    rankIndex,
    px,
    py,
  });

  return [file, rank];
};

const alphanumericToCoords = (square: string) => {
  const fileIndex = square.charCodeAt(0) - "a".charCodeAt(0); // 'a' is 0, 'b' is 1, etc...
  const rankIndex = 8 - parseInt(square[1]); // '8' is 0, '7' is 1, etc...
  return [fileIndex, rankIndex];
};

const alphanumericToCoords2 = (originSquare: string) => {
  const originFileIndex = clamp(originSquare.charCodeAt(0) - "a".charCodeAt(0));
  const originRankIndex = clamp(8 - parseInt(originSquare[1]));
  return [originFileIndex, originRankIndex];
};

const clamp = (v: number) => Math.max(0, Math.min(7, v));

const eventCoordonatesToFileAndRank = (
  containerRef: any,
  pieceRef: any,
  eventX: any,
  eventY: any
) => {
  const parentBoundingRect = containerRef.current?.getBoundingClientRect();
  const thisElementBoundingRect = pieceRef.current?.getBoundingClientRect();
  if (!parentBoundingRect || !pieceRef.current) return [0, 0];

  // destination based on pointer release position
  const rawX = Math.floor((eventX - parentBoundingRect.left) / 60);
  const rawY = Math.floor((eventY - parentBoundingRect.top) / 60);

  const destFileIndex = clamp(rawX);
  const destRankIndex = clamp(rawY);

  return [destFileIndex, destRankIndex];
};

export const setupPieceGsap = (
  pieceRef: React.RefObject<HTMLDivElement | null>,
  containerRef: React.RefObject<HTMLDivElement | null>,
  kind: string,
  color: string,
  idx: number,
  square = "", // a8, b7, c6, etc...
  chessGame: Chess
) => {
  useGSAP(
    (context, contextSafe: any) => {
      const [columnIndex, rowIndex] = alphanumericToCoords(square);

      // initial placement based on square
      if (pieceRef.current) {
        gsap.set(pieceRef.current, {
          x: columnIndex * 60,
          y: rowIndex * 60,
          scale: 1.0,
        });
      } else {
        console.warn(
          `setupPieceGsap: pieceRef is null for ${color} ${kind} ${idx} at ${square}`
        );
      }

      const onPointerDown = contextSafe((e: PointerEvent) => {
        console.log("onPointerDown", { color, kind, idx, square });
        const [file, rank] = computeSquareFromRefs(containerRef, pieceRef);

        // Store on element for later use (onPointerUp / move)
        (
          pieceRef.current as HTMLElement
        ).dataset.originSquare = `${file}${rank}`;

        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        scalingTween = gsap.to(pieceRef.current, GRAB_SCALE_TWEEN_OPTIONS);
      });

      const onPointerUp = contextSafe((e: PointerEvent) => {
        scalingTween.kill();

        const [destFileIndex, destRankIndex] = eventCoordonatesToFileAndRank(
          containerRef,
          pieceRef,
          e.x,
          e.y
        );

        const [destFile, destRank] = indicesToLetterNumber(
          destFileIndex,
          destRankIndex
        );

        // Origin: read from dataset (set on pointerdown) or fallback to initial square prop
        const originSquare = pieceRef.current!.dataset.originSquare as string;

        // Attempt the move via chess.js — move returns a move object on success or null/undefined on failure
        try {
          const moveResult = chessGame.move({
            from: originSquare,
            to: `${destFile}${destRank}`,
          });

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
            alphanumericToCoords2(originSquare);

          gsap.to(pieceRef.current, {
            scale: 1.0,
            duration: 0,
            x: originFileIndex * 60,
            y: originRankIndex * 60,
          });
        }
      });

      // use pointer events for better compatibility with touch and draggable interactions
      if (pieceRef.current) {
        pieceRef.current.addEventListener(
          "pointerdown",
          onPointerDown as EventListener
        );
        pieceRef.current.addEventListener(
          "pointerup",
          onPointerUp as EventListener
        );
      }

      Draggable.create(pieceRef.current!, {
        type: "x,y",
        bounds: containerRef.current!,
        inertia: false,
        minimumMovement: 1,
        onPress(event) {
          console.log("Draggable onPress", { color, kind, idx, square });
          centeringTween && centeringTween.kill(); // kill any in-progress tween to avoid conflicts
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
        onRelease() {
          centeringTween.kill();
        },
      });

      return () => {
        if (pieceRef.current) {
          pieceRef.current.removeEventListener(
            "pointerdown",
            onPointerDown as EventListener
          );
          pieceRef.current.removeEventListener(
            "pointerup",
            onPointerUp as EventListener
          );
        }
      };
    },
    { scope: containerRef }
  );
};
