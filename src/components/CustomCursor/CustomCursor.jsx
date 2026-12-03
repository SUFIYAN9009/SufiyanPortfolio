
import { useEffect, useRef } from "react";
import "./CustomCursor.css";

function CustomCursor() {
  const dotRef = useRef(null);
  const followerRef = useRef(null);

  useEffect(() => {
    // Custom cursor is only for desktop mouse devices.
    const desktopPointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    );

    if (!desktopPointer.matches) return;

    const dot = dotRef.current;
    const follower = followerRef.current;

    if (!dot || !follower) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let followerX = targetX;
    let followerY = targetY;
    let animationFrame;

    const showCursor = () => {
      dot.classList.add("cursor-visible");
      follower.classList.add("cursor-visible");
    };

    const hideCursor = () => {
      dot.classList.remove("cursor-visible");
      follower.classList.remove("cursor-visible");
    };

    const handlePointerMove = (event) => {
      if (event.pointerType !== "mouse") return;

      targetX = event.clientX;
      targetY = event.clientY;

      dot.style.left = `${targetX}px`;
      dot.style.top = `${targetY}px`;

      showCursor();
    };

    const animateFollower = () => {
      followerX += (targetX - followerX) * 0.18;
      followerY += (targetY - followerY) * 0.18;

      follower.style.left = `${followerX}px`;
      follower.style.top = `${followerY}px`;

      animationFrame = requestAnimationFrame(animateFollower);
    };

    const handlePointerLeave = () => {
      hideCursor();
    };

    const handleWindowBlur = () => {
      hideCursor();
    };

    window.addEventListener("pointermove", handlePointerMove);
    document.documentElement.addEventListener(
      "mouseleave",
      handlePointerLeave
    );
    window.addEventListener("blur", handleWindowBlur);

    animationFrame = requestAnimationFrame(animateFollower);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener(
        "mouseleave",
        handlePointerLeave
      );
      window.removeEventListener("blur", handleWindowBlur);

      cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <>
      <div
        ref={followerRef}
        className="cursor-follower"
        aria-hidden="true"
      />

      <div
        ref={dotRef}
        className="cursor-dot"
        aria-hidden="true"
      />
    </>
  );
}

export default CustomCursor;
