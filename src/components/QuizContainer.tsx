import { QuizQuestion } from "./QuizQuestion";
import type { QuizQuestion as QuizQuestionType } from "../types";

interface QuizContainerProps {
  questions: QuizQuestionType[];
  onAnswerSelect: (questionId: number, answer: string) => void;
  showFeedback: boolean;
}

export function QuizContainer({
  questions,
  onAnswerSelect,
  showFeedback,
}: QuizContainerProps) {
  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Quiz Questions ({questions.length})
        </h2>
        <p className="text-gray-600 mt-1">
          Select one answer for each question
        </p>
      </div>

      <div className="space-y-6">
        {questions.map((question) => (
          <QuizQuestion
            key={question.id}
            id={question.id}
            text={question.text}
            options={question.options}
            userAnswer={question.userAnswer}
            showFeedback={showFeedback}
            onAnswerSelect={onAnswerSelect}
          />
        ))}
      </div>
    </div>
  );
}
