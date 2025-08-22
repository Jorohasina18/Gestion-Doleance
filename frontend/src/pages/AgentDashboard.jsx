"use client"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  LogOut,
  Search,
  User,
  FileText,
  CheckCircle,
  AlertCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Calendar,
  Download,
  MessageSquare,
  UserCheck,
  Star,
  Zap,
  Target,
  Shield,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import Messaging from "@/components/ui/Messaging"

const AgentDashboard = ({ user, onLogout }) => {
  const navigate = useNavigate()
  const { toast } = useToast()
  const [doleances, setDoleances] = useState([])
  const [availableDoleances, setAvailableDoleances] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedDoleance, setSelectedDoleance] = useState(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterCategory, setFilterCategory] = useState("all")
  const [response, setResponse] = useState("")
  const [newStatus, setNewStatus] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isMessagingOpen, setIsMessagingOpen] = useState(false)
  const [currentDoleanceForMessaging, setCurrentDoleanceForMessaging] = useState(null)
  const [messagingError, setMessagingError] = useState("")
  const [expandedDoleance, setExpandedDoleance] = useState(null)
  const [userSpecialty, setUserSpecialty] = useState(null)

  const statusMap = {
    en_attente: "En attente",
    en_cours: "En cours",
    traite: "Résolue",
  }

  const statusColors = {
    "En attente": "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    "En cours": "bg-blue-500/20 text-blue-300 border-blue-500/30",
    Résolue: "bg-green-500/20 text-green-300 border-green-500/30",
    "Non assignée": "bg-gray-500/20 text-gray-300 border-gray-500/30",
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case "en_attente":
        return <Clock className="w-4 h-4" />
      case "en_cours":
        return <AlertCircle className="w-4 h-4" />
      case "traite":
        return <CheckCircle className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  const getStatusClass = (statusDisplay) => {
    return statusColors[statusDisplay] || "bg-gray-500/20 text-gray-300 border-gray-500/30"
  }

  const fetchDoleances = async () => {
    try {
      setIsLoading(true)
      const access = localStorage.getItem("access")
      if (!access) {
        onLogout()
        return
      }
      const response = await axios.get("http://127.0.0.1:8000/api/doleances/", {
        headers: { Authorization: `Bearer ${access}` },
      })

      // Filtrer les doléances selon la spécialité de l'agent
      let allDoleances = response.data

      // Si l'agent a une spécialité, ne montrer que les doléances de cette catégorie
      if (user.specialite_categorie) {
        allDoleances = allDoleances.filter((d) => d.categorie === user.specialite_categorie)
      }

      // Séparer les doléances assignées et non assignées
      const assignedDoleances = allDoleances.filter((d) => d.traite_par === user.id)
      const unassignedDoleances = allDoleances.filter((d) => !d.traite_par)

      // Traiter les données
      const processAssignedData = assignedDoleances.map((d) => ({
        ...d,
        citoyen_name: d.citoyen_name || "Citoyen Inconnu",
        status_display: statusMap[d.status] || d.status_display || "Non assignée",
        document_url: d.document ? `http://127.0.0.1:8000${d.document}` : null,
      }))

      const processAvailableData = unassignedDoleances.map((d) => ({
        ...d,
        citoyen_name: d.citoyen_name || "Citoyen Inconnu",
        status_display: statusMap[d.status] || d.status_display || "Non assignée",
        document_url: d.document ? `http://127.0.0.1:8000${d.document}` : null,
      }))

      setDoleances(processAssignedData)
      setAvailableDoleances(processAvailableData)
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les doléances.",
        variant: "destructive",
      })
      console.error("Erreur lors du chargement des doléances:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const access = localStorage.getItem("access")
      const response = await axios.get("http://127.0.0.1:8000/api/categories/", {
        headers: { Authorization: `Bearer ${access}` },
      })
      setCategories(response.data)

      // Trouver la spécialité de l'utilisateur
      if (user.specialite_categorie) {
        const specialty = response.data.find((cat) => cat.id === user.specialite_categorie)
        setUserSpecialty(specialty)
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les catégories.",
        variant: "destructive",
      })
    }
  }

  const handleAssignToMe = async (doleanceId) => {
    try {
      const access = localStorage.getItem("access")
      if (!access) {
        onLogout()
        return
      }

      await axios.patch(`http://127.0.0.1:8000/api/doleances/${doleanceId}/assign_to_me/`, new URLSearchParams(), {
        headers: {
          Authorization: `Bearer ${access}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
      })

      fetchDoleances()
      toast({
        title: "Doléance assignée !",
        description: "Vous avez pris en charge cette doléance avec succès.",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: error.response?.data?.error || "Impossible d'assigner la doléance.",
        variant: "destructive",
      })
    }
  }

  const handleUpdateDoleance = async (e) => {
    e.preventDefault()
    if (!selectedDoleance) return

    try {
      setIsUpdating(true)
      const access = localStorage.getItem("access")
      if (!access) {
        onLogout()
        return
      }

      // Préparer les données en format URL-encoded
      const formData = new URLSearchParams()
      if (response.trim()) {
        formData.append("reponse", response.trim())
      }
      if (newStatus && newStatus !== selectedDoleance.status) {
        formData.append("status", newStatus)
      }

      console.log("Données à envoyer:", Object.fromEntries(formData))

      const responseData = await axios.patch(`http://127.0.0.1:8000/api/doleances/${selectedDoleance.id}/`, formData, {
        headers: {
          Authorization: `Bearer ${access}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
      })

      console.log("Réponse du serveur:", responseData.data)

      // Mettre à jour l'état local
      setDoleances((prev) =>
        prev.map((d) =>
          d.id === selectedDoleance.id
            ? {
                ...d,
                ...responseData.data,
                status_display: statusMap[responseData.data.status] || responseData.data.status,
              }
            : d,
        ),
      )

      // Fermer le dialog et réinitialiser
      setIsDialogOpen(false)
      setResponse("")
      setNewStatus("")
      setSelectedDoleance(null)

      toast({
        title: "Doléance mise à jour !",
        description: "Les modifications ont été enregistrées avec succès.",
      })

      // Actualiser les données depuis le serveur
      setTimeout(() => {
        fetchDoleances()
      }, 1000)
    } catch (error) {
      console.error("Erreur lors de la mise à jour:", error)
      toast({
        title: "Erreur",
        description:
          error.response?.data?.detail || error.response?.data?.message || "Impossible de mettre à jour la doléance.",
        variant: "destructive",
      })
    } finally {
      setIsUpdating(false)
    }
  }

  const openMessaging = (doleance) => {
    if (!doleance.citoyen || !doleance.citoyen_name) {
      setMessagingError("Impossible de contacter le citoyen pour cette doléance")
      setTimeout(() => setMessagingError(""), 3000)
      return
    }

    setCurrentDoleanceForMessaging(doleance)
    setIsMessagingOpen(true)
  }

  const handleLogoutConfirm = () => {
    localStorage.removeItem("access")
    localStorage.removeItem("refresh")
    onLogout()
    navigate("/")
  }

  const toggleDoleanceExpand = (id) => {
    setExpandedDoleance(expandedDoleance === id ? null : id)
  }

  const filteredDoleances = doleances.filter((doleance) => {
    const matchesSearch =
      searchTerm === "" ||
      doleance.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doleance.contenu?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = filterStatus === "all" || doleance.status === filterStatus

    const matchesCategory = filterCategory === "all" || doleance.categorie === Number.parseInt(filterCategory)

    return matchesSearch && matchesStatus && matchesCategory
  })

  const filteredAvailableDoleances = availableDoleances.filter((doleance) => {
    const matchesSearch =
      searchTerm === "" ||
      doleance.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doleance.contenu?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = filterCategory === "all" || doleance.categorie === Number.parseInt(filterCategory)

    return matchesSearch && matchesCategory
  })

  useEffect(() => {
    const init = async () => {
      await fetchDoleances()
      await fetchCategories()
    }
    init()

    // Actualiser seulement si l'utilisateur est actif
    let interval
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        interval = setInterval(fetchDoleances, 30000) // 30 secondes au lieu de 10
      } else {
        clearInterval(interval)
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    handleVisibilityChange() // Démarrer l'intervalle

    return () => {
      clearInterval(interval)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [user])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-6 text-purple-400 text-xl font-semibold">Chargement de vos doléances spécialisées...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 p-4 lg:p-6 text-gray-50 relative overflow-hidden">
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

      <div className="relative z-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 gap-6">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-purple-500/50 relative">
              <Star className="w-10 h-10 text-white" />
              {userSpecialty && (
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                  <Target className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
            <div>
              <h1 className="text-5xl lg:text-6xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent mb-2">
                Agent Dashboard
              </h1>
              <div className="flex items-center gap-3">
                <p className="text-gray-400 text-xl font-medium">Bienvenue, {user?.first_name || "Agent"} ⭐</p>
                {userSpecialty && (
                  <div className="flex items-center gap-2 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-2xl px-4 py-2">
                    <Zap className="w-5 h-5 text-yellow-400" />
                    <span className="text-yellow-400 font-bold">Spécialité: {userSpecialty.name}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="border-2 border-purple-500/50 text-purple-400 font-bold py-4 px-8 rounded-2xl bg-transparent hover:bg-purple-500/10 hover:text-purple-300 hover:border-purple-400 transition-all duration-300 ease-in-out shadow-lg shadow-purple-500/20">
                <LogOut className="w-5 h-5 mr-2" />
                Déconnexion
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gradient-to-br from-gray-900 to-gray-800 text-gray-50 border border-purple-500/20 rounded-3xl">
              <DialogHeader>
                <DialogTitle className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent text-2xl">
                  Voulez-vous vous déconnecter ?
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  Êtes-vous sûr de vouloir quitter votre compte ?
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button className="border-2 border-purple-500/50 text-purple-400 font-semibold py-3 px-8 rounded-2xl bg-transparent hover:bg-purple-500/10 hover:text-purple-300 transition-all duration-300">
                    Non
                  </Button>
                </DialogClose>
                <Button
                  onClick={handleLogoutConfirm}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 px-8 rounded-2xl shadow-lg shadow-purple-500/30 transform hover:scale-105 transition-all duration-300"
                >
                  Oui
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Statistiques rapides */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-12">
          {[
            {
              label: userSpecialty ? `Mes Doléances ${userSpecialty.name}` : "Mes Doléances",
              value: doleances.length,
              icon: FileText,
              color: "from-purple-500 to-violet-500",
              bgColor: "from-purple-500/20 to-violet-500/20",
            },
            {
              label: userSpecialty ? `Disponibles ${userSpecialty.name}` : "Disponibles",
              value: availableDoleances.length,
              icon: UserCheck,
              color: "from-orange-500 to-red-500",
              bgColor: "from-orange-500/20 to-red-500/20",
            },
            {
              label: "En cours",
              value: doleances.filter((d) => d.status === "en_cours").length,
              icon: AlertCircle,
              color: "from-blue-500 to-cyan-500",
              bgColor: "from-blue-500/20 to-cyan-500/20",
            },
            {
              label: "Résolues",
              value: doleances.filter((d) => d.status === "traite").length,
              icon: CheckCircle,
              color: "from-green-500 to-emerald-500",
              bgColor: "from-green-500/20 to-emerald-500/20",
            },
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -8, scale: 1.03 }}
              className={`bg-gradient-to-br ${stat.bgColor} backdrop-blur-sm border border-purple-500/20 rounded-3xl p-8 shadow-2xl shadow-purple-500/10 relative overflow-hidden group`}
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-white/5 to-transparent rounded-full -translate-y-12 translate-x-12"></div>
              <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-gradient-to-br from-white/5 to-transparent rounded-full"></div>

              <div className="flex items-center justify-between relative z-10">
                <div>
                  <p className="text-gray-400 text-sm font-semibold uppercase tracking-wider">{stat.label}</p>
                  <p className="text-4xl lg:text-5xl font-black text-white mt-2 group-hover:scale-110 transition-transform duration-300">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={`w-16 h-16 bg-gradient-to-r ${stat.color} rounded-2xl flex items-center justify-center shadow-xl group-hover:rotate-12 transition-transform duration-300`}
                >
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Message de spécialisation */}
        {userSpecialty && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-3xl p-6 mb-8 backdrop-blur-sm"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-yellow-400 mb-1">Agent Spécialisé en {userSpecialty.name}</h3>
                <p className="text-yellow-300">Vous ne voyez que les doléances de votre domaine de spécialisation.</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Filtres et recherche */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400" />
            <Input
              placeholder="Rechercher des doléances..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-14 bg-gray-800/50 border-purple-500/30 text-white placeholder:text-gray-400 h-14 rounded-2xl focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-lg"
            />
          </div>

          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full h-14 bg-gray-800/50 border-purple-500/30 text-white rounded-2xl px-4 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-lg"
            >
              <option value="all">Tous les statuts</option>
              <option value="en_attente">En attente</option>
              <option value="en_cours">En cours</option>
              <option value="traite">Résolue</option>
            </select>
          </div>

          <div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full h-14 bg-gray-800/50 border-purple-500/30 text-white rounded-2xl px-4 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-lg"
            >
              <option value="all">Toutes catégories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Section des doléances disponibles */}
        {filteredAvailableDoleances.length > 0 && (
          <div className="mb-12">
            <h2 className="text-3xl font-black bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent mb-6">
              {userSpecialty ? `Doléances ${userSpecialty.name} Disponibles` : "Doléances Disponibles"}
            </h2>
            <div className="space-y-6 max-h-80 overflow-y-auto">
              {filteredAvailableDoleances.map((doleance) => (
                <motion.div
                  key={`available-${doleance.id}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-8 shadow-2xl shadow-purple-500/10 relative overflow-hidden group"
                >
                  <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-orange-500/10 to-transparent rounded-full -translate-y-10 translate-x-10"></div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-3xl flex items-center justify-center shadow-xl shadow-orange-500/30 group-hover:rotate-6 transition-transform duration-300">
                        <FileText className="w-8 h-8 text-white" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-white mb-2">{doleance.titre}</h3>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="px-4 py-2 rounded-2xl text-sm font-bold bg-orange-500/20 text-orange-300 border border-orange-500/30">
                            Disponible
                          </span>
                          <span className="text-gray-400 text-lg">{formatDate(doleance.date)}</span>
                          {doleance.categorie_name && (
                            <span className="px-4 py-2 rounded-2xl text-sm font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                              {doleance.categorie_name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <Button
                      onClick={() => handleAssignToMe(doleance.id)}
                      className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-orange-500/30 transform hover:scale-105 transition-all duration-300"
                    >
                      <UserCheck className="w-5 h-5 mr-2" />
                      Prendre en charge
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Liste des doléances assignées */}
        <div className="space-y-6">
          <h2 className="text-3xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            {userSpecialty ? `Mes Doléances ${userSpecialty.name}` : "Mes Doléances"}
          </h2>
          {filteredDoleances.length === 0 ? (
            <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-16 text-center shadow-2xl shadow-purple-500/10">
              <FileText className="w-20 h-20 text-gray-400 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-white mb-3">
                {userSpecialty ? `Aucune doléance ${userSpecialty.name} assignée` : "Aucune doléance assignée"}
              </h3>
              <p className="text-gray-400 text-lg">
                {userSpecialty
                  ? `Prenez en charge des doléances ${userSpecialty.name} disponibles ci-dessus.`
                  : "Prenez en charge des doléances disponibles ci-dessus."}
              </p>
            </div>
          ) : (
            filteredDoleances.map((doleance) => (
              <motion.div
                key={doleance.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4, scale: 1.01 }}
                className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-purple-500/20 rounded-3xl overflow-hidden shadow-2xl shadow-purple-500/10 relative group"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-purple-500/10 to-transparent rounded-full -translate-y-12 translate-x-12"></div>

                <div
                  className="p-8 cursor-pointer flex justify-between items-center"
                  onClick={() => toggleDoleanceExpand(doleance.id)}
                >
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl flex items-center justify-center shadow-xl shadow-purple-500/30 group-hover:rotate-6 transition-transform duration-300">
                      <FileText className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white mb-2">{doleance.titre}</h3>
                      <div className="flex items-center gap-4 mt-2">
                        <span
                          className={`px-4 py-2 rounded-2xl text-sm font-bold border ${getStatusClass(doleance.status_display)}`}
                        >
                          {getStatusIcon(doleance.status)}
                          <span className="ml-2">{doleance.status_display}</span>
                        </span>
                        <span className="px-4 py-2 rounded-2xl text-sm font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                          {doleance.categorie_name || "Sans catégorie"}
                        </span>
                        <span className="text-gray-400 text-lg">{formatDate(doleance.date)}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    {expandedDoleance === doleance.id ? (
                      <ChevronUp className="text-gray-400 w-8 h-8" />
                    ) : (
                      <ChevronDown className="text-gray-400 w-8 h-8" />
                    )}
                  </div>
                </div>
                <AnimatePresence>
                  {expandedDoleance === doleance.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="px-8 pb-8"
                    >
                      <div className="border-t border-purple-500/20 pt-8 mt-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div>
                            <h4 className="font-bold text-white mb-4 text-xl">Détails</h4>
                            <p className="text-gray-300 leading-relaxed text-lg mb-6">{doleance.contenu}</p>
                            {doleance.categorie_name && (
                              <div className="mb-4">
                                <span className="font-bold text-white">Catégorie:</span>
                                <span className="ml-3 px-4 py-2 rounded-2xl bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold">
                                  {doleance.categorie_name}
                                </span>
                              </div>
                            )}
                            {doleance.document_url && (
                              <div className="mb-4">
                                <span className="font-bold text-white">Document:</span>
                                <a 
                                  href={doleance.document_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="ml-3 text-blue-400 hover:text-blue-300 flex items-center gap-2 font-semibold"
                                >
                                
                                  <Download className="w-5 h-5" />
                                  Télécharger
                                </a>
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="mb-6">
                              <h4 className="font-bold text-white mb-4 text-xl">Statut actuel</h4>
                              <span
                                className={`px-4 py-2 rounded-2xl text-sm font-bold border ${getStatusClass(doleance.status_display)}`}
                              >
                                {getStatusIcon(doleance.status)}
                                <span className="ml-2">{doleance.status_display}</span>
                              </span>
                            </div>
                            <div className="mb-6">
                              <h4 className="font-bold text-white mb-4 text-xl">Citoyen</h4>
                              <div className="flex items-center gap-3">
                                <User className="w-5 h-5 text-gray-400" />
                                <span className="text-gray-300 text-lg">{doleance.citoyen_name || "Inconnu"}</span>
                              </div>
                            </div>
                            <div className="flex gap-4">
                              <Button
                                onClick={() => openMessaging(doleance)}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl flex-1"
                              >
                                <MessageSquare className="w-5 h-5 mr-2" />
                                Contacter
                              </Button>
                              <Button
                                onClick={() => {
                                  setSelectedDoleance(doleance)
                                  setResponse(doleance.reponse || "")
                                  setNewStatus(doleance.status)
                                  setIsDialogOpen(true)
                                }}
                                className="border-2 border-purple-500/50 text-purple-400 font-bold py-4 rounded-2xl bg-transparent hover:bg-purple-500/10 hover:text-purple-300 transition-all duration-300 flex-1"
                              >
                                Modifier
                              </Button>
                            </div>
                          </div>
                        </div>
                        {doleance.reponse && (
                          <div className="mt-8 p-6 bg-green-500/20 border border-green-500/30 rounded-3xl">
                            <div className="flex items-center gap-3 mb-3">
                              <MessageSquare className="w-6 h-6 text-green-300" />
                              <h4 className="font-bold text-green-300 text-xl">Réponse de l'agent</h4>
                            </div>
                            <p className="text-green-200 leading-relaxed text-lg">{doleance.reponse}</p>
                            {doleance.updated_at && (
                              <p className="text-green-300 mt-3 flex items-center gap-2 text-lg">
                                <Calendar className="w-5 h-5" />
                                Répondu le {formatDate(doleance.updated_at)}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))
          )}
        </div>

        {/* Dialog de modification */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="bg-gradient-to-br from-gray-900 to-gray-800 text-white border border-purple-500/20 max-w-3xl rounded-3xl shadow-2xl shadow-purple-500/20">
            <DialogHeader>
              <DialogTitle className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent text-3xl font-black">
                Modifier la doléance
              </DialogTitle>
              <DialogDescription className="text-gray-400 text-lg">
                Modifiez le statut et ajoutez une réponse à cette doléance.
              </DialogDescription>
              {selectedDoleance && (
                <div className="mt-6 p-6 bg-gray-800/50 rounded-2xl border border-purple-500/20">
                  <h4 className="font-bold text-white mb-3 text-xl">Titre: {selectedDoleance.titre}</h4>
                  <p className="text-gray-300 text-lg">{selectedDoleance.contenu}</p>
                </div>
              )}
            </DialogHeader>

            {selectedDoleance && (
              <form onSubmit={handleUpdateDoleance} className="space-y-8">
                <div>
                  <Label className="text-white font-semibold mb-3 block text-lg">Statut</Label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full h-14 bg-gray-800/50 border-purple-500/30 text-white rounded-2xl px-4 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-lg"
                  >
                    <option value="en_attente">En attente</option>
                    <option value="en_cours">En cours</option>
                    <option value="traite">Résolue</option>
                  </select>
                </div>

                <div>
                  <Label className="text-white font-semibold mb-3 block text-lg">Réponse</Label>
                  <Textarea
                    value={response}
                    onChange={(e) => setResponse(e.target.value)}
                    rows={6}
                    className="w-full bg-gray-800/50 border-purple-500/30 text-white rounded-2xl p-4 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-lg"
                    placeholder="Votre réponse au citoyen..."
                  />
                </div>

                <DialogFooter className="gap-4">
                  <Button
                    type="submit"
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-purple-500/30 transform hover:scale-105 transition-all duration-300"
                    disabled={isUpdating}
                  >
                    {isUpdating ? "Enregistrement..." : "Enregistrer"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    className="border-2 border-purple-500/50 text-purple-400 font-semibold py-4 px-8 rounded-2xl bg-transparent hover:bg-purple-500/10 hover:text-purple-300 transition-all duration-300"
                    disabled={isUpdating}
                  >
                    Annuler
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>

        {/* Messagerie */}
        <AnimatePresence>
          {isMessagingOpen && currentDoleanceForMessaging && (
            <Messaging
              currentUser={{
                id: user.id,
                name: `${user.first_name} ${user.last_name}`,
                role: "agent",
              }}
              otherUser={{
                id: currentDoleanceForMessaging.citoyen,
                name: currentDoleanceForMessaging.citoyen_name,
                role: "citizen",
              }}
              doleanceId={currentDoleanceForMessaging.id}
              onClose={() => setIsMessagingOpen(false)}
            />
          )}
        </AnimatePresence>

        {messagingError && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed bottom-6 right-6 bg-red-600 text-white p-4 rounded-lg shadow-lg z-50 flex items-center gap-2"
          >
            <AlertCircle className="w-5 h-5" />
            <span>{messagingError}</span>
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default AgentDashboard

