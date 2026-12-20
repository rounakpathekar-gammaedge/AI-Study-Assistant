
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Trophy,
  Target,
  Clock,
  ArrowRight,
  Sparkles,
  RefreshCw
} from 'lucide-react'

import api from '../services/api'

export default function Dashboard() {
  const navigate = useNavigate()

  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchDashboard = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/api/lesson/dashboard')
      setDashboard(response.data)

    } catch (err) {
      setError('Unable to load dashboard statistics.')
      console.error(err)

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboard()
  }, [])

  const stats = [
    {
      title: 'Lessons Generated',
      value: dashboard?.total_lessons ?? 0,
      icon: BookOpen,
      color: 'text-violet-400',
      bg: 'bg-violet-500/10'
    },
    {
      title: 'Quizzes Completed',
      value: dashboard?.total_attempts ?? 0,
      icon: Target,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10'
    },
    {
      title: 'Average Score',
      value: `${dashboard?.average_score ?? 0}%`,
      icon: Trophy,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10'
    },
    {
      title: 'Best Score',
      value: `${dashboard?.best_score ?? 0}%`,
      icon: Clock,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10'
    }
  ]

  return (
    <div className="space-y-8">

      {/* Header */}
      <div>
        <p className="text-violet-400 text-sm mb-2">
          YOUR LEARNING SPACE
        </p>

        <h1 className="text-3xl font-bold">
          Welcome back, Learner!
        </h1>

        <p className="text-slate-400 mt-2">
          Continue learning and make progress every day.
        </p>
      </div>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-violet-700 to-indigo-700 rounded-2xl p-7 flex flex-col md:flex-row justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-violet-200 mb-3">
            <Sparkles size={18} />
            <span className="text-sm">AI POWERED LEARNING</span>
          </div>

          <h2 className="text-2xl font-bold">
            Ready to learn something new?
          </h2>

          <p className="text-violet-100 mt-2">
            Generate personalized lessons and test your knowledge.
          </p>
        </div>

        <button
          onClick={() => navigate('/learn')}
          className="bg-white text-violet-700 font-semibold px-5 py-3 rounded-xl flex items-center gap-2 self-start hover:bg-violet-100 transition"
        >
          Start Learning <ArrowRight size={18} />
        </button>
      </div>

      {/* Statistics */}
      <section>
        <h2 className="text-xl font-semibold mb-5">
          Your Overview
        </h2>

        {loading ? (
          <p className="text-slate-400">Loading statistics...</p>
        ) : error ? (
          <div className="text-red-400">
            <p>{error}</p>
            <button
              onClick={fetchDashboard}
              className="mt-3 flex items-center gap-2 text-violet-400"
            >
              <RefreshCw size={16} /> Try Again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {stats.map((stat) => {
              const Icon = stat.icon

              return (
                <div
                  key={stat.title}
                  className="bg-[#101625] border border-slate-800 rounded-2xl p-5"
                >
                  <div className={`w-11 h-11 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                    <Icon size={22} />
                  </div>

                  <h3 className="text-2xl font-bold mt-5">
                    {stat.value}
                  </h3>

                  <p className="text-slate-400 text-sm mt-1">
                    {stat.title}
                  </p>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Recent Activity */}
      <section className="bg-[#101625] border border-slate-800 rounded-2xl p-6">

        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-semibold">
            Recent Learning Activity
          </h2>

          <button
            onClick={() => navigate('/my-quizzes')}
            className="text-violet-400 text-sm hover:text-violet-300"
          >
            View all
          </button>
        </div>

        {loading ? (
          <p className="text-slate-400 text-center py-8">
            Loading activity...
          </p>
        ) : dashboard?.recent_activity?.length > 0 ? (
          <div className="space-y-4">
            {dashboard.recent_activity.map((activity, index) => (
              <div
                key={`${activity.type}-${activity.created_at}-${index}`}
                className="flex items-center justify-between gap-4 border-b border-slate-800 pb-4 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center">
                    {activity.type === 'lesson' ? (
                      <BookOpen size={20} />
                    ) : (
                      <Target size={20} />
                    )}
                  </div>

                  <div>
                    <p className="font-medium">
                      {activity.topic}
                    </p>

                    <p className="text-sm text-slate-400">
                      {activity.type === 'lesson'
                        ? `Lesson generated · ${activity.level}`
                        : 'Quiz completed'}
                    </p>
                  </div>
                </div>

                {activity.type === 'quiz_attempt' && (
                  <span className="text-sm font-semibold text-emerald-400 whitespace-nowrap">
                    {activity.score}/{activity.total_questions}
                  </span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10">
            <BookOpen size={35} className="mx-auto text-slate-600" />

            <p className="text-slate-300 mt-4">
              No learning activity yet.
            </p>

            <p className="text-slate-500 text-sm mt-1">
              Generate your first lesson to get started.
            </p>
          </div>
        )}

      </section>

    </div>
  )
}
