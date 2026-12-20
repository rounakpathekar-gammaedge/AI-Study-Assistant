
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Sparkles,
  Loader2,
  ArrowRight,
  AlertCircle
} from 'lucide-react'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import api from '../services/api'

export default function Learn() {
  const navigate = useNavigate()

  const [topic, setTopic] = useState('')
  const [level, setLevel] = useState('beginner')
  const [lesson, setLesson] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Generate lesson using FastAPI
  const generateLesson = async (e) => {
    e.preventDefault()

    setLoading(true)
    setError('')
    setLesson(null)

    try {
      const response = await api.post('/api/lesson/generate', {
        topic: topic.trim(),
        level
      })

      setLesson(response.data)

    } catch (err) {
      console.error('Lesson generation error:', err)

      setError(
        err.response?.data?.detail ||
        'Unable to generate lesson. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Navigate to quiz page
  const startQuiz = () => {
    if (!lesson || !lesson.session_id) {
      setError('Lesson session is missing. Please generate the lesson again.')
      return
    }

    navigate('/quiz', {
      state: { lesson }
    })
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">

      {/* Page Header */}
      <div>
        <p className="text-violet-400 text-sm mb-2">
          AI LEARNING
        </p>

        <h1 className="text-3xl font-bold">
          Create a New Lesson
        </h1>

        <p className="text-slate-400 mt-2">
          Choose a topic and let AI create a personalized lesson.
        </p>
      </div>

      {/* Lesson Generation Form */}
      <form
        onSubmit={generateLesson}
        className="bg-[#101625] border border-slate-800 rounded-2xl p-7 space-y-6"
      >

        {/* Topic Input */}
        <div>
          <label
            htmlFor="topic"
            className="block mb-2 text-sm text-slate-300"
          >
            What do you want to learn?
          </label>

          <input
            id="topic"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Example: Python functions"
            required
            minLength={2}
            maxLength={100}
            className="w-full bg-[#090d18] border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-violet-500 transition"
          />
        </div>

        {/* Learning Level */}
        <div>
          <label
            htmlFor="level"
            className="block mb-2 text-sm text-slate-300"
          >
            Select your learning level
          </label>

          <select
            id="level"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full bg-[#090d18] border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-violet-500 transition"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>

        {/* Generate Button */}
        <button
          type="submit"
          disabled={loading || topic.trim().length < 2}
          className="bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              Generating Lesson...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Generate Lesson
            </>
          )}
        </button>

      </form>

      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-3 text-red-400 bg-red-500/10 border border-red-500/20 p-4 rounded-xl">
          <AlertCircle size={20} className="shrink-0 mt-1" />
          <p>{error}</p>
        </div>
      )}

      {/* Generated Lesson */}
      {lesson && (
        <section className="bg-[#101625] border border-slate-800 rounded-2xl p-7">

          {/* Lesson Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-violet-500/10 p-3 rounded-xl">
              <BookOpen
                className="text-violet-400"
                size={26}
              />
            </div>

            <div>
              <h2 className="text-2xl font-bold">
                {lesson.topic}
              </h2>

              <p className="text-sm text-slate-400 capitalize">
                {lesson.level} level
              </p>
            </div>
          </div>

          {/* Markdown Lesson Content */}
          <article className="text-slate-300 leading-8">

            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => (
                  <h1 className="text-3xl font-bold text-white mt-6 mb-4">
                    {children}
                  </h1>
                ),

                h2: ({ children }) => (
                  <h2 className="text-xl font-bold text-violet-400 mt-8 mb-4">
                    {children}
                  </h2>
                ),

                h3: ({ children }) => (
                  <h3 className="text-lg font-semibold text-white mt-6 mb-3">
                    {children}
                  </h3>
                ),

                p: ({ children }) => (
                  <p className="mb-4 text-slate-300">
                    {children}
                  </p>
                ),

                ul: ({ children }) => (
                  <ul className="list-disc pl-6 mb-5 space-y-2">
                    {children}
                  </ul>
                ),

                ol: ({ children }) => (
                  <ol className="list-decimal pl-6 mb-5 space-y-2">
                    {children}
                  </ol>
                ),

                li: ({ children }) => (
                  <li className="pl-1">
                    {children}
                  </li>
                ),

                strong: ({ children }) => (
                  <strong className="font-bold text-white">
                    {children}
                  </strong>
                ),

                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-violet-500 pl-4 my-5 text-slate-400">
                    {children}
                  </blockquote>
                ),

                code: ({ children, className }) => (
                  <code
                    className={`text-violet-300 ${
                      className
                        ? className
                        : 'bg-slate-800 px-2 py-1 rounded'
                    }`}
                  >
                    {children}
                  </code>
                ),

                pre: ({ children }) => (
                  <pre className="bg-[#090d18] border border-slate-700 rounded-xl p-5 overflow-x-auto my-5 text-sm leading-6">
                    {children}
                  </pre>
                ),

                hr: () => (
                  <hr className="border-slate-700 my-7" />
                ),

                table: ({ children }) => (
                  <div className="overflow-x-auto my-5">
                    <table className="w-full border-collapse border border-slate-700">
                      {children}
                    </table>
                  </div>
                ),

                th: ({ children }) => (
                  <th className="border border-slate-700 bg-slate-800 p-3 text-left text-white">
                    {children}
                  </th>
                ),

                td: ({ children }) => (
                  <td className="border border-slate-700 p-3">
                    {children}
                  </td>
                )
              }}
            >
              {lesson.explanation}
            </ReactMarkdown>

          </article>

          {/* Quiz Section */}
          <div className="mt-10 border-t border-slate-700 pt-7">

            <h3 className="text-xl font-semibold">
              Ready to test your knowledge?
            </h3>

            <p className="text-slate-400 text-sm mt-2">
              Your lesson includes {lesson.quiz?.length || 0} quiz questions.
            </p>

            <button
              type="button"
              onClick={startQuiz}
              className="mt-5 bg-violet-600 hover:bg-violet-700 px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition"
            >
              Start Quiz
              <ArrowRight size={18} />
            </button>

          </div>

        </section>
      )}

    </div>
  )
}
