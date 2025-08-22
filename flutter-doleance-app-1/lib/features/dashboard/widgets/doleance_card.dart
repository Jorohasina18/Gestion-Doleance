import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../../core/models/doleance_model.dart';
import '../../../core/theme/app_theme.dart';

class DoleanceCard extends StatelessWidget {
  final Doleance doleance;
  final VoidCallback onTap;
  final VoidCallback? onAssign;
  final bool showAssignButton;
  final bool showAdminInfo;

  const DoleanceCard({
    super.key,
    required this.doleance,
    required this.onTap,
    this.onAssign,
    this.showAssignButton = false,
    this.showAdminInfo = false,
  });

  Color _getStatusColor(BuildContext context) {
    switch (doleance.status) {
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

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: context.surfaceColor,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: _getStatusColor(context).withOpacity(0.2),
            width: 1,
          ),
          boxShadow: [
            BoxShadow(
              color: context.primaryColor.withOpacity(0.05),
              blurRadius: 8,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header avec statut
            Row(
              children: [
                Expanded(
                  child: Text(
                    doleance.titre,
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                      color: context.textPrimary,
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: _getStatusColor(context).withOpacity(0.1),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    doleance.statusText,
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w500,
                      color: _getStatusColor(context),
                    ),
                  ),
                ),
              ],
            ),
            
            const SizedBox(height: 12),
            
            // Contenu
            Text(
              doleance.contenu,
              style: TextStyle(
                fontSize: 14,
                color: context.textSecondary,
                height: 1.4,
              ),
              maxLines: 3,
              overflow: TextOverflow.ellipsis,
            ),
            
            const SizedBox(height: 16),
            
            // Informations supplémentaires
            Row(
              children: [
                Icon(
                  Icons.person_outline,
                  size: 16,
                  color: context.textMuted,
                ),
                const SizedBox(width: 4),
                Text(
                  showAdminInfo ? doleance.citoyenName : 'Vous',
                  style: TextStyle(
                    fontSize: 12,
                    color: context.textMuted,
                  ),
                ),
                const SizedBox(width: 16),
                Icon(
                  Icons.access_time,
                  size: 16,
                  color: context.textMuted,
                ),
                const SizedBox(width: 4),
                Text(
                  DateFormat('dd/MM/yyyy').format(doleance.date),
                  style: TextStyle(
                    fontSize: 12,
                    color: context.textMuted,
                  ),
                ),
                if (doleance.categorieName != null) ...[
                  const SizedBox(width: 16),
                  Icon(
                    Icons.category_outlined,
                    size: 16,
                    color: context.textMuted,
                  ),
                  const SizedBox(width: 4),
                  Text(
                    doleance.categorieName!,
                    style: TextStyle(
                      fontSize: 12,
                      color: context.textMuted,
                    ),
                  ),
                ],
                if (doleance.hasDocument) ...[
                  const SizedBox(width: 16),
                  Icon(
                    Icons.attach_file,
                    size: 16,
                    color: context.accentColor,
                  ),
                ],
              ],
            ),
            
            // Bouton d'assignation pour les agents
            if (showAssignButton && onAssign != null) ...[
              const SizedBox(height: 16),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton.icon(
                  onPressed: onAssign,
                  icon: const Icon(Icons.assignment_turned_in, size: 18),
                  label: const Text('Prendre en charge'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: context.primaryColor,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 12),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(8),
                    ),
                  ),
                ),
              ),
            ],
            
            // Informations agent pour admin
            if (showAdminInfo && doleance.agentName != null) ...[
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: context.accentColor.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Row(
                  children: [
                    Icon(
                      Icons.support_agent,
                      size: 16,
                      color: context.accentColor,
                    ),
                    const SizedBox(width: 8),
                    Text(
                      'Assigné à: ${doleance.agentName}',
                      style: TextStyle(
                        fontSize: 12,
                        color: context.accentColor,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
