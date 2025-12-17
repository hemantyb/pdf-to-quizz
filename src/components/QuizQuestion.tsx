import { Check, X } from 'lucide-react';

interface QuizOption {
  letter: 'A' | 'B' | 'C' | 'D';
  text: string;
  isCorrect: boolean;
}

interface QuizQuestionProps {
  id: number;
  text: string;
  options: QuizOption[];
  userAnswer: string | null;
  showFeedback: boolean;
  onAnswerSelect: (questionId: number, answer: string) => void;
}

export function QuizQuestion({
  id,
  text,
  options,
  userAnswer,
  showFeedback,
  onAnswerSelect
}: QuizQuestionProps) {
  const getOptionStyle = (option: QuizOption) => {
    const isSelected = userAnswer === option.letter;
    
    if (!showFeedback) {
      return isSelected
        ? 'border-blue-500 bg-blue-50 text-blue-900'
        : 'border-gray-300 bg-white hover:bg-gray-50';
    }

    if (option.isCorrect) {
      return 'border-green-500 bg-green-50 text-green-900';
    }

    if (isSelected && !option.isCorrect) {
      return 'border-red-500 bg-red-50 text-red-900';
    }

    return 'border-gray-300 bg-white text-gray-700';
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        {id}. {text}
      </h3>
      <div className="space-y-3">
        {options.map((option) => (
          <button
            key={option.letter}
            onClick={() => !showFeedback && onAnswerSelect(id, option.letter)}
            disabled={showFeedback}
            className={`w-full text-left p-4 rounded-lg border-2 transition-colors flex items-center justify-between ${getOptionStyle(option)}`}
          >
            <span className="flex items-center gap-3">
              <span className="font-semibold">{option.letter}.</span>
              <span>{option.text}</span>
            </span>
            {showFeedback && (
              <span>
                {option.isCorrect ? (
                  <Check className="h-5 w-5 text-green-600" />
                ) : (
                  userAnswer === option.letter && <X className="h-5 w-5 text-red-600" />
                )}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}