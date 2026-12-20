
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  BookOpen,
  Clock,
  Trophy,
  RefreshCw,
  Trash2,
  Play,
  AlertCircle
} from 'lucide-react'

import api from '../services/api'

export default function MyQuizzes() {
  const navigate = useNavigate()

  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  // Fetch all quizzes
  const fetchQuizzes = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/api/lesson/')

      setQuizzes(response.data.quizzes || [])

    } catch (err) {
      console.error('Error fetching quizzes:', err)
      setError('Unable to load your quizzes.')

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchQuizzes()
  }, [])

  // Delete quiz
  const handleDelete = async (sessionId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this quiz? All its attempts and history will also be deleted.'
    )

    if (!confirmed) return

    try {
      setDeletingId(sessionId)

      await api.delete(`/api/lesson/${sessionId}`)

      // Remove deleted quiz from frontend immediately
      setQuizzes((previousQuizzes) =>
        previousQuizzes.filter(
          (quiz) => quiz.session_id !== sessionId
        )
      )

    } catch (err) {
      console.error('Error deleting quiz:', err)
      alert(
        err.response?.data?.detail ||
        'Unable to delete quiz. Please try again.'
      )

    } finally {
      setDeletingId(null)
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400 gap-3">
        <RefreshCw className="animate-spin" size={20} />
        Loading your quizzes...
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="text-center py-20">
        <AlertCircle className="mx-auto text-red-400 mb-4" size={35} />

        <p className="text-red-400">{error}</p>

        <button
          onClick={fetchQuizzes}
          className="mt-5 px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">

        <div>
          <p className="text-violet-400 text-sm mb-2">
            YOUR LEARNING LIBRARY
          </p>

          <h1 className="text-3xl font-bold">
            My Quizzes
          </h1>

          <p className="text-slate-400 mt-2">
            View, manage and continue your previous quizzes.
          </p>
        </div>

        <div className="flex gap-3">

          <button
            onClick={fetchQuizzes}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#101625] border border-slate-800 hover:bg-slate-800 transition"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            onClick={() => navigate('/learn')}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 transition font-medium"
          >
            <BookOpen size={17} />
            New Lesson
          </button>

        </div>
      </div>

      {/* Quiz Count */}
      <div className="bg-[#101625] border border-slate-800 rounded-2xl p-5">
        <p className="text-slate-400 text-sm">
          Total Generated Quizzes
        </p>

        <h2 className="text-3xl font-bold mt-2">
          {quizzes.length}
        </h2>
      </div>

      {/* Empty State */}
      {quizzes.length === 0 ? (

        <div className="bg-[#101625] border border-slate-800 rounded-2xl p-12 text-center">

          <BookOpen
            size={45}
            className="mx-auto text-slate-600"
          />

          <h2 className="text-xl font-semibold mt-5">
            No quizzes yet
          </h2>

          <p className="text-slate-400 mt-2">
            Generate your first lesson and quiz to get started.
          </p>

          <button
            onClick={() => navigate('/learn')}
            className="mt-6 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 transition"
          >
            Start Learning
          </button>

        </div>

      ) : (

        /* Quiz Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

          {quizzes.map((quiz) => (

            <div
              key={quiz.session_id}
              className="bg-[#101625] border border-slate-800 rounded-2xl p-6 hover:border-violet-500/50 transition"
            >

              {/* Card Header */}
              <div className="flex justify-between items-start gap-3">

                <div className="w-11 h-11 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center">
                  <BookOpen size={22} />
                </div>

                <button
                  onClick={() => handleDelete(quiz.session_id)}
                  disabled={deletingId === quiz.session_id}
                  className="p-2 rounded-lg text-red-400 hover:bg-red-500/10 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Delete quiz"
                >
                  {deletingId === quiz.session_id ? (
                    <RefreshCw size={18} className="animate-spin" />
                  ) : (
                    <Trash2 size={18} />
                  )}
                </button>

              </div>

              {/* Topic */}
              <h2 className="text-xl font-semibold mt-5 break-words">
                {quiz.topic}
              </h2>

              <p className="text-sm text-slate-400 mt-2 capitalize">
                {quiz.level} level
              </p>

              {/* Quiz Details */}
              <div className="grid grid-cols-2 gap-3 mt-6">

                <div className="bg-[#090d18] rounded-xl p-3">
                  <div className="flex items-center gap-2 text-slate-400 text-xs">
                    <BookOpen size={14} />
                    Questions
                  </div>

                  <p className="text-lg font-semibold mt-2">
                    {quiz.total_questions}
                  </p>
                </div>

                <div className="bg-[#090d18] rounded-xl p-3">
                  <div className="flex items-center gap-2 text-slate-400 text-xs">
                    <RefreshCw size={14} />
                    Attempts
                  </div>

                  <p className="text-lg font-semibold mt-2">
                    {quiz.total_attempts}
                  </p>
                </div>

              </div>

              {/* Latest Score */}
              <div className="flex items-center justify-between mt-5">

                <div className="flex items-center gap-2 text-slate-400 text-sm">
                  <Trophy size={16} className="text-amber-400" />
                  Latest Score
                </div>

                <span className="font-semibold text-emerald-400">
                  {quiz.latest_score !== null
                    ? `${quiz.latest_score}/${quiz.total_questions}`
                    : 'Not attempted'}
                </span>

              </div>

              {/* Created Date */}
              <div className="flex items-center gap-2 text-slate-500 text-xs mt-4">
                <Clock size={14} />

                {new Date(quiz.created_at).toLocaleDateString()}
              </div>

              {/* Start Quiz */}
              <button
                onClick={() => navigate('/quiz', {
                  state: {
                    sessionId: quiz.session_id
                  }
                })}
                className="w-full mt-6 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 transition font-medium"
              >
                <Play size={17} />
                Open Quiz
              </button>

            </div>

          ))}

        </div>

      )}

    </div>
  )
}
