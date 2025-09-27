import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Draggable } from "gsap/Draggable";
let centeringTween: any;
let poof:any;
export const setupPieceGsap = (
  pieceRef: React.RefObject<HTMLDivElement | null>,
  containerRef: React.RefObject<HTMLDivElement | null>
) => {
  useGSAP(
    (context, contextSafe: any) => {
      const onPointerDown = contextSafe((e: PointerEvent) => {
        const offsetX =
          e.clientX - (pieceRef.current?.getBoundingClientRect().left || 0);
        const offsetY =
          e.clientY - (pieceRef.current?.getBoundingClientRect().top || 0);
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        (e.target as HTMLElement).style.touchAction = "none";
        poof = gsap.to(pieceRef.current, {
          scale: 1.1,
          duration: 0.07,
        });
      });

      const onPointerUp = contextSafe((e: PointerEvent) => {
        poof.kill();
        const parentBoundingRect =
          pieceRef.current?.parentElement?.getBoundingClientRect();
        const thisElementBoundingRect =
          pieceRef.current?.getBoundingClientRect();

        const squareNumberX = Math.floor(
          (thisElementBoundingRect!.left || 0 - parentBoundingRect!.left || 0) /
            60
        );
        const squareNumberY =
          Math.floor(
            (thisElementBoundingRect!.top || 0 - parentBoundingRect!.top || 0) /
              60
          ) - 1;

        gsap.to(pieceRef.current, {
          scale: 1.0,
          duration: 0,
          x: squareNumberX * 60,
          y: squareNumberY * 60,
        });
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
              x: gsap.getProperty(pieceRef.current, "x") - self.pointerX,
              y: gsap.getProperty(pieceRef.current, "y") - self.pointerY,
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
