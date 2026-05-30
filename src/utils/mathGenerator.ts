/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Question } from '../types';

// Helper to shuffle an array
export function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function generateGrade1Question(): Question {
  const isAddition = Math.random() > 0.5;
  let questionText = '';
  let answerVal = 0;

  if (isAddition) {
    const a = Math.floor(Math.random() * 9) + 1; // 1 ~ 9
    const b = Math.floor(Math.random() * 9) + 1; // 1 ~ 9
    questionText = `${a} + ${b} = ?`;
    answerVal = a + b;
  } else {
    const a = Math.floor(Math.random() * 10) + 10; // 10 ~ 19
    const b = Math.floor(Math.random() * 9) + 1;   // 1 ~ 9
    questionText = `${a} - ${b} = ?`;
    answerVal = a - b;
  }

  const answer = String(answerVal);
  const optionsSet = new Set<string>();
  optionsSet.add(answer);

  while (optionsSet.size < 4) {
    const fakeOffset = Math.floor(Math.random() * 7) - 3; // -3 to +3
    const fakeVal = answerVal + fakeOffset;
    if (fakeVal >= 0 && fakeVal <= 25) {
      optionsSet.add(String(fakeVal));
    }
  }

  return {
    id: `g1-${Math.random().toString(36).substr(2, 9)}`,
    question: questionText,
    options: shuffleArray(Array.from(optionsSet)),
    answer,
  };
}

export function generateGrade2Question(): Question {
  const type = Math.floor(Math.random() * 3); // 0: addition, 1: subtraction, 2: multiplication
  let questionText = '';
  let answerVal = 0;

  if (type === 0) {
    const a = Math.floor(Math.random() * 40) + 10; // 10 ~ 49
    const b = Math.floor(Math.random() * 40) + 10; // 10 ~ 49
    questionText = `${a} + ${b} = ?`;
    answerVal = a + b;
  } else if (type === 1) {
    const a = Math.floor(Math.random() * 50) + 40; // 40 ~ 89
    const b = Math.floor(Math.random() * 30) + 10; // 10 ~ 39
    questionText = `${a} - ${b} = ?`;
    answerVal = a - b;
  } else {
    const a = Math.floor(Math.random() * 8) + 2; // 2 ~ 9단
    const b = Math.floor(Math.random() * 9) + 1; // 1 ~ 9
    questionText = `${a} × ${b} = ?`;
    answerVal = a * b;
  }

  const answer = String(answerVal);
  const optionsSet = new Set<string>();
  optionsSet.add(answer);

  while (optionsSet.size < 4) {
    const fakeOffset = (Math.floor(Math.random() * 5) - 2) * (type === 2 ? 2 : 1); // multiply variations
    const fakeVal = answerVal + fakeOffset;
    if (fakeVal > 0) {
      optionsSet.add(String(fakeVal));
    }
  }

  return {
    id: `g2-${Math.random().toString(36).substr(2, 9)}`,
    question: questionText,
    options: shuffleArray(Array.from(optionsSet)),
    answer,
  };
}

export function generateGrade3Question(): Question {
  const type = Math.floor(Math.random() * 3); // 0: 3-digit add/sub, 1: Division, 2: Fraction comparison
  let questionText = '';
  let answerVal = 0;
  let options: string[] = [];
  let answer = '';

  if (type === 0) {
    const isAdd = Math.random() > 0.5;
    if (isAdd) {
      const a = Math.floor(Math.random() * 400) + 100; // 100 ~ 499
      const b = Math.floor(Math.random() * 400) + 100; // 100 ~ 499
      questionText = `${a} + ${b} = ?`;
      answerVal = a + b;
    } else {
      const a = Math.floor(Math.random() * 500) + 400; // 400 ~ 899
      const b = Math.floor(Math.random() * 300) + 100; // 100 ~ 399
      questionText = `${a} - ${b} = ?`;
      answerVal = a - b;
    }
    answer = String(answerVal);
    const optionsSet = new Set<string>();
    optionsSet.add(answer);
    while (optionsSet.size < 4) {
      const fakeOffset = (Math.floor(Math.random() * 11) - 5) * 10; // variation by tens
      const fakeVal = answerVal + fakeOffset;
      if (fakeVal > 0) {
        optionsSet.add(String(fakeVal));
      }
    }
    options = Array.from(optionsSet);
  } else if (type === 1) {
    const divisor = Math.floor(Math.random() * 8) + 2; // 2 ~ 9
    const quotient = Math.floor(Math.random() * 9) + 2; // 2 ~ 10
    const dividend = divisor * quotient;
    questionText = `${dividend} ÷ ${divisor} = ?`;
    answerVal = quotient;
    answer = String(answerVal);

    const optionsSet = new Set<string>();
    optionsSet.add(answer);
    while (optionsSet.size < 4) {
      const fakeVal = quotient + (Math.floor(Math.random() * 5) - 2);
      if (fakeVal > 0) {
        optionsSet.add(String(fakeVal));
      }
    }
    options = Array.from(optionsSet);
  } else {
    // Fraction description or simple fractions question
    // E.g., which fraction is larger? Or equivalent fractions
    // Let's do: What fraction of a circle is shaded? Or standard simple fraction addition/subtraction.
    // Grade 3 includes: simple fractions addition with same denominator, like 1/5 + 2/5 = 3/5
    const denom = Math.floor(Math.random() * 5) + 4; // 4 ~ 8
    const num1 = Math.floor(Math.random() * (denom - 2)) + 1; // 1 ~ denom-2
    const num2 = Math.floor(Math.random() * (denom - num1 - 1)) + 1; // ensures num1+num2 < denom
    questionText = `${num1}/${denom} + ${num2}/${denom} = ?`;
    answer = `${num1 + num2}/${denom}`;

    const optionsSet = new Set<string>();
    optionsSet.add(answer);
    while (optionsSet.size < 4) {
      const fakeNum = Math.floor(Math.random() * (denom - 1)) + 1;
      optionsSet.add(`${fakeNum}/${denom}`);
    }
    options = Array.from(optionsSet);
  }

  return {
    id: `g3-${Math.random().toString(36).substr(2, 9)}`,
    question: questionText,
    options: shuffleArray(options),
    answer,
  };
}

// Generate random target time and standard representations for grade 4 paper / clock
export interface Grade4TimeInfo {
  hourString: string;
  minuteString: string;
  targetHour: number; // 1 - 12
  targetMinute: number; // 0 - 55 in 5 min increments
  text: string;
}

export function generateGrade4Time(): Grade4TimeInfo {
  const targetHour = Math.floor(Math.random() * 12) + 1; // 1 ~ 12
  const targetMinute = Math.floor(Math.random() * 12) * 5; // 0, 5, 10, ... 55 minutes

  let text = '';
  if (targetMinute === 0) {
    text = `${targetHour}시 정각`;
  } else if (targetMinute === 30) {
    text = `${targetHour}시 반`;
  } else {
    text = `${targetHour}시 ${targetMinute}분`;
  }

  return {
    hourString: String(targetHour),
    minuteString: String(targetMinute),
    targetHour,
    targetMinute,
    text,
  };
}
