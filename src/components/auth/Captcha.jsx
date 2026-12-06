/**
 * Captcha — Arithmetic challenge demonstration for prototype authentication
 * Redesigned clean single section:
 *  - Label "Verification" above with 7px spacing
 *  - Arithmetic question on the left
 *  - Refresh button beside the question
 *  - Answer input on the right
 *  - All three vertically centered with matching 44px heights
 *  - Mobile responsive (input wraps to second row if needed)
 *  - Removed excessive nested borders & unnecessary empty space
 */

import { useState, useCallback } from 'react'
import { RefreshCw, CheckCircle2, ShieldAlert } from 'lucide-react'

function generateArithmeticQuestion() {
  const isAddition = Math.random() > 0.35
  let num1, num2, answer, op

  if (isAddition) {
    num1 = Math.floor(Math.random() * 12) + 3
    num2 = Math.floor(Math.random() * 12) + 2
    op = '+'
    answer = num1 + num2
  } else {
    num1 = Math.floor(Math.random() * 15) + 8
    num2 = Math.floor(Math.random() * 8) + 1
    op = '-'
    answer = num1 - num2
  }

  return { num1, num2, op, answer }
}

export function Captcha({ onValidChange, error }) {
  const [challenge, setChallenge] = useState(generateArithmeticQuestion)
  const [userAnswer, setUserAnswer] = useState('')
  const [isSolved, setIsSolved] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)

  // Generate a new question when user clicks refresh
  const handleRefresh = useCallback(() => {
    const newChallenge = generateArithmeticQuestion()
    setChallenge(newChallenge)
    setUserAnswer('')
    setIsSolved(false)
    setHasInteracted(false)
    if (onValidChange) onValidChange(false)
  }, [onValidChange])

  const handleChange = (e) => {
    const val = e.target.value.trim()
    setUserAnswer(val)
    setHasInteracted(true)

    const numericVal = parseInt(val, 10)
    const valid = numericVal === challenge.answer
    setIsSolved(valid)
    if (onValidChange) {
      onValidChange(valid)
    }
  }

  const isIncorrect = hasInteracted && userAnswer !== '' && !isSolved

  return (
    <div className="flex flex-col w-full">
      <div className="flex items-center justify-between mb-[7px]">
        <label
          htmlFor="captcha-answer"
          className="block text-[#111111] font-semibold text-sm leading-none"
          style={{ fontFamily: '"Space Grotesk", sans-serif' }}
        >
          Verification <span className="text-red-500">*</span>
        </label>
        <span
          className="text-[10px] text-gray-500 uppercase tracking-wider font-mono"
          title="Prototype demonstration challenge"
        >
          Demo CAPTCHA
        </span>
      </div>

      {/* Single clean row: Question Badge + Refresh + Answer Input */}
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full box-border">
        {/* Arithmetic question badge */}
        <div
          className="h-[44px] px-3 bg-[#faf4e1] border border-[#111111] rounded-[5px] font-mono font-bold text-sm text-[#111111] flex items-center justify-center shrink-0 select-none shadow-xs box-border"
          aria-label={`Solve: ${challenge.num1} ${challenge.op} ${challenge.num2}`}
        >
          What is {challenge.num1} {challenge.op} {challenge.num2} = ?
        </div>

        {/* Refresh button beside question */}
        <button
          type="button"
          onClick={handleRefresh}
          className="h-[44px] w-[44px] rounded-[5px] border border-neutral-300 bg-white text-gray-600 hover:text-[#111111] hover:border-[#111111] hover:bg-neutral-50 transition-colors flex items-center justify-center shrink-0 cursor-pointer box-border"
          title="Generate new question"
          aria-label="Refresh verification question"
        >
          <RefreshCw size={16} />
        </button>

        {/* Answer input on the right */}
        <div className="relative flex-1 min-w-[100px] w-full sm:w-auto box-border">
          <input
            id="captcha-answer"
            type="text"
            inputMode="numeric"
            placeholder="Answer"
            value={userAnswer}
            onChange={handleChange}
            className={`w-full h-[44px] px-3 rounded-[5px] border outline-none font-mono font-bold text-center text-sm transition-all box-border ${
              isSolved
                ? 'border-emerald-600 bg-emerald-50/50 text-emerald-800 ring-1 ring-emerald-600'
                : isIncorrect
                ? 'border-red-500 bg-red-50/40 text-red-800 ring-1 ring-red-400'
                : 'border-neutral-300 bg-white text-[#111111] focus:border-[#111111] focus:ring-2 focus:ring-[#c6f135]'
            }`}
          />
          {isSolved && (
            <span className="absolute right-2.5 top-3.5 text-emerald-600 pointer-events-none">
              <CheckCircle2 size={15} />
            </span>
          )}
        </div>
      </div>

      {/* Inline status feedback */}
      <div className="mt-1.5 text-xs">
        {isSolved ? (
          <span className="text-emerald-700 font-semibold flex items-center gap-1">
            <CheckCircle2 size={12} /> Correct answer
          </span>
        ) : isIncorrect ? (
          <span className="text-red-600 font-medium flex items-center gap-1">
            <ShieldAlert size={12} /> Incorrect, please try again.
          </span>
        ) : error ? (
          <span className="text-red-600 font-medium">
            {error}
          </span>
        ) : null}
      </div>
    </div>
  )
}

export default Captcha
