interface AnimeMascotProps {
  className?: string;
}

/** 自绘的「测颜酱」像素感二次元头像，不引用任何现有角色或作品。 */
export function AnimeMascot({ className }: AnimeMascotProps) {
  return (
    <svg
      viewBox="0 0 240 240"
      role="img"
      aria-label="测颜酱：眨眼的二次元测颜小助手"
      className={className}
    >
      <defs>
        <linearGradient id="mascot-hair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6b4dff" />
          <stop offset="0.55" stopColor="#4330b8" />
          <stop offset="1" stopColor="#ff65b5" />
        </linearGradient>
        <linearGradient id="mascot-iris" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff8bc7" />
          <stop offset="0.55" stopColor="#ff3f95" />
          <stop offset="1" stopColor="#7d39e8" />
        </linearGradient>
      </defs>
      <g stroke="#251b52" strokeLinejoin="round" strokeLinecap="round">
        {/* 双马尾 */}
        <path d="M57 108c-35-2-50 22-42 53 5 20 23 33 38 22 13-10 10-30 8-47-1-11 3-19 5-28Z" fill="url(#mascot-hair)" strokeWidth="7" />
        <path d="M183 108c35-2 50 22 42 53-5 20-23 33-38 22-13-10-10-30-8-47 1-11-3-19-5-28Z" fill="url(#mascot-hair)" strokeWidth="7" />
        {/* 后发 */}
        <path d="M52 120C44 63 79 24 123 24c48 0 78 37 68 102-9 58-34 82-70 82-37 0-61-25-69-88Z" fill="url(#mascot-hair)" strokeWidth="8" />
        {/* 脸 */}
        <path d="M69 105c0-37 24-56 53-56 30 0 54 20 54 57v21c0 32-23 54-53 54-31 0-54-23-54-55Z" fill="#ffe9de" strokeWidth="7" />
        {/* 耳朵 */}
        <path d="M68 118c-13-2-16 14-3 23M176 118c13-2 16 14 3 23" fill="#ffe9de" strokeWidth="7" />
        {/* 刘海 */}
        <path d="M69 104c2-42 25-56 54-56 31 0 53 20 54 59-14-15-27-24-39-29-10 17-24 23-44 5-4 14-12 20-25 21Z" fill="url(#mascot-hair)" strokeWidth="7" />
        {/* 眼睛 */}
        <ellipse cx="99" cy="122" rx="17" ry="23" fill="#fff" strokeWidth="7" />
        <path d="M82 119c0-17 8-25 19-25s19 9 19 25c0 16-8 25-19 25s-19-10-19-25Z" fill="url(#mascot-iris)" strokeWidth="0" />
        <ellipse cx="101" cy="121" rx="7" ry="11" fill="#251b52" strokeWidth="0" />
        <circle cx="96" cy="113" r="5" fill="#fff" strokeWidth="0" />
        <circle cx="105" cy="128" r="2.4" fill="#fff" strokeWidth="0" />
        <path d="M79 121c-5-12-2-24 8-29M119 121c0-10-2-19-7-25" fill="none" strokeWidth="5" />
        <path d="M150 121c8-1 18 2 25 10-2 11-7 20-17 24-13 5-22-2-25-13-2-12 5-21 17-21Z" fill="url(#mascot-iris)" strokeWidth="0" />
        <path d="M149 121c10-2 19 2 24 11" fill="none" strokeWidth="5" />
        <circle cx="160" cy="114" r="5" fill="#fff" strokeWidth="0" />
        <circle cx="151" cy="129" r="2.4" fill="#fff" strokeWidth="0" />
        {/* 腮红与猫嘴 */}
        <ellipse cx="84" cy="150" rx="12" ry="6" fill="#ff8fba" strokeWidth="0" opacity="0.55" />
        <ellipse cx="165" cy="150" rx="12" ry="6" fill="#ff8fba" strokeWidth="0" opacity="0.55" />
        <path d="M114 148c4 5 10 5 14 0M110 157c7 9 19 9 25 0" fill="none" strokeWidth="5" />
        {/* 星形发夹 */}
        <path d="m177 73 6 12 13 2-9 9 2 14-12-7-13 7 3-14-9-9 13-2Z" fill="#ffe06a" strokeWidth="5" />
        {/* 领口 */}
        <path d="M79 187c9 17 24 28 43 28s35-11 43-28c-15 4-29 13-43 13s-28-9-43-13Z" fill="#8f7bff" strokeWidth="7" />
        <path d="m120 200 8 9-8 9-8-9Z" fill="#ffe06a" strokeWidth="4" />
      </g>
      <g fill="none" stroke="#ff5ca8" strokeWidth="5" strokeLinecap="round">
        <path d="M32 58V34h25M208 58V34h-25M32 184v24h25M208 184v24h-25" />
      </g>
      <path d="m196 25 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#73e6ff" />
      <path d="m34 18 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#ffe06a" />
    </svg>
  );
}
