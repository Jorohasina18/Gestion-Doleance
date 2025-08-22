import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:flutter_sound/flutter_sound.dart';
import '../../../core/models/message_model.dart';
import '../../../core/theme/app_theme.dart';

class MessageBubble extends StatefulWidget {
  final Message message;
  final bool isMe;

  const MessageBubble({
    super.key,
    required this.message,
    required this.isMe,
  });

  @override
  State<MessageBubble> createState() => _MessageBubbleState();
}

class _MessageBubbleState extends State<MessageBubble> {
  FlutterSoundPlayer? _player;
  bool _isPlaying = false;
  Duration _duration = Duration.zero;
  Duration _position = Duration.zero;

  @override
  void initState() {
    super.initState();
    if (widget.message.hasAudio) {
      _initializePlayer();
    }
  }

  @override
  void dispose() {
    _player?.closePlayer();
    super.dispose();
  }

  Future<void> _initializePlayer() async {
    _player = FlutterSoundPlayer();
    await _player!.openPlayer();
  }

  Future<void> _playPauseAudio() async {
    if (_player == null || widget.message.audioUrl == null) return;

    try {
      if (_isPlaying) {
        await _player!.pausePlayer();
        setState(() {
          _isPlaying = false;
        });
      } else {
        await _player!.startPlayer(
          fromURI: widget.message.audioUrl!,
          whenFinished: () {
            setState(() {
              _isPlaying = false;
              _position = Duration.zero;
            });
          },
        );
        setState(() {
          _isPlaying = true;
        });
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Erreur lors de la lecture audio: $e'),
            backgroundColor: context.errorColor,
          ),
        );
      }
    }
  }

  Future<void> _openDocument() async {
    if (widget.message.documentUrl == null) return;

    try {
      final url = widget.message.documentUrl!;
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

  void _showImageFullScreen() {
    if (widget.message.imageUrl == null) return;

    showDialog(
      context: context,
      builder: (context) => Dialog(
        backgroundColor: Colors.transparent,
        child: Stack(
          children: [
            Center(
              child: InteractiveViewer(
                child: CachedNetworkImage(
                  imageUrl: widget.message.imageUrl!,
                  fit: BoxFit.contain,
                  placeholder: (context, url) => const CircularProgressIndicator(),
                  errorWidget: (context, url, error) => Icon(
                    Icons.error,
                    color: context.errorColor,
                  ),
                ),
              ),
            ),
            Positioned(
              top: 40,
              right: 20,
              child: IconButton(
                onPressed: () => Navigator.of(context).pop(),
                icon: Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: Colors.black54,
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(
                    Icons.close,
                    color: Colors.white,
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Align(
      alignment: widget.isMe ? Alignment.centerRight : Alignment.centerLeft,
      child: Container(
        constraints: BoxConstraints(
          maxWidth: MediaQuery.of(context).size.width * 0.75,
        ),
        margin: EdgeInsets.only(
          left: widget.isMe ? 50 : 0,
          right: widget.isMe ? 0 : 50,
        ),
        child: Column(
          crossAxisAlignment: widget.isMe 
              ? CrossAxisAlignment.end 
              : CrossAxisAlignment.start,
          children: [
            // Nom de l'expéditeur (si ce n'est pas moi)
            if (!widget.isMe) ...[
              Padding(
                padding: const EdgeInsets.only(left: 12, bottom: 4),
                child: Text(
                  widget.message.senderName,
                  style: TextStyle(
                    fontSize: 12,
                    color: context.textMuted,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ),
            ],
            
            // Bulle de message
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: widget.isMe 
                    ? context.primaryColor 
                    : context.surfaceColor,
                borderRadius: BorderRadius.only(
                  topLeft: const Radius.circular(16),
                  topRight: const Radius.circular(16),
                  bottomLeft: Radius.circular(widget.isMe ? 16 : 4),
                  bottomRight: Radius.circular(widget.isMe ? 4 : 16),
                ),
                boxShadow: [
                  BoxShadow(
                    color: (widget.isMe ? context.primaryColor : context.surfaceColor)
                        .withOpacity(0.3),
                    blurRadius: 4,
                    offset: const Offset(0, 2),
                  ),
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Contenu texte
                  if (widget.message.hasContent) ...[
                    Text(
                      widget.message.content!,
                      style: TextStyle(
                        fontSize: 14,
                        color: widget.isMe 
                            ? Colors.white 
                            : context.textPrimary,
                        height: 1.4,
                      ),
                    ),
                    if (widget.message.hasMedia) const SizedBox(height: 8),
                  ],
                  
                  // Image
                  if (widget.message.hasImage) ...[
                    GestureDetector(
                      onTap: _showImageFullScreen,
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(8),
                        child: CachedNetworkImage(
                          imageUrl: widget.message.imageUrl!,
                          width: 200,
                          height: 150,
                          fit: BoxFit.cover,
                          placeholder: (context, url) => Container(
                            width: 200,
                            height: 150,
                            color: context.surfaceColor,
                            child: const Center(
                              child: CircularProgressIndicator(),
                            ),
                          ),
                          errorWidget: (context, url, error) => Container(
                            width: 200,
                            height: 150,
                            color: context.surfaceColor,
                            child: Icon(
                              Icons.error,
                              color: context.errorColor,
                            ),
                          ),
                        ),
                      ),
                    ),
                    if (widget.message.hasContent || widget.message.hasDocument || widget.message.hasAudio) 
                      const SizedBox(height: 8),
                  ],
                  
                  // Document
                  if (widget.message.hasDocument) ...[
                    GestureDetector(
                      onTap: _openDocument,
                      child: Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: widget.isMe 
                              ? Colors.white.withOpacity(0.2)
                              : context.accentColor.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              Icons.attach_file,
                              size: 16,
                              color: widget.isMe 
                                  ? Colors.white 
                                  : context.accentColor,
                            ),
                            const SizedBox(width: 8),
                            Text(
                              'Document joint',
                              style: TextStyle(
                                fontSize: 12,
                                color: widget.isMe 
                                    ? Colors.white 
                                    : context.accentColor,
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                            const SizedBox(width: 4),
                            Icon(
                              Icons.open_in_new,
                              size: 12,
                              color: widget.isMe 
                                  ? Colors.white 
                                  : context.accentColor,
                            ),
                          ],
                        ),
                      ),
                    ),
                    if (widget.message.hasAudio) const SizedBox(height: 8),
                  ],
                  
                  // Audio
                  if (widget.message.hasAudio) ...[
                    Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: widget.isMe 
                            ? Colors.white.withOpacity(0.2)
                            : context.successColor.withOpacity(0.1),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          GestureDetector(
                            onTap: _playPauseAudio,
                            child: Container(
                              padding: const EdgeInsets.all(4),
                              decoration: BoxDecoration(
                                color: widget.isMe 
                                    ? Colors.white.withOpacity(0.3)
                                    : context.successColor.withOpacity(0.2),
                                shape: BoxShape.circle,
                              ),
                              child: Icon(
                                _isPlaying ? Icons.pause : Icons.play_arrow,
                                size: 16,
                                color: widget.isMe 
                                    ? Colors.white 
                                    : context.successColor,
                              ),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Text(
                            'Message vocal',
                            style: TextStyle(
                              fontSize: 12,
                              color: widget.isMe 
                                  ? Colors.white 
                                  : context.successColor,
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
            
            // Heure
            Padding(
              padding: const EdgeInsets.only(top: 4),
              child: Text(
                DateFormat('HH:mm').format(widget.message.timestamp),
                style: TextStyle(
                  fontSize: 10,
                  color: context.textMuted,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
