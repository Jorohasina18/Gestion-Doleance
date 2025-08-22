import 'dart:io';
import 'package:path/path.dart' as path;

class FileUtils {
  // Tailles maximales en bytes
  static const int maxImageSize = 5 * 1024 * 1024; // 5MB
  static const int maxDocumentSize = 10 * 1024 * 1024; // 10MB

  // Extensions autorisées
  static const List<String> allowedImageExtensions = [
    '.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'
  ];
  
  static const List<String> allowedDocumentExtensions = [
    '.pdf', '.doc', '.docx', '.txt', '.rtf'
  ];

  // Vérifier si le fichier est une image
  static bool isImage(String filePath) {
    final extension = path.extension(filePath).toLowerCase();
    return allowedImageExtensions.contains(extension);
  }

  // Vérifier si le fichier est un document
  static bool isDocument(String filePath) {
    final extension = path.extension(filePath).toLowerCase();
    return allowedDocumentExtensions.contains(extension);
  }

  // Valider la taille du fichier
  static bool isValidSize(File file) {
    final size = file.lengthSync();
    if (isImage(file.path)) {
      return size <= maxImageSize;
    } else if (isDocument(file.path)) {
      return size <= maxDocumentSize;
    }
    return false;
  }

  // Obtenir l'icône selon le type de fichier
  static String getFileIcon(String filePath) {
    final extension = path.extension(filePath).toLowerCase();
    
    switch (extension) {
      case '.pdf':
        return '📄';
      case '.doc':
      case '.docx':
        return '📝';
      case '.txt':
        return '📃';
      case '.jpg':
      case '.jpeg':
      case '.png':
      case '.gif':
      case '.bmp':
      case '.webp':
        return '🖼️';
      default:
        return '📎';
    }
  }

  // Formater la taille du fichier
  static String formatFileSize(int bytes) {
    if (bytes < 1024) {
      return '$bytes B';
    } else if (bytes < 1024 * 1024) {
      return '${(bytes / 1024).toStringAsFixed(1)} KB';
    } else {
      return '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB';
    }
  }

  // Obtenir le nom du fichier sans le chemin
  static String getFileName(String filePath) {
    return path.basename(filePath);
  }

  // Valider le fichier (taille et extension)
  static Map<String, dynamic> validateFile(File file) {
    final fileName = getFileName(file.path);
    final size = file.lengthSync();
    
    // Vérifier l'extension
    if (!isImage(file.path) && !isDocument(file.path)) {
      return {
        'isValid': false,
        'error': 'Type de fichier non supporté: $fileName'
      };
    }

    // Vérifier la taille
    if (!isValidSize(file)) {
      final maxSize = isImage(file.path) ? 'MB' : '10MB';
      return {
        'isValid': false,
        'error': 'Fichier trop volumineux: $fileName (max: $maxSize)'
      };
    }

    return {
      'isValid': true,
      'fileName': fileName,
      'size': formatFileSize(size),
      'type': isImage(file.path) ? 'image' : 'document'
    };
  }
}
