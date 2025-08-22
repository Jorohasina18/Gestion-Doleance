"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  LogOut,
  Search,
  User,
  Users,
  Plus,
  Mail,
  Eye,
  EyeOff,
  UserPlus,
  Trash,
  BarChart,
  Activity,
  FileText,
  Settings,
  Download,
  FolderOpen,
  FileIcon,
  ImageIcon,
  TrendingUp,
  Clock,
  CheckCircle,
  Star,
  Zap,
  Crown,
  Shield,
  Target,
  UserCheck,
  AlertTriangle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import {
  BarChart as RechartsBarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

const AdminDashboard = ({ user, onLogout }) => {
  const navigate = useNavigate()
  const { toast } = useToast()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false)
  const [isDocumentDialogOpen, setIsDocumentDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [newAgent, setNewAgent] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirm: "",
    specialite_categorie: "",
  })
  const [newCategory, setNewCategory] = useState({ name: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [filteredUsers, setFilteredUsers] = useState([])
  const [categories, setCategories] = useState([])
  const [documents, setDocuments] = useState([])
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [filterRole, setFilterRole] = useState("all")
  const [analyticsData, setAnalyticsData] = useState({
    reports: [],
    userActivity: [],
    statusDistribution: [],
    categoryDistribution: [],
    specializationStats: [],
    avgResolutionTime: "N/A",
  })

  const COLORS = ["#8B5CF6", "#C084FC", "#7C3AED", "#A78BFA", "#D8B4FE", "#F3E8FF"]

  const fetchUsers = async () => {
    try {
      const access = localStorage.getItem("access")
      if (!access) {
        onLogout()
        return
      }
      const response = await axios.get("http://127.0.0.1:8000/api/users/", {
        headers: { Authorization: `Bearer ${access}` },
      })
      setFilteredUsers(response.data)
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les utilisateurs. Session expirée ?",
        variant: "destructive",
      })
      if (error.response?.status === 401) onLogout()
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
      toast({
        title: "Erreur",
        description: "Impossible de charger les catégories.",
        variant: "destructive",
      })
    }
  }

  // ✅ Nouvelle fonction pour récupérer les documents
  const fetchDocuments = async () => {
    try {
      const access = localStorage.getItem("access")
      if (!access) {
        onLogout()
        return
      }

      console.log("Récupération des documents...")
      const response = await axios.get("http://127.0.0.1:8000/api/admin/documents/", {
        headers: { Authorization: `Bearer ${access}` },
      })

      console.log("Réponse documents:", response.data)
      setDocuments(response.data.documents || [])
    } catch (error) {
      console.error("Erreur lors de la récupération des documents:", error)
      toast({
        title: "Erreur",
        description: "Impossible de charger les documents.",
        variant: "destructive",
      })
    }
  }

  const fetchAnalyticsData = async () => {
    try {
      const access = localStorage.getItem("access")
      if (!access) {
        onLogout()
        return
      }
      const analyticsResponse = await axios.get("http://127.0.0.1:8000/api/analytics/", {
        headers: { Authorization: `Bearer ${access}` },
      })
      const doleancesResponse = await axios.get("http://127.0.0.1:8000/api/doleances/", {
        headers: { Authorization: `Bearer ${access}` },
      })

      const allDoleances = doleancesResponse.data
      const analytics = analyticsResponse.data

      // Données par mois
      const reportsByMonth = {}
      const monthNames = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"]
      allDoleances.forEach((doleance) => {
        const date = new Date(doleance.date)
        const month = monthNames[date.getMonth()]
        const year = date.getFullYear()
        const key = `${month} ${year}`
        if (!reportsByMonth[key]) {
          reportsByMonth[key] = { month: key, signalements: 0, résolus: 0 }
        }
        reportsByMonth[key].signalements++
        if (doleance.status === "traite") {
          reportsByMonth[key].résolus++
        }
      })

      const sortedReports = Object.values(reportsByMonth).sort((a, b) => {
        const monthsOrder = monthNames.reduce((acc, month, index) => {
          acc[month] = index
          return acc
        }, {})
        const [aMonth, aYear] = a.month.split(" ")
        const [bMonth, bYear] = b.month.split(" ")
        if (aYear !== bYear) {
          return Number.parseInt(aYear) - Number.parseInt(bYear)
        }
        return monthsOrder[aMonth] - monthsOrder[bMonth]
      })

      // Distribution des statuts
      const statusCounts = {
        "En attente": analytics.en_attente_count,
        "En cours": analytics.en_cours_count,
        Résolue: analytics.traite_count,
      }
      const statusDistributionData = Object.keys(statusCounts).map((status) => ({
        name: status,
        value: statusCounts[status],
      }))

      // Distribution par catégorie
      const categoryDistributionData = analytics.categorie_stats.map((cat) => ({
        name: cat.categorie__name || "Sans catégorie",
        value: cat.count,
      }))

      // Activité des utilisateurs (7 derniers jours)
      const userActivityMap = {}
      const dayNames = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"]
      const today = new Date()
      const lastWeek = new Date(today)
      lastWeek.setDate(today.getDate() - 6)

      for (let i = 0; i < 7; i++) {
        const date = new Date(lastWeek)
        date.setDate(lastWeek.getDate() + i)
        const dayKey = dayNames[date.getDay()]
        userActivityMap[dayKey] = 0
      }

      allDoleances.forEach((doleance) => {
        const date = new Date(doleance.date)
        const dayKey = dayNames[date.getDay()]
        const oneWeekAgo = new Date()
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
        if (date >= oneWeekAgo) {
          userActivityMap[dayKey] = (userActivityMap[dayKey] || 0) + 1
        }
      })

      const userActivityData = [
        { day: "Lun", activite: userActivityMap["Lun"] || 0 },
        { day: "Mar", activite: userActivityMap["Mar"] || 0 },
        { day: "Mer", activite: userActivityMap["Mer"] || 0 },
        { day: "Jeu", activite: userActivityMap["Jeu"] || 0 },
        { day: "Ven", activite: userActivityMap["Ven"] || 0 },
        { day: "Sam", activite: userActivityMap["Sam"] || 0 },
        { day: "Dim", activite: userActivityMap["Dim"] || 0 },
      ]

      setAnalyticsData({
        reports: sortedReports,
        userActivity: userActivityData,
        statusDistribution: statusDistributionData,
        categoryDistribution: categoryDistributionData,
        specializationStats: analytics.specialization_stats || [],
        avgResolutionTime: "5.2 jours",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les données d'analyse.",
        variant: "destructive",
      })
      console.error("Erreur lors du chargement des données d'analyse:", error)
    }
  }

  // ✅ Fonction pour générer et télécharger le PDF des statistiques
  const downloadStatisticsPDF = async () => {
    try {
      // Importer jsPDF dynamiquement
      const { jsPDF } = await import("jspdf")

      const doc = new jsPDF()
      const pageWidth = doc.internal.pageSize.width
      const pageHeight = doc.internal.pageSize.height
      let yPosition = 20

      // Titre principal
      doc.setFontSize(20)
      doc.setTextColor(139, 92, 246) // Purple
      doc.text("RAPPORT STATISTIQUES IJORO", pageWidth / 2, yPosition, { align: "center" })
      yPosition += 15

      // Date d'export
      doc.setFontSize(12)
      doc.setTextColor(100, 100, 100)
      doc.text(
        `Généré le: ${new Date().toLocaleDateString("fr-FR")} à ${new Date().toLocaleTimeString("fr-FR")}`,
        pageWidth / 2,
        yPosition,
        { align: "center" },
      )
      yPosition += 20

      // Résumé général
      doc.setFontSize(16)
      doc.setTextColor(0, 0, 0)
      doc.text("RÉSUMÉ GÉNÉRAL", 20, yPosition)
      yPosition += 10

      const totalReports = analyticsData.reports.reduce((acc, curr) => acc + curr.signalements, 0)
      const resolvedReports = analyticsData.reports.reduce((acc, curr) => acc + curr.résolus, 0)
      const activeUsers = analyticsData.userActivity.reduce((sum, day) => sum + day.activite, 0)

      doc.setFontSize(12)
      doc.text(`• Total des doléances: ${totalReports}`, 25, yPosition)
      yPosition += 8
      doc.text(`• Doléances résolues: ${resolvedReports}`, 25, yPosition)
      yPosition += 8
      doc.text(
        `• Taux de résolution: ${totalReports > 0 ? ((resolvedReports / totalReports) * 100).toFixed(1) : 0}%`,
        25,
        yPosition,
      )
      yPosition += 8
      doc.text(`• Temps moyen de résolution: ${analyticsData.avgResolutionTime}`, 25, yPosition)
      yPosition += 8
      doc.text(`• Utilisateurs actifs (7 derniers jours): ${activeUsers}`, 25, yPosition)
      yPosition += 20

      // Spécialisations des agents
      if (analyticsData.specializationStats.length > 0) {
        doc.setFontSize(16)
        doc.text("SPÉCIALISATIONS DES AGENTS", 20, yPosition)
        yPosition += 10

        analyticsData.specializationStats.forEach((spec) => {
          if (yPosition > pageHeight - 30) {
            doc.addPage()
            yPosition = 20
          }

          doc.setFontSize(12)
          doc.text(`• ${spec.categorie}:`, 25, yPosition)
          yPosition += 6
          doc.text(`  - Agent: ${spec.agent_specialise || "Aucun"}`, 30, yPosition)
          yPosition += 6
          doc.text(`  - Doléances: ${spec.doleances_count}`, 30, yPosition)
          yPosition += 6
          doc.text(`  - Statut: ${spec.has_specialist ? "Spécialisé" : "Sans spécialiste"}`, 30, yPosition)
          yPosition += 10
        })
        yPosition += 10
      }

      // Répartition des statuts
      doc.setFontSize(16)
      doc.text("RÉPARTITION DES STATUTS", 20, yPosition)
      yPosition += 10

      analyticsData.statusDistribution.forEach((status) => {
        doc.setFontSize(12)
        doc.text(`• ${status.name}: ${status.value} doléances`, 25, yPosition)
        yPosition += 8
      })
      yPosition += 15

      // Répartition par catégorie
      if (yPosition > pageHeight - 50) {
        doc.addPage()
        yPosition = 20
      }

      doc.setFontSize(16)
      doc.text("RÉPARTITION PAR CATÉGORIE", 20, yPosition)
      yPosition += 10

      analyticsData.categoryDistribution.forEach((category) => {
        doc.setFontSize(12)
        doc.text(`• ${category.name}: ${category.value} doléances`, 25, yPosition)
        yPosition += 8
      })
      yPosition += 15

      // Activité hebdomadaire
      if (yPosition > pageHeight - 50) {
        doc.addPage()
        yPosition = 20
      }

      doc.setFontSize(16)
      doc.text("ACTIVITÉ HEBDOMADAIRE", 20, yPosition)
      yPosition += 10

      analyticsData.userActivity.forEach((day) => {
        doc.setFontSize(12)
        doc.text(`• ${day.day}: ${day.activite} doléances`, 25, yPosition)
        yPosition += 8
      })

      // Pied de page
      doc.setFontSize(10)
      doc.setTextColor(100, 100, 100)
      doc.text("Rapport généré automatiquement par le système IJORO", pageWidth / 2, pageHeight - 10, {
        align: "center",
      })

      // Télécharger le PDF
      const fileName = `rapport_ijoro_${new Date().toISOString().split("T")[0]}.pdf`
      doc.save(fileName)

      toast({
        title: "Export réussi",
        description: "Le rapport PDF a été téléchargé avec succès.",
      })
    } catch (error) {
      console.error("Erreur lors de la génération du PDF:", error)
      toast({
        title: "Erreur",
        description: "Impossible de générer le rapport PDF.",
        variant: "destructive",
      })
    }
  }

  const downloadDocument = async (doc) => {
    try {
      const access = localStorage.getItem("access")
      if (!access) {
        onLogout()
        return
      }

      console.log("Tentative de téléchargement du document:", doc.document_url)

      // ✅ Utiliser l'URL complète du document
      const response = await axios.get(doc.document_url, {
        headers: {
          Authorization: `Bearer ${access}`,
          Accept: "*/*",
        },
        responseType: "blob",
        timeout: 30000, // 30 secondes de timeout
      })

      const blob = new Blob([response.data])
      const url = URL.createObjectURL(blob)

      // Extraire le nom du fichier de l'URL
      const filename = doc.document_url.split("/").pop() || `document_${doc.id}`

      const link = document.createElement("a")
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      toast({
        title: "Téléchargement réussi",
        description: `Le document "${doc.titre}" a été téléchargé.`,
      })
    } catch (error) {
      console.error("Erreur lors du téléchargement:", error)
      toast({
        title: "Erreur de téléchargement",
        description: `Impossible de télécharger le document. ${error.response?.status === 404 ? "Fichier non trouvé." : "Vérifiez votre connexion."}`,
        variant: "destructive",
      })
    }
  }

  const viewDocument = (doc) => {
    try {
      // ✅ Ouvrir le document dans un nouvel onglet
      window.open(doc.document_url, "_blank", "noopener,noreferrer")

      toast({
        title: "Document ouvert",
        description: `Le document "${doc.titre}" s'ouvre dans un nouvel onglet.`,
      })
    } catch (error) {
      console.error("Erreur lors de l'ouverture:", error)
      toast({
        title: "Erreur",
        description: "Impossible d'ouvrir le document.",
        variant: "destructive",
      })
    }
  }

  const getFileIcon = (filename) => {
    if (!filename) return <FileIcon className="w-6 h-6 text-purple-400" />

    const extension = filename.split(".").pop()?.toLowerCase() || ""
    switch (extension) {
      case "pdf":
        return <FileText className="w-6 h-6 text-red-400" />
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
        return <ImageIcon className="w-6 h-6 text-green-400" />
      case "doc":
      case "docx":
        return <FileIcon className="w-6 h-6 text-blue-400" />
      default:
        return <FileIcon className="w-6 h-6 text-purple-400" />
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.1,
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  }

  const handleAddAgent = async (e) => {
    e.preventDefault()
    if (newAgent.password !== newAgent.confirm) {
      toast({ title: "Erreur", description: "Les mots de passe ne correspondent pas.", variant: "destructive" })
      return
    }

    try {
      const access = localStorage.getItem("access")
      if (!access) {
        onLogout()
        return
      }

      const apiResponse = await axios.post(
        "http://127.0.0.1:8000/api/users/",
        { ...newAgent, role: "agent" },
        { headers: { Authorization: `Bearer ${access}` } },
      )

      setFilteredUsers((prev) => [...prev, apiResponse.data])
      setIsDialogOpen(false)
      setNewAgent({ first_name: "", last_name: "", email: "", password: "", confirm: "", specialite_categorie: "" })

      // Actualiser les catégories pour voir la nouvelle spécialisation
      await fetchCategories()

      toast({
        title: "Agent créé avec succès !",
        description: `L'agent ${newAgent.first_name} ${newAgent.last_name} a été ajouté avec la spécialité ${categories.find((c) => c.id == newAgent.specialite_categorie)?.name || "générale"}.`,
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: error.response?.data?.email?.[0] || "Échec lors de l'ajout de l'agent.",
        variant: "destructive",
      })
    }
  }

  const handleAddCategory = async (e) => {
    e.preventDefault()
    try {
      const access = localStorage.getItem("access")
      if (!access) {
        onLogout()
        return
      }

      const response = await axios.post("http://127.0.0.1:8000/api/categories/", newCategory, {
        headers: { Authorization: `Bearer ${access}` },
      })

      setCategories((prev) => [...prev, response.data])
      setIsCategoryDialogOpen(false)
      setNewCategory({ name: "" })
      toast({ title: "Succès", description: "Nouvelle catégorie ajoutée avec succès." })
    } catch (error) {
      toast({
        title: "Erreur",
        description: error.response?.data?.name?.[0] || "Échec lors de l'ajout de la catégorie.",
        variant: "destructive",
      })
    }
  }

  const handleDeleteAgent = async (id) => {
    try {
      const access = localStorage.getItem("access")
      if (!access) {
        onLogout()
        return
      }

      await axios.delete(`http://127.0.0.1:8000/api/users/${id}/`, {
        headers: { Authorization: `Bearer ${access}` },
      })

      setFilteredUsers((prev) => prev.filter((u) => u.id !== id))
      // Actualiser les catégories pour voir les changements de spécialisation
      await fetchCategories()
      toast({ title: "Agent supprimé", description: "Suppression réussie." })
    } catch (error) {
      toast({
        title: "Erreur",
        description: error.response?.data?.detail || "Impossible de supprimer l'agent.",
        variant: "destructive",
      })
    }
  }

  const handleDeleteCategory = async (id) => {
    try {
      const access = localStorage.getItem("access")
      if (!access) {
        onLogout()
        return
      }

      await axios.delete(`http://127.0.0.1:8000/api/categories/${id}/`, {
        headers: { Authorization: `Bearer ${access}` },
      })

      setCategories((prev) => prev.filter((c) => c.id !== id))
      toast({ title: "Catégorie supprimée", description: "Suppression réussie." })
    } catch (error) {
      toast({
        title: "Erreur",
        description: error.response?.data?.detail || "Impossible de supprimer la catégorie.",
        variant: "destructive",
      })
    }
  }

  const handleLogoutConfirm = () => {
    localStorage.removeItem("access")
    localStorage.removeItem("refresh")
    onLogout()
    navigate("/")
  }

  const getRoleIcon = (role) => {
    switch (role) {
      case "admin":
        return <Crown className="w-7 h-7 text-white" />
      case "agent":
        return <Star className="w-7 h-7 text-white" />
      case "citoyen":
        return <Users className="w-7 h-7 text-white" />
      default:
        return <Users className="w-7 h-7 text-white" />
    }
  }

  const getRoleColor = (role) => {
    switch (role) {
      case "admin":
        return "bg-gradient-to-r from-red-500/20 to-pink-500/20 text-red-300 border-red-500/30"
      case "agent":
        return "bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-300 border-green-500/30"
      case "citoyen":
        return "bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-300 border-blue-500/30"
      default:
        return "bg-gradient-to-r from-gray-500/20 to-gray-600/20 text-gray-300 border-gray-500/30"
    }
  }

  const getStatusColor = (name) => {
    switch (name) {
      case "En attente":
        return "#F59E0B"
      case "En cours":
        return "#3B82F6"
      case "Résolue":
        return "#10B981"
      case "Fermée":
        return "#6B7280"
      default:
        return "#8B5CF6"
    }
  }

  const usersToDisplay = filteredUsers.filter((u) => {
    const matchSearch = [u.first_name, u.last_name, u.email].some((v) =>
      v?.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    const matchRole = filterRole === "all" || u.role === filterRole
    return matchSearch && matchRole
  })

  const stats = {
    total: filteredUsers.length,
    admins: filteredUsers.filter((u) => u.role === "admin").length,
    agents: filteredUsers.filter((u) => u.role === "agent").length,
    citoyens: filteredUsers.filter((u) => u.role === "citoyen").length,
  }

  const analyticsStats = {
    totalReports: analyticsData.reports.reduce((acc, curr) => acc + curr.signalements, 0),
    resolvedReports: analyticsData.reports.reduce((acc, curr) => acc + curr.résolus, 0),
    avgResolutionTime: analyticsData.avgResolutionTime,
    activeUsers: analyticsData.userActivity.reduce((sum, day) => sum + day.activite, 0),
  }

  useEffect(() => {
    const init = async () => {
      await fetchUsers()
      await fetchCategories()
      await fetchAnalyticsData()
      await fetchDocuments()
    }
    init()
  }, [])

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
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 gap-6"
        >
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-purple-500/50 relative">
              <Crown className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-5xl lg:text-6xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent mb-2">
                Admin Dashboard
              </h1>
              <p className="text-gray-400 text-xl font-medium">Bienvenue, {user?.first_name ?? "Admin"} 👑</p>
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
                  Cette action vous déconnectera de votre session d'administration.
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
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-12"
        >
          {[
            {
              label: "Total Utilisateurs",
              value: stats.total,
              icon: Users,
              color: "from-blue-500 to-cyan-500",
              bgColor: "from-blue-500/20 to-cyan-500/20",
            },
            {
              label: "Admins",
              value: stats.admins,
              icon: Crown,
              color: "from-red-500 to-pink-500",
              bgColor: "from-red-500/20 to-pink-500/20",
            },
            {
              label: "Agents",
              value: stats.agents,
              icon: Star,
              color: "from-green-500 to-emerald-500",
              bgColor: "from-green-500/20 to-emerald-500/20",
            },
            {
              label: "Citoyens",
              value: stats.citoyens,
              icon: Users,
              color: "from-purple-500 to-violet-500",
              bgColor: "from-purple-500/20 to-violet-500/20",
            },
          ].map((stat, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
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
        </motion.div>

        <Tabs defaultValue="users" className="space-y-8">
          <TabsList className="bg-gradient-to-r from-gray-900/80 to-gray-800/80 border border-purple-500/20 p-2 rounded-3xl backdrop-blur-sm">
            <TabsTrigger
              value="users"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600 data-[state=active]:text-white rounded-2xl px-8 py-4 font-bold transition-all duration-300 data-[state=active]:shadow-lg data-[state=active]:shadow-purple-500/30"
            >
              <Users className="w-5 h-5 mr-2" />
              Utilisateurs
            </TabsTrigger>
            <TabsTrigger
              value="categories"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600 data-[state=active]:text-white rounded-2xl px-8 py-4 font-bold transition-all duration-300 data-[state=active]:shadow-lg data-[state=active]:shadow-purple-500/30"
            >
              <Settings className="w-5 h-5 mr-2" />
              Catégories
            </TabsTrigger>
            <TabsTrigger
              value="documents"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600 data-[state=active]:text-white rounded-2xl px-8 py-4 font-bold transition-all duration-300 data-[state=active]:shadow-lg data-[state=active]:shadow-purple-500/30"
            >
              <FolderOpen className="w-5 h-5 mr-2" />
              Documents ({documents.length})
            </TabsTrigger>
            <TabsTrigger
              value="stats"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600 data-[state=active]:text-white rounded-2xl px-8 py-4 font-bold transition-all duration-300 data-[state=active]:shadow-lg data-[state=active]:shadow-purple-500/30"
            >
              <BarChart className="w-5 h-5 mr-2" />
              Statistiques
            </TabsTrigger>
          </TabsList>

          {/* Onglet Gestion des Utilisateurs */}
          <TabsContent value="users">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-10 shadow-2xl shadow-purple-500/10">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 gap-6">
                  <div>
                    <h3 className="text-3xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-3">
                      Gestion des Agents Spécialisés
                    </h3>
                    <p className="text-gray-400 text-lg">Créez des agents avec des spécialisations par catégorie</p>
                  </div>
                  <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-purple-500/30 transform hover:scale-105 transition-all duration-300">
                        <Plus className="w-5 h-5 mr-2" />
                        Ajouter un Agent Spécialisé
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-gradient-to-br from-gray-900 to-gray-800 text-white max-w-4xl rounded-3xl border border-purple-500/20 shadow-2xl shadow-purple-500/20">
                      <DialogHeader>
                        <DialogTitle className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent text-3xl font-black">
                          Créer un Agent Spécialisé
                        </DialogTitle>
                        <DialogDescription className="text-gray-400 text-lg">
                          L'agent ne verra que les doléances de sa catégorie de spécialisation
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleAddAgent} className="space-y-8">
                        <div className="grid md:grid-cols-2 gap-8">
                          <div>
                            <Label htmlFor="first_name" className="text-gray-200 font-semibold mb-3 block text-lg">
                              Prénom
                            </Label>
                            <div className="relative group">
                              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400 group-focus-within:text-purple-400 transition-colors" />
                              <Input
                                id="first_name"
                                placeholder="Prénom de l'agent"
                                value={newAgent.first_name}
                                onChange={(e) => setNewAgent({ ...newAgent, first_name: e.target.value })}
                                className="pl-14 h-14 bg-gray-800/50 border-purple-500/30 text-white placeholder:text-gray-400 rounded-2xl focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-lg"
                                required
                              />
                            </div>
                          </div>
                          <div>
                            <Label htmlFor="last_name" className="text-gray-200 font-semibold mb-3 block text-lg">
                              Nom de famille
                            </Label>
                            <div className="relative group">
                              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400 group-focus-within:text-purple-400 transition-colors" />
                              <Input
                                id="last_name"
                                placeholder="Nom de famille"
                                value={newAgent.last_name}
                                onChange={(e) => setNewAgent({ ...newAgent, last_name: e.target.value })}
                                className="pl-14 h-14 bg-gray-800/50 border-purple-500/30 text-white placeholder:text-gray-400 rounded-2xl focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-lg"
                                required
                              />
                            </div>
                          </div>
                          <div>
                            <Label htmlFor="email" className="text-gray-200 font-semibold mb-3 block text-lg">
                              Email
                            </Label>
                            <div className="relative group">
                              <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400 group-focus-within:text-purple-400 transition-colors" />
                              <Input
                                id="email"
                                type="email"
                                placeholder="email@exemple.com"
                                value={newAgent.email}
                                onChange={(e) => setNewAgent({ ...newAgent, email: e.target.value })}
                                className="pl-14 h-14 bg-gray-800/50 border-purple-500/30 text-white placeholder:text-gray-400 rounded-2xl focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-lg"
                                required
                              />
                            </div>
                          </div>
                          <div>
                            <Label
                              htmlFor="specialite_categorie"
                              className="text-gray-200 font-semibold mb-3 block text-lg"
                            >
                              🎯 Spécialité (IMPORTANT)
                            </Label>
                            <div className="relative">
                              <Zap className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-yellow-400" />
                              <select
                                id="specialite_categorie"
                                value={newAgent.specialite_categorie}
                                onChange={(e) => setNewAgent({ ...newAgent, specialite_categorie: e.target.value })}
                                className="w-full h-14 bg-gray-800/50 border-purple-500/30 text-white rounded-2xl pl-14 pr-4 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-lg"
                                required
                              >
                                <option value="">⚠️ Sélectionner une spécialité obligatoire</option>
                                {categories.map((category) => (
                                  <option key={category.id} value={category.id}>
                                    🏷️ {category.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <p className="text-yellow-400 text-sm mt-2 font-medium">
                              ⚡ L'agent ne verra QUE les doléances de cette catégorie
                            </p>
                          </div>
                          <div>
                            <Label htmlFor="password" className="text-gray-200 font-semibold mb-3 block text-lg">
                              Mot de passe
                            </Label>
                            <div className="relative group">
                              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400 group-focus-within:text-purple-400 transition-colors" />
                              <Input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Mot de passe sécurisé"
                                value={newAgent.password}
                                onChange={(e) => setNewAgent({ ...newAgent, password: e.target.value })}
                                className="pl-14 pr-14 h-14 bg-gray-800/50 border-purple-500/30 text-white placeholder:text-gray-400 rounded-2xl focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-lg"
                                required
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-purple-400 transition-colors"
                              >
                                {showPassword ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
                              </button>
                            </div>
                          </div>
                          <div>
                            <Label htmlFor="confirm" className="text-gray-200 font-semibold mb-3 block text-lg">
                              Confirmation mot de passe
                            </Label>
                            <div className="relative group">
                              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400 group-focus-within:text-purple-400 transition-colors" />
                              <Input
                                id="confirm"
                                type="password"
                                placeholder="Confirmer le mot de passe"
                                value={newAgent.confirm}
                                onChange={(e) => setNewAgent({ ...newAgent, confirm: e.target.value })}
                                className="pl-14 h-14 bg-gray-800/50 border-purple-500/30 text-white placeholder:text-gray-400 rounded-2xl focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-lg"
                                required
                              />
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-6 pt-8">
                          <Button
                            type="submit"
                            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-purple-500/30 transform hover:scale-105 transition-all duration-300"
                          >
                            <UserPlus className="w-5 h-5 mr-2" />
                            Créer l'Agent Spécialisé
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsDialogOpen(false)}
                            className="border-2 border-purple-500/50 text-purple-400 font-semibold py-4 px-8 rounded-2xl bg-transparent hover:bg-purple-500/10 hover:text-purple-300 transition-all duration-300 flex-1"
                          >
                            Annuler
                          </Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
                <div className="flex flex-col lg:flex-row gap-6 mb-8">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400" />
                    <Input
                      placeholder="Rechercher par nom ou email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-14 bg-gray-800/50 border-purple-500/30 text-white placeholder:text-gray-400 h-14 rounded-2xl focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-lg"
                    />
                  </div>
                  <select
                    value={filterRole}
                    onChange={(e) => setFilterRole(e.target.value)}
                    className="w-64 h-14 bg-gray-800/50 border-purple-500/30 text-white rounded-2xl px-4 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-lg"
                  >
                    <option value="all" className="bg-gray-800">
                      Tous les rôles
                    </option>
                    <option value="admin" className="bg-gray-800">
                      Admins
                    </option>
                    <option value="agent" className="bg-gray-800">
                      Agents
                    </option>
                    <option value="citoyen" className="bg-gray-800">
                      Citoyens
                    </option>
                  </select>
                </div>
                <div className="space-y-6 max-h-96 overflow-auto">
                  <AnimatePresence>
                    {usersToDisplay.length === 0 ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-gradient-to-br from-gray-800/50 to-gray-700/50 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-16 text-center"
                      >
                        <Users className="w-20 h-20 text-gray-400 mx-auto mb-6" />
                        <h3 className="text-2xl font-bold text-white mb-3">Aucun utilisateur trouvé</h3>
                        <p className="text-gray-400 text-lg">
                          Aucun utilisateur ne correspond à vos critères de recherche.
                        </p>
                      </motion.div>
                    ) : (
                      usersToDisplay.map((u, index) => (
                        <motion.div
                          key={u.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ delay: index * 0.05 }}
                          whileHover={{ y: -4, scale: 1.02 }}
                          className="bg-gradient-to-br from-gray-800/50 to-gray-700/50 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-8 shadow-xl shadow-purple-500/10 gap-6 flex flex-col lg:flex-row justify-between items-start lg:items-center relative overflow-hidden group"
                        >
                          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-purple-500/10 to-transparent rounded-full -translate-y-10 translate-x-10"></div>
                          <div className="flex items-center gap-6 flex-1 relative z-10">
                            <div
                              className={`w-18 h-18 rounded-3xl bg-gradient-to-r ${u.role === "admin" ? "from-red-500 to-pink-500" : u.role === "agent" ? "from-green-500 to-emerald-500" : "from-blue-500 to-cyan-500"} flex items-center justify-center shadow-xl shadow-purple-500/30 group-hover:rotate-6 transition-transform duration-300`}
                            >
                              {getRoleIcon(u.role)}
                            </div>
                            <div className="flex-1">
                              <p className="font-black text-white text-xl mb-1">
                                {u.first_name} {u.last_name}
                              </p>
                              <p className="text-gray-400 mb-2 text-lg">{u.email}</p>
                              {u.specialite_categorie_name && (
                                <div className="flex items-center gap-2">
                                  <Target className="w-4 h-4 text-yellow-400" />
                                  <p className="text-yellow-400 font-bold text-sm">
                                    Spécialité: {u.specialite_categorie_name}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className={`px-6 py-3 rounded-2xl text-sm font-bold border ${getRoleColor(u.role)}`}>
                              {u.role?.charAt(0).toUpperCase() + u.role?.slice(1)}
                            </span>
                            {(u.role === "agent" || u.role === "citoyen") && (
                              <Button
                                onClick={() => handleDeleteAgent(u.id)}
                                variant="destructive"
                                size="sm"
                                className="bg-red-500/20 border-red-500/30 text-red-300 hover:bg-red-500/30 rounded-2xl p-3"
                              >
                                <Trash className="w-5 h-5" />
                              </Button>
                            )}
                          </div>
                        </motion.div>
                      ))
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </TabsContent>

          {/* Onglet Gestion des Catégories */}
          <TabsContent value="categories">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-10 shadow-2xl shadow-purple-500/10">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 gap-6">
                  <div>
                    <h3 className="text-3xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-3">
                      Gestion des Catégories & Spécialisations
                    </h3>
                    <p className="text-gray-400 text-lg">
                      Organisez les doléances par catégories et assignez des agents spécialisés
                    </p>
                  </div>
                  <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-purple-500/30 transform hover:scale-105 transition-all duration-300">
                        <Plus className="w-5 h-5 mr-2" />
                        Ajouter une Catégorie
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-gradient-to-br from-gray-900 to-gray-800 text-white max-w-lg rounded-3xl border border-purple-500/20 shadow-2xl shadow-purple-500/20">
                      <DialogHeader>
                        <DialogTitle className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent text-3xl font-black">
                          Nouvelle Catégorie
                        </DialogTitle>
                        <DialogDescription className="text-gray-400 text-lg">
                          Ajoutez une nouvelle catégorie pour spécialiser les agents.
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleAddCategory} className="space-y-8">
                        <div>
                          <Label htmlFor="category_name" className="text-gray-200 font-semibold mb-3 block text-lg">
                            Nom de la catégorie
                          </Label>
                          <Input
                            id="category_name"
                            placeholder="Ex: Santé, Sécurité, Infrastructure..."
                            value={newCategory.name}
                            onChange={(e) => setNewCategory({ name: e.target.value })}
                            className="h-14 bg-gray-800/50 border-purple-500/30 text-white placeholder:text-gray-400 rounded-2xl focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-lg"
                            required
                          />
                        </div>
                        <div className="flex gap-4 pt-6">
                          <Button
                            type="submit"
                            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-purple-500/30 transform hover:scale-105 transition-all duration-300"
                          >
                            Ajouter
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsCategoryDialogOpen(false)}
                            className="border-2 border-purple-500/50 text-purple-400 font-semibold py-4 px-8 rounded-2xl bg-transparent hover:bg-purple-500/10 hover:text-purple-300 transition-all duration-300 flex-1"
                          >
                            Annuler
                          </Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
                <div className="space-y-6 max-h-96 overflow-auto">
                  <AnimatePresence>
                    {categories.length === 0 ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-gradient-to-br from-gray-800/50 to-gray-700/50 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-16 text-center"
                      >
                        <Settings className="w-20 h-20 text-gray-400 mx-auto mb-6" />
                        <h3 className="text-2xl font-bold text-white mb-3">Aucune catégorie</h3>
                        <p className="text-gray-400 text-lg">Ajoutez des catégories pour spécialiser vos agents.</p>
                      </motion.div>
                    ) : (
                      categories.map((category, index) => (
                        <motion.div
                          key={category.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ delay: index * 0.05 }}
                          whileHover={{ y: -4, scale: 1.02 }}
                          className="bg-gradient-to-br from-gray-800/50 to-gray-700/50 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-8 shadow-xl shadow-purple-500/10 gap-6 flex justify-between items-center relative overflow-hidden group"
                        >
                          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-purple-500/10 to-transparent rounded-full -translate-y-10 translate-x-10"></div>
                          <div className="flex items-center gap-6 relative z-10 flex-1">
                            <div className="w-18 h-18 rounded-3xl bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center shadow-xl shadow-purple-500/30 group-hover:rotate-6 transition-transform duration-300">
                              <FileText className="w-8 h-8 text-white" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <p className="font-black text-white text-xl">{category.name}</p>
                                {category.has_specialist ? (
                                  <div className="flex items-center gap-2 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-2xl px-3 py-1">
                                    <UserCheck className="w-4 h-4 text-green-400" />
                                    <span className="text-green-400 font-bold text-sm">Spécialisé</span>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2 bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-2xl px-3 py-1">
                                    <AlertTriangle className="w-4 h-4 text-orange-400" />
                                    <span className="text-orange-400 font-bold text-sm">Sans spécialiste</span>
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                <Shield className="w-4 h-4 text-gray-400" />
                                <p className="text-gray-400 text-lg">
                                  Agent spécialisé:{" "}
                                  <span
                                    className={
                                      category.agent_specialise
                                        ? "text-green-400 font-bold"
                                        : "text-orange-400 font-bold"
                                    }
                                  >
                                    {category.agent_specialise ? category.agent_specialise.name : "Aucun agent assigné"}
                                  </span>
                                </p>
                              </div>
                              {category.agent_specialise && (
                                <div className="flex items-center gap-2 mt-1">
                                  <Mail className="w-4 h-4 text-gray-500" />
                                  <p className="text-gray-500 text-sm">{category.agent_specialise.email}</p>
                                </div>
                              )}
                            </div>
                          </div>
                          <Button
                            onClick={() => handleDeleteCategory(category.id)}
                            variant="destructive"
                            size="sm"
                            className="bg-red-500/20 border-red-500/30 text-red-300 hover:bg-red-500/30 rounded-2xl p-3"
                          >
                            <Trash className="w-5 h-5" />
                          </Button>
                        </motion.div>
                      ))
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </TabsContent>

          {/* Onglet Documents */}
          <TabsContent value="documents">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-10 shadow-2xl shadow-purple-500/10">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 gap-6">
                  <div>
                    <h3 className="text-3xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-3">
                      Documents des Doléances
                    </h3>
                    <p className="text-gray-400 text-lg">Tous les documents joints aux doléances</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-2xl px-6 py-3">
                      <span className="text-purple-400 font-bold text-lg">{documents.length} document(s)</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-h-96 overflow-auto">
                  <AnimatePresence>
                    {documents.length === 0 ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-gradient-to-br from-gray-800/50 to-gray-700/50 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-16 text-center col-span-full"
                      >
                        <FolderOpen className="w-20 h-20 text-gray-400 mx-auto mb-6" />
                        <h3 className="text-2xl font-bold text-white mb-3">Aucun document</h3>
                        <p className="text-gray-400 text-lg">Aucun document n'a été joint aux doléances.</p>
                      </motion.div>
                    ) : (
                      documents.map((doc, index) => (
                        <motion.div
                          key={doc.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ delay: index * 0.05 }}
                          whileHover={{ y: -4, scale: 1.03 }}
                          className="bg-gradient-to-br from-gray-800/50 to-gray-700/50 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-8 shadow-xl shadow-purple-500/10 relative overflow-hidden group"
                        >
                          <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-purple-500/10 to-transparent rounded-full -translate-y-8 translate-x-8"></div>
                          <div className="flex items-start gap-4 relative z-10">
                            <div className="flex-shrink-0 p-3 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-2xl border border-purple-500/30">
                              {getFileIcon(doc.document)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-black text-white truncate mb-2 text-lg">{doc.titre}</h4>
                              <p className="text-gray-400 truncate mb-1">Par: {doc.citoyen_name}</p>
                              <p className="text-purple-400 font-bold text-sm mb-1">{doc.categorie_name}</p>
                              <p className="text-gray-500 text-sm">{new Date(doc.date).toLocaleDateString("fr-FR")}</p>
                            </div>
                          </div>
                          <div className="flex gap-3 mt-6">
                            <Button
                              onClick={() => viewDocument(doc)}
                              size="sm"
                              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl py-3 font-semibold"
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              Voir
                            </Button>
                            <Button
                              onClick={() => downloadDocument(doc)}
                              size="sm"
                              className="flex-1 bg-green-600 hover:bg-green-700 text-white rounded-2xl py-3 font-semibold"
                            >
                              <Download className="w-4 h-4 mr-2" />
                              Télécharger
                            </Button>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </TabsContent>

          {/* Onglet Statistiques */}
          <TabsContent value="stats">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              {/* Statistiques clés */}
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-4xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent mb-3">
                    Statistiques Détaillées
                  </h3>
                  <p className="text-gray-400 text-xl">Analyse complète des données de la plateforme</p>
                </div>
                <Button
                  onClick={downloadStatisticsPDF}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-purple-500/30 transform hover:scale-105 transition-all duration-300"
                >
                  <Download className="w-5 h-5 mr-2" />
                  Télécharger Rapport PDF
                </Button>
              </div>

              {/* Statistiques des spécialisations */}
              {analyticsData.specializationStats.length > 0 && (
                <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-10 shadow-2xl shadow-purple-500/10 mb-8">
                  <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                    <Target className="w-8 h-8 text-yellow-400" />
                    Spécialisations des Agents
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {analyticsData.specializationStats.map((spec, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className={`p-6 rounded-2xl border ${spec.has_specialist ? "bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30" : "bg-gradient-to-br from-orange-500/20 to-red-500/20 border-orange-500/30"}`}
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <div
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center ${spec.has_specialist ? "bg-green-500" : "bg-orange-500"}`}
                          >
                            {spec.has_specialist ? (
                              <UserCheck className="w-6 h-6 text-white" />
                            ) : (
                              <AlertTriangle className="w-6 h-6 text-white" />
                            )}
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-lg">{spec.categorie}</h4>
                            <p
                              className={`text-sm font-medium ${spec.has_specialist ? "text-green-300" : "text-orange-300"}`}
                            >
                              {spec.has_specialist ? "Spécialisé" : "Sans spécialiste"}
                            </p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-gray-400">Agent:</span>
                            <span className={`font-bold ${spec.has_specialist ? "text-green-300" : "text-orange-300"}`}>
                              {spec.agent_specialise || "Aucun"}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-gray-400">Doléances:</span>
                            <span className="text-white font-bold">{spec.doleances_count}</span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-12">
                {[
                  {
                    label: "Total Signalements",
                    value: analyticsStats.totalReports,
                    icon: TrendingUp,
                    color: "from-purple-500 to-violet-500",
                    bgColor: "from-purple-500/20 to-violet-500/20",
                    description: "Signalements totaux",
                  },
                  {
                    label: "Signalements Résolus",
                    value: analyticsStats.resolvedReports,
                    icon: CheckCircle,
                    color: "from-green-500 to-emerald-500",
                    bgColor: "from-green-500/20 to-emerald-500/20",
                    description: "Résolution réussie",
                  },
                  {
                    label: "Temps Moyen Résolution",
                    value: analyticsStats.avgResolutionTime,
                    icon: Clock,
                    color: "from-blue-500 to-cyan-500",
                    bgColor: "from-blue-500/20 to-cyan-500/20",
                    description: "Temps moyen de traitement",
                  },
                  {
                    label: "Utilisateurs Actifs",
                    value: analyticsStats.activeUsers,
                    icon: Activity,
                    color: "from-amber-500 to-orange-500",
                    bgColor: "from-amber-500/20 to-orange-500/20",
                    description: "7 derniers jours",
                  },
                ].map((stat, index) => (
                  <motion.div
                    key={index}
                    variants={itemVariants}
                    whileHover={{ y: -8, scale: 1.03 }}
                    className={`bg-gradient-to-br ${stat.bgColor} backdrop-blur-sm border border-purple-500/20 rounded-3xl p-8 shadow-2xl shadow-purple-500/10 relative overflow-hidden group`}
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-white/5 to-transparent rounded-full -translate-y-12 translate-x-12"></div>
                    <div className="flex items-center justify-between relative z-10">
                      <div>
                        <p className="text-gray-400 text-sm font-semibold uppercase tracking-wider">{stat.label}</p>
                        <p className="text-4xl lg:text-5xl font-black text-white mt-2 group-hover:scale-110 transition-transform duration-300">
                          {stat.value}
                        </p>
                        <p className="text-gray-400 text-xs mt-1">{stat.description}</p>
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

              {/* Graphiques */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Graphique des signalements */}
                <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-8 shadow-2xl shadow-purple-500/10">
                  <h3 className="text-2xl font-bold text-white mb-8">Signalements par Mois</h3>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsBarChart
                        data={analyticsData.reports}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="month" stroke="#f9fafb" />
                        <YAxis stroke="#f9fafb" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#111827",
                            borderColor: "#8B5CF6",
                            color: "#f9fafb",
                            borderRadius: "1rem",
                            border: "1px solid #8B5CF6",
                          }}
                          formatter={(value, name) => {
                            if (name === "signalements") return [value, "Signalements"]
                            if (name === "résolus") return [value, "Résolus"]
                            return [value, name]
                          }}
                          labelFormatter={(label) => `Période: ${label}`}
                        />
                        <Legend />
                        <Bar dataKey="signalements" name="Signalements" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="résolus" name="Résolus" fill="#10B981" radius={[4, 4, 0, 0]} />
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Graphique des statuts */}
                <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-8 shadow-2xl shadow-purple-500/10">
                  <h3 className="text-2xl font-bold text-white mb-8">Répartition des Statuts</h3>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analyticsData.statusDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          nameKey="name"
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        >
                          {analyticsData.statusDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getStatusColor(entry.name)} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#111827",
                            borderColor: "#8B5CF6",
                            color: "#f9fafb",
                            borderRadius: "1rem",
                            border: "1px solid #8B5CF6",
                          }}
                          formatter={(value, name, props) => [`${value} doléances`, props.payload.name]}
                        />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Graphique par catégorie */}
                <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-8 shadow-2xl shadow-purple-500/10">
                  <h3 className="text-2xl font-bold text-white mb-8">Doléances par Catégorie</h3>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analyticsData.categoryDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          nameKey="name"
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        >
                          {analyticsData.categoryDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#111827",
                            borderColor: "#8B5CF6",
                            color: "#f9fafb",
                            borderRadius: "1rem",
                            border: "1px solid #8B5CF6",
                          }}
                          formatter={(value, name, props) => [`${value} doléances`, props.payload.name]}
                        />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Graphique d'activité */}
                <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-8 shadow-2xl shadow-purple-500/10">
                  <h3 className="text-2xl font-bold text-white mb-8">Activité des Utilisateurs (7 derniers jours)</h3>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={analyticsData.userActivity} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="day" stroke="#f9fafb" />
                        <YAxis stroke="#f9fafb" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#111827",
                            borderColor: "#8B5CF6",
                            color: "#f9fafb",
                            borderRadius: "1rem",
                            border: "1px solid #8B5CF6",
                          }}
                          formatter={(value) => [value, "Doléances"]}
                          labelFormatter={(label) => `Jour: ${label}`}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="activite"
                          name="Doléances créées"
                          stroke="#8B5CF6"
                          activeDot={{ r: 8 }}
                          strokeWidth={3}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default AdminDashboard

