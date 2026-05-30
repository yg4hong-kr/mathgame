/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Key, Lock, Compass, HelpCircle, Trophy, RefreshCw, Eye, Sparkles } from 'lucide-react';
import { generateGrade4Time, Grade4TimeInfo } from '../utils/mathGenerator';

interface Grade4GameProps {
  onBackToHome: () => void;
}

type InspectionTarget = 'none' | 'chest' | 'clock' | 'bed' | 'door';

export default function Grade4Game({ onBackToHome }: Grade4GameProps) {
  // Game Quest states
  const [targetTime, setTargetTime] = useState<Grade4TimeInfo | null>(null);
  const [currentHour, setCurrentHour] = useState<number>(12); // User sets hours (1 - 12)
  const [currentMinute, setCurrentMinute] = useState<number>(0);  // User sets minutes (0 - 55)
  
  // Inventory
  const [hasPaper, setHasPaper] = useState<boolean>(false);
  const [hasKey, setHasKey] = useState<boolean>(false);
  const [hasPieceA, setHasPieceA] = useState<boolean>(false); // From bed
  const [hasPieceB, setHasPieceB] = useState<boolean>(false); // From second drawer
  const [firstDrawerOpened, setFirstDrawerOpened] = useState<boolean>(false);
  const [secondDrawerOpened, setSecondDrawerOpened] = useState<boolean>(false);
  const [bedSearched, setBedSearched] = useState<boolean>(false);

  // Active Overlay inspector
  const [inspectTarget, setInspectTarget] = useState<InspectionTarget>('none');
  const [feedbackMsg, setFeedbackMsg] = useState<string>('');

  // Clear states
  const [isGameCleared, setIsGameCleared] = useState<boolean>(false);

  // Generate new clue time on mount
  useEffect(() => {
    initNewGame();
  }, []);

  const initNewGame = () => {
    const timeClue = generateGrade4Time();
    setTargetTime(timeClue);
    setCurrentHour(12);
    setCurrentMinute(0);
    setHasPaper(false);
    setHasKey(false);
    setHasPieceA(false);
    setHasPieceB(false);
    setFirstDrawerOpened(false);
    setSecondDrawerOpened(false);
    setBedSearched(false);
    setInspectTarget('none');
    setFeedbackMsg('갇혀버린 비밀의 방입니다! 방을 조사하여 탈출 단서를 찾아볼까요?');
    setIsGameCleared(false);
  };

  const handleAdjustHour = (amount: number) => {
    setCurrentHour((prev) => {
      let next = prev + amount;
      if (next > 12) next = 1;
      if (next < 1) next = 12;
      return next;
    });
  };

  const handleAdjustMinute = (amount: number) => {
    setCurrentMinute((prev) => {
      let next = prev + amount;
      if (next >= 60) next = 0;
      if (next < 0) next = 55;
      return next;
    });
  };

  // Inspect elements
  const handleInspect = (target: InspectionTarget) => {
    setInspectTarget(target);
    setFeedbackMsg('');
    
    if (target === 'none') {
      return;
    }

    if (target === 'chest') {
      setFeedbackMsg('두 개의 서랍 장치입니다. 서랍들을 선택하여 조사해 보세요.');
    } else if (target === 'clock') {
      if (hasKey) {
        setFeedbackMsg('시계는 이미 은색 열쇠를 뱉어냈습니다. 🔑');
      } else {
        setFeedbackMsg('오른쪽 버튼을 눌러 시계 바늘을 쪽지에 적힌 대로 세팅하세요!');
      }
    } else if (target === 'bed') {
      if (!bedSearched) {
        setBedSearched(true);
        setHasPieceA(true);
        setFeedbackMsg('침대 베개 밑을 이리저리 뒤적이다가... 퍼즐 조각 🧩 하나를 발견했습니다!');
      } else {
        setFeedbackMsg('침대는 깔끔하게 정돈되어 있고 더는 아무것도 없네요.');
      }
    } else if (target === 'door') {
      if (hasPieceA && hasPieceB) {
        setFeedbackMsg('모든 퍼즐 조각이 준비되었습니다! 문에 맞춤 가이드가 생겼네요!');
      } else {
        setFeedbackMsg('단단한 잠금 패널이 붙은 문입니다. 2개의 깎인 모양 퍼즐 조각(🧩)이 들어설 홈이 보여요.');
      }
    }
  };

  // Check clock matching target clue
  const checkClockSubmission = () => {
    if (!targetTime) return;
    
    if (currentHour === targetTime.targetHour && currentMinute === targetTime.targetMinute) {
      setHasKey(true);
      setFeedbackMsg('찰칵! 소리와 함께 시계 틈새에서 은빛 서랍 열쇠(🔑)가 떨어졌습니다!');
    } else {
      setFeedbackMsg('음, 시계 소리만 들릴 뿐 아무런 반응이 없습니다. 쪽지와 맞는지 확인하세요!');
    }
  };

  const handleOpenSecondDrawer = () => {
    if (hasKey) {
      setSecondDrawerOpened(true);
      setHasPieceB(true);
      setFeedbackMsg('열쇠로 두 번째 서랍을 열었습니다! 안에서 신비한 퍼즐 조각 🧩 하나를 획득했습니다!');
    } else {
      setFeedbackMsg('두 번째 서랍은 튼튼하게 잠겨 있습니다! 특별한 열쇠가 필요해요.');
    }
  };

  // Try trigger Escape Clear!
  const handleEscapeAttempt = () => {
    if (hasPieceA && hasPieceB) {
      setIsGameCleared(true);
      setInspectTarget('none');
    }
  };

  // Compute Clock Hand rotation Angles for dynamic nice SVGs
  const minuteAngle = currentMinute * 6; // 360 deg / 60 min = 6 deg/min
  const hourAngle = (currentHour % 12) * 30 + currentMinute * 0.5; // 30 deg/hour + 0.5 deg/min

  return (
    <div id="grade4-game-container" className="flex flex-col min-h-[calc(100vh-6rem)] bg-slate-900 border border-slate-800 text-stone-100 p-4 md:p-6 rounded-3xl shadow-2xl max-w-4xl mx-auto overflow-hidden font-sans">
      
      {/* Header Controls */}
      <div className="flex items-center justify-between mb-4">
        <button
          id="g4-back-btn"
          onClick={onBackToHome}
          className="flex items-center gap-1 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-full shadow-sm text-sm font-medium transition"
        >
          <ArrowLeft className="w-4 h-4" />
          처음으로
        </button>
        <div className="text-xl font-bold text-amber-500 tracking-tight">
          학년별 수학: <span className="text-slate-100 font-extrabold">4학년 방탈출</span>
        </div>
      </div>

      {/* Main Container screen */}
      <div className="flex-1 flex flex-col justify-between">
        {isGameCleared ? (
          /* ESCAPE CONGRATS SCREEN */
          <div id="g4-clear-screen" className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-6">
            <div className="relative">
              <span className="text-8xl animate-bounce block">🔓🚪✨🚪🏃‍♂️</span>
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
                className="absolute -top-4 right-10 text-4xl"
              >
                🎉
              </motion.div>
            </div>

            <div>
              <h1 className="text-4xl font-black text-amber-400 tracking-tight leading-tight mb-2">탈출 성공!</h1>
              <p className="text-slate-300 max-w-md mx-auto leading-relaxed text-sm">
                대단합니다! 시계 맞추기 퍼즐을 해결하고 은빛 열쇠를 찾아 침대와 두 번째 서랍을 뒤진 끝에, 방의 비밀 잠금장치를 해제하고 유유히 탈출했습니다! <br />
                당신은 4학년 수학 마스트 방탈출 전문가입니다!
              </p>
            </div>

            <button
              id="g4-restart-action"
              onClick={initNewGame}
              className="px-8 py-3 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-900 font-extrabold rounded-2xl shadow-xl hover:shadow-amber-500/20 transform active:scale-95 transition cursor-pointer flex items-center gap-2 text-lg mx-auto"
            >
              <RefreshCw className="w-5 h-5 animate-spin" />
              다시 하기 (시간 변경)
            </button>
          </div>
        ) : (
          /* ACTIVE ROOM GAME VIEWPORT */
          <div className="flex-1 flex flex-col">
            
            {/* Top Inventory Dashboard HUD */}
            <div className="bg-slate-800/80 rounded-2xl p-3 border border-slate-700/60 mb-4 flex items-center justify-between text-xs sm:text-sm">
              <span className="text-slate-400 font-bold tracking-wider">가방 보관함 (INVENTORY):</span>
              
              <div className="flex items-center gap-3">
                {/* Letter clue */}
                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border transition-all ${
                  hasPaper ? 'bg-amber-500/20 border-amber-500 text-amber-300' : 'bg-slate-900/40 border-slate-800 text-slate-500'
                }`}>
                  📝 <span className="font-semibold">비밀 쪽지</span>
                  {hasPaper && <span className="text-[10px] bg-amber-500 text-slate-900 font-extrabold px-1 rounded">보유</span>}
                </div>

                {/* Key clue */}
                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border transition-all ${
                  hasKey ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300' : 'bg-slate-900/40 border-slate-800 text-slate-500'
                }`}>
                  <Key className="w-3.5 h-3.5" /> <span className="font-semibold">은열쇠</span>
                  {hasKey && <span className="text-[10px] bg-indigo-500 text-white font-extrabold px-1 rounded">보유</span>}
                </div>

                {/* Puzzle pieces */}
                <div className="flex items-center gap-1 bg-slate-900/40 p-1 rounded-full border border-slate-800">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${hasPieceA ? 'text-teal-400' : 'text-slate-600'}`}>
                    🧩 조각A
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${hasPieceB ? 'text-teal-400' : 'text-slate-600'}`}>
                    🧩 조각B
                  </span>
                </div>
              </div>
            </div>

            {/* Room Canvas Viewport */}
            {inspectTarget === 'none' ? (
              <div id="room-escape-map" className="flex-1 flex flex-col justify-between">
                
                {/* Clue Hint note showing ALWAYS if already collected */}
                {hasPaper && targetTime && (
                  <div className="bg-amber-100 text-stone-900 border border-amber-300 rounded-xl p-2 px-4 shadow mb-4 text-center">
                    <span className="text-xs font-bold text-amber-700">📝 획득한 쪽지 보관함 단서:</span>
                    <p className="font-extrabold text-base tracking-wide">
                      &quot;시간 침실에 단서를 맞추라... 암호 시간 : <span className="text-rose-600 underline font-black">{targetTime.text}</span> 입니다.&quot;
                    </p>
                  </div>
                )}

                {/* Room Isometric Grid of interactive items */}
                <div className="relative bg-slate-950 border border-slate-800 rounded-3xl h-64 overflow-hidden flex items-center justify-center text-center p-4">
                  {/* Background grid indicators */}
                  <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full h-full p-2 relative z-10">
                    
                    {/* Item 1: Chest */}
                    <div
                      id="inspect-chest"
                      onClick={() => handleInspect('chest')}
                      className="cursor-pointer bg-slate-900/60 hover:bg-slate-800/80 hover:border-slate-600 transition p-3 rounded-2xl flex flex-col justify-center items-center border border-slate-800 group"
                    >
                      <div className="text-4xl filter group-hover:scale-110 transition-transform">🗄️</div>
                      <span className="font-bold text-sm mt-2 text-slate-200">2단 서랍장</span>
                      <span className="text-[10px] text-slate-500 font-mono mt-0.5">첫번째 서랍, 두번째 서랍</span>
                    </div>

                    {/* Item 2: Clock */}
                    <div
                      id="inspect-clock"
                      onClick={() => handleInspect('clock')}
                      className="cursor-pointer bg-slate-900/60 hover:bg-slate-800/80 hover:border-slate-600 transition p-3 rounded-2xl flex flex-col justify-center items-center border border-slate-800 group"
                    >
                      <div className="text-4xl filter group-hover:scale-110 transition-transform">🕰️</div>
                      <span className="font-bold text-sm mt-2 text-slate-200">벽시계</span>
                      <span className="text-[10px] text-indigo-400 font-mono mt-0.5">시간 제어 상자</span>
                    </div>

                    {/* Item 3: Bed */}
                    <div
                      id="inspect-bed"
                      onClick={() => handleInspect('bed')}
                      className="cursor-pointer bg-slate-900/60 hover:bg-slate-800/80 hover:border-slate-600 transition p-3 rounded-2xl flex flex-col justify-center items-center border border-slate-800 group"
                    >
                      <div className="text-4xl filter group-hover:scale-110 transition-transform">🛏️</div>
                      <span className="font-bold text-sm mt-2 text-slate-200">아늑한 침대</span>
                      <span className="text-[10px] text-slate-500 font-mono mt-0.5">수색 가능</span>
                    </div>

                    {/* Item 4: Door */}
                    <div
                      id="inspect-door"
                      onClick={() => handleInspect('door')}
                      className="cursor-pointer bg-slate-900/60 hover:bg-slate-800/80 hover:border-slate-600 transition p-3 rounded-2xl flex flex-col justify-center items-center border border-slate-850 group"
                    >
                      <div className="text-4xl filter group-hover:scale-110 transition-transform">🚪</div>
                      <span className="font-bold text-sm mt-2 text-slate-200">비밀 탈출문</span>
                      <span className="text-[10px] text-rose-400 font-mono mt-0.5">잠금 장치</span>
                    </div>

                  </div>
                </div>

                {/* Subsystem interactive guidance block */}
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 min-h-[4rem] text-sm flex items-center justify-center text-center mt-3">
                  <p className="text-slate-300 italic font-mono">
                    💡 {feedbackMsg}
                  </p>
                </div>

              </div>
            ) : (
              /* DETAILED VIEW AND REASONING POPUP FOR SINGLE ITEM INSPECTION */
              <div id="inspector-overlay" className="flex-1 bg-slate-950 border border-slate-800 rounded-3xl p-5 md:p-6 flex flex-col justify-between shadow-2xl relative min-h-[22rem]">
                
                {/* Back to main map button */}
                <button
                  onClick={() => handleInspect('none')}
                  className="absolute right-4 top-4 text-xs font-bold text-slate-400 hover:text-white bg-slate-800 p-1.5 px-3 rounded-xl transition"
                >
                  방 전체보기 ↩
                </button>

                {/* Header label */}
                <div className="border-b border-slate-800 pb-2 mb-4">
                  <span className="text-xs uppercase tracking-wider text-amber-500 font-mono font-bold">인스펙션 자세히 보기</span>
                  <h2 className="text-xl font-bold text-slate-100 mt-1 flex items-center gap-1.5">
                    {inspectTarget === 'chest' && '🗄️ 2단 서랍장'}
                    {inspectTarget === 'clock' && '🕰️ 신비로운 아날로그 벽시계'}
                    {inspectTarget === 'bed' && '🛏️ 침대 밑 수색'}
                    {inspectTarget === 'door' && '🚪 비밀 잠금 장치 문'}
                  </h2>
                </div>

                {/* Contents inner per item */}
                <div className="flex-1 flex flex-col items-center justify-center p-2">
                  
                  {/* CHEST CONTENT */}
                  {inspectTarget === 'chest' && (
                    <div id="inspector-chest" className="space-y-4 w-full max-w-sm">
                      <p className="text-stone-300 text-xs text-center border border-dashed border-slate-800 p-2 rounded">
                        두 개의 서랍 장치입니다. 쪽지나 숨겨둔 퍼즐 조각을 획득할 수 있습니다.
                      </p>

                      <div className="space-y-3">
                        {/* Drawer 1 */}
                        <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span>📂</span>
                            <div>
                              <div className="text-xs font-bold">첫 번째 서랍</div>
                              <div className="text-[10px] text-slate-400 font-mono">
                                {hasPaper ? '열림 (비어있음)' : firstDrawerOpened ? '열림 (쪽지 발견!)' : '닫힘'}
                              </div>
                            </div>
                          </div>
                          {hasPaper ? (
                            <span className="text-xs text-slate-400 font-semibold bg-slate-950 px-2.5 py-1 rounded-md">쪽지를 이미 챙겼습니다 📝</span>
                          ) : firstDrawerOpened ? (
                            <button
                              id="get-paper-from-drawer"
                              onClick={() => {
                                setHasPaper(true);
                                setFeedbackMsg('첫 번째 서랍에서 비밀 쪽지를 획득했습니다! 📝 쪽지 내용이 아래에 나타납니다.');
                              }}
                              className="text-xs px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg shadow transition cursor-pointer"
                            >
                              쪽지 꺼내기 📝
                            </button>
                          ) : (
                            <button
                              id="open-first-drawer"
                              onClick={() => {
                                setFirstDrawerOpened(true);
                                setFeedbackMsg('첫 번째 서랍을 열었습니다! 서랍 안에 오래된 비밀 쪽지가 보입니다.');
                              }}
                              className="text-xs px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-stone-100 font-bold rounded-lg shadow transition cursor-pointer"
                            >
                              서랍 열기
                            </button>
                          )}
                        </div>

                        {/* Drawer 2 */}
                        <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span>📂</span>
                            <div>
                              <div className="text-xs font-bold">두 번째 서랍</div>
                              <div className="text-[10px] text-slate-400 font-mono">
                                {secondDrawerOpened ? '잠금 해제됨' : '은빛 자물쇠로 잠김'}
                              </div>
                            </div>
                          </div>
                          
                          {secondDrawerOpened ? (
                            <span className="text-[10px] text-teal-400 bg-slate-950 p-1.5 px-3 rounded font-bold">퍼즐 조각B 획득완료 🧩</span>
                          ) : (
                            <button
                              id="open-chest2"
                              onClick={handleOpenSecondDrawer}
                              className={`text-xs px-3 py-1.5 rounded-lg font-bold shadow transition flex items-center gap-1 ${
                                hasKey
                                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                                  : 'bg-slate-800 text-slate-500 border border-slate-700'
                              }`}
                            >
                              <Lock className="w-3.5 h-3.5" />
                              열쇠로 열기
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* INTERACTIVE CLOCK TARGET CLUE */}
                  {inspectTarget === 'clock' && (
                    <div id="inspector-clock" className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-lg items-center">
                      
                      {/* Left: Beautiful SVG analog clock representation */}
                      <div className="flex flex-col items-center justify-center p-2 bg-indigo-950/20 rounded-2xl border border-slate-800">
                        <div className="relative w-40 h-40 bg-slate-200 border-4 border-slate-400 rounded-full flex items-center justify-center text-slate-950">
                          {/* Anchor peg */}
                          <div className="absolute w-3 h-3 bg-slate-900 rounded-full z-30"></div>
                          
                          {/* Hour ticks mocks */}
                          <div className="absolute top-1 text-xs font-black">12</div>
                          <div className="absolute right-1 text-xs font-black">3</div>
                          <div className="absolute bottom-1 text-xs font-black">6</div>
                          <div className="absolute left-1 text-xs font-black font-sans">9</div>

                          {/* Hour hand */}
                          <div
                            className="absolute bg-slate-900 w-1.5 h-10 origin-bottom rounded-full z-10"
                            style={{
                              transform: `rotate(${hourAngle}deg)`,
                              bottom: '50%',
                            }}
                          ></div>

                          {/* Minute hand */}
                          <div
                            className="absolute bg-indigo-600 w-1 h-14 origin-bottom rounded-full z-20"
                            style={{
                              transform: `rotate(${minuteAngle}deg)`,
                              bottom: '50%',
                            }}
                          ></div>
                        </div>

                        {/* Interactive digital read indicators */}
                        <div className="mt-3 text-sm font-extrabold font-mono tracking-wider bg-slate-900/60 border border-slate-800 px-3 py-1 rounded text-indigo-400">
                          현재 시각: {currentHour}시 {currentMinute}분
                        </div>
                      </div>

                      {/* Right: Controller button controls to adjust hands */}
                      <div className="space-y-4">
                        <div className="text-center font-bold text-xs text-slate-300">시간 침을 돌려 정답 시각을 가리키시오.</div>
                        
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            id="g4-adj-h1"
                            onClick={() => handleAdjustHour(1)}
                            className="py-1.5 text-xs font-bold bg-slate-850 hover:bg-slate-700 hover:text-white rounded-lg transition"
                          >
                            +1 시간
                          </button>
                          <button
                            onClick={() => handleAdjustHour(-1)}
                            className="py-1.5 text-xs font-bold bg-slate-850 hover:bg-slate-700 hover:text-white rounded-lg transition"
                          >
                            -1 시간
                          </button>
                          <button
                            onClick={() => handleAdjustMinute(5)}
                            className="py-1.5 text-xs font-bold bg-slate-850 hover:bg-indigo-900 hover:text-white rounded-lg transition"
                          >
                            +5 분
                          </button>
                          <button
                            onClick={() => handleAdjustMinute(-5)}
                            className="py-1.5 text-xs font-bold bg-slate-850 hover:bg-indigo-900 hover:text-white rounded-lg transition"
                          >
                            -5 분
                          </button>
                        </div>

                        <button
                          id="submit-clock-btn"
                          onClick={checkClockSubmission}
                          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl text-stone-100 flex items-center justify-center gap-1 text-sm shadow cursor-pointer transition-all active:scale-95"
                        >
                          시계 바늘 확인받기 🕰️
                        </button>
                      </div>
                    </div>
                  )}

                  {/* BED SEARCH CONTENT */}
                  {inspectTarget === 'bed' && (
                    <div id="inspector-bed" className="text-center space-y-4 max-w-xs">
                      <span className="text-6xl filter drop-shadow">🛏️🧸🧩</span>
                      <p className="text-sm font-semibold text-stone-300">
                        {bedSearched
                          ? '침대 위를 속시원히 수색해 퍼즐 조각 A를 확보했습니다! 🧩'
                          : '아주 푹신푹신한 이불이 깔려있습니다. 베개 근처를 수색해 볼까요?'}
                      </p>
                    </div>
                  )}

                  {/* DOOR ASSEMBLY CONTENT */}
                  {inspectTarget === 'door' && (
                    <div id="inspector-door" className="text-center space-y-4 max-w-sm">
                      <div className="relative flex justify-center items-center gap-2 mb-2 p-4 bg-slate-900/60 rounded-2xl border border-dashed border-slate-800">
                        {/* Puzzle 1 slot */}
                        <div className={`w-14 h-14 rounded-xl border flex items-center justify-center text-2xl ${
                          hasPieceA ? 'bg-teal-500/20 border-teal-500 text-teal-400' : 'bg-slate-950 border-slate-800 text-slate-700'
                        }`}>
                          🧩
                        </div>
                        {/* Spark connector */}
                        <span className="text-slate-500 text-xs">➕</span>
                        {/* Puzzle 2 slot */}
                        <div className={`w-14 h-14 rounded-xl border flex items-center justify-center text-2xl ${
                          hasPieceB ? 'bg-teal-500/20 border-teal-500 text-teal-400' : 'bg-slate-950 border-slate-800 text-slate-700'
                        }`}>
                          🧩
                        </div>
                      </div>

                      {hasPieceA && hasPieceB ? (
                        <div className="space-y-2">
                          <p className="text-sm text-emerald-400 font-extrabold flex items-center justify-center gap-1 animate-pulse">
                            <Sparkles className="w-4 h-4 text-amber-400" />
                            두 개의 퍼즐 조각이 자석처럼 단단히 맞물립니다!
                          </p>
                          <button
                            id="g4-escape-btn"
                            onClick={handleEscapeAttempt}
                            className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-md shadow-lg transform active:scale-95 transition cursor-pointer"
                          >
                            문 누르고 나가기 (방탈출 성공!) 🔓🚪🏃‍♂️
                          </button>
                        </div>
                      ) : (
                        <p className="text-xs text-rose-450 leading-relaxed font-semibold">
                          아직 방안 어딘가에 {(!hasPieceA && !hasPieceB) ? '두 조각' : '한 조각'}의 퍼즐이 더 남아있습니다! <br />
                          침대 밑이나 은빛 자물쇠 서랍함을 모두 수색해 조각을 완비하세요!
                        </p>
                      )}
                    </div>
                  )}

                </div>

                {/* Inspector bottom dynamic warning banner line */}
                {feedbackMsg && (
                  <div className="mt-4 pt-3 border-t border-slate-900/60 text-xs text-center text-slate-300 italic font-mono bg-slate-900/10 p-2 rounded-xl">
                    ⚠️ {feedbackMsg}
                  </div>
                )}

              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
