'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useAntiCheat } from '../hooks/useAntiCheat';
import { questions } from '../data/questions';

type Step = 'LOGIN' | 'INSTRUCTIONS' | 'EXAM' | 'RESULTS';

export default function Home() {
  const [step, setStep] = useState<Step>('LOGIN');
  const [cadetName, setCadetName] = useState('');
  const [regimentalNumber, setRegimentalNumber] = useState('');

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState(30 * 60); // 30 mins

  const submitExam = async () => {
    setStep('RESULTS');
    const score = calculateScore();
    const percentage = (score / questions.length) * 100;

    try {
      await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          regimentalNumber,
          cadetName,
          score,
          percentage,
          passed: percentage >= 50,
          timeTakenSec: (30 * 60) - timeLeft,
          violationsCount: violations
        })
      });
    } catch (e) {
      console.error(e);
    }
  };

  const { violations, enterFullscreen } = useAntiCheat(submitExam);

  useEffect(() => {
    if (step === 'EXAM' && timeLeft > 0) {
      const timerId = setInterval(() => setTimeLeft((t) => t - 1), 1000);
      return () => clearInterval(timerId);
    } else if (timeLeft === 0 && step === 'EXAM') {
      submitExam();
    }
  }, [step, timeLeft]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cadetName.trim() && regimentalNumber.trim()) {
      setStep('INSTRUCTIONS');
    }
  };

  const startExam = () => {
    enterFullscreen();
    setStep('EXAM');
  };

  const handleOptionSelect = (option: string) => {
    setAnswers({
      ...answers,
      [questions[currentQuestionIndex].id]: option
    });
  };

  const calculateScore = () => {
    let score = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) {
        score++;
      }
    });
    return score;
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (step === 'RESULTS') {
    const score = calculateScore();
    const percentage = (score / questions.length) * 100;
    return (
      <div className="min-h-screen bg-[#F2F2F7] text-[#1C1C1E] font-sans flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-2xl w-full bg-white p-6 sm:p-10 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.08)] text-center relative overflow-hidden">
          <div className={`absolute top-0 left-0 w-full h-1.5 ${percentage >= 50 ? 'bg-[#34C759]' : 'bg-[#FF3B30]'}`} />
          <h2 className="text-2xl sm:text-3xl font-semibold mb-2">Exam Results</h2>
          <p className="text-[#8E8E93] text-sm sm:text-base mb-6 font-medium">Kamaraj College of Engineering & Tech - NCC Unit</p>

          <div className="bg-[#F2F2F7] p-4 rounded-xl mb-8 inline-block text-left mx-auto">
            <p className="text-sm text-[#8E8E93] uppercase font-semibold tracking-wider">Cadet Details</p>
            <p className="text-lg font-semibold text-[#1C1C1E]">{cadetName}</p>
            <p className="text-sm font-mono text-[#007AFF]">{regimentalNumber}</p>
          </div>

          <div className="text-6xl sm:text-7xl font-bold mb-4">
            {score} <span className="text-3xl sm:text-4xl text-[#C7C7CC]">/ {questions.length}</span>
          </div>
          <p className={`text-xl sm:text-2xl font-semibold mb-8 sm:mb-10 ${percentage >= 50 ? 'text-[#34C759]' : 'text-[#FF3B30]'}`}>
            {percentage >= 50 ? 'Passed' : 'Failed'} ({percentage.toFixed(1)}%)
          </p>

          <div className="flex flex-col sm:flex-row justify-around gap-4 bg-[#F2F2F7] p-6 rounded-2xl">
            <div>
              <p className="text-[#8E8E93] text-xs sm:text-sm font-semibold uppercase tracking-wider mb-1">Violations</p>
              <p className="text-[#FF3B30] font-bold text-xl">{violations}</p>
            </div>
            <div className="hidden sm:block w-px bg-[#D1D1D6]"></div>
            <div>
              <p className="text-[#8E8E93] text-xs sm:text-sm font-semibold uppercase tracking-wider mb-1">Time Taken</p>
              <p className="font-bold text-xl">{formatTime((30 * 60) - timeLeft)}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-[#F2F2F7] text-[#1C1C1E] font-sans pb-20 select-none">
      {/* iOS Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-[#E5E5EA] p-3 sm:p-4 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-2">
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="relative w-[60px] h-[30px] sm:w-[120px] sm:h-[50px]">
                <Image src="/kcet.png" alt="KCET Logo" fill className="object-contain" />
              </div>
              <div className="w-px h-6 sm:h-10 bg-[#E5E5EA]"></div>
              <div className="relative w-[30px] h-[30px] sm:w-[50px] sm:h-[50px]">
                <Image src="/ncc_logo.png" alt="NCC Logo" fill className="object-contain" />
              </div>
            </div>
            <div className="hidden lg:block">
              <h1 className="text-lg font-semibold tracking-tight">Kamaraj College of Engineering & Tech</h1>
              <p className="text-[#007AFF] text-sm font-medium">NCC Secure Portal</p>
            </div>
          </div>
          {step === 'EXAM' && (
            <div className="flex items-center">
              <div className={`px-3 py-1 sm:px-4 sm:py-1.5 rounded-full font-semibold font-mono text-base sm:text-lg tracking-wider ${timeLeft < 300 ? 'bg-[#FF3B30]/10 text-[#FF3B30]' : 'bg-[#F2F2F7] text-[#1C1C1E]'}`}>
                {formatTime(timeLeft)}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto p-3 sm:p-4 md:p-6 mt-2 sm:mt-6">

        {step === 'LOGIN' && (
          <div className="bg-white p-6 sm:p-10 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] max-w-md mx-auto text-center mt-10">
            <h2 className="text-2xl font-semibold mb-2 tracking-tight">Cadet Login</h2>
            <p className="text-[#8E8E93] text-sm mb-8 font-medium">Please enter your details to proceed to the exam.</p>

            <form onSubmit={handleLoginSubmit} className="space-y-5 text-left">
              <div>
                <label className="block text-sm font-semibold text-[#8E8E93] uppercase tracking-wider mb-2 ml-1">Full Name</label>
                <input
                  type="text"
                  value={cadetName}
                  onChange={(e) => setCadetName(e.target.value)}
                  placeholder="e.g. Name"
                  required
                  className="w-full bg-[#F2F2F7] border border-[#E5E5EA] px-4 py-3.5 rounded-xl outline-none focus:border-[#007AFF] focus:bg-white transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#8E8E93] uppercase tracking-wider mb-2 ml-1">Regimental Number</label>
                <input
                  type="text"
                  value={regimentalNumber}
                  onChange={(e) => setRegimentalNumber(e.target.value)}
                  placeholder="e.g. TN20SDA123456"
                  required
                  className="w-full bg-[#F2F2F7] border border-[#E5E5EA] px-4 py-3.5 rounded-xl outline-none focus:border-[#007AFF] focus:bg-white transition-colors uppercase font-mono"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#007AFF] text-white font-semibold py-3.5 rounded-xl active:bg-[#0056B3] transition-colors text-lg mt-4"
              >
                Continue
              </button>
            </form>
          </div>
        )}

        {step === 'INSTRUCTIONS' && (
          <div className="bg-white p-6 sm:p-8 md:p-12 rounded-3xl sm:rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] max-w-2xl mx-auto text-center mt-6">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-[#F2F2F7] rounded-full flex items-center justify-center mx-auto mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 sm:h-10 sm:w-10 text-[#007AFF]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold mb-2 tracking-tight">Secure Examination</h2>
            <p className="text-[#007AFF] font-mono font-medium mb-6">{regimentalNumber}</p>

            <div className="text-left space-y-3 sm:space-y-4 text-[#3A3A3C] text-sm sm:text-[15px] bg-[#F2F2F7] p-5 sm:p-6 rounded-2xl mb-8">
              <p className="flex gap-3"><span className="text-[#FF3B30] flex-shrink-0">●</span> Strict Anti-Cheat enabled. Any violation will instantly submit your exam.</p>
              <p className="flex gap-3"><span className="text-[#007AFF] flex-shrink-0">●</span> Do not exit Fullscreen mode.</p>
              <p className="flex gap-3"><span className="text-[#007AFF] flex-shrink-0">●</span> Do not switch tabs, minimize, or let your screen turn off.</p>
              <p className="flex gap-3"><span className="text-[#007AFF] flex-shrink-0">●</span> Selecting text, clicking outside, or using shortcuts is blocked.</p>
              <p className="flex gap-3"><span className="text-[#007AFF] flex-shrink-0">●</span> Duration: 30 Minutes. Total Questions: {questions.length}.</p>
            </div>

            <button
              onClick={startExam}
              className="w-full bg-[#007AFF] text-white font-semibold py-3.5 sm:py-4 rounded-xl sm:rounded-2xl active:bg-[#0056B3] transition-colors text-base sm:text-lg"
            >
              Start Exam
            </button>
          </div>
        )}

        {step === 'EXAM' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start flex-col-reverse lg:flex-row">
            {/* Navigator panel (Moves to bottom on mobile, side on desktop) */}
            <div className="lg:col-span-4 lg:col-start-9 bg-white p-4 sm:p-6 rounded-3xl sm:rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] lg:sticky top-24 order-2 lg:order-2">
              <h4 className="font-semibold mb-3 sm:mb-4 text-[#1C1C1E]">Navigator</h4>
              <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-2 max-h-[30vh] sm:max-h-[40vh] overflow-y-auto pr-1 sm:pr-2 custom-scrollbar">
                {questions.map((q, i) => (
                  <button
                    key={q.id}
                    onClick={() => setCurrentQuestionIndex(i)}
                    className={`w-full aspect-square flex items-center justify-center rounded-xl text-xs sm:text-[15px] font-semibold transition-all
                      ${currentQuestionIndex === i
                        ? 'border-2 border-[#007AFF] text-[#007AFF]'
                        : answers[q.id]
                          ? 'bg-[#007AFF] text-white'
                          : 'bg-[#F2F2F7] text-[#8E8E93] hover:bg-[#E5E5EA]'
                      }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>

              <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-[#E5E5EA]">
                <div className="flex justify-between text-[11px] sm:text-[13px] font-medium text-[#8E8E93] mb-4 px-1 sm:px-2">
                  <span className="flex items-center gap-1.5 sm:gap-2"><div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-[#007AFF] rounded-full"></div> Answered</span>
                  <span className="flex items-center gap-1.5 sm:gap-2"><div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-[#F2F2F7] rounded-full border border-[#D1D1D6]"></div> Unanswered</span>
                </div>
                <button
                  onClick={submitExam}
                  className="w-full py-3 sm:py-4 bg-[#FF3B30] text-white font-semibold rounded-xl active:bg-[#D70015] transition-colors text-sm sm:text-base"
                >
                  Submit Exam
                </button>
              </div>
            </div>

            {/* Question Area */}
            <div className="lg:col-span-8 lg:col-start-1 bg-white p-5 sm:p-6 md:p-10 rounded-3xl sm:rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] order-1 lg:order-1">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 sm:mb-8 gap-3 sm:gap-0">
                <div>
                  <span className="text-[#8E8E93] text-xs sm:text-sm font-semibold uppercase tracking-wider">Question {currentQuestionIndex + 1} of {questions.length}</span>
                  <h3 className="text-xl sm:text-2xl font-semibold mt-1.5 sm:mt-2 leading-snug">
                    {currentQuestion.text}
                  </h3>
                </div>
                <span className="bg-[#F2F2F7] px-3 py-1 rounded-full text-[10px] sm:text-xs font-semibold text-[#8E8E93] uppercase whitespace-nowrap self-start sm:self-auto sm:ml-4">
                  {currentQuestion.category}
                </span>
              </div>

              <div className="space-y-2.5 sm:space-y-3">
                {currentQuestion.options.map((opt, i) => (
                  <label
                    key={i}
                    className={`flex items-center gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl border-2 cursor-pointer transition-all active:scale-[0.99]
                      ${answers[currentQuestion.id] === opt
                        ? 'border-[#007AFF] bg-[#007AFF]/5'
                        : 'border-[#E5E5EA] bg-white hover:border-[#D1D1D6]'}`}
                  >
                    <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0
                      ${answers[currentQuestion.id] === opt ? 'border-[#007AFF]' : 'border-[#C7C7CC]'}`}>
                      {answers[currentQuestion.id] === opt && <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-[#007AFF] rounded-full" />}
                    </div>
                    <input
                      type="radio"
                      name={`question-${currentQuestion.id}`}
                      className="hidden"
                      checked={answers[currentQuestion.id] === opt}
                      onChange={() => handleOptionSelect(opt)}
                    />
                    <span className={`text-base sm:text-[17px] ${answers[currentQuestion.id] === opt ? 'text-[#1C1C1E] font-medium' : 'text-[#3A3A3C]'}`}>
                      {opt}
                    </span>
                  </label>
                ))}
              </div>

              <div className="mt-8 sm:mt-12 flex justify-between items-center pt-5 sm:pt-6 border-t border-[#E5E5EA]">
                <button
                  onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentQuestionIndex === 0}
                  className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold text-[#007AFF] bg-[#F2F2F7] active:bg-[#E5E5EA] transition-colors disabled:opacity-40 disabled:active:bg-[#F2F2F7] text-sm sm:text-base"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentQuestionIndex(prev => Math.min(questions.length - 1, prev + 1))}
                  disabled={currentQuestionIndex === questions.length - 1}
                  className="px-7 sm:px-8 py-2.5 sm:py-3 rounded-xl font-semibold text-white bg-[#007AFF] active:bg-[#0056B3] transition-colors disabled:opacity-40 disabled:active:bg-[#007AFF] text-sm sm:text-base"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
