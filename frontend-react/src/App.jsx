
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Learn from './pages/Learn'
import Quiz from './pages/Quiz'
import MyQuizzes from './pages/MyQuizzes'
import Quizzes from './pages/Quizzes'
import Progress from './pages/Progress'

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-[#090d18] text-white">

        <Sidebar />

        <main className="flex-1 p-8 overflow-x-hidden">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/my-quizzes" element={<MyQuizzes />} />
            <Route path="/quizzes" element={<Quizzes />} />
            <Route path="/progress" element={<Progress />} />

            <Route
              path="*"
              element={
                <h1 className="text-2xl font-bold">
                  This page is coming soon!
                </h1>
              }
            />
          </Routes>
        </main>

      </div>
    </BrowserRouter>
  )
}

export default App
