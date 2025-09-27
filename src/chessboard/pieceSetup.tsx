import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Draggable } from "gsap/Draggable";
import { Chess } from "chess.js";

let centeringTween: any;
let scalingTween: any;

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
      const columnIndex = square.charCodeAt(0) - "a".charCodeAt(0); // 'a' is 0, 'b' is 1, etc...
      const rowIndex = 8 - parseInt(square[1]); // '8' is 0, '7' is 1, etc...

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
        // calculate which square this piece is on when picked up
        const parentBoundingRect =
          containerRef.current?.getBoundingClientRect();
        const elBoundingRect = pieceRef.current?.getBoundingClientRect();

        const px =
          elBoundingRect!.left +
          elBoundingRect!.width / 2 -
          parentBoundingRect!.left;
        const py =
          elBoundingRect!.top +
          elBoundingRect!.height / 2 -
          parentBoundingRect!.top;

        const fileIndex = Math.floor(px / 60); // 0..7
        const rankIndex = Math.floor(py / 60); // 0..7 (0 is top row)

        // convert to algebraic: file a-h, rank 8-1 (y=0 -> rank 8)
        const file = String.fromCharCode("a".charCodeAt(0) + fileIndex);
        const rank = String(8 - rankIndex);
        const originSquare = `${file}${rank}`;

        // store on element for later use (onPointerUp / move)
        (pieceRef.current as HTMLElement).dataset.originSquare = originSquare;
        console.log("Picked up piece from", originSquare, {
          fileIndex,
          rankIndex,
          px,
          py,
        });
        // TODO: store originSquare in state to use in onPointerUp

        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        (e.target as HTMLElement).style.touchAction = "none";
        scalingTween = gsap.to(pieceRef.current, {
          scale: 1.1,
          duration: 0.07,
        });
      });

      const onPointerUp = contextSafe((e: PointerEvent) => {
        scalingTween.kill();
        const parentBoundingRect =
          containerRef.current?.getBoundingClientRect();
        const thisElementBoundingRect =
          pieceRef.current?.getBoundingClientRect();
        if (!parentBoundingRect || !pieceRef.current) return;

        // destination based on pointer release position
        const rawX = Math.floor((e.x - parentBoundingRect.left) / 60);
        const rawY = Math.floor((e.y - parentBoundingRect.top) / 60);

        const clamp = (v: number) => Math.max(0, Math.min(7, v));
        const destFileIndex = clamp(rawX);
        const destRankIndex = clamp(rawY);

        const destFile = String.fromCharCode("a".charCodeAt(0) + destFileIndex);
        const destRank = String(8 - destRankIndex);
        const destSquare = `${destFile}${destRank}`;

        // origin: read from dataset (set on pointerdown) or fallback to initial square prop
        const originSquare =
          (pieceRef.current.dataset.originSquare as string) || square;

        // attempt the move via chess.js — move returns a move object on success or null/undefined on failure
        try {
          const moveResult = chessGame.move({
            from: originSquare,
            to: destSquare,
          });

          // valid move: snap piece to destination square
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
          const originFileIndex = clamp(
            originSquare.charCodeAt(0) - "a".charCodeAt(0)
          );
          const originRankIndex = clamp(8 - parseInt(originSquare[1]));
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
          centeringTween && centeringTween.kill(); // kill any in-progress tween to avoid conflicts
          let self = this, // save a reference to the Draggable instance because we'll need to reference it inside the tween's onUpdate
            bounds = pieceRef.current!.getBoundingClientRect(),
            // calculate the center of the element in terms of the global (page) coordinates which includes scroll
            cx = bounds.left + bounds.width / 2 + window.pageXOffset,
            cy = bounds.top + bounds.height / 2 + window.pageYOffset,
            delta = {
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
