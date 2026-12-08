"use client";

// Replaces three old files in one: Questionnaire1.jsx (the short
// screening round), stepTwo.jsx (the detailed per-symptom follow-up), and
// MyComponent.jsx (running the trained model on the final scores). They
// were three components passing data through React Router's
// navigate(..., {state}) — easy to lose if you refreshed the page. Here
// it's one component with a single step variable, so there's one place
// to look when something about the flow needs to change.
//
// The symptom types, in order: 1 inattention, 2 depression, 3 anger,
// 4 irritability, 5 mania, 6 anxiety. Types 1 and 4 are scored as an
// average of their answers (that's what the old project did); the rest
// are summed. That rule is copied as-is from stepTwo.jsx — it's what the
// model was trained to expect as input.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Question = { id: number; symptomType: number; question: string };

const AVERAGED_SYMPTOM_TYPES = [1, 4];

export default function AssessmentFlow() {
  const router = useRouter();
  const [step, setStep] = useState<"screening" | "detail" | "scoring" | "done">("screening");

  const [screeningQuestions, setScreeningQuestions] = useState<Question[]>([]);
  const [screeningIndex, setScreeningIndex] = useState(0);
  const [screeningAnswers, setScreeningAnswers] = useState<Record<number, number[]>>({
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
  });

  const [topSymptomTypes, setTopSymptomTypes] = useState<number[]>([]);
  const [symptomTypeIndex, setSymptomTypeIndex] = useState(0);
  const [detailQuestions, setDetailQuestions] = useState<Question[]>([]);
  const [detailIndex, setDetailIndex] = useState(0);
  const [detailScores, setDetailScores] = useState<Record<number, { sum: number; count: number }>>(
    {},
  );

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/assessment/screening")
      .then((res) => res.json())
      .then(setScreeningQuestions)
      .catch(() => setError("Could not load the questionnaire."));
  }, []);

  function answerScreening(value: number) {
    const question = screeningQuestions[screeningIndex];
    const updated = { ...screeningAnswers };
    updated[question.symptomType] = [...updated[question.symptomType], value];
    setScreeningAnswers(updated);

    const nextIndex = screeningIndex + 1;
    if (nextIndex < screeningQuestions.length) {
      setScreeningIndex(nextIndex);
      return;
    }

    const meanBySymptomType = Object.entries(updated).map(([type, values]) => ({
      symptomType: Number(type),
      mean: values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0,
    }));
    meanBySymptomType.sort((a, b) => b.mean - a.mean);
    const top3 = meanBySymptomType.slice(0, 3).map((item) => item.symptomType);

    setTopSymptomTypes(top3);
    setStep("detail");
    loadDetailQuestions(top3[0]);
  }

  function loadDetailQuestions(symptomType: number) {
    fetch(`/api/assessment/symptom?type=${symptomType}`)
      .then((res) => res.json())
      .then((questions: Question[]) => {
        setDetailQuestions(questions);
        setDetailIndex(0);
      })
      .catch(() => setError("Could not load the follow-up questions."));
  }

  function answerDetail(value: number) {
    const symptomType = topSymptomTypes[symptomTypeIndex];
    const updated = { ...detailScores };
    const current = updated[symptomType] ?? { sum: 0, count: 0 };
    updated[symptomType] = { sum: current.sum + value, count: current.count + 1 };
    setDetailScores(updated);

    const nextQuestionIndex = detailIndex + 1;
    if (nextQuestionIndex < detailQuestions.length) {
      setDetailIndex(nextQuestionIndex);
      return;
    }

    const nextSymptomTypeIndex = symptomTypeIndex + 1;
    if (nextSymptomTypeIndex < topSymptomTypes.length) {
      setSymptomTypeIndex(nextSymptomTypeIndex);
      loadDetailQuestions(topSymptomTypes[nextSymptomTypeIndex]);
      return;
    }

    void finish(updated);
  }

  async function finish(scores: Record<number, { sum: number; count: number }>) {
    setStep("scoring");

    const finalScores: Record<number, number> = {};
    for (let symptomType = 1; symptomType <= 6; symptomType++) {
      const entry = scores[symptomType];
      if (!entry) {
        finalScores[symptomType] = 0;
      } else if (AVERAGED_SYMPTOM_TYPES.includes(symptomType)) {
        finalScores[symptomType] = Math.round((entry.sum / entry.count) * 100) / 100;
      } else {
        finalScores[symptomType] = entry.sum;
      }
    }

    try {
      const tf = await import("@tensorflow/tfjs");
      const model = await tf.loadLayersModel("/tfjs_model/model.json");
      const orderedInputs = Object.keys(finalScores)
        .sort()
        .map((key) => finalScores[Number(key)]);
      const prediction = model.predict(tf.tensor2d([orderedInputs])) as import("@tensorflow/tfjs").Tensor;
      const predictedProfile = (await prediction.argMax(-1).data())[0];

      await fetch("/api/assessment/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topSymptomTypes, finalScores, predictedProfile }),
      });
    } catch {
      setError("Could not score the assessment, but your answers were not lost — try again.");
    }

    setStep("done");
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  if (step === "done") {
    return (
      <div className="flex flex-col items-center gap-4 py-10">
        <p className="text-2xl font-semibold" style={{ color: "var(--color-secondary)" }}>
          Thanks — your assessment has been saved.
        </p>
        <button
          onClick={() => router.push("/dashboard")}
          className="rounded-xl px-6 py-2 text-xl font-semibold"
          style={{ background: "var(--color-seventh)", color: "var(--color-ninth)" }}
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  if (step === "scoring") {
    return <p style={{ color: "var(--color-secondary)" }}>Scoring your answers…</p>;
  }

  const currentQuestion =
    step === "screening" ? screeningQuestions[screeningIndex] : detailQuestions[detailIndex];

  if (!currentQuestion) {
    return <p style={{ color: "var(--color-secondary)" }}>Loading…</p>;
  }

  return (
    <div
      className="mx-auto flex h-[400px] w-[600px] flex-col rounded-lg py-2 pl-9"
      style={{ background: "var(--color-primary)" }}
    >
      <p className="mt-5 text-lg font-semibold">{currentQuestion.question}</p>
      <div className="mt-2 flex flex-col" key={currentQuestion.id}>
        {[0, 1, 2, 3, 4].map((option) => (
          <label key={option} className="mb-2">
            <input
              type="radio"
              name="response"
              value={option}
              onChange={() =>
                step === "screening" ? answerScreening(option) : answerDetail(option)
              }
              className="mr-2"
            />
            {option}
          </label>
        ))}
      </div>
    </div>
  );
}
