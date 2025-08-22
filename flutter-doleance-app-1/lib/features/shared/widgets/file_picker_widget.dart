import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../../core/services/file_service.dart';
import '../../../core/theme/app_theme.dart';

class FilePickerWidget extends StatefulWidget {
  final String title;
  final String subtitle;
  final List<FilePickerOption> options;
  final Function(File file, FileInfo info) onFileSelected;
  final VoidCallback? onCancel;

  const FilePickerWidget({
    super.key,
    required this.title,
    required this.subtitle,
    required this.options,
    required this.onFileSelected,
    this.onCancel,
  });

  @override
  State<FilePickerWidget> createState() => _FilePickerWidgetState();
}

class _FilePickerWidgetState extends State<FilePickerWidget> {
  final FileService _fileService = FileService();
  bool _isLoading = false;

  Future<void> _handleOptionTap(FilePickerOption option) async {
    setState(() {
      _isLoading = true;
    });

    try {
      File? file;
      
      switch (option.type) {
        case FilePickerType.imageGallery:
          file = await _fileService.pickImageFromGallery();
          break;
        case FilePickerType.imageCamera:
          file = await _fileService.takePhoto();
          break;
        case FilePickerType.document:
          file = await _fileService.pickDocument(
            allowedExtensions: option.allowedExtensions,
          );
          break;
        case FilePickerType.audio:
          file = await _fileService.pickAudioFile();
          break;
      }

      if (file != null && mounted) {
        final fileInfo = await _fileService.getFileInfo(file);
        widget.onFileSelected(file, fileInfo);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(e.toString()),
            backgroundColor: context.errorColor,
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() {
          _isLoading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: context.surfaceColor,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(20)),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          // Handle
          Container(
            width: 40,
            height: 4,
            decoration: BoxDecoration(
              color: context.textMuted,
              borderRadius: BorderRadius.circular(2),
            ),
          ),
          
          const SizedBox(height: 20),
          
          // Titre
          Text(
            widget.title,
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: context.textPrimary,
            ),
          ),
          
          const SizedBox(height: 8),
          
          // Sous-titre
          Text(
            widget.subtitle,
            style: TextStyle(
              fontSize: 14,
              color: context.textSecondary,
            ),
            textAlign: TextAlign.center,
          ),
          
          const SizedBox(height: 24),
          
          // Options
          if (_isLoading) ...[
            const Padding(
              padding: EdgeInsets.all(40),
              child: CircularProgressIndicator(),
            ),
          ] else ...[
            ...widget.options.asMap().entries.map((entry) {
              final index = entry.key;
              final option = entry.value;
              
              return Padding(
                padding: EdgeInsets.only(
                  bottom: index == widget.options.length - 1 ? 0 : 12,
                ),
                child: _FilePickerOptionTile(
                  option: option,
                  onTap: () => _handleOptionTap(option),
                ).animate().fadeIn(
                  delay: Duration(milliseconds: 100 * index),
                  duration: 400.ms,
                ).slideX(begin: -0.3, end: 0),
              );
            }).toList(),
          ],
          
          const SizedBox(height: 16),
          
          // Bouton annuler
          if (widget.onCancel != null)
            TextButton(
              onPressed: widget.onCancel,
              child: Text(
                'Annuler',
                style: TextStyle(
                  color: context.textSecondary,
                  fontSize: 16,
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _FilePickerOptionTile extends StatelessWidget {
  final FilePickerOption option;
  final VoidCallback onTap;

  const _FilePickerOptionTile({
    required this.option,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: context.backgroundColor,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: option.color.withOpacity(0.2),
            width: 1,
          ),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: option.color.withOpacity(0.1),
                borderRadius: BorderRadius.circular(10),
              ),
              child: Icon(
                option.icon,
                color: option.color,
                size: 24,
              ),
            ),
            
            const SizedBox(width: 16),
            
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    option.title,
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                      color: context.textPrimary,
                    ),
                  ),
                  if (option.subtitle != null) ...[
                    const SizedBox(height: 4),
                    Text(
                      option.subtitle!,
                      style: TextStyle(
                        fontSize: 12,
                        color: context.textSecondary,
                      ),
                    ),
                  ],
                ],
              ),
            ),
            
            Icon(
              Icons.arrow_forward_ios,
              color: context.textMuted,
              size: 16,
            ),
          ],
        ),
      ),
    );
  }
}

// Classes de données
class FilePickerOption {
  final String title;
  final String? subtitle;
  final IconData icon;
  final Color color;
  final FilePickerType type;
  final List<String>? allowedExtensions;

  FilePickerOption({
    required this.title,
    this.subtitle,
    required this.icon,
    required this.color,
    required this.type,
    this.allowedExtensions,
  });
}

enum FilePickerType {
  imageGallery,
  imageCamera,
  document,
  audio,
}
