"use client"
import AdminDashboard from "@/pages/AdminDashboard"
import { useState, useEffect } from "react"
import { Routes, Route, Navigate, BrowserRouter as Router } from "react-router-dom"
import { Helmet } from "react-helmet"
import LoginPage from "@/pages/LoginPage"
import VisitPage from "@/pages/VisitPage"
import RegisterPage from "@/pages/RegisterPage"
import CitoyenDashboard from "@/pages/CitoyenDashboard"
import AgentDashboard from "@/pages/AgentDashboard"
import { Toaster } from "@/components/ui/toaster"

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log("App.jsx useEffect: Running initial auth check...")
    const savedUser = localStorage.getItem("currentUser")
    const accessToken = localStorage.getItem("access")

    console.log("App.jsx useEffect: savedUser (raw):", savedUser)
    console.log("App.jsx useEffect: accessToken:", accessToken ? "Present" : "Missing")

    if (savedUser && accessToken) {
      try {
        const parsedUser = JSON.parse(savedUser)
        if (parsedUser && typeof parsedUser.id !== "number") {
          parsedUser.id = Number(parsedUser.id)
          console.log("App.jsx useEffect: Converted parsedUser.id to Number:", parsedUser.id)
        }
        if (!parsedUser || !parsedUser.role) {
          throw new Error("Parsed user data is incomplete or missing role.")
        }
        setUser(parsedUser)
        console.log("App.jsx useEffect: User set from localStorage:", parsedUser)
      } catch (error) {
        console.error("App.jsx useEffect: Error parsing user data. Clearing storage.", error)
        localStorage.clear()
        setUser(null)
      }
    } else {
      setUser(null)
      console.log("App.jsx useEffect: No user or token found, user set to null.")
    }
    setLoading(false)
    console.log("App.jsx useEffect: Loading finished.")
  }, [])

  const handleLogin = (userData) => {
    console.log("App.jsx handleLogin: User data received:", userData)
    if (userData?.role) {
      if (typeof userData.id !== "number") {
        userData.id = Number(userData.id)
      }
      setUser(userData)
      console.log("App.jsx handleLogin: User state updated to:", userData)
    } else {
      console.warn("App.jsx handleLogin: User data missing role, not updating user state.")
    }
  }

  const handleLogout = () => {
    console.log("App.jsx handleLogout: Logging out...")
    setUser(null)
    localStorage.clear()
    console.log("App.jsx handleLogout: User state cleared, localStorage cleared.")
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-950 text-gray-50">Chargement...</div>
  }

  return (
    <Router>
      <Helmet>
        <title>Système de Gestion des Doléances</title>
        <meta
          name="description"
          content="Plateforme moderne de gestion et suivi des doléances citoyennes avec interface intuitive."
        />
      </Helmet>
      <Routes>
        <Route path="/" element={<VisitPage />} />
        <Route
          path="/login"
          element={user?.role ? <Navigate to={`/${user.role}`} replace /> : <LoginPage onLogin={handleLogin} />}
        />
        <Route path="/register" element={<RegisterPage />} />
        {/* Citoyen */}
        <Route
          path="/citoyen"
          element={
            user?.role === "citoyen" ? (
              <CitoyenDashboard user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        {/* Agent */}
        <Route
          path="/agent"
          element={
            user?.role === "agent" ? (
              <AgentDashboard user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        {/* Admin */}
        <Route
          path="/admin"
          element={
            user?.role === "admin" ? (
              <AdminDashboard user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        {/* Fallback */}
        <Route path="*" element={<Navigate to={user ? `/${user.role}` : "/login"} replace />} />
      </Routes>
      <Toaster />
    </Router>
  )
}
export default App

