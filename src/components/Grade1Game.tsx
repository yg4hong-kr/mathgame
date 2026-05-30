/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Timer, Trophy, RotateCcw, ArrowLeft, Star, ThumbsUp, AlertCircle } from 'lucide-react';
import { Question } from '../types';
import { generateGrade1Question } from '../utils/mathGenerator';

interface Grade1GameProps {
  onBackToHome: () => void;
}

export default function Grade1Game({ onBackToHome }: Grade1GameProps) {
  const [question, setQuestion] = useState<Question | null>(null);
  const [score, setScore] = useState<number>(0); // questions solved
  const [lives, setLives] = useState<number>(3);
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isGameCleared, setIsGameCleared] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);
  
  // Animation states
  const [runnerState, setRunnerState] = useState<'idle' | 'running' | 'jumping' | 'hit'>('idle');
  const [obstacleExploding, setObstacleExploding] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const totalQuestionsToWin = 8; // solve 8 to reach finish line!

  // Start a new game
  const startGame = () => {
    setScore(0);
    setLives(3);
    setTimeLeft(60);
    setIsGameOver(false);
    setIsGameCleared(false);
    setIsPlaying(true);
    setRunnerState('running');
    setQuestion(generateGrade1Question());
    setFeedback(null);
    setObstacleExploding(false);
  };

  // Timer effect
  useEffect(() => {
    if (isPlaying && timeLeft > 0 && !isGameOver && !isGameCleared) {
      timerRef.current = setTimeout(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isPlaying) {
      // Time up
      setIsGameOver(true);
      setIsPlaying(false);
      setRunnerState('idle');
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, timeLeft, isGameOver, isGameCleared]);

  // Handle answers
  const handleAnswerClick = (selectedOption: string) => {
    if (!question || feedback || isGameOver || !isPlaying) return;

    if (selectedOption === question.answer) {
      // CORRECT
      setFeedback({ isCorrect: true, text: '정답이야! 장애물을 날려버렸어! ✨' });
      setObstacleExploding(true);
      setRunnerState('jumping');
      
      setTimeout(() => {
        const nextScore = score + 1;
        setScore(nextScore);
        setObstacleExploding(false);
        setFeedback(null);

        if (nextScore >= totalQuestionsToWin) {
          setIsGameCleared(true);
          setIsPlaying(false);
          setRunnerState('idle');
        } else {
          setRunnerState('running');
          setQuestion(generateGrade1Question());
        }
      }, 1200);

    } else {
      // WRONG
      const nextLives = lives - 1;
      setLives(nextLives);
      setFeedback({ isCorrect: false, text: '저런! 틀렸어. 생명이 줄어들었어. 😢' });
      setRunnerState('hit');

      setTimeout(() => {
        setFeedback(null);
        if (nextLives <= 0) {
          setIsGameOver(true);
          setIsPlaying(false);
          setRunnerState('idle');
        } else {
          setRunnerState('running');
          setQuestion(generateGrade1Question());
        }
      }, 1200);
    }
  };

  // Progress percentage
  const progressPercent = Math.min((score / totalQuestionsToWin) * 100, 100);

  return (
    <div id="grade1-game-container" className="flex flex-col min-h-[calc(100vh-6rem)] bg-gradient-to-b from-sky-100 to-indigo-50 p-4 md:p-6 rounded-3xl border border-sky-200 shadow-xl max-w-4xl mx-auto overflow-hidden">
      {/* Header Controls */}
      <div className="flex items-center justify-between mb-4">
        <button
          id="g1-back-btn"
          onClick={onBackToHome}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 bg-white/80 hover:bg-white px-3 py-1.5 rounded-full shadow-sm text-sm font-medium transition"
        >
          <ArrowLeft className="w-4 h-4" />
          처음으로
        </button>
        <div className="text-xl font-bold text-sky-800 tracking-tight font-sans">
          학년별 수학: <span className="text-indigo-600 font-extrabold">1학년</span>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex flex-col justify-between">
        {!isPlaying && !isGameOver && !isGameCleared ? (
          /* Introduction Screen */
          <div id="g1-intro-screen" className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-6">
            <div className="relative">
              <span className="text-7xl">🏃‍♂️✨⛰️</span>
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute -top-3 -right-3 text-4xl"
              >
                🎒
              </motion.div>
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-2">
                수학으로 없애라!
              </h1>
              <p className="text-slate-600 text-base max-w-md mx-auto leading-relaxed">
                용감한 어린이가 힘차게 달리고 있어요! <br />
                앞을 가로막는 <span className="font-semibold text-rose-500">수학 문제 장애물</span>을 해결해 넓은 결승선을 통과해 볼까요?
              </p>
            </div>

            <div className="bg-white/80 rounded-2xl p-4 border border-sky-100 shadow-sm text-left text-sm max-w-sm space-y-2">
              <div className="flex items-start gap-2 text-slate-700">
                <span className="text-sky-500">💡</span>
                <span>학년에 알맞은 덧셈과 뺄셈 문제가 나옵니다.</span>
              </div>
              <div className="flex items-start gap-2 text-slate-700">
                <span className="text-rose-500">❤️</span>
                <span>틀릴 때마다 생명이 깎여요 (총 3번의 기회).</span>
              </div>
              <div className="flex items-start gap-2 text-slate-700">
                <span className="text-amber-500">⏰</span>
                <span><strong>1분(60초)</strong> 안에 {totalQuestionsToWin}문제를 해결해야 합니다!</span>
              </div>
            </div>

            <button
              id="g1-start-action"
              onClick={startGame}
              className="px-8 py-4 bg-sky-500 hover:bg-sky-600 active:bg-sky-700 text-white font-bold text-xl rounded-2xl shadow-md hover:shadow-lg transform active:scale-95 transition-all w-full max-w-xs cursor-pointer"
            >
              게임 시작! 🎮
            </button>
          </div>
        ) : isGameOver ? (
          /* Game Over Screen */
          <div id="g1-gameover-screen" className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-6">
            <span className="text-7xl animate-bounce">😭</span>
            <div>
              <h2 className="text-3xl font-extrabold text-slate-800 mb-2">아쉽게도 실패했어요...</h2>
              <p className="text-slate-600">
                {timeLeft === 0 ? '시간이 초과되었습니다!' : '기회를 모두 다 썼어요.'} <br />
                다시 한 번 도전하면서 수학의 왕이 되어보세요!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full justify-center max-w-sm">
              <button
                id="g1-retry-btn"
                onClick={startGame}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold rounded-xl shadow transition"
              >
                다시 도전하기 🔄
              </button>
              <button
                onClick={onBackToHome}
                className="flex-1 py-3 bg-slate-300 hover:bg-slate-400 active:bg-slate-500 text-slate-800 font-bold rounded-xl shadow transition"
              >
                학년 선택으로
              </button>
            </div>
          </div>
        ) : isGameCleared ? (
          /* Success Screen */
          <div id="g1-success-screen" className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-6">
            <div className="relative">
              <span className="text-7xl">🏆🎉🤴</span>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="absolute -top-3 -right-3"
              >
                👑
              </motion.div>
            </div>
            <div>
              <h2 className="text-3xl font-extrabold text-indigo-700 mb-2">탈출 & 완주 성공!</h2>
              <p className="text-slate-600 max-w-md mx-auto">
                대단해요! 60초의 타임어택 결승선을 당당히 통과했습니다! <br />
                당신은 이제 1학년 완벽 수학 해결사입니다.
              </p>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-inner max-w-sm w-full">
              <div className="flex justify-around text-slate-800">
                <div className="text-center">
                  <div className="text-xs text-amber-600 font-bold mb-1">통과 시간</div>
                  <div className="text-xl font-extrabold">{60 - timeLeft}초</div>
                </div>
                <div className="w-[1px] bg-amber-200"></div>
                <div className="text-center">
                  <div className="text-xs text-amber-600 font-bold mb-1">남은 생명</div>
                  <div className="text-xl font-extrabold flex justify-center items-center gap-0.5">
                    {Array.from({ length: lives }).map((_, i) => (
                      <Heart key={i} className="w-5 h-5 fill-rose-500 text-rose-500" />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full justify-center max-w-sm">
              <button
                id="g1-restart-btn"
                onClick={startGame}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold rounded-xl shadow transition"
              >
                한 번 더 하기 🔄
              </button>
              <button
                onClick={onBackToHome}
                className="flex-1 py-3 bg-slate-200 hover:bg-slate-300 active:bg-slate-400 text-slate-800 font-bold rounded-xl shadow transition"
              >
                다른 학년 하러가기
              </button>
            </div>
          </div>
        ) : (
          /* Active Gameplay Screen */
          <div id="g1-active-gameplay" className="flex-1 flex flex-col justify-between">
            {/* Top Info HUD */}
            <div className="grid grid-cols-3 bg-white/90 backdrop-blur-sm rounded-2xl px-4 py-2 border border-sky-100 shadow-sm text-sm mb-4">
              <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                <Timer className="w-4 h-4 text-emerald-500" />
                남은시간: <span className="font-mono text-base font-extrabold text-slate-800">{timeLeft}초</span>
              </div>
              <div className="flex justify-center items-center gap-0.5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Heart
                    key={i}
                    className={`w-5 h-5 transition-all duration-300 ${
                      i < lives ? 'fill-rose-500 text-rose-500 scale-100' : 'text-slate-300 scale-90'
                    }`}
                  />
                ))}
              </div>
              <div className="text-right text-slate-600 font-medium flex items-center justify-end gap-1">
                <Trophy className="w-4 h-4 text-amber-500" />
                완주 현황: <span className="font-extrabold text-indigo-600 text-base">{score}/{totalQuestionsToWin}</span>
              </div>
            </div>

            {/* Run Track and Character Stage */}
            <div className="relative bg-slate-800/10 border border-slate-200/50 rounded-2xl h-44 overflow-hidden shadow-inner flex items-end p-2 mb-6 bg-[linear-gradient(to_bottom,rgb(224,242,254),rgb(241,245,249)_60%,rgb(148,163,184))]">
              {/* Ground Track Line */}
              <div className="absolute bottom-0 left-0 right-0 h-4 bg-slate-600 flex overflow-hidden">
                <div className="w-full h-1 bg-amber-400"></div>
              </div>

              {/* Rolling Background Hills */}
              <div className="absolute inset-y-0 w-[200%] flex text-xs select-none pointer-events-none opacity-35 whitespace-nowrap animate-infinite-scroll">
                🌳🌳🏠🌲🌲🏡🌳🌳🌲🌲🌲🌳🌳
              </div>

              {/* Track Progress Indicator and Finish Line Flag */}
              <div className="absolute top-2 left-4 right-4 bg-white/60 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-500 h-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                ></div>
                <div className="absolute right-0 top-0 text-xs">🏁</div>
              </div>

              {/* Running Kid Character */}
              <motion.div
                id="runner-char"
                className="absolute left-1/4 z-10 select-none pb-2"
                animate={
                  runnerState === 'jumping'
                    ? { y: -50, rotate: 10 }
                    : runnerState === 'hit'
                    ? { rotate: [-10, 10, -10, 0], x: [-10, 5, -5, 0] }
                    : runnerState === 'running'
                    ? { y: [0, -3, 0] }
                    : {}
                }
                transition={
                  runnerState === 'running'
                    ? { repeat: Infinity, duration: 0.4 }
                    : { duration: 0.5 }
                }
              >
                <div className="flex flex-col items-center">
                  {/* Bubble / Reaction */}
                  <AnimatePresence>
                    {runnerState === 'jumping' && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.4 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="bg-emerald-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md absolute -top-8 whitespace-nowrap"
                      >
                        얏호! 🌟
                      </motion.div>
                    )}
                    {runnerState === 'hit' && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.4 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md absolute -top-8 whitespace-nowrap"
                      >
                        아야! 💥
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  {/* Character Icon body */}
                  <div className="text-4xl filter drop-shadow" style={{ transform: 'scaleX(-1)' }}>
                    {runnerState === 'hit' ? '🤕' : runnerState === 'jumping' ? '🏃‍♂️✨' : '🏃‍♂️'}
                  </div>
                </div>
              </motion.div>

              {/* Obstacle Box */}
              <AnimatePresence>
                {!obstacleExploding && question && (
                  <motion.div
                    id="obstacle-block"
                    initial={{ x: 250, opacity: 0 }}
                    animate={{ x: 120, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0, rotate: 180 }}
                    transition={{ type: 'spring', damping: 15 }}
                    className="absolute right-1/4 z-10 select-none pb-3 flex flex-col items-center"
                  >
                    {/* Math problem indicator box hanging over obstacle */}
                    <div className="bg-amber-400 text-amber-950 font-bold border-2 border-amber-500 rounded-xl px-4 py-1.5 shadow-md flex flex-col items-center mb-1">
                      <span className="text-xs text-amber-800">장애물 돌파 문제</span>
                      <span className="text-lg tracking-wide font-extrabold">{question.question}</span>
                    </div>
                    {/* Obstacle rock/wood block */}
                    <div className="bg-yellow-800 border-2 border-yellow-900 rounded-lg w-12 h-10 flex items-center justify-center shadow">
                      <span className="text-sm">🚧</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Explosion Particle Feedback */}
              {obstacleExploding && (
                <div className="absolute right-[35%] bottom-6 flex items-center justify-center">
                  <motion.div
                    initial={{ scale: 0.5, opacity: 1 }}
                    animate={{ scale: 1.8, opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-4xl"
                  >
                    💥✨💨
                  </motion.div>
                </div>
              )}
            </div>

            {/* Answer Options Selector */}
            <div className="space-y-4">
              <div className="text-slate-500 text-center text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                정답을 선택하여 장애물을 격파하고 달리세요!
              </div>

              {question && (
                <div id="g1-options-grid" className="grid grid-cols-2 gap-3">
                  {question.options.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => handleAnswerClick(option)}
                      disabled={!!feedback}
                      className={`h-16 text-xl font-bold rounded-2xl select-none shadow text-slate-800 border-b-4 hover:border-b-2 hover:translate-y-0.5 border-slate-300 hover:bg-white active:bg-slate-100 transition-all ${
                        feedback
                          ? option === question.answer
                            ? 'bg-emerald-500 text-white border-emerald-600 hover:bg-emerald-500 hover:translate-y-0'
                            : 'bg-white opacity-40 hover:bg-white hover:translate-y-0'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}

              {/* Floating Feedback Banner */}
              <div className="h-6 flex items-center justify-center">
                <AnimatePresence>
                  {feedback && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className={`text-sm font-bold flex items-center gap-1 ${
                        feedback.isCorrect ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {feedback.isCorrect ? <ThumbsUp className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                      {feedback.text}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
