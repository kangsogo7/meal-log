// AI에게 묻기 창 (음식 검색·재료로 요리 공통): 질문 입력 → 보내기 → (가운데 로딩) → 결과. 결과 아래 [다시 묻기][기록/추가] 한 줄
import { useEffect, useState, type ReactNode } from "react";
import { formatTrace, getLastTrace } from "../gemini";
import { Sheet, Btn } from "./ui";

export type AiView = "ask" | "result";

export default function AiSheet({ view, prompt, onPrompt, onSend, onClose, onReAsk, waiting, startedAt, time, error, actionLabel, onAction, star, children }: {
  view: AiView;
  prompt: string;
  onPrompt: (s: string) => void;
  onSend: () => void;
  onClose: () => void;
  onReAsk: () => void;
  waiting: boolean;
  /** 기다리기 시작한 시각: 몇 초째인지와 어느 모델에서 기다리는지 보여 줌 */
  startedAt?: number;
  /** 답이 오기까지 걸린 시간 줄 (결과 아래) */
  time?: string;
  error?: string;
  actionLabel: string;
  onAction: () => void;
  /** 결과 제목 오른쪽 (즐겨찾기 별 등) */
  star?: ReactNode;
  /** 결과 내용 (보통 FoodDetail) */
  children?: ReactNode;
}) {
  const done = view === "result" && !waiting && !error && children;
  return (
    <Sheet
      title={view === "ask" ? "AI에게 묻기" : "AI 답"}
      onClose={onClose}
      tall
      action={done ? star : undefined}
      footer={
        view === "result" && !waiting ? (
          <div className="ai-actions">
            <button onClick={onReAsk}>다시 묻기</button>
            {done && <Btn kind="primary" onClick={onAction}>{actionLabel}</Btn>}
          </div>
        ) : undefined
      }
    >
      {view === "ask" ? (
        // 보내기는 입력칸 바로 아래 (키보드가 창 아래쪽을 덮어도 키보드 위에 보이게)
        <div className="form ai-ask">
          <textarea rows={3} value={prompt} onChange={(e) => onPrompt(e.target.value)} placeholder="예: 교촌치킨 허니콤보 한 마리" autoFocus />
          <Btn kind="primary" className="block big" disabled={!prompt.trim()} onClick={onSend}>보내기</Btn>
        </div>
      ) : waiting ? (
        <div className="ai-wait" role="status">
          <span className="spinner" aria-hidden />
          <p>AI가 찾는 중이에요</p>
          <p className="muted small">다른 앱을 써도 돼요</p>
          {startedAt && <Elapsed since={startedAt} />}
        </div>
      ) : error || !children ? (
        <div className="form"><p className="error">{error || "답을 받지 못했어요."}</p>{error && formatTrace(getLastTrace()) && <p className="muted small">{formatTrace(getLastTrace())}</p>}</div>
      ) : (
        <div className="form">{children}{time && <p className="muted small">{time}</p>}</div>
      )}
    </Sheet>
  );
}

/** 기다린 시간 + 지금까지 물어본 모델별 시간 (1초마다) */
function Elapsed({ since }: { since: number }) {
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const trace = formatTrace(getLastTrace());
  return <p className="muted small">{Math.round((Date.now() - since) / 1000)}초째{trace ? ` · 앞서 ${trace.replace(/^[\d.]+초 · /, "")}` : ""}</p>;
}
