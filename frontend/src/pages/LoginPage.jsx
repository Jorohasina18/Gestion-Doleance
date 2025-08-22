"use client"
import { useState } from "react"
import { motion } from "framer-motion"
import { LogIn, Lock, Mail, Eye, EyeOff, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import axios from "axios"
import { useNavigate, Link } from "react-router-dom"

const LoginPage = ({ onLogin }) => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ email: "", password: "" })
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const { toast } = useToast()

  const handleInputChange = (e) => {
    const { id, value } = e.target
    setFormData((prev) => ({ ...prev, [id]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const response = await axios.post("http://127.0.0.1:8000/api/token/", {
        email: formData.email,
        password: formData.password,
      })

      const { access, refresh } = response.data
      localStorage.setItem("access", access)
      localStorage.setItem("refresh", refresh)

      const userResponse = await axios.get("http://127.0.0.1:8000/api/me/", {
        headers: { Authorization: `Bearer ${access}` },
      })

      const user = userResponse.data
      if (user && typeof user.id !== "number") {
        user.id = Number(user.id)
      }

      if (!user.role) throw new Error("User role missing from API response")

      localStorage.setItem("currentUser", JSON.stringify(user))
      onLogin(user)

      toast({
        title: "Connexion réussie",
        description: `Bienvenue ${user.first_name || user.email}!`,
      })

      const targetPath = `/${user.role.toLowerCase()}`
      navigate(targetPath)
    } catch (error) {
      console.error("Login error:", error)
      const message = error.response?.data?.detail || error.message || "Email ou mot de passe incorrect"
      toast({
        title: "Erreur de connexion",
        description: message,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-gradient-to-br from-purple-600/30 to-blue-600/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-gradient-to-tl from-purple-600/30 to-pink-600/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/3 h-1/3 bg-gradient-to-tr from-purple-600/20 to-blue-600/20 rounded-full blur-3xl animate-pulse delay-500"></div>

        {/* Floating particles */}
        <div className="absolute top-20 left-20 w-2 h-2 bg-purple-400 rounded-full animate-ping"></div>
        <div className="absolute top-40 right-32 w-1 h-1 bg-blue-400 rounded-full animate-ping delay-300"></div>
        <div className="absolute bottom-32 left-1/4 w-1.5 h-1.5 bg-pink-400 rounded-full animate-ping delay-700"></div>
        <div className="absolute bottom-20 right-20 w-2 h-2 bg-cyan-400 rounded-full animate-ping delay-1000"></div>
      </div>

      {/* Conteneur principal flex */}
      <div className="w-full max-w-6xl flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-16 relative z-10 mx-4">
        {/* Colonne gauche - Logo et description (sans fond) */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left p-6"
        >
          <Link to="/" className="inline-block mb-6">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center justify-center gap-3"
            >
              <h1 className="text-5xl md:text-6xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                I-JORO
              </h1>
            </motion.div>
          </Link>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Plateforme de gestion des doléances citoyennes
            </h2>
            <p className="text-gray-300 text-lg max-w-xl mb-8">
              Connectez-vous pour contribuer à l'amélioration de votre communauté et suivre l'évolution des problèmes signalés.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <span className="text-purple-400">✓</span>
                </div>
                <span className="text-gray-300">Signalez des problèmes en temps réel</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <span className="text-purple-400">✓</span>
                </div>
                <span className="text-gray-300">Suivez l'avancement des résolutions</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <span className="text-purple-400">✓</span>
                </div>
                <span className="text-gray-300">Collaborez avec les autorités locales</span>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Colonne droite - Formulaire de connexion avec fond */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full lg:w-2/5 bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-8 shadow-2xl shadow-purple-500/10"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
              className={`w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-purple-500/30`}
            >
              <LogIn className="w-8 h-8 text-white" />
            </motion.div>
            <h1 className={`text-2xl font-bold text-white mb-2`}>Connexion</h1>
            <p className="text-gray-400">Accédez à votre compte</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="space-y-3"
            >
              <Label htmlFor="email" className={`text-gray-200 font-medium`}>
                Email
              </Label>
              <div className="relative group">
                <Mail
                  className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-purple-400 transition-colors`}
                />
                <Input
                  id="email"
                  type="email"
                  placeholder="votre@email.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`pl-12 h-12 bg-gray-800/50 border border-purple-500/30 text-white placeholder:text-gray-400 rounded-2xl focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20`}
                  required
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="space-y-3"
            >
              <Label htmlFor="password" className={`text-gray-200 font-medium`}>
                Mot de passe
              </Label>
              <div className="relative group">
                <Lock
                  className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-purple-400 transition-colors`}
                />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`pl-12 pr-12 h-12 bg-gray-800/50 border border-purple-500/30 text-white placeholder:text-gray-400 rounded-2xl focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-purple-400 transition-colors`}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.6 }}
              className="pt-2"
            >
              <Button
                type="submit"
                disabled={isLoading}
                className={`w-full h-12 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-2xl shadow-lg shadow-purple-500/30 transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Connexion...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <span>Se connecter</span>
                    <ArrowRight className="w-5 h-5" />
                  </div>
                )}
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="text-center pt-2"
            >
              <p className="text-gray-400 text-sm">
                Pas encore de compte ?{" "}
                <Link
                  to="/register"
                  className={`text-purple-400 hover:text-purple-300 font-medium hover:underline transition-colors`}
                >
                  Créer un compte
                </Link>
              </p>
            </motion.div>
          </form>
        </motion.div>
      </div>
    </div>
  )
}

export default LoginPage
