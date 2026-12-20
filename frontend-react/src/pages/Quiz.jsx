
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CheckCircle, XCircle, Loader2, RotateCcw, BookOpen } from 'lucide-react'
import api from '../services/api'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export default function Quiz() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const lesson = state?.lesson

  const [answers, setAnswers] = useState(
    lesson ? Array(lesson.quiz.length).fill('') : []
  )
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!lesson) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl font-bold">No quiz found</h2>
        <p className="text-slate-400 mt-2">
          Generate a lesson before starting a quiz.
        </p>

        <button
          onClick={() => navigate('/learn')}
          className="mt-5 bg-violet-600 hover:bg-violet-700 px-5 py-3 rounded-xl"
        >
          Go to Learn
        </button>
      </div>
    )
  }

  // Select an answer
  const selectAnswer = (questionIndex, option) => {
    setAnswers((previous) => {
      const updated = [...previous]
      updated[questionIndex] = option
      return updated
    })
  }

  // Submit quiz for evaluation
  const submitQuiz = async (e) => {
    e.preventDefault()

    setLoading(true)
    setError('')

    try {
      const response = await api.post('/api/lesson/evaluate', {
        session_id: lesson.session_id,
        answers
      })

      setResult(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to evaluate quiz.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Retake the same quiz
  const retakeQuiz = () => {
    setAnswers(Array(lesson.quiz.length).fill(''))
    setResult(null)
    setError('')
  }

  return (
    <div className="max-w-4xl mx-auto space-y-7">

      {/* Quiz Header */}
      <div>
        <p className="text-violet-400 text-sm mb-2">
          KNOWLEDGE CHECK
        </p>

        <h1 className="text-3xl font-bold">
          {lesson.topic} Quiz
        </h1>

        <p className="text-slate-400 mt-2">
          Answer all {lesson.quiz.length} questions.
        </p>
      </div>

      {/* Quiz Questions */}
      {!result ? (
        <form onSubmit={submitQuiz} className="space-y-6">

          {lesson.quiz.map((question, index) => (
            <div
              key={index}
              className="bg-[#101625] border border-slate-800 rounded-2xl p-6"
            >
              <h2 className="font-semibold text-lg mb-5">
                {index + 1}. {question.question}
              </h2>

              <div className="space-y-3">
                {question.options.map((option, optionIndex) => {
                  const letter = String.fromCharCode(65 + optionIndex)

                  return (
                    <label
                      key={letter}
                      className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition ${
                        answers[index] === letter
                          ? 'border-violet-500 bg-violet-500/10'
                          : 'border-slate-700 hover:border-violet-400'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${index}`}
                        value={letter}
                        checked={answers[index] === letter}
                        onChange={() => selectAnswer(index, letter)}
                        className="accent-violet-500"
                      />

                      <span className="text-violet-400 font-semibold">
                        {letter}.
                      </span>

                      <span className="text-slate-300">
                        {option}
                      </span>
                    </label>
                  )
                })}
              </div>
            </div>
          ))}

          {error && (
            <p className="text-red-400 bg-red-500/10 p-4 rounded-xl">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || answers.some((answer) => !answer)}
            className="bg-violet-600 hover:bg-violet-700 disabled:opacity-50 px-7 py-3 rounded-xl font-semibold"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="animate-spin" size={18} />
                Evaluating...
              </span>
            ) : (
              'Submit Quiz'
            )}
          </button>
        </form>
      ) : (

        /* Quiz Result */
        <div className="bg-[#101625] border border-slate-800 rounded-2xl p-7 space-y-6">

          <div className="text-center">
            <CheckCircle
              className="mx-auto text-emerald-400"
              size={45}
            />

            <h2 className="text-2xl font-bold mt-3">
              Quiz Completed!
            </h2>

            <p className="text-slate-400 mt-2">
              Your score: {result.score}/{result.total_questions}
            </p>

            <p className="text-sm text-slate-400 mt-1">
              {result.status === 'passed'
                ? 'Great work! You passed the quiz.'
                : 'Keep practising. Review the explanations below.'}
            </p>
          </div>

          {/* Answer Feedback */}
          <div className="space-y-4">
            {result.feedback.map((item, index) => (
              <div
                key={index}
                className="bg-[#090d18] border border-slate-700 p-5 rounded-xl space-y-3"
              >
                <div className="flex items-center gap-2">
                  {item.is_correct ? (
                    <CheckCircle className="text-emerald-400" />
                  ) : (
                    <XCircle className="text-red-400" />
                  )}

                  <h3 className="font-semibold">
                    Question {index + 1}:{' '}
                    {item.is_correct ? 'Correct' : 'Incorrect'}
                  </h3>
                </div>

                <p className="text-slate-400">
                  Your answer:{' '}
                  <span className="text-white">
                    {item.selected}
                  </span>
                </p>

                {!item.is_correct && (
                  <p className="text-emerald-400">
                    Correct answer: {item.correct}
                  </p>
                )}

                <p className="text-slate-300 text-sm leading-6">
                  {item.explanation}
                </p>
              </div>
            ))}
          </div>

          {result.revision && (
  <div className="border border-amber-500/30 bg-amber-500/5 rounded-xl p-6">
    <h3 className="font-semibold text-amber-400 mb-5">
      Recommended Revision
    </h3>

    <div className="prose prose-invert max-w-none
      prose-headings:text-amber-300
      prose-p:text-slate-300
      prose-li:text-slate-300
      prose-strong:text-white
      prose-code:text-violet-300">

      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {result.revision}
      </ReactMarkdown>

    </div>
  </div>
)}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              onClick={retakeQuiz}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 px-6 py-3 rounded-xl font-semibold"
            >
              <RotateCcw size={18} />
              Retake Quiz
            </button>

            <button
              type="button"
              onClick={() => navigate('/learn')}
              className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 px-6 py-3 rounded-xl font-semibold"
            >
              <BookOpen size={18} />
              Learn Another Topic
            </button>

          </div>
        </div>
      )}
    </div>
  )
}
