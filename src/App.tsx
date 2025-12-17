import { useState } from "react";
import { PDFUploader } from "./components/PDFUploader";
import { QuizContainer } from "./components/QuizContainer";
import { SubmitButton } from "./components/SubmitButton";
import { extractMCQsFromPDF } from "./utils/extractMCQsFromPDF";
import type { QuizQuestion } from "./types";

function App() {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    try {
      const extractedQuestions = await extractMCQsFromPDF(file);
      setQuestions(extractedQuestions);
      setIsSubmitted(false);
    } catch (error) {
      console.error("Error extracting questions:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerSelect = (questionId: number, answer: string) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, userAnswer: answer } : q)),
    );
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
  };

  const handleReset = () => {
    setQuestions((prev) => prev.map((q) => ({ ...q, userAnswer: null })));
    setIsSubmitted(false);
  };

  const hasAnswers = questions.some((q) => q.userAnswer !== null);
  const score = questions.reduce((acc, q) => {
    const correctOption = q.options.find((opt) => opt.isCorrect);
    return acc + (q.userAnswer === correctOption?.letter ? 1 : 0);
  }, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            PDF Quiz Extractor
          </h1>
          <p className="text-gray-600 mt-2">
            Upload a PDF with multiple-choice questions to create an interactive
            quiz
          </p>
        </div>
      </header>

      <main className="py-8">
        {questions.length === 0 ? (
          <PDFUploader onFileUpload={handleFileUpload} isLoading={isLoading} />
        ) : (
          <>
            <QuizContainer
              questions={questions}
              onAnswerSelect={handleAnswerSelect}
              showFeedback={isSubmitted}
            />
            <SubmitButton
              onSubmit={handleSubmit}
              onReset={handleReset}
              isSubmitted={isSubmitted}
              hasAnswers={hasAnswers}
              score={score}
              totalQuestions={questions.length}
            />
          </>
        )}
      </main>
    </div>
  );
}

export default App;
