
import { useEffect, useId, useRef, useState } from "react";

export default function RobotFace({
  mood = "idle",
  size = 44,
  className = "",
}) {
  const ref = useRef(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const gradientId = useId().replace(/:/g, "");

  useEffect(() => {
    const handlePointerMove = (event) => {
      const element = ref.current;
      if (!element) return;

      const rect = element.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);

      setLook({
        x: Math.max(-3, Math.min(3, dx / 35)),
        y: Math.max(-3, Math.min(3, dy / 35)),
      });
    };

    const handlePointerLeave = () => setLook({ x: 0, y: 0 });

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("blur", handlePointerLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("blur", handlePointerLeave);
    };
  }, []);

  const ids = {
    shell: `robot-shell-${gradientId}`,
    screen: `robot-screen-${gradientId}`,
    glow: `robot-glow-${gradientId}`,
  };

  const eye = (cx) => {
    if (mood === "happy") {
      return (
        <path
          d={`M${cx - 6} 59 Q${cx} 50 ${cx + 6} 59`}
          fill="none"
          stroke="#a5f3ff"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      );
    }

    return (
      <g className="robot-eye">
        <ellipse cx={cx} cy="59" rx="6.5" ry="8.5" fill="#55dcff" />
        <ellipse cx={cx - 2} cy="55" rx="2.4" ry="3" fill="#ffffff" />
        <ellipse cx={cx + 2} cy="63" rx="2" ry="2.5" fill="#a5f3ff" />
      </g>
    );
  };

  return (
    <svg
      ref={ref}
      className={`robot-face robot-${mood} ${className}`}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={`Sufiyan AI ${mood}`}
    >
      <defs>
        <linearGradient id={ids.shell} x1="15%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#b8f2ff" />
          <stop offset="35%" stopColor="#4ca9ef" />
          <stop offset="70%" stopColor="#5365d9" />
          <stop offset="100%" stopColor="#a16bff" />
        </linearGradient>

        <radialGradient id={ids.screen} cx="50%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#193e65" />
          <stop offset="100%" stopColor="#050b18" />
        </radialGradient>

        <radialGradient id={ids.glow}>
          <stop offset="0%" stopColor="#56ddff" stopOpacity=".45" />
          <stop offset="100%" stopColor="#56ddff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft energy glow */}
      <circle className="robot-aura" cx="60" cy="63" r="55" fill={`url(#${ids.glow})`} />

      {/* Orbital rings */}
      <ellipse
        className="robot-orbit robot-orbit-one"
        cx="60"
        cy="64"
        rx="53"
        ry="24"
        fill="none"
        stroke="#63dfff"
        strokeWidth="1.2"
        strokeOpacity=".55"
        transform="rotate(-28 60 64)"
      />
      <ellipse
        className="robot-orbit robot-orbit-two"
        cx="60"
        cy="64"
        rx="51"
        ry="22"
        fill="none"
        stroke="#9a7bff"
        strokeWidth="1"
        strokeOpacity=".45"
        transform="rotate(35 60 64)"
      />

      {/* Orbit particles */}
      <circle className="robot-particle robot-particle-one" cx="12" cy="42" r="2.5" fill="#8beaff" />
      <circle className="robot-particle robot-particle-two" cx="104" cy="83" r="2" fill="#a88aff" />

      {/* Antenna */}
      <path
        d="M60 24 V15"
        stroke="#80e8ff"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle className="robot-antenna-halo" cx="60" cy="12" r="8" fill="#45dfff" opacity=".16" />
      <circle className="robot-antenna-light" cx="60" cy="12" r="4" fill="#a5f3ff" />

      {/* Side ear modules */}
      <rect x="12" y="53" width="12" height="23" rx="5" fill="#347bc3" />
      <rect x="96" y="53" width="12" height="23" rx="5" fill="#7164d9" />
      <path d="M17 59 V69 M103 59 V69" stroke="#a5edff" strokeWidth="1.5" strokeLinecap="round" opacity=".8" />

      {/* Main shell */}
      <circle cx="60" cy="64" r="41" fill={`url(#${ids.shell})`} />
      <circle cx="60" cy="64" r="36.5" fill="#152b4a" opacity=".65" />
      <circle cx="60" cy="64" r="33" fill={`url(#${ids.screen})`} />

      {/* Screen highlight */}
      <path
        d="M37 40 Q60 27 82 42"
        fill="none"
        stroke="#c6f5ff"
        strokeWidth="1.5"
        strokeOpacity=".22"
        strokeLinecap="round"
      />

      {/* Face expression */}
      <g className="robot-eyes-mood">
        <g
          style={{
            transform: `translate(${look.x}px, ${look.y}px)`,
            transition: "transform 120ms ease-out",
          }}
        >
          {eye(47)}
          {eye(73)}
        </g>
      </g>

      {/* Cheeks */}
      <ellipse className="robot-cheek" cx="36" cy="76" rx="5" ry="2.8" fill="#ff8fb1" />
      <ellipse className="robot-cheek" cx="84" cy="76" rx="5" ry="2.8" fill="#ff8fb1" />

      {/* Mouth */}
      {mood === "talking" ? (
        <ellipse className="robot-mouth-talk" cx="60" cy="84" rx="6" ry="4.5" fill="#73e8ff" />
      ) : mood === "thinking" ? (
        <g className="robot-think-dots" fill="#73e8ff">
          <circle cx="52" cy="84" r="2" />
          <circle cx="60" cy="84" r="2" />
          <circle cx="68" cy="84" r="2" />
        </g>
      ) : (
        <path
          d="M51 82 Q60 90 69 82"
          fill="none"
          stroke="#8beeff"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      )}

      {/* Bottom detail */}
      <path
        d="M49 101 Q60 106 71 101"
        fill="none"
        stroke="#9eeaff"
        strokeWidth="1.5"
        strokeOpacity=".65"
        strokeLinecap="round"
      />
    </svg>
  );
}
