import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:cached_network_image/cached_network_image.dart';
import '../../../core/services/file_service.dart';
import '../../../core/theme/app_theme.dart';

class FilePreviewWidget extends StatelessWidget {
  final File? file;
  final String? networkUrl;
  final FileInfo? fileInfo;
  final VoidCallback? onRemove;
  final VoidCallback? onTap;
  final bool showRemoveButton;
  final double? width;
  final double? height;

  const FilePreviewWidget({
    super.key,
    this.file,
    this.networkUrl,
    this.fileInfo,
    this.onRemove,
    this.onTap,
    this.showRemoveButton = true,
    this.width,
    this.height,
  });

  @override
  Widget build(BuildContext context) {
    final FileService fileService = FileService();
    
    // Déterminer le type de fichier
    String? filePath;
    if (file != null) {
      filePath = file!.path;
    } else if (networkUrl != null) {
      filePath = networkUrl!;
    }

    if (filePath == null) {
      return const SizedBox.shrink();
    }

    final isImage = fileService.isImageFile(filePath);
    final isDocument = fileService.isDocumentFile(filePath);
    final isAudio = fileService.isAudioFile(filePath);

    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: width,
        height: height,
        decoration: BoxDecoration(
          color: context.surfaceColor,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: context.primaryColor.withOpacity(0.2),
            width: 1,
          ),
        ),
        child: Stack(
          children: [
            // Contenu du fichier
            Positioned.fill(
              child: ClipRRect(
                borderRadius: BorderRadius.circular(11),
                child: _buildFileContent(context, filePath, isImage, isDocument, isAudio, fileService),
              ),
            ),
            
            // Bouton de suppression
            if (showRemoveButton && onRemove != null)
              Positioned(
                top: 8,
                right: 8,
                child: GestureDetector(
                  onTap: onRemove,
                  child: Container(
                    padding: const EdgeInsets.all(4),
                    decoration: BoxDecoration(
                      color: context.errorColor,
                      shape: BoxShape.circle,
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withOpacity(0.2),
                          blurRadius: 4,
                          offset: const Offset(0, 2),
                        ),
                      ],
                    ),
                    child: const Icon(
                      Icons.close,
                      color: Colors.white,
                      size: 16,
                    ),
                  ),
                ),
              ).animate().scale(delay: 200.ms, duration: 300.ms),
          ],
        ),
      ),
    );
  }

  Widget _buildFileContent(
    BuildContext context,
    String filePath,
    bool isImage,
    bool isDocument,
    bool isAudio,
    FileService fileService,
  ) {
    if (isImage) {
      return _buildImagePreview(context, filePath);
    } else if (isDocument || isAudio) {
      return _buildFileInfoPreview(context, filePath, fileService);
    } else {
      return _buildGenericFilePreview(context, filePath, fileService);
    }
  }

  Widget _buildImagePreview(BuildContext context, String filePath) {
    if (file != null) {
      // Image locale
      return Image.file(
        file!,
        fit: BoxFit.cover,
        errorBuilder: (context, error, stackTrace) {
          return _buildErrorWidget(context);
        },
      );
    } else if (networkUrl != null) {
      // Image réseau
      return CachedNetworkImage(
        imageUrl: networkUrl!,
        fit: BoxFit.cover,
        placeholder: (context, url) => Container(
          color: context.surfaceColor,
          child: Center(
            child: CircularProgressIndicator(
              strokeWidth: 2,
              valueColor: AlwaysStoppedAnimation<Color>(context.primaryColor),
            ),
          ),
        ),
        errorWidget: (context, url, error) => _buildErrorWidget(context),
      );
    }
    
    return _buildErrorWidget(context);
  }

  Widget _buildFileInfoPreview(BuildContext context, String filePath, FileService fileService) {
    final icon = fileService.getFileIcon(filePath);
    final color = fileService.getFileColor(filePath);
    final fileName = filePath.split('/').last;

    return Container(
      padding: const EdgeInsets.all(16),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            icon,
            size: 48,
            color: color,
          ),
          const SizedBox(height: 12),
          Text(
            fileName,
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: context.textPrimary,
            ),
            textAlign: TextAlign.center,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
          ),
          if (fileInfo != null) ...[
            const SizedBox(height: 4),
            Text(
              fileInfo!.sizeFormatted,
              style: TextStyle(
                fontSize: 10,
                color: context.textSecondary,
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildGenericFilePreview(BuildContext context, String filePath, FileService fileService) {
    final icon = fileService.getFileIcon(filePath);
    final color = fileService.getFileColor(filePath);
    final fileName = filePath.split('/').last;

    return Container(
      padding: const EdgeInsets.all(16),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            icon,
            size: 32,
            color: color,
          ),
          const SizedBox(height: 8),
          Text(
            fileName,
            style: TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.w500,
              color: context.textPrimary,
            ),
            textAlign: TextAlign.center,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }

  Widget _buildErrorWidget(BuildContext context) {
    return Container(
      color: context.errorColor.withOpacity(0.1),
      child: Center(
        child: Icon(
          Icons.error_outline,
          color: context.errorColor,
          size: 32,
        ),
      ),
    );
  }
}
