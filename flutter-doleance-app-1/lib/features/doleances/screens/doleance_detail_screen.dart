import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:intl/intl.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/providers/auth_provider.dart';
import '../../../core/providers/doleance_provider.dart';
import '../../../core/models/doleance_model.dart';
import '../../../core/theme/app_theme.dart';

class DoleanceDetailScreen extends StatefulWidget {
  final int doleanceId;

  const DoleanceDetailScreen({
    super.key,
    required this.doleanceId,
  });

  @override
  State<DoleanceDetailScreen> createState() => _DoleanceDetailScreenState();
}

class _DoleanceDetailScreenState extends State<DoleanceDetailScreen> {
  Doleance? _doleance;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadDoleance();
  }

  void _loadDoleance() {
    final doleanceProvider = Provider.of<DoleanceProvider>(context, listen: false);
    final doleance = doleanceProvider.doleances
        .where((d) => d.id == widget.doleanceId)
        .firstOrNull;
    
    setState(() {
      _doleance = doleance;
      _isLoading = false;
    });
  }

  Color _getStatusColor() {
    if (_doleance == null) return context.textMuted;
    
    switch (_doleance!.status) {
      case 'en_attente':
        return context.warningColor;
      case 'en_cours':
        return context.accentColor;
      case 'traite':
        return context.successColor;
      default:
        return context.textMuted;
    }
  }

  IconData _getStatusIcon() {
    if (_doleance == null) return Icons.help_outline;
    
    switch (_doleance!.status) {
      case 'en_attente':
        return Icons.pending_outlined;
      case 'en_cours':
        return Icons.hourglass_empty;
      case 'traite':
        return Icons.check_circle_outline;
      default:
        return Icons.help_outline;
    }
  }

  Future<void> _openDocument() async {
    if (_doleance?.document == null) return;
    
    try {
      final url = 'http://127.0.0.1:8000${_doleance!.document}';
      if (await canLaunchUrl(Uri.parse(url))) {
        await launchUrl(Uri.parse(url));
      } else {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: const Text('Impossible d\'ouvrir le document'),
              backgroundColor: context.errorColor,
            ),
          );
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Erreur: $e'),
            backgroundColor: context.errorColor,
          ),
        );
      }
    }
  }

  Future<void> _assignToMe() async {
    if (_doleance == null) return;
    
    final doleanceProvider = Provider.of<DoleanceProvider>(context, listen: false);
    final success = await doleanceProvider.assignDoleanceToMe(_doleance!.id);
    
    if (success && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: const Text('Doléance prise en charge avec succès'),
          backgroundColor: context.successColor,
        ),
      );
      _loadDoleance(); // Recharger les données
    } else if (mounted && doleanceProvider.error != null) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(doleanceProvider.error!),
          backgroundColor: context.errorColor,
        ),
      );
    }
  }

  void _openChat() {
    if (_doleance == null) return;
    
    context.go('/chat/${_doleance!.id}?title=${Uri.encodeComponent(_doleance!.titre)}');
  }

  @override
  Widget build(BuildContext context) {
    final authProvider = Provider.of<AuthProvider>(context);
    final user = authProvider.user;

    if (_isLoading) {
      return Scaffold(
        backgroundColor: context.backgroundColor,
        body: const Center(
          child: CircularProgressIndicator(),
        ),
      );
    }

    if (_doleance == null) {
      return Scaffold(
        backgroundColor: context.backgroundColor,
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                Icons.error_outline,
                size: 64,
                color: context.errorColor,
              ),
              const SizedBox(height: 16),
              Text(
                'Doléance introuvable',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w600,
                  color: context.textPrimary,
                ),
              ),
              const SizedBox(height: 24),
              ElevatedButton(
                onPressed: () => context.go('/citoyen-dashboard'),
                child: const Text('Retour au dashboard'),
              ),
            ],
          ),
        ),
      );
    }

    return Scaffold(
      backgroundColor: context.backgroundColor,
      body: Container(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              context.backgroundColor,
              context.primaryColor.withOpacity(0.05),
              context.backgroundColor,
            ],
          ),
        ),
        child: SafeArea(
          child: Column(
            children: [
              // Header
              Container(
                padding: const EdgeInsets.all(20),
                child: Row(
                  children: [
                    IconButton(
                      onPressed: () {
                        if (user?.isAdmin == true) {
                          context.go('/admin-dashboard');
                        } else if (user?.isAgent == true) {
                          context.go('/agent-dashboard');
                        } else {
                          context.go('/citoyen-dashboard');
                        }
                      },
                      icon: Icon(
                        Icons.arrow_back_ios,
                        color: context.textPrimary,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Détails de la doléance',
                            style: TextStyle(
                              fontSize: 20,
                              fontWeight: FontWeight.bold,
                              color: context.textPrimary,
                            ),
                          ),
                          Text(
                            'ID: ${_doleance!.id}',
                            style: TextStyle(
                              fontSize: 12,
                              color: context.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ),
                    // Bouton de chat si la doléance est assignée
                    if (_doleance!.isAssigned && 
                        (user?.isCitoyen == true && _doleance!.citoyenId == user?.id ||
                         user?.isAgent == true && _doleance!.traiteParId == user?.id ||
                         user?.isAdmin == true))
                      IconButton(
                        onPressed: _openChat,
                        icon: Container(
                          padding: const EdgeInsets.all(8),
                          decoration: BoxDecoration(
                            color: context.accentColor.withOpacity(0.1),
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Icon(
                            Icons.chat_outlined,
                            color: context.accentColor,
                          ),
                        ),
                      ),
                  ],
                ),
              ).animate().fadeIn(duration: 600.ms).slideY(begin: -0.3, end: 0),

              // Contenu
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Statut et titre
                      Container(
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: context.surfaceColor,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(
                            color: _getStatusColor().withOpacity(0.2),
                            width: 1,
                          ),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Container(
                                  padding: const EdgeInsets.all(8),
                                  decoration: BoxDecoration(
                                    color: _getStatusColor().withOpacity(0.1),
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: Icon(
                                    _getStatusIcon(),
                                    color: _getStatusColor(),
                                    size: 20,
                                  ),
                                ),
                                const SizedBox(width: 12),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        _doleance!.statusText,
                                        style: TextStyle(
                                          fontSize: 14,
                                          fontWeight: FontWeight.w600,
                                          color: _getStatusColor(),
                                        ),
                                      ),
                                      Text(
                                        'Statut actuel',
                                        style: TextStyle(
                                          fontSize: 12,
                                          color: context.textSecondary,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 16),
                            Text(
                              _doleance!.titre,
                              style: TextStyle(
                                fontSize: 20,
                                fontWeight: FontWeight.bold,
                                color: context.textPrimary,
                              ),
                            ),
                          ],
                        ),
                      ).animate().fadeIn(delay: 200.ms, duration: 600.ms).slideX(begin: -0.3, end: 0),

                      const SizedBox(height: 20),

                      // Informations générales
                      Container(
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: context.surfaceColor,
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Informations',
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w600,
                                color: context.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 16),
                            _buildInfoRow(
                              Icons.person_outline,
                              'Citoyen',
                              _doleance!.citoyenName,
                            ),
                            const SizedBox(height: 12),
                            _buildInfoRow(
                              Icons.access_time,
                              'Date de création',
                              DateFormat('dd/MM/yyyy à HH:mm').format(_doleance!.date),
                            ),
                            if (_doleance!.categorieName != null) ...[
                              const SizedBox(height: 12),
                              _buildInfoRow(
                                Icons.category_outlined,
                                'Catégorie',
                                _doleance!.categorieName!,
                              ),
                            ],
                            if (_doleance!.agentName != null) ...[
                              const SizedBox(height: 12),
                              _buildInfoRow(
                                Icons.support_agent,
                                'Agent assigné',
                                _doleance!.agentName!,
                              ),
                            ],
                          ],
                        ),
                      ).animate().fadeIn(delay: 400.ms, duration: 600.ms).slideX(begin: 0.3, end: 0),

                      const SizedBox(height: 20),

                      // Description
                      Container(
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: context.surfaceColor,
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Description',
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w600,
                                color: context.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 12),
                            Text(
                              _doleance!.contenu,
                              style: TextStyle(
                                fontSize: 14,
                                color: context.textSecondary,
                                height: 1.5,
                              ),
                            ),
                          ],
                        ),
                      ).animate().fadeIn(delay: 600.ms, duration: 600.ms).slideX(begin: -0.3, end: 0),

                      // Document joint
                      if (_doleance!.hasDocument) ...[
                        const SizedBox(height: 20),
                        Container(
                          padding: const EdgeInsets.all(20),
                          decoration: BoxDecoration(
                            color: context.surfaceColor,
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Document joint',
                                style: TextStyle(
                                  fontSize: 16,
                                  fontWeight: FontWeight.w600,
                                  color: context.textPrimary,
                                ),
                              ),
                              const SizedBox(height: 12),
                              GestureDetector(
                                onTap: _openDocument,
                                child: Container(
                                  padding: const EdgeInsets.all(16),
                                  decoration: BoxDecoration(
                                    color: context.accentColor.withOpacity(0.1),
                                    borderRadius: BorderRadius.circular(12),
                                    border: Border.all(
                                      color: context.accentColor.withOpacity(0.3),
                                      width: 1,
                                    ),
                                  ),
                                  child: Row(
                                    children: [
                                      Icon(
                                        Icons.attach_file,
                                        color: context.accentColor,
                                      ),
                                      const SizedBox(width: 12),
                                      Expanded(
                                        child: Column(
                                          crossAxisAlignment: CrossAxisAlignment.start,
                                          children: [
                                            Text(
                                              'Document attaché',
                                              style: TextStyle(
                                                fontSize: 14,
                                                fontWeight: FontWeight.w600,
                                                color: context.textPrimary,
                                              ),
                                            ),
                                            Text(
                                              'Cliquez pour ouvrir',
                                              style: TextStyle(
                                                fontSize: 12,
                                                color: context.textSecondary,
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                      Icon(
                                        Icons.open_in_new,
                                        color: context.accentColor,
                                        size: 20,
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ).animate().fadeIn(delay: 800.ms, duration: 600.ms).slideX(begin: 0.3, end: 0),
                      ],

                      // Réponse de l'agent
                      if (_doleance!.reponse != null && _doleance!.reponse!.isNotEmpty) ...[
                        const SizedBox(height: 20),
                        Container(
                          padding: const EdgeInsets.all(20),
                          decoration: BoxDecoration(
                            color: context.successColor.withOpacity(0.1),
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(
                              color: context.successColor.withOpacity(0.3),
                              width: 1,
                            ),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Icon(
                                    Icons.support_agent,
                                    color: context.successColor,
                                  ),
                                  const SizedBox(width: 8),
                                  Text(
                                    'Réponse de l\'agent',
                                    style: TextStyle(
                                      fontSize: 16,
                                      fontWeight: FontWeight.w600,
                                      color: context.textPrimary,
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 12),
                              Text(
                                _doleance!.reponse!,
                                style: TextStyle(
                                  fontSize: 14,
                                  color: context.textSecondary,
                                  height: 1.5,
                                ),
                              ),
                            ],
                          ),
                        ).animate().fadeIn(delay: 1000.ms, duration: 600.ms).slideX(begin: -0.3, end: 0),
                      ],

                      const SizedBox(height: 32),

                      // Actions
                      if (user?.isAgent == true && !_doleance!.isAssigned) ...[
                        SizedBox(
                          width: double.infinity,
                          child: ElevatedButton.icon(
                            onPressed: _assignToMe,
                            icon: const Icon(Icons.assignment_turned_in),
                            label: const Text('Prendre en charge'),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: context.primaryColor,
                              foregroundColor: Colors.white,
                              padding: const EdgeInsets.symmetric(vertical: 16),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(12),
                              ),
                            ),
                          ),
                        ).animate().fadeIn(delay: 1200.ms, duration: 600.ms).slideY(begin: 0.3, end: 0),
                      ],

                      if (_doleance!.isAssigned && 
                          (user?.isCitoyen == true && _doleance!.citoyenId == user?.id ||
                           user?.isAgent == true && _doleance!.traiteParId == user?.id ||
                           user?.isAdmin == true)) ...[
                        SizedBox(
                          width: double.infinity,
                          child: ElevatedButton.icon(
                            onPressed: _openChat,
                            icon: const Icon(Icons.chat_outlined),
                            label: const Text('Ouvrir la conversation'),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: context.accentColor,
                              foregroundColor: Colors.white,
                              padding: const EdgeInsets.symmetric(vertical: 16),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(12),
                              ),
                            ),
                          ),
                        ).animate().fadeIn(delay: 1200.ms, duration: 600.ms).slideY(begin: 0.3, end: 0),
                      ],
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildInfoRow(IconData icon, String label, String value) {
    return Row(
      children: [
        Icon(
          icon,
          size: 20,
          color: context.textMuted,
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: TextStyle(
                  fontSize: 12,
                  color: context.textMuted,
                ),
              ),
              Text(
                value,
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w500,
                  color: context.textPrimary,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
