"use client"

import { useState, useEffect, useRef } from "react"
import { motion } from "framer-motion"
import {
  X,
  Send,
  Paperclip,
  ImageIcon,
  Download,
  Mic,
  MicOff,
  Play,
  Pause,
  Square,
  Volume2,
  Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/use-toast"
import axios from "axios"

const Messaging = ({ currentUser, otherUser, doleanceId, onClose }) => {
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState("")
  const [selectedFile, setSelectedFile] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  // États pour l'enregistrement vocal
  const [isRecording, setIsRecording] = useState(false)
  const [recordedAudio, setRecordedAudio] = useState(null)
  const [mediaRecorder, setMediaRecorder] = useState(null)
  const [recordingTime, setRecordingTime] = useState(0)
  const [audioBlob, setAudioBlob] = useState(null)

  // États pour la lecture audio
  const [playingAudio, setPlayingAudio] = useState(null)
  const [audioProgress, setAudioProgress] = useState({})

  const messagesEndRef = useRef(null)
  const fileInputRef = useRef(null)
  const recordingTimerRef = useRef(null)
  const audioRefs = useRef({})
  const { toast } = useToast()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const fetchMessages = async () => {
    try {
      const access = localStorage.getItem("access")
      const response = await axios.get(`http://127.0.0.1:8000/api/conversation/?doleance=${doleanceId}`, {
        headers: { Authorization: `Bearer ${access}` },
      })
      setMessages(response.data)
    } catch (error) {
      console.error("Erreur lors du chargement des messages:", error)
      toast({
        title: "Erreur",
        description: "Impossible de charger les messages.",
        variant: "destructive",
      })
    }
  }

  // ✅ Fonction pour démarrer l'enregistrement vocal
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        },
      })

      const recorder = new MediaRecorder(stream, {
        mimeType: "audio/webm;codecs=opus",
      })

      const chunks = []

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data)
        }
      }

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm;codecs=opus" })
        setAudioBlob(blob)

        // Créer une URL pour la prévisualisation
        const audioUrl = URL.createObjectURL(blob)
        setRecordedAudio(audioUrl)

        // Arrêter le stream
        stream.getTracks().forEach((track) => track.stop())
      }

      recorder.start()
      setMediaRecorder(recorder)
      setIsRecording(true)
      setRecordingTime(0)

      // Démarrer le timer
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)

      toast({
        title: "Enregistrement démarré",
        description: "Parlez maintenant... Cliquez sur stop pour terminer.",
      })
    } catch (error) {
      console.error("Erreur lors de l'accès au microphone:", error)
      toast({
        title: "Erreur microphone",
        description: "Impossible d'accéder au microphone. Vérifiez les permissions.",
        variant: "destructive",
      })
    }
  }

  // ✅ Fonction pour arrêter l'enregistrement
  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop()
      setIsRecording(false)

      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current)
      }

      toast({
        title: "Enregistrement terminé",
        description: "Vous pouvez maintenant écouter ou envoyer votre message vocal.",
      })
    }
  }

  // ✅ Fonction pour supprimer l'enregistrement
  const deleteRecording = () => {
    if (recordedAudio) {
      URL.revokeObjectURL(recordedAudio)
    }
    setRecordedAudio(null)
    setAudioBlob(null)
    setRecordingTime(0)
  }

  // ✅ Fonction pour lire/mettre en pause un audio
  const toggleAudioPlayback = (audioUrl, messageId) => {
    const audio = audioRefs.current[messageId]

    if (!audio) {
      const newAudio = new Audio(audioUrl)
      audioRefs.current[messageId] = newAudio

      newAudio.addEventListener("loadedmetadata", () => {
        setAudioProgress((prev) => ({
          ...prev,
          [messageId]: { duration: newAudio.duration, currentTime: 0 },
        }))
      })

      newAudio.addEventListener("timeupdate", () => {
        setAudioProgress((prev) => ({
          ...prev,
          [messageId]: {
            duration: newAudio.duration,
            currentTime: newAudio.currentTime,
          },
        }))
      })

      newAudio.addEventListener("ended", () => {
        setPlayingAudio(null)
        setAudioProgress((prev) => ({
          ...prev,
          [messageId]: {
            duration: newAudio.duration,
            currentTime: 0,
          },
        }))
      })

      newAudio.play()
      setPlayingAudio(messageId)
    } else {
      if (playingAudio === messageId) {
        audio.pause()
        setPlayingAudio(null)
      } else {
        // Arrêter tous les autres audios
        Object.values(audioRefs.current).forEach((a) => a.pause())
        audio.play()
        setPlayingAudio(messageId)
      }
    }
  }

  // ✅ Fonction pour formater le temps d'enregistrement
  const formatRecordingTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  // ✅ Fonction pour formater la durée audio
  const formatAudioDuration = (seconds) => {
    if (!seconds || isNaN(seconds)) return "0:00"
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const sendMessage = async () => {
    if (!newMessage.trim() && !selectedFile && !audioBlob) return

    try {
      setIsLoading(true)
      const access = localStorage.getItem("access")
      const formData = new FormData()

      formData.append("doleance", doleanceId)
      formData.append("receiver", otherUser.id)

      if (newMessage.trim()) {
        formData.append("content", newMessage)
      }

      if (selectedFile) {
        if (selectedFile.type.startsWith("image/")) {
          formData.append("image", selectedFile)
        } else {
          formData.append("document", selectedFile)
        }
      }

      // ✅ Ajouter l'audio si présent
      if (audioBlob) {
        // Convertir en fichier avec un nom approprié
        const audioFile = new File([audioBlob], `vocal_${Date.now()}.webm`, {
          type: "audio/webm;codecs=opus",
        })
        formData.append("audio", audioFile)
      }

      await axios.post("http://127.0.0.1:8000/api/messages/", formData, {
        headers: {
          Authorization: `Bearer ${access}`,
          "Content-Type": "multipart/form-data",
        },
      })

      // Réinitialiser tous les champs
      setNewMessage("")
      setSelectedFile(null)
      deleteRecording()

      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }

      fetchMessages()
      toast({
        title: "Message envoyé",
        description: audioBlob
          ? "Votre message vocal a été envoyé avec succès."
          : "Votre message a été envoyé avec succès.",
      })
    } catch (error) {
      console.error("Erreur lors de l'envoi du message:", error)
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer le message.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  useEffect(() => {
    fetchMessages()
    const interval = setInterval(fetchMessages, 5000)
    return () => clearInterval(interval)
  }, [doleanceId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Nettoyage lors du démontage
  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current)
      }
      if (recordedAudio) {
        URL.revokeObjectURL(recordedAudio)
      }
      Object.values(audioRefs.current).forEach((audio) => {
        audio.pause()
        audio.src = ""
      })
    }
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-gradient-to-br from-gray-900 to-gray-800 border border-purple-500/30 rounded-2xl w-full max-w-lg sm:max-w-xl md:max-w-2xl h-[85vh] sm:h-[80vh] flex flex-col shadow-2xl shadow-purple-500/20"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-purple-500/20 bg-gradient-to-r from-purple-600/10 to-blue-600/10 rounded-t-2xl">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white">Conversation avec {otherUser.name}</h3>
            <p className="text-purple-300 text-xs sm:text-sm">{otherUser.role === "agent" ? "Agent" : "Citoyen"}</p>
          </div>
          <Button
            onClick={onClose}
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-white hover:bg-red-500/20 rounded-full"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4 bg-gradient-to-b from-gray-900/50 to-gray-800/50">
          {messages.length === 0 ? (
            <div className="text-center text-gray-400 py-10 sm:py-12">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Send className="w-6 h-6 sm:w-8 sm:h-8 text-purple-400" />
              </div>
              <p className="text-base sm:text-lg font-medium">Aucun message pour le moment</p>
              <p className="text-xs sm:text-sm">Commencez la conversation !</p>
            </div>
          ) : (
            messages.map((message) => {
              const isCurrentUser = message.sender === currentUser.id
              const progress = audioProgress[message.id]

              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] px-3 sm:px-4 py-2 sm:py-3 rounded-2xl ${
                      isCurrentUser
                        ? "bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg shadow-purple-500/30"
                        : "bg-gradient-to-r from-gray-700 to-gray-600 text-gray-100 shadow-lg"
                    }`}
                  >
                    <div className="flex items-center gap-1 sm:gap-2 mb-1">
                      <span className="text-[10px] sm:text-xs font-medium opacity-90">{message.sender_name}</span>
                      <span className="text-[10px] sm:text-xs opacity-70">{formatTime(message.timestamp)}</span>
                    </div>

                    {message.content && <p className="text-sm leading-relaxed">{message.content}</p>}

                    {/* ✅ Affichage des messages vocaux */}
                    {message.audio_url && (
                      <div className="mt-2 bg-black/20 rounded-xl p-3 border border-white/10">
                        <div className="flex items-center gap-3">
                          <Button
                            onClick={() => toggleAudioPlayback(message.audio_url, message.id)}
                            size="sm"
                            className={`rounded-full w-10 h-10 p-0 ${
                              playingAudio === message.id
                                ? "bg-red-500 hover:bg-red-600"
                                : "bg-green-500 hover:bg-green-600"
                            }`}
                          >
                            {playingAudio === message.id ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          </Button>

                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Volume2 className="w-4 h-4 opacity-70" />
                              <span className="text-xs opacity-70">Message vocal</span>
                            </div>

                            {progress && (
                              <div className="flex items-center gap-2">
                                <div className="flex-1 bg-white/20 rounded-full h-1">
                                  <div
                                    className="bg-white rounded-full h-1 transition-all duration-100"
                                    style={{
                                      width: `${(progress.currentTime / progress.duration) * 100}%`,
                                    }}
                                  />
                                </div>
                                <span className="text-xs opacity-70 min-w-[35px]">
                                  {formatAudioDuration(progress.currentTime)} / {formatAudioDuration(progress.duration)}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {message.image_url && (
                      <div className="mt-2">
                        <img
                          src={message.image_url || "/placeholder.svg"}
                          alt="Image partagée"
                          className="max-w-full h-auto rounded-lg shadow-md"
                        />
                      </div>
                    )}

                    {message.document_url && (
                      <div className="mt-2">
                        <a
                          href={message.document_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-blue-300 hover:text-blue-200 text-xs sm:text-sm bg-blue-500/20 p-2 rounded-lg transition-colors"
                        >
                          <Download className="w-4 h-4" />
                          Télécharger le document
                        </a>
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 sm:p-4 border-t border-purple-500/20 bg-gradient-to-r from-gray-900/80 to-gray-800/80 rounded-b-2xl">
          {/* ✅ Prévisualisation de l'enregistrement vocal */}
          {recordedAudio && (
            <div className="mb-3 p-3 bg-green-500/20 rounded-xl border border-green-500/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Button
                    onClick={() => {
                      const audio = new Audio(recordedAudio)
                      audio.play()
                    }}
                    size="sm"
                    className="bg-green-500 hover:bg-green-600 rounded-full w-8 h-8 p-0"
                  >
                    <Play className="w-4 h-4" />
                  </Button>
                  <div>
                    <div className="flex items-center gap-2">
                      <Volume2 className="w-4 h-4 text-green-400" />
                      <span className="text-sm text-green-300">Message vocal enregistré</span>
                    </div>
                    <span className="text-xs text-green-400">Durée: {formatRecordingTime(recordingTime)}</span>
                  </div>
                </div>
                <Button
                  onClick={deleteRecording}
                  variant="ghost"
                  size="sm"
                  className="text-red-400 hover:text-white hover:bg-red-500/20 rounded-full"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* ✅ Indicateur d'enregistrement en cours */}
          {isRecording && (
            <div className="mb-3 p-3 bg-red-500/20 rounded-xl border border-red-500/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-red-300">Enregistrement en cours...</span>
                  <span className="text-sm text-red-400 font-mono">{formatRecordingTime(recordingTime)}</span>
                </div>
                <Button onClick={stopRecording} size="sm" className="bg-red-500 hover:bg-red-600 rounded-full">
                  <Square className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {selectedFile && (
            <div className="mb-3 p-2 sm:p-3 bg-purple-500/20 rounded-xl flex items-center justify-between border border-purple-500/30">
              <div className="flex items-center gap-2">
                {selectedFile.type.startsWith("image/") ? (
                  <ImageIcon className="w-4 h-4 text-purple-400" />
                ) : (
                  <Paperclip className="w-4 h-4 text-purple-400" />
                )}
                <span className="text-xs sm:text-sm text-gray-300">{selectedFile.name}</span>
              </div>
              <Button
                onClick={() => {
                  setSelectedFile(null)
                  if (fileInputRef.current) fileInputRef.current.value = ""
                }}
                variant="ghost"
                size="sm"
                className="text-gray-400 hover:text-white hover:bg-red-500/20 rounded-full"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}

          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              onChange={(e) => setSelectedFile(e.target.files[0])}
              className="hidden"
              accept="image/*,.pdf,.doc,.docx,.txt"
            />

            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-white hover:bg-purple-500/20 rounded-full"
              disabled={isRecording}
            >
              <Paperclip className="w-4 h-4" />
            </Button>

            {/* ✅ Bouton microphone */}
            <Button
              onClick={isRecording ? stopRecording : startRecording}
              variant="ghost"
              size="sm"
              className={`rounded-full ${
                isRecording
                  ? "text-red-400 hover:text-white hover:bg-red-500/20 animate-pulse"
                  : "text-gray-400 hover:text-white hover:bg-green-500/20"
              }`}
              disabled={isLoading}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </Button>

            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Tapez votre message..."
              className="flex-1 bg-gray-800/50 border-purple-500/30 text-white placeholder:text-gray-400 rounded-xl focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 text-sm sm:text-base"
              disabled={isLoading || isRecording}
            />

            <Button
              onClick={sendMessage}
              disabled={(!newMessage.trim() && !selectedFile && !audioBlob) || isLoading || isRecording}
              className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-xl shadow-lg shadow-purple-500/30 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default Messaging

