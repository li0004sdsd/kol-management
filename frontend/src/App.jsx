import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import PrivateRoute from './components/PrivateRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import KOLList from './pages/KOLList'
import KOLForm from './pages/KOLForm'
import KOLDetail from './pages/KOLDetail'
import ContentList from './pages/ContentList'
import ContentForm from './pages/ContentForm'
import PerformanceList from './pages/PerformanceList'
import PerformanceForm from './pages/PerformanceForm'
import Analytics from './pages/Analytics'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<PrivateRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/kols" element={<KOLList />} />
              <Route path="/kols/new" element={<KOLForm />} />
              <Route path="/kols/:id" element={<KOLDetail />} />
              <Route path="/kols/:id/edit" element={<KOLForm editMode />} />
              <Route path="/content" element={<ContentList />} />
              <Route path="/content/new" element={<ContentForm />} />
              <Route path="/content/:id/edit" element={<ContentForm editMode />} />
              <Route path="/performance" element={<PerformanceList />} />
              <Route path="/performance/new" element={<PerformanceForm />} />
              <Route path="/performance/:id/edit" element={<PerformanceForm editMode />} />
              <Route path="/analytics" element={<Analytics />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
