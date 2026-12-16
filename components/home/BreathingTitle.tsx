// [글자, 가장 굵을 때의 폭(em)]. 칸 폭을 고정해야 굵기가 변해도 글자와 주변 별이 움직이지 않는다
const LETTERS = [['S', 0.667], ['E', 0.624], ['O', 0.894], ['W', 1.152], ['O', 0.894], ['L', 0.59]] as const;
const WEIGHTS = [300, 400, 500, 600, 700, 800, 900];
const STEPS = WEIGHTS.length - 1;
/** 굵기가 천천히 → 빠르게 → 천천히 변하도록 나눈 시점 (%) */
const at = (k: number) => +((Math.acos(1 - (2 * k) / STEPS) / Math.PI) * 100).toFixed(1);

/**
 * 가늘어졌다 굵어지는 SEOWOL. font-weight를 직접 움직이면 매 프레임 글자를 다시 배치하고 그려서 휴대폰에서 끊긴다.
 * 굵기별 글자를 겹쳐 두고 투명도만 차례로 바꾼다 (GPU가 처리).
 */
export default function BreathingTitle({ className = '' }: { className?: string }) {
  return (
    <h1 className={`grid w-max leading-[0.9] ${className}`}>
      <span className="sr-only">SEOWOL</span>
      {WEIGHTS.map((w, i) => (
        <span
          key={w}
          aria-hidden="true"
          className={`flex bg-linear-100 from-white from-15% via-[#dce3f1] to-[#9fb2da] to-85% bg-clip-text text-transparent select-none [grid-area:1/1] ${i ? 'animate-breathe opacity-0 will-change-[opacity]' : ''}`}
          style={{ fontWeight: w, animationTimingFunction: i ? `linear(0 0% ${at(i - 1)}%, 1 ${at(i)}% 100%)` : undefined }}
        >
          {LETTERS.map(([c, width], j) => <span key={j} className="flex justify-center" style={{ width: `${(width - 0.05).toFixed(3)}em` }}>{c}</span>)}
        </span>
      ))}
    </h1>
  );
}
