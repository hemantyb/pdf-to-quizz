import { RotateCcw } from 'lucide-react';

interface SubmitButtonProps {
  onSubmit: () => void;
  onReset: () => void;
  isSubmitted: boolean;
  hasAnswers: boolean;
  score: number;
  totalQuestions: number;
}

export function SubmitButton({
  onSubmit,
  onReset,
  isSubmitted,
  hasAnswers,
  score,
  totalQuestions
}: SubmitButtonProps) {
  if (isSubmitted) {
    return (
      <div className="w-full max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6 text-center">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Quiz Complete!
          </h3>
          <p className="text-lg text-gray-700 mb-4">
            You got <span className="font-bold text-blue-600">{score}</span> out of{' '}
            <span className="font-bold">{totalQuestions}</span> correct.
          </p>
          <button
            onClick={onReset}
            className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            <RotateCcw className="h-4 w-4" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="flex justify-center">
        <button
          onClick={onSubmit}
          disabled={!hasAnswers}
          className={`px-8 py-3 rounded-lg font-medium transition-colors ${
            hasAnswers
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Submit Quiz
        </button>
      </div>
    </div>
  );
}