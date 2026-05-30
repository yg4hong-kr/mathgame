/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Play, Sparkles, Star, ChevronRight, School, Award, BrainCircuit } from 'lucide-react';
import { Grade } from './types';
import Grade1Game from './components/Grade1Game';
import Grade2Game from './components/Grade2Game';
import Grade3Game from './components/Grade3Game';
import Grade4Game from './components/Grade4Game';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'home' | 'gradeSelect' | 'playing'>('home');
  const [selectedGrade, setSelectedGrade] = useState<Grade | null>(null);

  // Navigate to grade selection screen
  const handleStartClick = () => {
    setCurrentScreen('gradeSelect');
  };

  // Launch the corresponding game
  const handleGradeSelect = (grade: Grade) => {
    setSelectedGrade(grade);
    setCurrentScreen('playing');
  };

  const handleBackToHome = () => {
    setCurrentScreen('gradeSelect');
    setSelectedGrade(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-500 selection:text-white antialiased flex flex-col justify-between">
      {/* Top Header navbar */}
      <header className="bg-white border-b border-slate-150 py-4 px-6 sticky top-0 z-50 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div
            onClick={() => {
              setCurrentScreen('home');
              setSelectedGrade(null);
            }}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-500 text-white flex items-center justify-center font-extrabold text-lg shadow group-hover:bg-indigo-600 transition">
              수
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-900 tracking-tight leading-none">신나고 재밌는 초등 수학 나라</h1>
              <span className="text-[10px] text-slate-400 font-bold">Grade-based Elementary Math Practice Games</span>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-amber-500/10 text-amber-700 px-3 py-1 rounded-full text-xs font-black">
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            <span>수학마스터 뱃지 달성 가능!</span>
          </div>
        </div>
      </header>

      {/* Main viewport Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-6 lg:p-8 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          
          {/* SCREEN 1: HOME WELCOME SCREEN */}
          {currentScreen === 'home' && (
            <motion.div
              key="home-screen"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="text-center space-y-8 py-10 max-w-2xl mx-auto"
            >
              <div className="relative inline-block">
                <span className="text-8xl">📐🏫🧮💡</span>
                <motion.div
                  animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute -top-4 -right-4"
                >
                  👑
                </motion.div>
                {/* Floating star */}
                <Sparkles className="w-6 h-6 text-amber-500 absolute -bottom-2 -left-2 animate-bounce" />
              </div>

              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 bg-indigo-100 text-indigo-700 font-bold px-3 py-1 rounded-full text-xs">
                  <BrainCircuit className="w-3.5 h-3.5" />
                  초등 1학년 ~ 4학년 눈높이 맞춤식 교육 게임
                </div>
                <h2 className="text-4xl md:text-5xl font-black text-slate-950 tracking-tight leading-tight">
                  학년별 다양한 미션!<br />
                  <span className="text-indigo-600 bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text">똑똑한 수학 놀이터</span>
                </h2>
                <p className="text-slate-650 text-base max-w-lg mx-auto">
                  공식 외우기가 아닌, 다양한 미션을 완수하는 스토리텔링 게임과 함께해요! <br />
                  장애물을 피하고, 안타를 치고, 맛있는 요리를 전달하며 수학과 친해져보세요.
                </p>
              </div>

              <div>
                <button
                  id="start-math-button"
                  onClick={handleStartClick}
                  className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-black text-xl rounded-2xl shadow-lg hover:shadow-indigo-500/20 transform active:scale-95 transition-all flex items-center justify-center gap-2 group mx-auto cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-white" />
                  게임 시작! 🎮
                </button>
              </div>

              {/* Minimal decorative highlights summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-slate-600 text-xs font-semibold max-w-xl mx-auto pt-6 border-t border-slate-200">
                <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-100">
                  <span className="text-lg block mb-0.5">🏃‍♂️</span>
                  <strong>1학년 수학공 없애기</strong>
                </div>
                <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-100">
                  <span className="text-lg block mb-0.5">⚾</span>
                  <strong>2학년 슬로우모션 야구</strong>
                </div>
                <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-100">
                  <span className="text-lg block mb-0.5">🍔</span>
                  <strong>3학년 드래그 먹방</strong>
                </div>
                <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-100">
                  <span className="text-lg block mb-0.5">🚪</span>
                  <strong>4학년 수학방 탈출기</strong>
                </div>
              </div>
            </motion.div>
          )}

          {/* SCREEN 2: GRADE SELECTION SCREEN */}
          {currentScreen === 'gradeSelect' && (
            <motion.div
              key="grade-select"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8 py-4 max-w-3xl mx-auto"
            >
              <div className="text-center">
                <h3 className="text-3xl font-black text-slate-900 tracking-tight">수학 마스터를 향한 학년 선택!</h3>
                <p className="text-slate-500 text-sm mt-1">자신의 학년을 터치하여 재미있는 퀘스트에 도전해보세요!</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* GRADE 1 CARD - Run action */}
                <div
                  id="select-grade-1"
                  onClick={() => handleGradeSelect(Grade.Grade1)}
                  className="cursor-pointer bg-white hover:bg-slate-50 border border-slate-200 hover:border-sky-400 p-5 rounded-2xl shadow-sm hover:shadow-md transition group text-left relative overflow-hidden"
                >
                  <div className="absolute right-4 top-4 text-4xl opacity-15 group-hover:opacity-40 transition-opacity">🏃‍♂️🏔️</div>
                  <div className="inline-flex items-center gap-1 bg-sky-100 text-sky-800 font-bold text-[10px] px-2.5 py-0.5 rounded-full mb-2">
                    초등 1학년
                  </div>
                  <h4 className="text-xl font-bold text-slate-800 flex items-center gap-1 group-hover:text-sky-600 transition">
                    수학으로 없애라! 🚧
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 lines-clamp-2">
                    앞을 가로막는 장애물 위에 있는 쉬운 덧셈, 뺄셈을 고르세요! 3번 틀리기 전에 1분 내에 골에 도달하세요.
                  </p>
                  <span className="text-[11px] text-sky-600 font-bold mt-3 flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                    챌린지 시작하기 <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                {/* GRADE 2 CARD - Baseball action */}
                <div
                  id="select-grade-2"
                  onClick={() => handleGradeSelect(Grade.Grade2)}
                  className="cursor-pointer bg-white hover:bg-slate-50 border border-slate-200 hover:border-emerald-400 p-5 rounded-2xl shadow-sm hover:shadow-md transition group text-left relative overflow-hidden"
                >
                  <div className="absolute right-4 top-4 text-4xl opacity-15 group-hover:opacity-40 transition-opacity">⚾🏏</div>
                  <div className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 font-bold text-[10px] px-2.5 py-0.5 rounded-full mb-2">
                    초등 2학년
                  </div>
                  <h4 className="text-xl font-bold text-slate-800 flex items-center gap-1 group-hover:text-emerald-600 transition">
                    수학으로 쳐라! ⚾
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 lines-clamp-2">
                    홈플레이트로 천천히 날아오는 슬로우모션 야구공의 문제를 해결하여 경쾌한 안타를 10번 치고 살아남으세요! (2분 시합)
                  </p>
                  <span className="text-[11px] text-emerald-600 font-bold mt-3 flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                    챌린지 시작하기 <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                {/* GRADE 3 CARD - Eat action */}
                <div
                  id="select-grade-3"
                  onClick={() => handleGradeSelect(Grade.Grade3)}
                  className="cursor-pointer bg-white hover:bg-slate-50 border border-slate-200 hover:border-orange-400 p-5 rounded-2xl shadow-sm hover:shadow-md transition group text-left relative overflow-hidden"
                >
                  <div className="absolute right-4 top-4 text-4xl opacity-15 group-hover:opacity-40 transition-opacity">🍔🍣</div>
                  <div className="inline-flex items-center gap-1 bg-orange-100 text-orange-800 font-bold text-[10px] px-2.5 py-0.5 rounded-full mb-2">
                    초등 3학년
                  </div>
                  <h4 className="text-xl font-bold text-slate-800 flex items-center gap-1 group-hover:text-orange-600 transition">
                    수학을 먹어라! 😋
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 lines-clamp-2">
                    3학년의 나눗셈과 분수를 드래그앤드롭 접시에 쏙! 잘못 먹이면 점수가 한번에 -5점 줄어듭니다! 1분 버티기!
                  </p>
                  <span className="text-[11px] text-orange-600 font-bold mt-3 flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                    챌린지 시작하기 <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                {/* GRADE 4 CARD - Escape room */}
                <div
                  id="select-grade-4"
                  onClick={() => handleGradeSelect(Grade.Grade4)}
                  className="cursor-pointer bg-white hover:bg-slate-50 border border-slate-200 hover:border-amber-400 p-5 rounded-2xl shadow-sm hover:shadow-md transition group text-left relative overflow-hidden"
                >
                  <div className="absolute right-4 top-4 text-4xl opacity-15 group-hover:opacity-40 transition-opacity">🗺️🚪🔑</div>
                  <div className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 font-bold text-[10px] px-2.5 py-0.5 rounded-full mb-2">
                    초등 4학년
                  </div>
                  <h4 className="text-xl font-bold text-slate-800 flex items-center gap-1 group-hover:text-amber-600 transition">
                    수학으로 탈출해라! 🚪🗝️
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 lines-clamp-2">
                    시간제한과 하트 제약이 없는 완전 방탈출! 서랍장 속 쪽지 시간을 캐치해 신비의 벽시계를 세팅하고 퍼즐을 맞추세요!
                  </p>
                  <span className="text-[11px] text-amber-600 font-bold mt-3 flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                    챌린지 시작하기 <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>

              </div>
              
              <div className="text-center pt-2">
                <button
                  onClick={() => setCurrentScreen('home')}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-600 hover:underline transition"
                >
                  메인 페이지로 ↩
                </button>
              </div>
            </motion.div>
          )}

          {/* SCREEN 3: ACTIVE GAME STAGE RUNNER */}
          {currentScreen === 'playing' && selectedGrade && (
            <motion.div
              key="game-playing-stage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-2"
            >
              {selectedGrade === Grade.Grade1 && <Grade1Game onBackToHome={handleBackToHome} />}
              {selectedGrade === Grade.Grade2 && <Grade2Game onBackToHome={handleBackToHome} />}
              {selectedGrade === Grade.Grade3 && <Grade3Game onBackToHome={handleBackToHome} />}
              {selectedGrade === Grade.Grade4 && <Grade4Game onBackToHome={handleBackToHome} />}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Footer copyright */}
      <footer className="text-center text-xs py-5 text-slate-400 bg-white border-t border-slate-150 mt-10">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between px-6 gap-2">
          <p>© 2026 초등 수학 나라 Playground. All rights reserved.</p>
          <div className="flex gap-4 font-bold text-slate-400">
            <span className="hover:text-slate-600">초등 1·2·3·4학년 맞춤형 창의 수학</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
