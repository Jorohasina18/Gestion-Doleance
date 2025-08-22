"use client"
import { useState } from "react"
import { motion } from "framer-motion"
import { UserPlus, Mail, Lock, User, Eye, EyeOff, ArrowRight } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"
import { useNavigate, Link } from "react-router-dom"
import axios from "axios"

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState(0)
  const { toast } = useToast()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e) => {
    const { id, value } = e.target
    setFormData((prev) => ({ ...prev, [id]: value }))
    if (id === "password") {
      calculatePasswordStrength(value)
    }
  }

  const calculatePasswordStrength = (password) => {
    let strength = 0
    if (password.length >= 8) strength++
    if (/[A-Z]/.test(password)) strength++
    if (/[a-z]/.test(password)) strength++
    if (/[0-9]/.test(password)) strength++
    if (/[^A-Za-z0-9]/.test(password)) strength++
    setPasswordStrength(strength)
  }

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 2) return "bg-red-700"
    if (passwordStrength <= 3) return "bg-yellow-700"
    return "bg-green-700"
  }

  const getPasswordStrengthText = () => {
    if (passwordStrength <= 2) return "Faible"
    if (passwordStrength <= 3) return "Moyen"
    return "Fort"
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      await axios.post("http://127.0.0.1:8000/api/register/", {
        ...formData,
        role: "citoyen",
      })
      toast({
        title: "Inscription réussie !",
        description: "Vous pouvez maintenant vous connecter.",
      })
      navigate("/login")
    } catch (error) {
      toast({
        title: "Erreur d'inscription",
        description: error.response?.data?.detail || "Une erreur est survenue.",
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
              Rejoignez-nous pour contribuer à l'amélioration de votre communauté et signaler les problèmes que vous rencontrez.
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

        {/* Colonne droite - Formulaire d'inscription avec fond */}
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
              <UserPlus className="w-8 h-8 text-white" />
            </motion.div>
            <h1 className={`text-2xl font-bold text-white mb-2`}>Créer un compte</h1>
            <p className="text-gray-400">Rejoignez notre communauté</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {[
              { id: "first_name", label: "Prénom", icon: User, placeholder: "Joro", delay: 0.4 },
              { id: "last_name", label: "Nom", icon: User, placeholder: "Hasina", delay: 0.5 },
              { id: "email", label: "Email", icon: Mail, placeholder: "joro@email.com", type: "email", delay: 0.6 },
            ].map((field) => (
              <motion.div
                key={field.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: field.delay }}
                className="space-y-3"
              >
                <Label htmlFor={field.id} className={`text-gray-200 font-medium`}>
                  {field.label}
                </Label>
                <div className="relative group">
                  <field.icon
                    className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-purple-400 transition-colors`}
                  />
                  <Input
                    id={field.id}
                    type={field.type || "text"}
                    placeholder={field.placeholder}
                    value={formData[field.id]}
                    onChange={handleChange}
                    className={`pl-12 h-12 bg-gray-800/50 border border-purple-500/30 text-white placeholder:text-gray-400 rounded-2xl focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20`}
                    required
                  />
                </div>
              </motion.div>
            ))}

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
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
                  onChange={handleChange}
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
              
              {formData.password && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="space-y-2"
                >
                  <div className="flex items-center space-x-2">
                    <div className={`flex-1 bg-gray-800/50 rounded-full h-2`}>
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${getPasswordStrengthColor()}`}
                        style={{ width: `${(passwordStrength / 5) * 100}%` }}
                      ></div>
                    </div>
                    <span className={`text-sm text-gray-400`}>{getPasswordStrengthText()}</span>
                  </div>
                </motion.div>
              )}
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.8 }}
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
                    <span>Création...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <span>Créer mon compte</span>
                    <ArrowRight className="w-5 h-5" />
                  </div>
                )}
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="text-center pt-2"
            >
              <p className="text-gray-400 text-sm">
                Déjà un compte ?{" "}
                <Link
                  to="/login"
                  className={`text-purple-400 hover:text-purple-300 font-medium hover:underline transition-colors`}
                >
                  Se connecter
                </Link>
              </p>
            </motion.div>
          </form>
        </motion.div>
      </div>
    </div>
  )
}

export default RegisterPage
