
import { useEffect, useState } from 'react'
import {
  Trophy,
  BookOpen,
  Target,
  TrendingUp,
  RefreshCw
} from 'lucide-react'

import api from '../services/api'

export default function Progress() {
  const [progress, setProgress] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchProgress = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/api/lesson/progress')
      setProgress(response.data)

    } catch (err) {
      console.error(err)
      setError('Unable to load progress data.')

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProgress()
  }, [])

  if (loading) {
    return (
      <div className="text-slate-400">
        Loading your progress...
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-red-400">
        <p>{error}</p>
        <button
          onClick={fetchProgress}
          className="mt-3 flex items-center gap-2 text-violet-400"
        >
          <RefreshCw size={16} /> Try Again
        </button>
      </div>
    )
  }

  const stats = [
    {
      title: 'Total Lessons',
      value: progress.total_lessons,
      icon: BookOpen,
      color: 'text-violet-400',
      bg: 'bg-violet-500/10'
    },
    {
      title: 'Quiz Attempts',
      value: progress.total_attempts,
      icon: Target,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10'
    },
    {
      title: 'Overall Average',
      value: `${progress.overall_average}%`,
      icon: TrendingUp,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10'
    }
  ]

  return (
    <div className="space-y-8">

      {/* Page Header */}
      <div>
        <p className="text-violet-400 text-sm mb-2">
          YOUR PERFORMANCE
        </p>

        <div className="flex justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Learning Progress
            </h1>

            <p className="text-slate-400 mt-2">
              Track your learning journey and improve your performance.
            </p>
          </div>

          <button
            onClick={fetchProgress}
            className="p-3 rounded-xl bg-[#101625] border border-slate-800 hover:bg-slate-800"
            title="Refresh progress"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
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

              <h2 className="text-2xl font-bold mt-5">
                {stat.value}
              </h2>

              <p className="text-slate-400 text-sm mt-1">
                {stat.title}
              </p>
            </div>
          )
        })}
      </div>

      {/* Topic Performance */}
      <section className="bg-[#101625] border border-slate-800 rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">
          <Trophy className="text-amber-400" size={23} />

          <div>
            <h2 className="text-xl font-semibold">
              Topic-wise Performance
            </h2>

            <p className="text-slate-400 text-sm mt-1">
              See how well you perform in each topic.
            </p>
          </div>
        </div>

        {progress.topic_progress.length > 0 ? (
          <div className="space-y-7">

            {progress.topic_progress.map((topic) => (
              <div key={topic.topic}>

                <div className="flex justify-between items-center gap-3 mb-2">
                  <div>
                    <h3 className="font-medium">
                      {topic.topic}
                    </h3>

                    <p className="text-xs text-slate-500 mt-1">
                      {topic.total_lessons} lessons · {topic.total_attempts} attempts
                    </p>
                  </div>

                  <span className="font-semibold text-violet-400">
                    {topic.average_score}%
                  </span>
                </div>

                <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-600 to-indigo-500 rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(100, Math.max(0, topic.average_score))}%`
                    }}
                  />
                </div>

                <p className="text-xs text-slate-500 mt-2">
                  Best score: {topic.best_score}%
                </p>

              </div>
            ))}

          </div>
        ) : (
          <p className="text-slate-400 text-center py-8">
            No topic performance available yet.
          </p>
        )}

      </section>

    </div>
  )
}
