"use client";

import * as React from "react";
import { getQuestionsByGame, openQuestion } from "@/lib/api/questions.service";
import type { QuestionsByTeam } from "@/lib/api/questions.service";

export function useGameQuestions(gameId: number) {
  const [data, setData] = React.useState<QuestionsByTeam | null>(null);
  const [loading, setLoading] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await getQuestionsByGame(gameId);
      if (res.success) setData(res.data);
    } finally {
      setLoading(false);
    }
  }, [gameId]);

  const markOpened = React.useCallback(async (question_id: number) => {
    await openQuestion(question_id);
    // reload so UI reflects is_opened from backend
    await load();
  }, [load]);

  React.useEffect(() => {
    load();
  }, [load]);

  return { data, loading, reload: load, markOpened };
}
