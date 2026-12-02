// 조리 기록·자주 먹는 조리 음식의 "만드는 방법" 칸 (공용). 적은 만큼 높이가 늘고 줄어듦
import { useLayoutEffect, useRef } from "react";

export function RecipeField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    const border = el.offsetHeight - el.clientHeight;
    el.style.height = `${el.scrollHeight + border}px`;
  }, [value]);
  return (
    <label>만드는 방법
      <textarea ref={ref} className="recipe-field" rows={2} value={value} onChange={(ev) => onChange(ev.target.value)} placeholder="예: 닭가슴살을 굽고 채소와 함께 볶기" />
    </label>
  );
}
