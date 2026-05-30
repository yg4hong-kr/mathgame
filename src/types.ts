/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Grade {
  Grade1 = 1,
  Grade2 = 2,
  Grade3 = 3,
  Grade4 = 4,
}

export interface Question {
  id: string;
  question: string;
  options: string[];
  answer: string;
}

export interface GameState {
  score: number;
  lives: number;
  timeLeft: number;
  isGameOver: boolean;
  isGameCleared: boolean;
  isPlaying: boolean;
}
