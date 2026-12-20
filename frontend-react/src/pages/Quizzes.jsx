
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Clock, Trophy, RefreshCw } from 'lucide-react'
import api from '../services/api'

export default function Quizzes() {
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const fetchQuizzes = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/api/lesson/')
      setQuizzes(response.data.quizzes || [])
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to load quizzes.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchQuizzes()
  }, [])

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Quiz Dashboard</h1>
          <p className="text-slate-400 mt-2">
            Track your generated quizzes and learning activity.
          </p>
        </div>

        <button
          onClick={fetchQuizzes}
          className="flex items-center gap-2 bg-violet-600 px-4 py-2 rounded-xl"
        >
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      {loading ? (
        <p className="text-slate-400">Loading quizzes...</p>
      ) : error ? (
        <p className="text-red-400">{error}</p>
      ) : quizzes.length === 0 ? (
        <div className="text-center py-16 bg-[#101625] rounded-2xl border border-slate-800">
          <BookOpen size={40} className="mx-auto text-slate-500" />
          <h2 className="text-xl font-semibold mt-4">No quizzes yet</h2>
          <p className="text-slate-400 mt-2">
            Generate your first quiz to see it here.
          </p>
          <button
            onClick={() => navigate('/learn')}
            className="mt-5 bg-violet-600 px-5 py-3 rounded-xl"
          >
            Start Learning
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {quizzes.map((quiz) => (
            <div
              key={quiz.session_id}
              className="bg-[#101625] border border-slate-800 rounded-2xl p-5"
            >
              <h2 className="text-xl font-semibold">{quiz.topic}</h2>
              <p className="text-sm text-violet-400 mt-1">
                {quiz.level}
              </p>

              <div className="space-y-3 mt-6 text-sm text-slate-400">
                <div className="flex justify-between">
                  <span className="flex items-center gap-2">
                    <BookOpen size={16} /> Questions
                  </span>
                  <span>{quiz.total_questions}</span>
                </div>

                <div className="flex justify-between">
                  <span className="flex items-center gap-2">
                    <RefreshCw size={16} /> Attempts
                  </span>
                  <span>{quiz.total_attempts}</span>
                </div>

                <div className="flex justify-between">
                  <span className="flex items-center gap-2">
                    <Trophy size={16} /> Latest Score
                  </span>
                  <span>
                    {quiz.latest_score == null
                      ? 'Not attempted'
                      : `${quiz.latest_score}/${quiz.total_questions}`}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="flex items-center gap-2">
                    <Clock size={16} /> Created
                  </span>
                  <span>
                    {new Date(quiz.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
