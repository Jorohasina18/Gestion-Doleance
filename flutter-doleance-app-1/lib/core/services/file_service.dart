import 'dart:io';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:file_picker/file_picker.dart';
import 'package:path_provider/path_provider.dart';
import 'package:permission_handler/permission_handler.dart';

class FileService {
  static final FileService _instance = FileService._internal();
  factory FileService() => _instance;
  FileService._internal();

  final ImagePicker _imagePicker = ImagePicker();

  // Types de fichiers supportés
  static const List<String> supportedImageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
  static const List<String> supportedDocumentExtensions = ['pdf', 'doc', 'docx', 'txt', 'rtf'];
  static const List<String> supportedAudioExtensions = ['mp3', 'wav', 'aac', 'm4a', 'ogg', 'webm'];

  // Tailles maximales (en bytes)
  static const int maxImageSize = 10 * 1024 * 1024; // 10MB
  static const int maxDocumentSize = 20 * 1024 * 1024; // 20MB
  static const int maxAudioSize = 50 * 1024 * 1024; // 50MB

  /// Sélectionner une image depuis la galerie
  Future<File?> pickImageFromGallery({
    int maxWidth = 1920,
    int maxHeight = 1920,
    int imageQuality = 85,
  }) async {
    try {
      final XFile? image = await _imagePicker.pickImage(
        source: ImageSource.gallery,
        maxWidth: maxWidth.toDouble(),
        maxHeight: maxHeight.toDouble(),
        imageQuality: imageQuality,
      );

      if (image != null) {
        final file = File(image.path);
        
        // Vérifier la taille du fichier
        final fileSize = await file.length();
        if (fileSize > maxImageSize) {
          throw FileException('L\'image est trop volumineuse (max ${_formatFileSize(maxImageSize)})');
        }

        return file;
      }
    } catch (e) {
      throw FileException('Erreur lors de la sélection de l\'image: $e');
    }
    return null;
  }

  /// Prendre une photo avec la caméra
  Future<File?> takePhoto({
    int maxWidth = 1920,
    int maxHeight = 1920,
    int imageQuality = 85,
  }) async {
    try {
      // Vérifier les permissions
      final cameraStatus = await Permission.camera.request();
      if (cameraStatus != PermissionStatus.granted) {
        throw FileException('Permission caméra requise');
      }

      final XFile? image = await _imagePicker.pickImage(
        source: ImageSource.camera,
        maxWidth: maxWidth.toDouble(),
        maxHeight: maxHeight.toDouble(),
        imageQuality: imageQuality,
      );

      if (image != null) {
        final file = File(image.path);
        
        // Vérifier la taille du fichier
        final fileSize = await file.length();
        if (fileSize > maxImageSize) {
          throw FileException('L\'image est trop volumineuse (max ${_formatFileSize(maxImageSize)})');
        }

        return file;
      }
    } catch (e) {
      throw FileException('Erreur lors de la prise de photo: $e');
    }
    return null;
  }

  /// Sélectionner un document
  Future<File?> pickDocument({
    List<String>? allowedExtensions,
  }) async {
    try {
      FilePickerResult? result = await FilePicker.platform.pickFiles(
        type: FileType.custom,
        allowedExtensions: allowedExtensions ?? supportedDocumentExtensions,
        allowMultiple: false,
      );

      if (result != null && result.files.single.path != null) {
        final file = File(result.files.single.path!);
        
        // Vérifier la taille du fichier
        final fileSize = await file.length();
        if (fileSize > maxDocumentSize) {
          throw FileException('Le document est trop volumineux (max ${_formatFileSize(maxDocumentSize)})');
        }

        // Vérifier l'extension
        final extension = _getFileExtension(file.path).toLowerCase();
        final allowedExts = allowedExtensions ?? supportedDocumentExtensions;
        if (!allowedExts.contains(extension)) {
          throw FileException('Type de fichier non supporté: .$extension');
        }

        return file;
      }
    } catch (e) {
      throw FileException('Erreur lors de la sélection du document: $e');
    }
    return null;
  }

  /// Sélectionner un fichier audio
  Future<File?> pickAudioFile() async {
    try {
      FilePickerResult? result = await FilePicker.platform.pickFiles(
        type: FileType.custom,
        allowedExtensions: supportedAudioExtensions,
        allowMultiple: false,
      );

      if (result != null && result.files.single.path != null) {
        final file = File(result.files.single.path!);
        
        // Vérifier la taille du fichier
        final fileSize = await file.length();
        if (fileSize > maxAudioSize) {
          throw FileException('Le fichier audio est trop volumineux (max ${_formatFileSize(maxAudioSize)})');
        }

        return file;
      }
    } catch (e) {
      throw FileException('Erreur lors de la sélection du fichier audio: $e');
    }
    return null;
  }

  /// Créer un fichier temporaire pour l'enregistrement audio
  Future<String> createTempAudioFile() async {
    try {
      final directory = await getTemporaryDirectory();
      final fileName = 'audio_${DateTime.now().millisecondsSinceEpoch}.wav';
      return '${directory.path}/$fileName';
    } catch (e) {
      throw FileException('Erreur lors de la création du fichier temporaire: $e');
    }
  }

  /// Sauvegarder des données dans un fichier
  Future<File> saveDataToFile(Uint8List data, String fileName) async {
    try {
      final directory = await getApplicationDocumentsDirectory();
      final file = File('${directory.path}/$fileName');
      await file.writeAsBytes(data);
      return file;
    } catch (e) {
      throw FileException('Erreur lors de la sauvegarde: $e');
    }
  }

  /// Supprimer un fichier
  Future<bool> deleteFile(String filePath) async {
    try {
      final file = File(filePath);
      if (await file.exists()) {
        await file.delete();
        return true;
      }
      return false;
    } catch (e) {
      throw FileException('Erreur lors de la suppression: $e');
    }
  }

  /// Obtenir les informations d'un fichier
  Future<FileInfo> getFileInfo(File file) async {
    try {
      final stat = await file.stat();
      final fileName = _getFileName(file.path);
      final extension = _getFileExtension(file.path);
      final size = stat.size;
      final lastModified = stat.modified;

      return FileInfo(
        name: fileName,
        extension: extension,
        size: size,
        sizeFormatted: _formatFileSize(size),
        lastModified: lastModified,
        path: file.path,
        type: _getFileType(extension),
      );
    } catch (e) {
      throw FileException('Erreur lors de la lecture des informations: $e');
    }
  }

  /// Vérifier si un fichier est une image
  bool isImageFile(String filePath) {
    final extension = _getFileExtension(filePath).toLowerCase();
    return supportedImageExtensions.contains(extension);
  }

  /// Vérifier si un fichier est un document
  bool isDocumentFile(String filePath) {
    final extension = _getFileExtension(filePath).toLowerCase();
    return supportedDocumentExtensions.contains(extension);
  }

  /// Vérifier si un fichier est un audio
  bool isAudioFile(String filePath) {
    final extension = _getFileExtension(filePath).toLowerCase();
    return supportedAudioExtensions.contains(extension);
  }

  /// Obtenir l'icône appropriée pour un type de fichier
  IconData getFileIcon(String filePath) {
    final extension = _getFileExtension(filePath).toLowerCase();
    
    if (supportedImageExtensions.contains(extension)) {
      return Icons.image;
    } else if (supportedAudioExtensions.contains(extension)) {
      return Icons.audiotrack;
    } else if (extension == 'pdf') {
      return Icons.picture_as_pdf;
    } else if (['doc', 'docx'].contains(extension)) {
      return Icons.description;
    } else if (extension == 'txt') {
      return Icons.text_snippet;
    } else {
      return Icons.insert_drive_file;
    }
  }

  /// Obtenir la couleur appropriée pour un type de fichier
  Color getFileColor(String filePath) {
    final extension = _getFileExtension(filePath).toLowerCase();
    
    if (supportedImageExtensions.contains(extension)) {
      return Colors.blue;
    } else if (supportedAudioExtensions.contains(extension)) {
      return Colors.green;
    } else if (extension == 'pdf') {
      return Colors.red;
    } else if (['doc', 'docx'].contains(extension)) {
      return Colors.indigo;
    } else if (extension == 'txt') {
      return Colors.grey;
    } else {
      return Colors.orange;
    }
  }

  // Méthodes utilitaires privées
  String _getFileName(String filePath) {
    return filePath.split('/').last;
  }

  String _getFileExtension(String filePath) {
    final fileName = _getFileName(filePath);
    final lastDotIndex = fileName.lastIndexOf('.');
    if (lastDotIndex != -1 && lastDotIndex < fileName.length - 1) {
      return fileName.substring(lastDotIndex + 1);
    }
    return '';
  }

  FileType _getFileType(String extension) {
    extension = extension.toLowerCase();
    
    if (supportedImageExtensions.contains(extension)) {
      return FileType.image;
    } else if (supportedAudioExtensions.contains(extension)) {
      return FileType.audio;
    } else if (supportedDocumentExtensions.contains(extension)) {
      return FileType.document;
    } else {
      return FileType.other;
    }
  }

  String _formatFileSize(int bytes) {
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

// Classes de données
class FileInfo {
  final String name;
  final String extension;
  final int size;
  final String sizeFormatted;
  final DateTime lastModified;
  final String path;
  final FileType type;

  FileInfo({
    required this.name,
    required this.extension,
    required this.size,
    required this.sizeFormatted,
    required this.lastModified,
    required this.path,
    required this.type,
  });
}

enum FileType {
  image,
  document,
  audio,
  other,
}

class FileException implements Exception {
  final String message;
  FileException(this.message);

  @override
  String toString() => message;
}
