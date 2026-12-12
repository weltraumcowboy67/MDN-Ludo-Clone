import { useId } from "react";

export function Pawn({ color }: { color: string }) {
  const id = useId();
  return (
    <g aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="30%" cy="20%" r="80%">
          <stop stopColor="white" stopOpacity=".68" />
          <stop offset=".34" stopColor="white" stopOpacity=".05" />
          <stop offset=".65" stopOpacity=".03" />
          <stop offset="1" stopOpacity=".42" />
        </radialGradient>
      </defs>
      <ellipse cx="6" cy="27" rx="33" ry="11" fill="#341400" opacity=".23" />
      <path
        d="M-9 -10 Q-10 -2 -19 7 Q-27 17 -27 25 C-26 39 26 39 27 25 Q27 17 19 7 Q10 -2 9 -10Z"
        fill={color}
        stroke="#301708"
        strokeWidth="2"
      />
      <path
        d="M-9 -10 Q-10 -2 -19 7 Q-27 17 -27 25 C-26 39 26 39 27 25 Q27 17 19 7 Q10 -2 9 -10Z"
        fill={`url(#${id})`}
      />
      <path
        d="M-10 5 Q-17 14 -16 21"
        fill="none"
        stroke="#fff9"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cy="-20" r="19" fill={color} stroke="#341700" strokeWidth="2" />
      <circle cy="-20" r="19" fill={`url(#${id})`} />
      <ellipse
        cx="-7"
        cy="-29"
        rx="5"
        ry="3"
        fill="white"
        transform="rotate(-35 -7 -29)"
      />
    </g>
  );
}
