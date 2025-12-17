import type { QuizQuestion, QuizOption } from '../types';

// Load PDF.js from CDN
declare global {
  interface Window {
    pdfjsLib: any;
  }
}

export async function extractMCQsFromPDF(file: File): Promise<QuizQuestion[]> {
  // Load PDF.js if not already loaded
  if (!window.pdfjsLib) {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.async = true;
    
    await new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
    
    // Set worker source
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    
    let fullText = '';
    const textItems: any[] = [];
    
    // Extract text content from all pages
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      // Get text with styling information
      const pageText = textContent.items.map((item: any) => {
        textItems.push({
          text: item.str,
          fontName: item.fontName,
          isBold: item.fontName && (item.fontName.includes('Bold') || item.fontName.includes('bold')),
          color: item.color || [0, 0, 0], // Default to black
          x: item.transform[4],
          y: item.transform[5]
        });
        return item.str;
      }).join(' ');
      
      fullText += pageText + '\n';
    }
    
    // Parse questions from extracted text
    return parseQuestionsFromText(fullText, textItems);
    
  } catch (error) {
    console.error('Error extracting PDF:', error);
    throw new Error('Failed to extract questions from PDF');
  }
}

function parseQuestionsFromText(fullText: string, textItems: any[]): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  const lines = fullText.split('\n').filter(line => line.trim());
  
  let currentQuestion: Partial<QuizQuestion> | null = null;
  let questionId = 1;
  
  // Enhanced regex patterns
  const questionPatterns = [
    /^(\d+)\.?\s*(.+)$/,           // "1. Question text" or "1 Question text"
    /^Q(\d+)[\.:]?\s*(.+)$/i,     // "Q1: Question text" or "Q1. Question text"
    /^Question\s+(\d+)[\.:]?\s*(.+)$/i, // "Question 1: Question text"
    /^(\d+)[\)\.]\s*(.+)$/        // "1) Question text" or "1. Question text"
  ];
  
  const optionPattern = /^([A-Da-d])[\.\)]\s*(.+)$/;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (!line) continue;
    
    // Check if this line is a question
    let isQuestion = false;
    let questionText = '';
    
    for (const pattern of questionPatterns) {
      const match = line.match(pattern);
      if (match) {
        isQuestion = true;
        questionText = match[2] || match[1];
        break;
      }
    }
    
    if (isQuestion) {
      // Save previous question if exists
      if (currentQuestion && currentQuestion.text && currentQuestion.options) {
        questions.push({
          id: questionId++,
          text: currentQuestion.text,
          options: currentQuestion.options,
          userAnswer: null
        });
      }
      
      // Start new question
      currentQuestion = {
        text: questionText.trim(),
        options: []
      };
    } 
    // Check if this line is an option
    else if (currentQuestion && optionPattern.test(line)) {
      const match = line.match(optionPattern);
      if (match) {
        const letter = match[1].toUpperCase() as 'A' | 'B' | 'C' | 'D';
        const optionText = match[2].trim();
        
        // Check if this option is marked as correct (bold or colored text)
        const isCorrect = isOptionMarkedCorrect(line, textItems);
        
        currentQuestion.options = currentQuestion.options || [];
        currentQuestion.options.push({
          letter,
          text: optionText,
          isCorrect
        });
      }
    }
    // If it's text that doesn't match patterns, append to current question or option
    else if (currentQuestion) {
      if (currentQuestion.text && currentQuestion.options && currentQuestion.options.length === 0) {
        // Still building question text
        currentQuestion.text += ' ' + line;
      } else if (currentQuestion.options && currentQuestion.options.length > 0) {
        // Append to last option
        const lastOption = currentQuestion.options[currentQuestion.options.length - 1];
        lastOption.text += ' ' + line;
      }
    }
  }
  
  // Add the last question
  if (currentQuestion && currentQuestion.text && currentQuestion.options) {
    questions.push({
      id: questionId++,
      text: currentQuestion.text,
      options: currentQuestion.options,
      userAnswer: null
    });
  }
  
  // If no questions found, try a simpler parsing approach
  if (questions.length === 0) {
    return fallbackParsing(lines);
  }
  
  return questions;
}

function isOptionMarkedCorrect(optionText: string, textItems: any[]): boolean {
  // Look for the option text in the text items and check if it's bold or colored
  const optionWords = optionText.toLowerCase().split(' ').filter((w: string) => w.length > 2);
  
  for (const item of textItems) {
    const itemText = item.text.toLowerCase();
    const itemWords = itemText.split(' ').filter((w: string) => w.length > 2);
    
    // Check if this text item contains significant words from the option
    const hasSignificantMatch = optionWords.some((word: string) =>
      itemWords.some((itemWord: string) => itemWord.includes(word) || word.includes(itemWord))
    );
    
    if (hasSignificantMatch) {
      // Check if it's marked as correct (bold or non-black color)
      if (item.isBold || 
          (item.color && (item.color[0] > 0 || item.color[1] > 0 || item.color[2] < 255))) {
        return true;
      }
    }
  }
  
  return false;
}

function fallbackParsing(lines: string[]): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  let questionId = 1;
  
  // Try to group lines into questions and options
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Look for numbered questions
    const questionMatch = line.match(/^(\d+)[\.\)]\s*(.+)$/);
    if (questionMatch) {
      const questionText = questionMatch[2];
      const options: QuizOption[] = [];
      
      // Look for options in the next few lines
      let j = i + 1;
      while (j < lines.length && j < i + 10) { // Look at most 10 lines ahead
        const optionLine = lines[j].trim();
        const optionMatch = optionLine.match(/^([A-Da-d])[\.\)]\s*(.+)$/);
        
        if (optionMatch) {
          options.push({
            letter: optionMatch[1].toUpperCase() as 'A' | 'B' | 'C' | 'D',
            text: optionMatch[2],
            isCorrect: false // Default to false in fallback
          });
        } else if (options.length > 0 && !optionMatch) {
          // If we've found options and now hit a non-option line, stop
          break;
        }
        j++;
      }
      
      if (options.length >= 2) {
        questions.push({
          id: questionId++,
          text: questionText,
          options,
          userAnswer: null
        });
      }
    }
  }
  
  return questions;
}