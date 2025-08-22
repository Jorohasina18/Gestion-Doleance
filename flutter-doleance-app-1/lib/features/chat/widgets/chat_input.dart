import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../../core/theme/app_theme.dart';

class ChatInput extends StatefulWidget {
  final TextEditingController controller;
  final VoidCallback onSendText;
  final VoidCallback onSendImage;
  final VoidCallback onSendDocument;
  final VoidCallback onStartRecording;

  const ChatInput({
    super.key,
    required this.controller,
    required this.onSendText,
    required this.onSendImage,
    required this.onSendDocument,
    required this.onStartRecording,
  });

  @override
  State<ChatInput> createState() => _ChatInputState();
}

class _ChatInputState extends State<ChatInput> {
  bool _showAttachmentOptions = false;

  void _toggleAttachmentOptions() {
    setState(() {
      _showAttachmentOptions = !_showAttachmentOptions;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: context.surfaceColor.withOpacity(0.8),
        border: Border(
          top: BorderSide(
            color: context.primaryColor.withOpacity(0.1),
            width: 1,
          ),
        ),
      ),
      child: Column(
        children: [
          // Options de pièces jointes
          if (_showAttachmentOptions) ...[
            Container(
              padding: const EdgeInsets.all(16),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _AttachmentOption(
                    icon: Icons.photo_outlined,
                    label: 'Photo',
                    color: context.accentColor,
                    onTap: () {
                      widget.onSendImage();
                      _toggleAttachmentOptions();
                    },
                  ),
                  _AttachmentOption(
                    icon: Icons.attach_file_outlined,
                    label: 'Document',
                    color: context.warningColor,
                    onTap: () {
                      widget.onSendDocument();
                      _toggleAttachmentOptions();
                    },
                  ),
                  _AttachmentOption(
                    icon: Icons.mic_outlined,
                    label: 'Audio',
                    color: context.successColor,
                    onTap: () {
                      widget.onStartRecording();
                      _toggleAttachmentOptions();
                    },
                  ),
                ],
              ),
            ).animate().fadeIn(duration: 300.ms).slideY(begin: -0.3, end: 0),
          ],
          
          // Zone de saisie principale
          Container(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                // Bouton pièces jointes
                GestureDetector(
                  onTap: _toggleAttachmentOptions,
                  child: Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: _showAttachmentOptions 
                          ? context.primaryColor.withOpacity(0.1)
                          : Colors.transparent,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Icon(
                      _showAttachmentOptions ? Icons.close : Icons.add,
                      color: context.primaryColor,
                      size: 24,
                    ),
                  ),
                ),
                
                const SizedBox(width: 12),
                
                // Champ de texte
                Expanded(
                  child: Container(
                    decoration: BoxDecoration(
                      color: context.backgroundColor,
                      borderRadius: BorderRadius.circular(24),
                      border: Border.all(
                        color: context.primaryColor.withOpacity(0.2),
                        width: 1,
                      ),
                    ),
                    child: TextField(
                      controller: widget.controller,
                      maxLines: null,
                      textCapitalization: TextCapitalization.sentences,
                      style: TextStyle(
                        color: context.textPrimary,
                        fontSize: 16,
                      ),
                      decoration: InputDecoration(
                        hintText: 'Tapez votre message...',
                        hintStyle: TextStyle(
                          color: context.textMuted,
                          fontSize: 16,
                        ),
                        border: InputBorder.none,
                        contentPadding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 12,
                        ),
                      ),
                      onSubmitted: (_) => widget.onSendText(),
                    ),
                  ),
                ),
                
                const SizedBox(width: 12),
                
                // Bouton d'envoi
                GestureDetector(
                  onTap: widget.onSendText,
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        colors: [context.primaryColor, context.secondaryColor],
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                      ),
                      borderRadius: BorderRadius.circular(24),
                      boxShadow: [
                        BoxShadow(
                          color: context.primaryColor.withOpacity(0.3),
                          blurRadius: 4,
                          offset: const Offset(0, 2),
                        ),
                      ],
                    ),
                    child: const Icon(
                      Icons.send,
                      color: Colors.white,
                      size: 20,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _AttachmentOption extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color color;
  final VoidCallback onTap;

  const _AttachmentOption({
    required this.icon,
    required this.label,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: color.withOpacity(0.1),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(
              icon,
              color: color,
              size: 24,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            label,
            style: TextStyle(
              fontSize: 12,
              color: context.textSecondary,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }
}
