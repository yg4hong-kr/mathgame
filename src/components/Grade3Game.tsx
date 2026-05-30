/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Timer, Trophy, ArrowLeft, Trash2, HelpCircle, Utensils, Sparkles } from 'lucide-react';
import { Question } from '../types';
import { generateGrade3Question, shuffleArray } from '../utils/mathGenerator';

interface Grade3GameProps {
  onBackToHome: () => void;
}

const FOODS = [
  { emoji: '🍔', name: '맛있는 햄버거' },
  { emoji: '🍕', name: '치즈 페페로니 피자' },
  { emoji: '🍣', name: '모듬 초밥 세트' },
  { emoji: '🍜', name: '얼큰한 라면' },
  { emoji: '🍰', name: '달콤한 딸기 케이크' },
  { emoji: '🍗', name: '바삭한 크리스피 치킨' },
  { emoji: '🍿', name: '버터 카라멜 팝콘' },
];

export default function Grade3Game({ onBackToHome }: Grade3GameProps) {
  const [score, setScore] = useState<number>(0); // eaten count
  const [timeLeft, setTimeLeft] = useState<number>(60); // 1 minute limit
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isGameCleared, setIsGameCleared] = useState<boolean>(false);
  
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [currentFood, setCurrentFood] = useState<{ emoji: string; name: string }>(FOODS[0]);
  const [reaction, setReaction] = useState<'idle' | 'eating' | 'dislike'>('idle');
  const [floatingFeedback, setFloatingFeedback] = useState<string | null>(null);

  // Drag states for helper styling
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const clearTarget = 10; // Clear condition: Eat 10 dishes

  const startGame = () => {
    setScore(0);
    setTimeLeft(60);
    setIsGameOver(false);
    setIsGameCleared(false);
    setIsPlaying(true);
    setReaction('idle');
    setFloatingFeedback(null);
    setupNextDish();
  };

  useEffect(() => {
    if (isPlaying && timeLeft > 0 && !isGameOver && !isGameCleared) {
      timerRef.current = setTimeout(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isPlaying) {
      // Game ended by timer check
      setIsPlaying(false);
      if (score >= clearTarget) {
        setIsGameCleared(true);
      } else {
        setIsGameOver(true);
      }
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, timeLeft, isGameOver, isGameCleared, score]);

  const setupNextDish = () => {
    const q = generateGrade3Question();
    setCurrentQuestion(q);
    const randomFood = FOODS[Math.floor(Math.random() * FOODS.length)];
    setCurrentFood(randomFood);
    setReaction('idle');
  };

  const processChoice = (selectedAnswer: string) => {
    if (!currentQuestion || !isPlaying) return;

    if (selectedAnswer === currentQuestion.answer) {
      // Correct Match
      setScore((prev) => {
        const nextScore = prev + 1;
        // Check clear on correct eating instantly or timer exit. Let's make it continue for high score until 1 minute ends!
        return nextScore;
      });
      setReaction('eating');
      setFloatingFeedback('+1 그릇 먹방 완료! 😋');
      
      // Setup next after a short bite duration
      setTimeout(() => {
        setFloatingFeedback(null);
        setupNextDish();
      }, 1400);
    } else {
      // Incorrect Match
      setScore((prev) => Math.max(0, prev - 5)); // Minus 5!
      setReaction('dislike');
      setFloatingFeedback('오답 음식! 우웩 🤮 (먹은 개수 -5)');

      setTimeout(() => {
        setFloatingFeedback(null);
        setupNextDish();
      }, 1500);
    }
  };

  // HTML5 Drag Methods
  const handleDragStart = (e: React.DragEvent, ans: string) => {
    e.dataTransfer.setData('text/plain', ans);
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessary to allow drop
  };

  const handleDrop = (e: React.DragEvent, trayAnswer: string) => {
    e.preventDefault();
    setIsDragging(false);
    processChoice(trayAnswer);
  };

  // Quick fallback click selection for devices without drag-and-drop
  const handleTrayClickFallback = (trayAnswer: string) => {
    processChoice(trayAnswer);
  };

  return (
    <div id="grade3-game-container" className="flex flex-col min-h-[calc(100vh-6rem)] bg-gradient-to-b from-amber-50 to-orange-100 p-4 md:p-6 rounded-3xl border border-amber-200 shadow-xl max-w-4xl mx-auto overflow-hidden">
      {/* Header Controls */}
      <div className="flex items-center justify-between mb-4">
        <button
          id="g3-back-btn"
          onClick={onBackToHome}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 bg-white/80 hover:bg-white px-3 py-1.5 rounded-full shadow-sm text-sm font-medium transition"
        >
          <ArrowLeft className="w-4 h-4" />
          처음으로
        </button>
        <div className="text-xl font-bold text-amber-800 tracking-tight font-sans">
          학년별 수학: <span className="text-orange-600 font-extrabold">3학년</span>
        </div>
      </div>

      {/* Main Panel */}
      <div className="flex-1 flex flex-col justify-between">
        {!isPlaying && !isGameOver && !isGameCleared ? (
          /* Introduction Screen */
          <div id="g3-intro-screen" className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-6 animate-fade-in">
            <div className="relative">
              <span className="text-7xl">🍖🍰🍣🍔</span>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
                className="absolute -top-3 -right-3 text-4xl"
              >
                😋
              </motion.div>
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-2">
                수학을 먹어라!
              </h1>
              <p className="text-slate-600 text-base max-w-md mx-auto leading-relaxed">
                배고픈 명품 푸드 크리에이터를 위해 맛있는 요리를 접시에 서빙해주세요! <br />
                음식 상단에 뜬 <span className="font-semibold text-rose-500">수학 문제 요리</span>를 올바른 칼로리 정답 접시로 드래그에 성공해야 음식을 먹일 수 있어요!
              </p>
            </div>

            <div className="bg-white/80 rounded-2xl p-4 border border-amber-100 shadow-sm text-left text-sm max-w-sm space-y-2">
              <div className="flex items-start gap-2 text-slate-700">
                <span className="text-orange-500">🍕</span>
                <span>가운데 <strong>푸드 박스</strong>의 요리를 잡고 하단 정답 접시 위로 드래그 앤 드롭해서 놓으세요! (또는 접시를 터치해도 됩니다!)</span>
              </div>
              <div className="flex items-start gap-2 text-slate-700">
                <span className="text-emerald-500">🥗</span>
                <span>정답 접시에 담아주면 맛있게 촵촵촵 먹으며 그릇 수가 누적됩니다.</span>
              </div>
              <div className="flex items-start gap-2 text-slate-700">
                <span className="text-rose-500">🤢</span>
                <span>오답 접시에 요리를 쏟으면 너무 맛없어해요! <strong>먹은 접시가 5개 깎입니다!</strong></span>
              </div>
              <div className="flex items-start gap-2 text-slate-700">
                <span className="text-indigo-500">⏰</span>
                <span>제한시간 <strong>1분(60초)</strong> 동안 최대한 많이 먹여주세요! (클리어 목표: 최소 10그릇!)</span>
              </div>
            </div>

            <button
              id="g3-start-action"
              onClick={startGame}
              className="px-8 py-4 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-xl rounded-2xl shadow-md hover:shadow-lg transform active:scale-95 transition-all w-full max-w-xs cursor-pointer"
            >
              대식가 먹방 시작! 🍔🍖
            </button>
          </div>
        ) : isGameOver ? (
          /* Game Over Screen */
          <div id="g3-gameover-screen" className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-6">
            <span className="text-7xl">🤢🍽️</span>
            <div>
              <h2 className="text-3xl font-extrabold text-slate-800 mb-2">배가 부르지 않아요...</h2>
              <p className="text-slate-600">
                목표치 {clearTarget}그릇 중 <span className="font-bold text-orange-600">{score}그릇</span> 먹이는 데 그쳤습니다. <br />
                오답을 피해서 빠르게 요리를 전달해 푸드로 가득 찬 명품 먹방을 만들어 보세요!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full justify-center max-w-sm">
              <button
                id="g3-retry-btn"
                onClick={startGame}
                className="flex-1 py-3 bg-orange-600 hover:bg-orange-700 active:bg-orange-850 text-white font-bold rounded-xl shadow transition"
              >
                다시 배달하기 🔄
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
          <div id="g3-success-screen" className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-6">
            <div className="relative">
              <span className="text-7xl">🍖🤴🎇🤤</span>
              <motion.div
                initial={{ rotate: -10 }}
                animate={{ rotate: 10 }}
                transition={{ repeat: Infinity, repeatType: 'reverse', duration: 0.5 }}
                className="absolute -top-3 -right-3 text-4xl"
              >
                👑
              </motion.div>
            </div>
            <div>
              <h2 className="text-3xl font-extrabold text-orange-700 mb-2">먹방 월드 레코드 달성! 누적 {score}그릇!</h2>
              <p className="text-slate-600 max-w-md mx-auto">
                축하합니다! 엄청난 대식 배달이었어요! <br />
                오답에 굴하지 않고 {score}그릇을 먹방 크리에이터에게 채워줬습니다. 진정한 스마트 셰프 탄생!
              </p>
            </div>

            <div className="bg-amber-100/70 border border-amber-250 rounded-2xl p-4 shadow-inner max-w-sm w-full mx-auto">
              <div className="text-center">
                <div className="text-xs text-amber-700 font-bold mb-1">최종 쯔양 푸드 그릇 수</div>
                <div className="text-3xl font-black text-orange-600">{score} 그릇 완식! ✨</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full justify-center max-w-sm">
              <button
                id="g3-restart-btn"
                onClick={startGame}
                className="flex-1 py-3 bg-orange-600 hover:bg-orange-700 active:bg-orange-800 text-white font-bold rounded-xl shadow transition"
              >
                더 맛있게 한 번 더! 🔄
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
          <div id="g3-active-gameplay" className="flex-1 flex flex-col justify-between">
            {/* Score HUD Panel */}
            <div className="grid grid-cols-2 bg-white/95 rounded-2xl px-4 py-2 border border-amber-100 shadow-sm text-sm mb-4">
              <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                <Timer className="w-4 h-4 text-orange-500" />
                남은시간: <span className="font-mono text-base font-extrabold text-slate-800">{timeLeft}초</span>
              </div>
              <div className="text-right text-slate-600 font-medium flex items-center justify-end gap-1.5">
                <Utensils className="w-4 h-4 text-orange-500" />
                먹은 푸드: <span className="font-extrabold text-orange-600 text-base">{score} 그릇</span>
                <span className="text-[10px] text-slate-400">(목표: {clearTarget})</span>
              </div>
            </div>

            {/* Mukbang Stage Visual Container */}
            <div className="grid grid-cols-5 gap-3 bg-stone-100 rounded-3xl p-4 border border-amber-200/50 shadow-inner min-h-[14rem] items-center relative">
              
              {/* Creator area (Left 2 cols) */}
              <div className="col-span-2 flex flex-col items-center justify-center relative">
                <motion.div
                  animate={
                    reaction === 'eating'
                      ? { scale: [1, 1.15, 0.95, 1], y: [0, -5, 2, 0] }
                      : reaction === 'dislike'
                      ? { rotate: [-10, 10, -10, 10, 0], scale: 0.9 }
                      : { y: [0, 2, 0] }
                  }
                  transition={{ duration: 0.4, repeat: reaction === 'idle' ? Infinity : 0 }}
                  className="relative flex flex-col items-center"
                >
                  <div className="text-7xl filter drop-shadow relative select-none">
                    {reaction === 'eating' ? '😋' : reaction === 'dislike' ? '🤢' : '🧑‍🍳'}
                  </div>
                  
                  {/* Huge reaction text */}
                  {reaction === 'eating' && (
                    <span className="absolute -top-6 bg-emerald-500 text-white font-black text-xs px-2 py-0.5 rounded-full shadow animate-bounce">
                      얌얌 촵촵! 🍖
                    </span>
                  )}
                  {reaction === 'dislike' && (
                    <span className="absolute -top-6 bg-rose-500 text-white font-black text-xs px-2 py-0.5 rounded-full shadow">
                      윽 맛없어! 🤮
                    </span>
                  )}
                </motion.div>

                <div className="mt-3 text-center">
                  <span className="bg-orange-600 text-white text-[11px] font-extrabold px-3 py-1 rounded-full shadow">
                    대식 크리에이터 (쯔양)
                  </span>
                </div>
              </div>

              {/* Food Box / Active Math station (Right 3 cols) */}
              <div className="col-span-3 flex flex-col items-center justify-center p-3 rounded-2xl bg-white border border-amber-100 min-h-[11rem] shadow-sm select-none relative">
                {currentQuestion && (
                  <div className="flex flex-col items-center text-center space-y-2">
                    <span className="text-[10px] text-amber-700 font-bold tracking-wider">드래그해 요리를 배달하세요!</span>
                    
                    {/* Active draggable food item */}
                    <div
                      id="food-draggable"
                      draggable="true"
                      onDragStart={(e) => handleDragStart(e, currentQuestion.answer)}
                      onDragEnd={handleDragEnd}
                      className={`cursor-grab active:cursor-grabbing p-4 rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50/50 flex flex-col items-center gap-1 shadow-sm transition-transform active:scale-110 select-none ${
                        isDragging ? 'opacity-40 border-orange-500' : 'opacity-100'
                      }`}
                    >
                      <span className="text-4xl filter drop-shadow animate-pulse">{currentFood.emoji}</span>
                      <span className="text-xs text-stone-600 font-bold">{currentFood.name}</span>
                      
                      <div className="bg-orange-500 text-white font-black px-4 py-1.5 rounded-xl shadow mt-2 text-base tracking-wide border border-orange-600">
                        {currentQuestion.question}
                      </div>
                    </div>
                  </div>
                )}

                {/* Floating particle text feedback */}
                <AnimatePresence>
                  {floatingFeedback && (
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0, y: 15 }}
                      animate={{ scale: 1.1, opacity: 1, y: -45 }}
                      exit={{ opacity: 0 }}
                      className="absolute font-black text-sm px-4 py-2 bg-stone-900 text-white rounded-xl shadow-lg border border-stone-800 text-center"
                    >
                      {floatingFeedback}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Eating trays (Answers target bins) */}
            <div className="space-y-4">
              <div className="text-slate-500 text-center text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 mb-1 py-1 px-3 bg-white/60 rounded-xl border border-dotted border-amber-300">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-spin" />
                정석은 요리를 끌어다가 알맞은 정답 접시에 쏙 놓는 것입니다! (접시 클릭도 허용)
              </div>

              {currentQuestion && (
                <div id="g3-trays-container" className="grid grid-cols-3 gap-3">
                  {currentQuestion.options.map((option, index) => (
                    <div
                      key={index}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, option)}
                      onClick={() => handleTrayClickFallback(option)}
                      className="cursor-pointer group flex flex-col items-center justify-center p-3 rounded-2xl bg-white border border-amber-100 hover:border-amber-400 border-b-4 hover:border-b-2 hover:translate-y-0.5 shadow hover:shadow-md transition-all h-20 text-center"
                    >
                      <span className="text-[10px] uppercase font-bold text-slate-400 group-hover:text-amber-500">배달 접시 {index+1}</span>
                      <div className="text-lg font-black text-stone-800 leading-tight">
                        {option}
                      </div>
                      <span className="text-[9px] text-amber-500 underline opacity-0 group-hover:opacity-100 transition-opacity">클릭하기</span>
                    </div>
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
