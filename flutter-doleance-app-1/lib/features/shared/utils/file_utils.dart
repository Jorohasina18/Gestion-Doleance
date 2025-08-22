import 'dart:io';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import '../../../core/services/file_service.dart';

class FileUtils {
  static final FileService _fileService = FileService();

  /// Afficher un sélecteur de fichiers en modal
  static Future<void> showFilePicker({
    required BuildContext context,
    required String title,
    required String subtitle,
    required List<FilePickerOption> options,
    required Function(File file, FileInfo info) onFileSelected,
  }) async {
    await showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => FilePickerWidget(
        title: title,
        subtitle: subtitle,
        options: options,
        onFileSelected: (file, info) {
          Navigator.of(context).pop();
          onFileSelected(file, info);
        },
        onCancel: () => Navigator.of(context).pop(),
      ),
    );
  }

  /// Options prédéfinies pour différents types de sélection
  static List<FilePickerOption> get imagePickerOptions => [
    FilePickerOption(
      title: 'Galerie',
      subtitle: 'Choisir depuis la galerie',
      icon: Icons.photo_library_outlined,
      color: Colors.blue,
      type: FilePickerType.imageGallery,
    ),
    FilePickerOption(
      title: 'Appareil photo',
      subtitle: 'Prendre une photo',
      icon: Icons.camera_alt_outlined,
      color: Colors.green,
      type: FilePickerType.imageCamera,
    ),
  ];

  static List<FilePickerOption> get documentPickerOptions => [
    FilePickerOption(
      title: 'Document',
      subtitle: 'PDF, DOC, DOCX, TXT',
      icon: Icons.description_outlined,
      color: Colors.orange,
      type: FilePickerType.document,
      allowedExtensions: FileService.supportedDocumentExtensions,
    ),
  ];

  static List<FilePickerOption> get audioPickerOptions => [
    FilePickerOption(
      title: 'Fichier audio',
      subtitle: 'MP3, WAV, AAC, M4A',
      icon: Icons.audiotrack_outlined,
      color: Colors.purple,
      type: FilePickerType.audio,
    ),
  ];

  static List<FilePickerOption> get allFilePickerOptions => [
    ...imagePickerOptions,
    ...documentPickerOptions,
    ...audioPickerOptions,
  ];

  /// Compresser une image si nécessaire
  static Future<File?> compressImageIfNeeded(
    File imageFile, {
    int maxWidth = 1920,
    int maxHeight = 1920,
    int quality = 85,
  }) async {
    try {
      final fileSize = await imageFile.length();
      
      // Si le fichier est déjà assez petit, le retourner tel quel
      if (fileSize <= FileService.maxImageSize) {
        return imageFile;
      }

      // Sinon, utiliser le service de fichiers pour le recompresser
      // (Cette fonctionnalité pourrait être ajoutée au FileService)
      return imageFile;
    } catch (e) {
      throw FileException('Erreur lors de la compression: $e');
    }
  }

  /// Valider un fichier avant upload
  static Future<bool> validateFile(File file, FileType expectedType) async {
    try {
      final fileInfo = await _fileService.getFileInfo(file);
      
      // Vérifier le type
      if (fileInfo.type != expectedType) {
        throw FileException('Type de fichier incorrect');
      }

      // Vérifier la taille selon le type
      int maxSize;
      switch (expectedType) {
        case FileType.image:
          maxSize = FileService.maxImageSize;
          break;
        case FileType.document:
          maxSize = FileService.maxDocumentSize;
          break;
        case FileType.audio:
          maxSize = FileService.maxAudioSize;
          break;
        case FileType.other:
          maxSize = FileService.maxDocumentSize;
          break;
      }

      if (fileInfo.size > maxSize) {
        throw FileException('Fichier trop volumineux (max ${_formatFileSize(maxSize)})');
      }

      return true;
    } catch (e) {
      throw FileException('Validation échouée: $e');
    }
  }

  /// Créer un aperçu de fichier
  static Widget buildFilePreview({
    File? file,
    String? networkUrl,
    FileInfo? fileInfo,
    VoidCallback? onRemove,
    VoidCallback? onTap,
    bool showRemoveButton = true,
    double? width,
    double? height,
  }) {
    return FilePreviewWidget(
      file: file,
      networkUrl: networkUrl,
      fileInfo: fileInfo,
      onRemove: onRemove,
      onTap: onTap,
      showRemoveButton: showRemoveButton,
      width: width,
      height: height,
    );
  }

  /// Afficher un indicateur de progression d'upload
  static Widget buildUploadProgress({
    required String fileName,
    required double progress,
    bool isCompleted = false,
    bool hasError = false,
    String? errorMessage,
    VoidCallback? onCancel,
    VoidCallback? onRetry,
  }) {
    return UploadProgressWidget(
      fileName: fileName,
      progress: progress,
      isCompleted: isCompleted,
      hasError: hasError,
      errorMessage: errorMessage,
      onCancel: onCancel,
      onRetry: onRetry,
    );
  }

  static String _formatFileSize(int bytes) {
    if (bytes < 1024) {
      return '$bytes B';
    } else if (bytes < 1024 * 1024) {
      return '${(bytes / 1024).toStringAsFixed(1)} KB';
    } else if (bytes < 1024 * 1024 * 1024) {
      return '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB';
    } else {
      return '${(bytes / (1024 * 1024 * 1024)).toStringAsFixed(1)} GB';
    }
  }
}

// Réexporter les classes nécessaires
export '../../../core/services/file_service.dart';
export '../widgets/file_picker_widget.dart';
export '../widgets/file_preview_widget.dart';
export '../widgets/upload_progress_widget.dart';
