"use client"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  LogOut,
  MessageSquare,
  User,
  Calendar,
  Download,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Search,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import Messaging from "@/components/ui/Messaging"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import axios from "axios"
import { useNavigate } from "react-router-dom"

const CitoyenDashboard = ({ user, onLogout }) => {
  const [doleances, setDoleances] = useState([])
  const [selectedDoleance, setSelectedDoleance] = useState(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [newDoleance, setNewDoleance] = useState({
    titre: "",
    contenu: "",
    categorie: "",
    document: null,
  })
  const [categories, setCategories] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAppLoading, setIsAppLoading] = useState(true)
  const [isMessagingOpen, setIsMessagingOpen] = useState(false)
  const [currentDoleanceForMessaging, setCurrentDoleanceForMessaging] = useState(null)
  const [messagingError, setMessagingError] = useState("")
  const [expandedDoleance, setExpandedDoleance] = useState(null)

  const statusMap = {
    en_attente: "En attente",
    en_cours: "En cours",
    traite: "Résolue",
  }
  const navigate = useNavigate();
  const { toast } = useToast();

  const statusColors = {
    "En attente": "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    "En cours": "bg-blue-500/20 text-blue-300 border-blue-500/30",
    Résolue: "bg-green-500/20 text-green-300 border-green-500/30",
    "Non assignée": "bg-gray-500/20 text-gray-300 border-gray-500/30",
  }

  const fetchDoleances = async () => {
    if (!user || !user.id) return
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

      let doleancesData = []
      if (Array.isArray(response.data)) {
        doleancesData = response.data
      } else if (response.data.results) {
        doleancesData = response.data.results
      } else {
        doleancesData = response.data
      }

      const processedData = doleancesData.map((d) => ({
        ...d,
        citoyen_name: d.citoyen_name || "Vous",
        status_display: statusMap[d.status] || d.status_display || "Non assignée",
        document_url: d.document ? `http://127.0.0.1:8000${d.document}` : null,
      }))

      setDoleances(processedData)
    } catch (error) {
      console.error("Erreur lors du chargement des doléances:", error)
      if (axios.isAxiosError(error) && !error.response) {
        toast({
          title: "Erreur réseau",
          description:
            "Impossible de se connecter au serveur. Veuillez vérifier votre connexion ou si le serveur est en ligne.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Erreur de chargement",
          description: error.response?.data?.detail || "Impossible de charger les doléances.",
          variant: "destructive",
        })
      }
      if (error.response?.status === 401) onLogout()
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
    } catch (error) {
      console.error("Erreur lors du chargement des catégories:", error)
      toast({
        title: "Erreur",
        description: "Impossible de charger les catégories.",
        variant: "destructive",
      })
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setNewDoleance((prev) => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e) => {
    setNewDoleance((prev) => ({ ...prev, document: e.target.files[0] }))
  }

  const handleSubmitDoleance = async (e) => {
    e.preventDefault()
    try {
      const access = localStorage.getItem("access")
      if (!access) {
        onLogout()
        return
      }

      const formData = new FormData()
      formData.append("titre", newDoleance.titre)
      formData.append("contenu", newDoleance.contenu)
      formData.append("citoyen", user.id)
      if (newDoleance.categorie) {
        formData.append("categorie", newDoleance.categorie)
      }
      if (newDoleance.document) {
        formData.append("document", newDoleance.document)
      }

      await axios.post("http://127.0.0.1:8000/api/doleances/", formData, {
        headers: {
          Authorization: `Bearer ${access}`,
          "Content-Type": "multipart/form-data",
        },
      })

      setNewDoleance({ titre: "", contenu: "", categorie: "", document: null })
      setIsDialogOpen(false)
      fetchDoleances()
      toast({
        title: "Doléance soumise !",
        description: "Votre doléance a été envoyée avec succès.",
      })
    } catch (error) {
      console.error("Erreur lors de la soumission de la doléance:", error)
      if (axios.isAxiosError(error) && !error.response) {
        toast({
          title: "Erreur réseau",
          description:
            "Impossible de se connecter au serveur. Veuillez vérifier votre connexion ou si le serveur est en ligne.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Erreur de soumission",
          description: error.response?.data?.detail || "Impossible de soumettre la doléance.",
          variant: "destructive",
        })
      }
      if (error.response?.status === 401) {
        onLogout()
      }
    }
  }

  const handleDeleteDoleance = async (id) => {
    try {
      const access = localStorage.getItem("access")
      if (!access) {
        onLogout()
        return
      }
      await axios.delete(`http://127.0.0.1:8000/api/doleances/${id}/`, {
        headers: { Authorization: `Bearer ${access}` },
      })
      fetchDoleances()
      toast({
        title: "Doléance supprimée !",
        description: "La doléance a été supprimée avec succès.",
      })
    } catch (error) {
      console.error("Erreur lors de la suppression de la doléance:", error)
      if (axios.isAxiosError(error) && !error.response) {
        toast({
          title: "Erreur réseau",
          description:
            "Impossible de se connecter au serveur. Veuillez vérifier votre connexion ou si le serveur est en ligne.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Erreur de suppression",
          description: error.response?.data?.detail || "Impossible de supprimer la doléance.",
          variant: "destructive",
        })
      }
      if (error.response?.status === 401) {
        onLogout()
      }
    }
  }

  const getStatusIcon = (status) => {
    if (typeof status !== "string") {
      return <Clock className="w-4 h-4" />
    }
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

  const filteredDoleances = doleances.filter((doleance) => {
    const matchesSearch =
      doleance.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doleance.contenu?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "en_attente"
        ? doleance.status === "en_attente"
        : filterStatus === "en_cours"
          ? doleance.status === "en_cours"
          : filterStatus === "traite"
            ? doleance.status === "traite"
            : false)
    return matchesSearch && matchesFilter
  })

  const toggleDoleanceExpand = (id) => {
    setExpandedDoleance(expandedDoleance === id ? null : id)
  }

  const handleLogoutConfirm = () => {
    localStorage.removeItem("access")
    localStorage.removeItem("refresh")
    onLogout()
    navigate("/")
  }

  const openMessaging = (doleance) => {
    if (!doleance.traite_par) {
      setMessagingError("La doléance doit être prise en charge par un agent pour démarrer la messagerie.")
      setTimeout(() => setMessagingError(""), 3000)
      return
    }
    setCurrentDoleanceForMessaging(doleance)
    setIsMessagingOpen(true)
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

  useEffect(() => {
    const init = async () => {
      await fetchDoleances()
      await fetchCategories()
      setIsAppLoading(false)
    }
    init()

    // Actualiser seulement si l'utilisateur est actif
    let interval
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        interval = setInterval(fetchDoleances, 30000) // 30 secondes
      } else {
        clearInterval(interval)
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    handleVisibilityChange()

    return () => {
      clearInterval(interval)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [user, navigate, onLogout, toast])

  if (isAppLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-6 text-purple-400 text-xl font-semibold">Chargement de votre tableau de bord...</p>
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
              <User className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-5xl lg:text-6xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent mb-2">
                Citoyen Dashboard
              </h1>
              <p className="text-gray-400 text-xl font-medium">Bienvenue, {user?.first_name || "Citoyen"} 👋</p>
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

        {/* Bouton pour soumettre une nouvelle doléance */}
        <div className="mb-8">
          <Dialog
            open={isDialogOpen}
            onOpenChange={(open) => {
              setIsDialogOpen(open)
              if (!open) {
                setNewDoleance({ titre: "", contenu: "", categorie: "", document: null })
              }
            }}
          >
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-5 px-10 rounded-2xl shadow-lg shadow-purple-500/30 transform hover:scale-105 transition-all duration-300 flex items-center">
                <Plus className="w-6 h-6 mr-3" />
                Soumettre une nouvelle doléance
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gradient-to-br from-gray-900 to-gray-800 text-white border border-purple-500/20 max-w-lg rounded-2xl shadow-xl shadow-purple-500/20">
  <DialogHeader>
    <DialogTitle className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent text-2xl font-bold">
      Nouvelle Doléance
    </DialogTitle>
    <DialogDescription className="text-gray-400 text-base">
      Décrivez votre problème ou votre suggestion.
    </DialogDescription>
  </DialogHeader>
  <form onSubmit={handleSubmitDoleance} className="space-y-6">
    <div>
      <Label className="text-white font-semibold mb-2 block text-base">Titre</Label>
      <Input
        name="titre"
        value={newDoleance.titre}
        onChange={handleInputChange}
        className="w-full h-12 bg-gray-800/50 border-purple-500/30 text-white rounded-xl px-3 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-base"
        placeholder="Titre de votre doléance"
        required
      />
    </div>
    <div>
      <Label className="text-white font-semibold mb-2 block text-base">Contenu</Label>
      <Textarea
        name="contenu"
        value={newDoleance.contenu}
        onChange={handleInputChange}
        className="w-full bg-gray-800/50 border-purple-500/30 text-white min-h-[150px] rounded-xl p-3 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-base"
        placeholder="Décrivez votre doléance en détail..."
        required
      />
    </div>
    <div>
      <Label className="text-white font-semibold mb-2 block text-base">Catégorie</Label>
      <select
        value={newDoleance.categorie}
        onChange={(e) => setNewDoleance((prev) => ({ ...prev, categorie: e.target.value }))}
        className="w-full h-12 bg-gray-800/50 border-purple-500/30 text-white rounded-xl px-3 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-base"
        required
      >
        <option value="">Sélectionnez une catégorie</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
    </div>
    <div>
      <Label className="text-white font-semibold mb-2 block text-base">
        Joindre un document (optionnel)
      </Label>
      <Input
        name="document"
        type="file"
        onChange={handleFileChange}
        className="w-full h-12 bg-gray-800/50 border-purple-500/30 text-white rounded-xl px-3 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-base"
        accept=".pdf,.doc,.docx,.txt,.csv,.jpg,.jpeg,.png"
      />
    </div>
    <DialogFooter className="gap-3">
      <Button
        type="submit"
        className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 px-6 rounded-xl shadow-md shadow-purple-500/20 transform hover:scale-105 transition-all duration-300"
      >
        Soumettre
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={() => setIsDialogOpen(false)}
        className="border border-purple-500/40 text-purple-400 font-semibold py-3 px-6 rounded-xl bg-transparent hover:bg-purple-500/10 hover:text-purple-300 transition-all duration-300"
      >
        Annuler
      </Button>
    </DialogFooter>
  </form>
</DialogContent>

          </Dialog>
        </div>

        {/* Barre de recherche et filtres */}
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
        </div>

        {/* Liste des doléances */}
        <div className="space-y-6">
          <h2 className="text-3xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Mes Doléances
          </h2>
          {filteredDoleances.length === 0 ? (
            <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-16 text-center shadow-2xl shadow-purple-500/10">
              <FileText className="w-20 h-20 text-gray-400 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-white mb-3">Aucune doléance trouvée</h3>
              <p className="text-gray-400 text-lg">
                {searchTerm
                  ? "Aucune doléance ne correspond à votre recherche."
                  : "Vous n'avez pas encore soumis de doléance."}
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
                            {doleance.traite_par && (
                              <div className="mb-6">
                                <h4 className="font-bold text-white mb-4 text-xl">Agent assigné</h4>
                                <div className="flex items-center gap-3">
                                  <User className="w-5 h-5 text-gray-400" />
                                  <span className="text-gray-300 text-lg">{doleance.agent_name || "Inconnu"}</span>
                                </div>
                              </div>
                            )}
                            <div className="flex gap-4">
                              <Button
                                onClick={() => openMessaging(doleance)}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl flex-1"
                              >
                                <MessageSquare className="w-5 h-5 mr-2" />
                                Contacter
                              </Button>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button
                                    className="border-2 border-purple-500/50 text-purple-400 font-bold py-4 rounded-2xl bg-transparent hover:bg-purple-500/10 hover:text-purple-300 transition-all duration-300 flex-1"
                                    onClick={() => setSelectedDoleance(doleance)}
                                  >
                                    <Trash2 className="w-5 h-5 mr-2" />
                                    Supprimer
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="bg-gradient-to-br from-gray-900 to-gray-800 text-white border border-purple-500/20 rounded-3xl">
                                  <DialogHeader>
                                    <DialogTitle className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent text-2xl">
                                      Confirmer la suppression
                                    </DialogTitle>
                                    <DialogDescription className="text-gray-400">
                                      Êtes-vous sûr de vouloir supprimer cette doléance ? Cette action est irréversible.
                                    </DialogDescription>
                                  </DialogHeader>
                                  <DialogFooter>
                                    <DialogClose asChild>
                                      <Button className="border-2 border-purple-500/50 text-purple-400 font-semibold py-3 px-8 rounded-2xl bg-transparent hover:bg-purple-500/10 hover:text-purple-300 transition-all duration-300">
                                        Annuler
                                      </Button>
                                    </DialogClose>
                                    <Button
                                      onClick={() => handleDeleteDoleance(selectedDoleance?.id)}
                                      className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-bold py-3 px-8 rounded-2xl shadow-lg shadow-red-500/30 transform hover:scale-105 transition-all duration-300"
                                    >
                                      Supprimer
                                    </Button>
                                  </DialogFooter>
                                </DialogContent>
                              </Dialog>
                            </div>
                          </div>
                        </div>
                        {doleance.reponse && (
                          <div className="mt-8 p-6 bg-green-500/20 border border-green-500/30 rounded-3xl">
                            <div className="flex items-center gap-3 mb-3">
                              <MessageSquare className="w-6 h-6 text-green-300" />
                              <h4 className="font-bold text-green-300 text-xl">Réponse de l'administration</h4>
                            </div>
                            <p className="text-green-200 leading-relaxed text-lg">{doleance.reponse}</p>
                            {doleance.updated_at && (
                              <p className="text-green-300 mt-3 flex items-center gap-2 text-lg">
                                <Calendar className="w-5 h-5" />
                                Répondu le {formatDate(doleance.updated_at)}
                                {doleance.agent_name && ` par ${doleance.agent_name}`}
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
      </div>

      {/* Messagerie */}
      <AnimatePresence>
        {isMessagingOpen && currentDoleanceForMessaging && (
          <Messaging
            currentUser={{
              id: user.id,
              name: `${user.first_name} ${user.last_name}`,
              role: "citizen",
            }}
            otherUser={{
              id: currentDoleanceForMessaging.traite_par,
              name: currentDoleanceForMessaging.agent_name,
              role: "agent",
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
  )
}

export default CitoyenDashboard
