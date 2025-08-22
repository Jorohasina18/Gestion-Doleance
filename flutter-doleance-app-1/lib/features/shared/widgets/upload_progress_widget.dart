import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../../core/theme/app_theme.dart';

class UploadProgressWidget extends StatelessWidget {
  final String fileName;
  final double progress; // 0.0 à 1.0
  final bool isCompleted;
  final bool hasError;
  final String? errorMessage;
  final VoidCallback? onCancel;
  final VoidCallback? onRetry;

  const UploadProgressWidget({
    super.key,
    required this.fileName,
    required this.progress,
    this.isCompleted = false,
    this.hasError = false,
    this.errorMessage,
    this.onCancel,
    this.onRetry,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: context.surfaceColor,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: _getBorderColor(context),
          width: 1,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header avec nom du fichier et actions
          Row(
            children: [
              Icon(
                _getStatusIcon(),
                color: _getStatusColor(context),
                size: 20,
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  fileName,
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                    color: context.textPrimary,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              if (!isCompleted && !hasError && onCancel != null)
                IconButton(
                  onPressed: onCancel,
                  icon: Icon(
                    Icons.close,
                    color: context.textMuted,
                    size: 18,
                  ),
                  padding: EdgeInsets.zero,
                  constraints: const BoxConstraints(
                    minWidth: 24,
                    minHeight: 24,
                  ),
                ),
            ],
          ),
          
          const SizedBox(height: 12),
          
          // Barre de progression ou message d'état
          if (hasError) ...[
            Text(
              errorMessage ?? 'Erreur lors de l\'upload',
              style: TextStyle(
                fontSize: 12,
                color: context.errorColor,
              ),
            ),
            const SizedBox(height: 8),
            if (onRetry != null)
              TextButton(
                onPressed: onRetry,
                style: TextButton.styleFrom(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  minimumSize: Size.zero,
                ),
                child: Text(
                  'Réessayer',
                  style: TextStyle(
                    fontSize: 12,
                    color: context.primaryColor,
                  ),
                ),
              ),
          ] else if (isCompleted) ...[
            Row(
              children: [
                Icon(
                  Icons.check_circle,
                  color: context.successColor,
                  size: 16,
                ),
                const SizedBox(width: 8),
                Text(
                  'Upload terminé',
                  style: TextStyle(
                    fontSize: 12,
                    color: context.successColor,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
          ] else ...[
            // Barre de progression
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Upload en cours...',
                      style: TextStyle(
                        fontSize: 12,
                        color: context.textSecondary,
                      ),
                    ),
                    Text(
                      '${(progress * 100).toInt()}%',
                      style: TextStyle(
                        fontSize: 12,
                        color: context.textSecondary,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                ClipRRect(
                  borderRadius: BorderRadius.circular(4),
                  child: LinearProgressIndicator(
                    value: progress,
                    backgroundColor: context.textMuted.withOpacity(0.2),
                    valueColor: AlwaysStoppedAnimation<Color>(context.primaryColor),
                    minHeight: 6,
                  ),
                ),
              ],
            ),
          ],
        ],
      ),
    ).animate().fadeIn(duration: 300.ms).slideY(begin: -0.2, end: 0);
  }

  Color _getBorderColor(BuildContext context) {
    if (hasError) {
      return context.errorColor.withOpacity(0.3);
    } else if (isCompleted) {
      return context.successColor.withOpacity(0.3);
    } else {
      return context.primaryColor.withOpacity(0.3);
    }
  }

  Color _getStatusColor(BuildContext context) {
    if (hasError) {
      return context.errorColor;
    } else if (isCompleted) {
      return context.successColor;
    } else {
      return context.primaryColor;
    }
  }

  IconData _getStatusIcon() {
    if (hasError) {
      return Icons.error_outline;
    } else if (isCompleted) {
      return Icons.check_circle_outline;
    } else {
      return Icons.upload_outlined;
    }
  }
}
