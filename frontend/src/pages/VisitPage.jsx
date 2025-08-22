"use client"

import React, { useEffect } from 'react';
import { useState } from "react"
import { motion } from "framer-motion"
import { Link } from "react-router-dom"
import { ArrowRight, Users, MessageSquare, TrendingUp, Shield, Clock, CheckCircle, Sparkles, Crown, Heart, Star, Languages } from 'lucide-react'

const VisitPage = () => {
  // ✅ State pour la langue
  const [language, setLanguage] = useState("mg") // "mg" pour malgache, "fr" pour français

  // ✅ Textes en deux langues
  const translations = {
    mg: {
      // Navigation
      login: "Hiditra",
      
      // Hero section
      motto: "Fitiavana • Tanindrazana • Fandrosoana",
      heroTitle1: "Ny Feonao",
      heroTitle2: "Manan-danja",
      heroDescription: "Sehatra maoderina ho an'ny fitantanana ny fitarainan'ny olom-pirenena ho an'i Madagasikara. Miteny, henoy, mahazo vokatra marina.",
      startNow: "Hanomboka izao",
      haveAccount: "Efa manana kaonty aho",
      
      // Features
      featuresTitle: "Endri-javatra",
      featuresSubtitle: "Ahoana ny fomba fiasana",
      featuresDescription: "Dingana tsotra, mazava ary mahomby mba hampandrenesana ny feonao",
      
      features: [
        {
          title: "Fandeferana mora",
          description: "Alefaso ny fitarainanao amin'ny fomba tsotra sy maoderina.",
        },
        {
          title: "Fanodinana haingana",
          description: "Ny mpiasa mahay dia mandray anjara amin'ny fitarainana rehetra amin'ny fotoana fohy.",
        },
        {
          title: "Fanaraha-maso amin'ny fotoana tena izy",
          description: "Araho ny fivoaran'ny fitarainanao amin'ny fampahafantarana tsy tapaka.",
        },
        {
          title: "Fiarovana azo antoka",
          description: "Voaaro tsara ny angon-drakitrao amin'ny rafitra fiarovana avo lenta.",
        },
        {
          title: "Misokatra 24/7",
          description: "Midira amin'ny sehatra amin'ny fotoana rehetra, na aiza na aiza ianao.",
        },
        {
          title: "Vokatra azo antoka",
          description: "Ny fitarainana rehetra dia mahazo valiny sy fanaraha-maso manokana.",
        },
      ],
      
      // Stats
      stats: [
        { number: "2500+", label: "Fitarainana voavaha", description: "Tamin'ny fahombiazana" },
        { number: "98%", label: "Fahafaham-pon'ny olom-pirenena", description: "Tahan'ny fahafaham-po" },
        { number: "12h", label: "Fotoana famaliana antonony", description: "Fahavitriana azo antoka" },
      ],
      
      // CTA
      ctaTitle: "Vonona hampandre ny feonao ve ianao?",
      ctaDescription: "Midira amin'ny olom-pirenena Malagasy an'arivony izay mampiasa ity sehatra ity efa izao mba hanatsarana ny fiaraha-monina sy ny firenena.",
      createAccount: "Hamorona kaonty maimaim-poana",
      
      // Footer
      footerDescription: "Sehatra ofisialy ho an'ny fitantanana ny fitarainan'ny olom-pirenena ho an'i Madagasikara.",
      usefulLinks: "Rohy ilaina",
      register: "Hisoratra anarana",
      contact: "Fifandraisana",
      contactDescription: "Ho an'ny fanontaniana ara-teknika na ara-pitantanana",
      country: "Repoblikan'i Madagasikara",
      copyright: "I-JORO - Repoblikan'i Madagasikara. Zo rehetra voatahiry.",
    },
    
    fr: {
      // Navigation
      login: "Se connecter",
      
      // Hero section
      motto: "Fitiavana • Tanindrazana • Fandrosoana",
      heroTitle1: "Votre Voix",
      heroTitle2: "Compte",
      heroDescription: "Plateforme moderne de gestion des doléances citoyennes pour Madagascar. Exprimez-vous, soyez entendus, obtenez des résultats concrets.",
      startNow: "Commencer maintenant",
      haveAccount: "J'ai déjà un compte",
      
      // Features
      featuresTitle: "Fonctionnalités",
      featuresSubtitle: "Comment ça fonctionne",
      featuresDescription: "Un processus simple, transparent et efficace pour faire entendre votre voix",
      
      features: [
        {
          title: "Soumission facile",
          description: "Déposez vos doléances en quelques clics avec une interface intuitive et moderne.",
        },
        {
          title: "Traitement rapide",
          description: "Nos agents qualifiés traitent vos demandes dans les meilleurs délais avec expertise.",
        },
        {
          title: "Suivi en temps réel",
          description: "Suivez l'avancement de vos doléances avec des mises à jour automatiques et transparentes.",
        },
        {
          title: "Sécurité garantie",
          description: "Vos données sont protégées par des systèmes de sécurité de pointe.",
        },
        {
          title: "Disponible 24/7",
          description: "Accédez à la plateforme à tout moment, où que vous soyez.",
        },
        {
          title: "Résultats garantis",
          description: "Chaque doléance reçoit une réponse et un suivi personnalisé.",
        },
      ],
      
      // Stats
      stats: [
        { number: "2500+", label: "Doléances traitées", description: "Avec succès" },
        { number: "98%", label: "Satisfaction citoyens", description: "Taux de satisfaction" },
        { number: "12h", label: "Temps de réponse moyen", description: "Réactivité garantie" },
      ],
      
      // CTA
      ctaTitle: "Prêt à faire entendre votre voix ?",
      ctaDescription: "Rejoignez des milliers de citoyens malgaches qui utilisent déjà notre plateforme pour améliorer leur communauté et leur pays.",
      createAccount: "Créer mon compte gratuitement",
      
      // Footer
      footerDescription: "Plateforme officielle de gestion des doléances citoyennes pour Madagascar.",
      usefulLinks: "Liens utiles",
      register: "S'inscrire",
      contact: "Contact",
      contactDescription: "Pour toute question technique ou administrative",
      country: "République de Madagascar",
      copyright: "I-JORO - République de Madagascar. Tous droits réservés.",
    }
  }

  // ✅ Fonction pour changer de langue
  const toggleLanguage = () => {
    setLanguage(language === "mg" ? "fr" : "mg")
  }

  // ✅ Récupérer les textes actuels
  const t = translations[language]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
    },
  }

  // Logo tsotra
  const SimplifiedLogo = () => (
    <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-3 group cursor-pointer">
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <h1 className="text-4xl font-black bg-gradient-to-r from-red-400 via-white to-green-400 bg-clip-text text-transparent drop-shadow-lg">
            I-JORO
          </h1>
          
        </div>
        <span className="text-xs text-gray-400 font-medium tracking-wider uppercase">🇲🇬 {t.country}</span>
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-transparent to-green-500/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl"></div>
    </motion.div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 flex flex-col relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-gradient-to-br from-purple-600/30 to-blue-600/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-gradient-to-tl from-purple-600/30 to-pink-600/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/3 h-1/3 bg-gradient-to-tr from-purple-600/20 to-blue-600/20 rounded-full blur-3xl animate-pulse delay-500"></div>

        {/* Floating particles */}
        <div className="absolute top-20 left-20 w-2 h-2 bg-red-400 rounded-full animate-ping"></div>
        <div className="absolute top-40 right-32 w-1 h-1 bg-green-400 rounded-full animate-ping delay-300"></div>
        <div className="absolute bottom-32 left-1/4 w-1.5 h-1.5 bg-white rounded-full animate-ping delay-700"></div>
        <div className="absolute bottom-20 right-20 w-2 h-2 bg-cyan-400 rounded-full animate-ping delay-1000"></div>
        <div className="absolute top-1/3 left-1/3 w-1 h-1 bg-yellow-400 rounded-full animate-ping delay-1500"></div>
      </div>

      {/* Header avec bouton de traduction */}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="w-full py-6 px-6 flex justify-between items-center relative z-50"
      >
        <SimplifiedLogo />

        <div className="flex items-center gap-4">
          {/* ✅ Bouton de traduction */}
          <motion.button
            onClick={toggleLanguage}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-red-500/20 via-white/20 to-green-500/20 border-2 border-white/30 text-white font-bold py-2 px-4 rounded-full hover:bg-white/10 transition-all duration-300 shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 flex items-center gap-2"
          >
            <Languages className="w-4 h-4" />
            <span className="text-sm font-bold">
              {language === "mg" ? "🇲🇬 MG" : "🇫🇷 FR"}
            </span>
          </motion.button>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              to="/login"
              className="bg-transparent border-2 border-purple-500/50 text-purple-400 font-bold py-3 px-8 rounded-full hover:bg-purple-500/10 hover:border-purple-400 transition-all duration-300 shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40"
            >
              {t.login}
            </Link>
          </motion.div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <div className="flex-1 flex items-center justify-center px-4 py-16 relative z-10">
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="mb-12"
          >
            {/* Badge Madagascar */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-red-500/20 via-white/20 to-green-500/20 border border-white/20 rounded-full px-6 py-3 mb-8 backdrop-blur-sm"
            >
              <span className="text-2xl">🇲🇬</span>
              <span className="text-white font-semibold">{t.motto}</span>
              
            </motion.div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold mb-8">
              <span className="bg-gradient-to-r from-red-400 via-white to-green-400 bg-clip-text text-transparent drop-shadow-2xl">
                {t.heroTitle1}
              </span>
              <br />
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                {t.heroTitle2}
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-4xl mx-auto leading-relaxed">
              {t.heroDescription.split('Madagasikara')[0]}
              <span className="font-bold bg-gradient-to-r from-red-400 via-white to-green-400 bg-clip-text text-transparent">
                Madagasikara
              </span>
              {t.heroDescription.split('Madagasikara')[1] || t.heroDescription.split('Madagascar')[1]}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="flex flex-col sm:flex-row gap-6 justify-center items-center"
          >
            <Link
              to="/register"
              className="group bg-gradient-to-r from-red-500 via-purple-600 to-green-500 text-white font-bold py-4 px-10 rounded-full shadow-2xl shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/50 transform hover:scale-105 transition-all duration-300 flex items-center space-x-3 relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
              <span className="relative z-10">{t.startNow}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform relative z-10" />
            </Link>

            <Link
              to="/login"
              className="bg-transparent border-2 border-purple-500/50 text-purple-400 font-bold py-4 px-10 rounded-full hover:bg-purple-500/10 hover:border-purple-400 transition-all duration-300 shadow-lg shadow-purple-500/20"
            >
              {t.haveAccount}
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Features Section */}
      <motion.section
        className="py-16 px-4 sm:px-6 lg:px-8 relative z-10"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
      >
        <div className="max-w-7xl mx-auto">
          <motion.div variants={itemVariants} className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-full px-6 py-3 mb-6">
              <Crown className="w-5 h-5 text-yellow-400" />
              <span className="text-purple-300 font-semibold">{t.featuresTitle}</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">{t.featuresSubtitle}</h2>
            <p className="text-gray-400 text-xl max-w-3xl mx-auto">
              {t.featuresDescription}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {t.features.map((feature, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ y: -10, scale: 1.02 }}
                className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-8 shadow-2xl shadow-purple-500/10 text-center hover:shadow-2xl hover:shadow-purple-500/30 transition-all duration-300 relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>

                <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center mb-6 mx-auto shadow-lg shadow-purple-500/30 relative z-10">
                  {[MessageSquare, Users, TrendingUp, Shield, Clock, CheckCircle][index] && 
                    React.createElement([MessageSquare, Users, TrendingUp, Shield, Clock, CheckCircle][index], {
                      className: "w-8 h-8 text-white"
                    })
                  }
                </div>
                <h3 className="text-xl font-semibold text-white mb-4 relative z-10">{feature.title}</h3>
                <p className="text-gray-400 leading-relaxed relative z-10">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Stats Section */}
      <motion.section
        className="py-16 px-4 sm:px-6 lg:px-8 relative z-10"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {t.stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ delay: index * 0.2, duration: 0.5 }}
                viewport={{ once: true }}
                className="text-center bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-8 shadow-2xl shadow-purple-500/10 relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 via-transparent to-green-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-red-400 via-white to-green-400 bg-clip-text text-transparent mb-4 relative z-10">
                  {stat.number}
                </div>
                <div className="text-white text-xl font-semibold mb-2 relative z-10">{stat.label}</div>
                <div className="text-gray-400 text-lg relative z-10">{stat.description}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section
        className="py-16 px-4 sm:px-6 lg:px-8 relative z-10"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-5xl mx-auto">
          <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-10 shadow-2xl shadow-purple-500/10 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 via-white/5 to-green-500/5 opacity-50"></div>

            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-8">{t.ctaTitle}</h2>
              <p className="text-gray-400 text-xl mb-10 max-w-3xl mx-auto">
                {t.ctaDescription} 🇲🇬
              </p>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  to="/register"
                  className="inline-flex items-center space-x-3 bg-gradient-to-r from-red-500 via-purple-600 to-green-500 text-white font-bold py-4 px-10 rounded-full shadow-2xl shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/50 transform hover:scale-105 transition-all duration-300 relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                  <span className="relative z-10">{t.createAccount}</span>
                  <ArrowRight className="w-5 h-5 relative z-10" />
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-purple-500/20 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div>
                  <span className="text-2xl font-bold bg-gradient-to-r from-red-400 via-white to-green-400 bg-clip-text text-transparent">
                    I-JORO
                  </span>
                  <div className="text-xs text-gray-400">🇲🇬 Madagasikara</div>
                </div>
              </div>
              <p className="text-gray-400 leading-relaxed">
                {t.footerDescription}
              </p>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-4">{t.usefulLinks}</h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/login" className="text-gray-400 hover:text-purple-400 transition-colors">
                    {t.login}
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="text-gray-400 hover:text-purple-400 transition-colors">
                    {t.register}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-4">{t.contact}</h3>
              <p className="text-gray-400">{t.contactDescription}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-2xl">🇲🇬</span>
                <span className="text-gray-400 text-sm">{t.country}</span>
              </div>
            </div>
          </div>

          <div className="text-center text-gray-500 mt-8 pt-8 border-t border-purple-500/20">
            <p>&copy; 2025 {t.copyright}</p>
            <p className="text-sm mt-2 text-gray-600">Fitiavana • Tanindrazana • Fandrosoana</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default VisitPage

