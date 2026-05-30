/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Timer, Trophy, ArrowLeft, Star, ThumbsUp, AlertCircle } from 'lucide-react';
import { Question } from '../types';
import { generateGrade2Question } from '../utils/mathGenerator';

interface Grade2GameProps {
  onBackToHome: () => void;
}

export default function Grade2Game({ onBackToHome }: Grade2GameProps) {
  const [question, setQuestion] = useState<Question | null>(null);
  const [score, setScore] = useState<number>(0); // successful hits
  const [lives, setLives] = useState<number>(3);
  const [timeLeft, setTimeLeft] = useState<number>(120); // 2 minutes, as specified
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isGameCleared, setIsGameCleared] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: 'hit' | 'out' | 'idle'; text: string } | null>(null);
  
  // Pitching Animation States
  const [pitchKey, setPitchKey] = useState<number>(0);
  const [pitchState, setPitchState] = useState<'idle' | 'pitching' | 'hit' | 'missed'>('idle');
  const [isSwingTriggered, setIsSwingTriggered] = useState<boolean>(false);

  const goalHits = 10;
  const gameDuration = 120;
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const pitchTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Start a new game
  const startGame = () => {
    setScore(0);
    setLives(3);
    setTimeLeft(gameDuration);
    setIsGameOver(false);
    setIsGameCleared(false);
    setIsPlaying(true);
    setFeedback(null);
    setPitchState('idle');
    setIsSwingTriggered(false);
    
    // Generate first question and trigger pitch
    nextPitch();
  };

  // Main Timer Countdown
  useEffect(() => {
    if (isPlaying && timeLeft > 0 && !isGameOver && !isGameCleared) {
      timerRef.current = setTimeout(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isPlaying) {
      setIsGameOver(true);
      setIsPlaying(false);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, timeLeft, isGameOver, isGameCleared]);

  // Clean pitch timers on unmount
  useEffect(() => {
    return () => {
      if (pitchTimerRef.current) clearTimeout(pitchTimerRef.current);
    };
  }, []);

  // Set up next pitch loop
  const nextPitch = () => {
    if (pitchTimerRef.current) clearTimeout(pitchTimerRef.current);
    
    setPitchState('pitching');
    setFeedback(null);
    setIsSwingTriggered(false);
    setQuestion(generateGrade2Question());
    setPitchKey((prev) => prev + 1);

    // If student doesn't answer within 3.5 seconds, it floats past (CATCHER STRIKE/OUT)
    pitchTimerRef.current = setTimeout(() => {
      handleBallPass();
    }, 3500); // Faster pitch timer (3.5 seconds)
  };

  const handleBallPass = () => {
    if (isSwingTriggered || !isPlaying || isGameOver || isGameCleared) return;
    
    setLives((prev) => {
      const nextLives = prev - 1;
      if (nextLives <= 0) {
        setIsGameOver(true);
        setIsPlaying(false);
      }
      return nextLives;
    });

    setPitchState('missed');
    setFeedback({ type: 'out', text: '스트라이크! 공이 지나가버렸어! ⚾' });

    setTimeout(() => {
      if (lives > 1 && isPlaying && !isGameOver) {
        nextPitch();
      }
    }, 2000);
  };

  // Bat Swing trigger
  const handleSwingChoice = (selectedOption: string) => {
    if (isSwingTriggered || !question || !isPlaying || isGameOver || isGameCleared) return;
    
    setIsSwingTriggered(true);
    if (pitchTimerRef.current) clearTimeout(pitchTimerRef.current);

    if (selectedOption === question.answer) {
      // HIT!
      setScore((prev) => {
        const nextScore = prev + 1;
        if (nextScore >= goalHits) {
          setIsGameCleared(true);
          setIsPlaying(false);
        }
        return nextScore;
      });
      setPitchState('hit');
      setFeedback({ type: 'hit', text: '안타! 쩌어억! 엄청난 타격입니다! ☄️⚾' });

      setTimeout(() => {
        if (score + 1 < goalHits && isPlaying && !isGameOver) {
          nextPitch();
        }
      }, 2000);
    } else {
      // MISS/OUT!
      setLives((prev) => {
        const nextLives = prev - 1;
        if (nextLives <= 0) {
          setIsGameOver(true);
          setIsPlaying(false);
        }
        return nextLives;
      });
      setPitchState('missed');
      setFeedback({ type: 'out', text: '헛스윙 스트라이크! 아쉽습니다! 😢' });

      setTimeout(() => {
        if (lives > 1 && isPlaying && !isGameOver) {
          nextPitch();
        }
      }, 2000);
    }
  };

  return (
    <div id="grade2-game-container" className="flex flex-col min-h-[calc(100vh-6rem)] bg-gradient-to-b from-emerald-50 to-teal-100 p-4 md:p-6 rounded-3xl border border-emerald-200 shadow-xl max-w-4xl mx-auto overflow-hidden">
      {/* Header Controls */}
      <div className="flex items-center justify-between mb-4">
        <button
          id="g2-back-btn"
          onClick={onBackToHome}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 bg-white/80 hover:bg-white px-3 py-1.5 rounded-full shadow-sm text-sm font-medium transition"
        >
          <ArrowLeft className="w-4 h-4" />
          처음으로
        </button>
        <div className="text-xl font-bold text-emerald-800 tracking-tight font-sans">
          학년별 수학: <span className="text-emerald-600 font-extrabold">2학년</span>
        </div>
      </div>

      {/* Main Panel */}
      <div className="flex-1 flex flex-col justify-between">
        {!isPlaying && !isGameOver && !isGameCleared ? (
          /* Introduction Screen */
          <div id="g2-intro-screen" className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-6">
            <div className="relative">
              <span className="text-7xl">⚾🏟️🧢</span>
              <motion.div
                animate={{ scale: [1, 1.15, 1], rotate: [0, 15, -15, 0] }}
                transition={{ repeat: Infinity, duration: 2.5 }}
                className="absolute -top-3 -right-3 text-4xl"
              >
                🥎
              </motion.div>
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-2">
                수학으로 쳐라!
              </h1>
              <p className="text-slate-600 text-base max-w-md mx-auto leading-relaxed">
                시원한 야구 경기장에 오신 것을 환영합니다! <br />
                투수가 던져오는 <span className="font-semibold text-emerald-600">수학 공</span>의 문제를 맞히면 경쾌한 타격과 함께 날아갑니다!
              </p>
            </div>

            <div className="bg-white/80 rounded-2xl p-4 border border-emerald-100 shadow-sm text-left text-sm max-w-sm space-y-2">
              <div className="flex items-start gap-2 text-slate-700">
                <span className="text-emerald-500">⚾</span>
                <span>공 위에 적힌 수학 문제를 보고 올바른 답을 고르세요.</span>
              </div>
              <div className="flex items-start gap-2 text-slate-700">
                <span className="text-amber-500">⚡</span>
                <span>야구공이 시원하게 회전하며 날아옵니다! 빠르게 판단해서 맞춰 보세요.</span>
              </div>
              <div className="flex items-start gap-2 text-slate-700">
                <span className="text-rose-500">❤️</span>
                <span>오답을 치거나 공을 놓치면 스트라이크! 생명이 깎여요 (기회 3번)</span>
              </div>
              <div className="flex items-start gap-2 text-slate-700">
                <span className="text-indigo-500">⏳</span>
                <span>제한 시간은 <strong>2분(120초)</strong>이며, {goalHits}안타를 기록하면 승리합니다!</span>
              </div>
            </div>

            <button
              id="g2-start-action"
              onClick={startGame}
              className="px-8 py-4 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white font-bold text-xl rounded-2xl shadow-md hover:shadow-lg transform active:scale-95 transition-all w-full max-w-xs cursor-pointer"
            >
              게임 시작! ⚾🏟️
            </button>
          </div>
        ) : isGameOver ? (
          /* Game Over Screen */
          <div id="g2-gameover-screen" className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-6">
            <span className="text-7xl animate-bounce">⚾💔</span>
            <div>
              <h2 className="text-3xl font-extrabold text-slate-800 mb-2">삼진 아웃 되었습니다...</h2>
              <p className="text-slate-600">
                {timeLeft === 0 ? '제한 시간이 다 지난 상황입니다.' : '3번의 스트라이크 아웃을 기록했어요.'} <br />
                다시 영점을 맞추어 멋진 메이저리그 홈런 타자가 되어 볼까요?
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full justify-center max-w-sm">
              <button
                id="g2-retry-btn"
                onClick={startGame}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold rounded-xl shadow transition"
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
          <div id="g2-success-screen" className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-6">
            <div className="relative">
              <span className="text-7xl">⚾🎆🌌🎖️</span>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: [1, 1.25, 1], rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute -top-3 -right-3 text-4xl"
              >
                👑
              </motion.div>
            </div>
            <div>
              <h2 className="text-3xl font-extrabold text-teal-700 mb-2">메이저리그 명예의 전당 등극!</h2>
              <p className="text-slate-600 max-w-md mx-auto">
                축하합니다! 눈부신 연속 홈런으로 {goalHits}안타를 달성하고 멋지게 시간 내에 클리어했습니다!
              </p>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shadow-inner max-w-sm w-full">
              <div className="flex justify-around text-slate-800">
                <div className="text-center">
                  <div className="text-xs text-teal-600 font-bold mb-1">달성 안타</div>
                  <div className="text-xl font-extrabold text-teal-700">{score} 안타</div>
                </div>
                <div className="w-[1px] bg-emerald-200"></div>
                <div className="text-center">
                  <div className="text-xs text-teal-600 font-bold mb-1">남은 시간</div>
                  <div className="text-xl font-extrabold">{timeLeft}초</div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full justify-center max-w-sm">
              <button
                id="g2-restart-btn"
                onClick={startGame}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold rounded-xl shadow transition"
              >
                다시 하기 🔄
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
          <div id="g2-active-gameplay" className="flex-1 flex flex-col justify-between">
            {/* Scoreboard Info Panel */}
            <div className="grid grid-cols-3 bg-white/95 rounded-2xl px-4 py-2 border border-emerald-100 shadow-sm text-sm mb-4">
              <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                <Timer className="w-4 h-4 text-teal-500" />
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
                안타 점수: <span className="font-extrabold text-emerald-600 text-base">{score}/{goalHits}</span>
              </div>
            </div>

            {/* Baseball Field visual Stage */}
            <div className="relative bg-teal-800/10 border border-emerald-200/50 rounded-2xl h-52 overflow-hidden shadow-inner flex items-end p-2 mb-4 bg-gradient-to-sky from-sky-100 via-sky-50 to-emerald-800/20">
              {/* Field Grass lines */}
              <div className="absolute inset-x-0 bottom-0 h-16 bg-emerald-600 border-t-4 border-emerald-500">
                {/* Chalk infield line */}
                <div className="absolute top-2 w-[150%] h-1 border-t-2 border-white/65 origin-top-left rotate-[10deg]"></div>
                {/* Batter plate */}
                <div className="absolute right-8 bottom-2 w-8 h-5 bg-stone-100 border border-stone-300 rounded-s-md skew-x-12"></div>
                {/* Pitcher mound */}
                <div className="absolute left-8 bottom-3 w-10 h-4 bg-amber-700/40 rounded-full"></div>
              </div>

              {/* Pitcher element */}
              <div className="absolute left-10 bottom-6 flex flex-col items-center">
                <span className="text-4xl filter drop-shadow">🧑‍⚾️</span>
                <span className="bg-emerald-700 text-stone-100 text-[9px] px-1.5 rounded font-extrabold shadow mt-0.5">투수</span>
              </div>

              {/* Batter element */}
              <motion.div
                id="batter-entity"
                className="absolute right-8 bottom-6 flex flex-col items-center"
                animate={
                  pitchState === 'hit'
                    ? { rotate: [0, -45, 20, 0], scale: [1, 1.1, 1] }
                    : pitchState === 'missed' && isSwingTriggered
                    ? { rotate: [0, -35, 45, 0] }
                    : { rotate: [0, -3, 3, 0] }
                }
                transition={
                  pitchState === 'idle'
                    ? { repeat: Infinity, duration: 1.5 }
                    : { duration: 0.6 }
                }
              >
                <div className="relative">
                  {/* Bat indicator */}
                  <motion.div
                    className="absolute -left-4 top-0 text-2xl origin-bottom-right"
                    animate={
                      isSwingTriggered
                        ? { rotate: [45, -70, 45] }
                        : { rotate: [30, 40, 30] }
                    }
                    transition={{ duration: 0.4 }}
                  >
                    🏏
                  </motion.div>
                  <span className="text-4xl filter drop-shadow block">🧑‍⚾️</span>
                </div>
                <span className="bg-amber-600 text-stone-100 text-[9px] px-1.5 rounded font-extrabold shadow mt-0.5">타자</span>
              </motion.div>

              {/* Slow Floating Baseball with Question */}
              <AnimatePresence>
                {pitchState === 'pitching' && question && (
                  <motion.div
                    key={pitchKey}
                    initial={{ left: '15%', y: -20, scale: 0.7, rotate: 0 }}
                    animate={{
                      left: '95%',
                      y: 5,
                      scale: 1.4,
                      rotate: 360,
                    }}
                    exit={
                      pitchState === 'hit'
                        ? { left: '-10%', y: -240, scale: 1.8, opacity: [1, 0.5, 0] }
                        : pitchState === 'missed'
                        ? { left: '110%', y: 15, scale: 0.8, opacity: [1, 0] }
                        : { opacity: 0 }
                    }
                    transition={{
                      duration: 3.2,
                      ease: 'linear',
                    }}
                    className="absolute bottom-16 z-20 flex flex-col items-center cursor-pointer select-none"
                  >
                    {/* The Baseball circle itself */}
                    <div className="w-14 h-14 bg-white border-2 border-red-500 rounded-full flex flex-col items-center justify-center shadow-lg relative aspect-square">
                      <div className="absolute top-0 opacity-20 text-[10px] text-red-500 font-bold font-mono">2</div>
                      {/* Red baseball stitches mock */}
                      <div className="absolute inset-1 border border-dashed border-red-400 rounded-full opacity-40"></div>
                      <span className="text-xs font-extrabold tracking-tighter text-slate-900 z-10 font-sans">
                        {question.question.split(' ')[0]}
                      </span>
                      <span className="text-[10px] font-extrabold text-rose-600 z-10 leading-none">
                        {question.question.split(' ')[1]} {question.question.split(' ')[2]}
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Pitch Visual Feedback Word overlay */}
              <AnimatePresence>
                {feedback && (
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1.2, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-[1px] rounded-2xl z-20"
                  >
                    <div className="bg-white/95 rounded-2xl px-6 py-4 shadow-xl text-center max-w-xs border border-emerald-150">
                      <div className="text-3xl mb-1">
                        {feedback.type === 'hit' ? '☄️⚾🎇' : '❌⚾'}
                      </div>
                      <p className="text-slate-800 font-extrabold text-base leading-snug">
                        {feedback.text}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Answer Selector Input Options */}
            <div className="space-y-4">
              <div className="text-slate-500 text-center text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 mb-1 bg-white/60 py-1.5 rounded-xl border border-dotted border-emerald-300">
                <AlertCircle className="w-3.5 h-3.5 text-emerald-500" />
                올바른 답을 고르면 바로 호쾌하게 방망이를 휘두릅니다!
              </div>

              {question && (
                <div id="g2-options-box" className="grid grid-cols-2 gap-3">
                  {question.options.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => handleSwingChoice(option)}
                      disabled={isSwingTriggered}
                      className={`h-14 font-extrabold text-lg rounded-2xl shadow transition-all hover:bg-emerald-50 border-b-4 hover:border-b-2 hover:translate-y-0.5 active:bg-emerald-100 ${
                        isSwingTriggered
                          ? option === question.answer
                            ? 'bg-emerald-500 text-white border-emerald-600 hover:bg-emerald-500 hover:translate-y-0'
                            : 'bg-white opacity-40 hover:bg-white border-slate-200'
                          : 'bg-white border-slate-200 text-slate-800'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
