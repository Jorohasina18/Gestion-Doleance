import 'dart:io';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:image_picker/image_picker.dart';
import 'package:file_picker/file_picker.dart';
import 'package:flutter_sound/flutter_sound.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:path_provider/path_provider.dart';
import '../../../core/providers/auth_provider.dart';
import '../../../core/providers/message_provider.dart';
import '../../../core/providers/doleance_provider.dart';
import '../../../core/theme/app_theme.dart';
import '../widgets/message_bubble.dart';
import '../widgets/chat_input.dart';

class ChatScreen extends StatefulWidget {
  final int doleanceId;
  final String title;

  const ChatScreen({
    super.key,
    required this.doleanceId,
    required this.title,
  });

  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  final TextEditingController _messageController = TextEditingController();
  final ScrollController _scrollController = ScrollController();
  final ImagePicker _imagePicker = ImagePicker();
  
  FlutterSoundRecorder? _recorder;
  bool _isRecording = false;
  String? _recordingPath;
  
  int? _receiverId;
  bool _isInitialized = false;

  @override
  void initState() {
    super.initState();
    _initializeChat();
    _initializeRecorder();
  }

  @override
  void dispose() {
    _messageController.dispose();
    _scrollController.dispose();
    _recorder?.closeRecorder();
    super.dispose();
  }

  Future<void> _initializeChat() async {
    final messageProvider = Provider.of<MessageProvider>(context, listen: false);
    final doleanceProvider = Provider.of<DoleanceProvider>(context, listen: false);
    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    
    // Trouver la doléance pour déterminer le destinataire
    final doleance = doleanceProvider.doleances
        .where((d) => d.id == widget.doleanceId)
        .firstOrNull;
    
    if (doleance != null && authProvider.user != null) {
      final currentUser = authProvider.user!;
      
      // Déterminer le destinataire selon le rôle de l'utilisateur
      if (currentUser.isCitoyen) {
        _receiverId = doleance.traiteParId; // Agent assigné
      } else if (currentUser.isAgent || currentUser.isAdmin) {
        _receiverId = doleance.citoyenId; // Citoyen
      }
      
      setState(() {
        _isInitialized = true;
      });
      
      // Charger la conversation
      await messageProvider.loadConversation(widget.doleanceId);
      _scrollToBottom();
    }
  }

  Future<void> _initializeRecorder() async {
    _recorder = FlutterSoundRecorder();
    await _recorder!.openRecorder();
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent,
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeOut,
        );
      }
    });
  }

  Future<void> _sendTextMessage() async {
    final content = _messageController.text.trim();
    if (content.isEmpty || _receiverId == null) return;

    _messageController.clear();
    
    final messageProvider = Provider.of<MessageProvider>(context, listen: false);
    final success = await messageProvider.sendMessage(
      doleanceId: widget.doleanceId,
      receiverId: _receiverId!,
      content: content,
    );

    if (success) {
      _scrollToBottom();
    } else if (mounted && messageProvider.error != null) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(messageProvider.error!),
          backgroundColor: context.errorColor,
        ),
      );
    }
  }

  Future<void> _sendImageMessage() async {
    if (_receiverId == null) return;

    try {
      final XFile? image = await _imagePicker.pickImage(
        source: ImageSource.gallery,
        maxWidth: 1920,
        maxHeight: 1920,
        imageQuality: 85,
      );

      if (image != null) {
        final messageProvider = Provider.of<MessageProvider>(context, listen: false);
        final success = await messageProvider.sendMessage(
          doleanceId: widget.doleanceId,
          receiverId: _receiverId!,
          image: File(image.path),
        );

        if (success) {
          _scrollToBottom();
        } else if (mounted && messageProvider.error != null) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text(messageProvider.error!),
              backgroundColor: context.errorColor,
            ),
          );
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Erreur lors de la sélection de l\'image: $e'),
            backgroundColor: context.errorColor,
          ),
        );
      }
    }
  }

  Future<void> _sendDocumentMessage() async {
    if (_receiverId == null) return;

    try {
      FilePickerResult? result = await FilePicker.platform.pickFiles(
        type: FileType.custom,
        allowedExtensions: ['pdf', 'doc', 'docx', 'txt'],
        allowMultiple: false,
      );

      if (result != null && result.files.single.path != null) {
        final messageProvider = Provider.of<MessageProvider>(context, listen: false);
        final success = await messageProvider.sendMessage(
          doleanceId: widget.doleanceId,
          receiverId: _receiverId!,
          document: File(result.files.single.path!),
        );

        if (success) {
          _scrollToBottom();
        } else if (mounted && messageProvider.error != null) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text(messageProvider.error!),
              backgroundColor: context.errorColor,
            ),
          );
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Erreur lors de la sélection du document: $e'),
            backgroundColor: context.errorColor,
          ),
        );
      }
    }
  }

  Future<void> _startRecording() async {
    try {
      final status = await Permission.microphone.request();
      if (status != PermissionStatus.granted) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: const Text('Permission microphone requise'),
              backgroundColor: context.errorColor,
            ),
          );
        }
        return;
      }

      final directory = await getTemporaryDirectory();
      _recordingPath = '${directory.path}/audio_${DateTime.now().millisecondsSinceEpoch}.wav';

      await _recorder!.startRecorder(
        toFile: _recordingPath,
        codec: Codec.pcm16WAV,
      );

      setState(() {
        _isRecording = true;
      });
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Erreur lors du démarrage de l\'enregistrement: $e'),
            backgroundColor: context.errorColor,
          ),
        );
      }
    }
  }

  Future<void> _stopRecording() async {
    if (!_isRecording || _recordingPath == null || _receiverId == null) return;

    try {
      await _recorder!.stopRecorder();
      
      setState(() {
        _isRecording = false;
      });

      final messageProvider = Provider.of<MessageProvider>(context, listen: false);
      final success = await messageProvider.sendMessage(
        doleanceId: widget.doleanceId,
        receiverId: _receiverId!,
        audio: File(_recordingPath!),
      );

      if (success) {
        _scrollToBottom();
      } else if (mounted && messageProvider.error != null) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(messageProvider.error!),
            backgroundColor: context.errorColor,
          ),
        );
      }
    } catch (e) {
      setState(() {
        _isRecording = false;
      });
      
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Erreur lors de l\'arrêt de l\'enregistrement: $e'),
            backgroundColor: context.errorColor,
          ),
        );
      }
    }
  }

  void _cancelRecording() async {
    if (_isRecording) {
      await _recorder!.stopRecorder();
      setState(() {
        _isRecording = false;
      });
      
      // Supprimer le fichier temporaire
      if (_recordingPath != null) {
        final file = File(_recordingPath!);
        if (await file.exists()) {
          await file.delete();
        }
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final authProvider = Provider.of<AuthProvider>(context);
    final currentUser = authProvider.user;

    if (!_isInitialized || currentUser == null) {
      return Scaffold(
        backgroundColor: context.backgroundColor,
        body: const Center(
          child: CircularProgressIndicator(),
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
              context.primaryColor.withOpacity(0.02),
              context.backgroundColor,
            ],
          ),
        ),
        child: SafeArea(
          child: Column(
            children: [
              // Header
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: context.surfaceColor.withOpacity(0.8),
                  border: Border(
                    bottom: BorderSide(
                      color: context.primaryColor.withOpacity(0.1),
                      width: 1,
                    ),
                  ),
                ),
                child: Row(
                  children: [
                    IconButton(
                      onPressed: () => context.pop(),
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
                            widget.title,
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w600,
                              color: context.textPrimary,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                          Text(
                            'Conversation',
                            style: TextStyle(
                              fontSize: 12,
                              color: context.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: context.successColor.withOpacity(0.1),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Container(
                            width: 8,
                            height: 8,
                            decoration: BoxDecoration(
                              color: context.successColor,
                              shape: BoxShape.circle,
                            ),
                          ),
                          const SizedBox(width: 6),
                          Text(
                            'En ligne',
                            style: TextStyle(
                              fontSize: 10,
                              color: context.successColor,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ).animate().fadeIn(duration: 600.ms).slideY(begin: -0.3, end: 0),

              // Messages
              Expanded(
                child: Consumer<MessageProvider>(
                  builder: (context, messageProvider, _) {
                    if (messageProvider.isLoading) {
                      return const Center(
                        child: CircularProgressIndicator(),
                      );
                    }

                    if (messageProvider.messages.isEmpty) {
                      return Center(
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Container(
                              padding: const EdgeInsets.all(20),
                              decoration: BoxDecoration(
                                color: context.primaryColor.withOpacity(0.1),
                                shape: BoxShape.circle,
                              ),
                              child: Icon(
                                Icons.chat_outlined,
                                size: 48,
                                color: context.primaryColor,
                              ),
                            ),
                            const SizedBox(height: 16),
                            Text(
                              'Début de la conversation',
                              style: TextStyle(
                                fontSize: 18,
                                fontWeight: FontWeight.w600,
                                color: context.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 8),
                            Text(
                              'Envoyez votre premier message pour commencer',
                              style: TextStyle(
                                color: context.textSecondary,
                              ),
                              textAlign: TextAlign.center,
                            ),
                          ],
                        ).animate().fadeIn(delay: 300.ms, duration: 600.ms).scale(begin: const Offset(0.8, 0.8), end: const Offset(1, 1)),
                      );
                    }

                    return ListView.builder(
                      controller: _scrollController,
                      padding: const EdgeInsets.all(16),
                      itemCount: messageProvider.messages.length,
                      itemBuilder: (context, index) {
                        final message = messageProvider.messages[index];
                        final isMe = message.senderId == currentUser.id;
                        
                        return Padding(
                          padding: const EdgeInsets.only(bottom: 12),
                          child: MessageBubble(
                            message: message,
                            isMe: isMe,
                          ).animate().fadeIn(
                            delay: Duration(milliseconds: index * 50),
                            duration: 400.ms,
                          ).slideX(
                            begin: isMe ? 0.3 : -0.3,
                            end: 0,
                          ),
                        );
                      },
                    );
                  },
                ),
              ),

              // Zone d'enregistrement audio
              if (_isRecording) ...[
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: context.errorColor.withOpacity(0.1),
                    border: Border(
                      top: BorderSide(
                        color: context.errorColor.withOpacity(0.2),
                        width: 1,
                      ),
                    ),
                  ),
                  child: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: context.errorColor,
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(
                          Icons.mic,
                          color: Colors.white,
                          size: 20,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Enregistrement en cours...',
                              style: TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w600,
                                color: context.textPrimary,
                              ),
                            ),
                            Text(
                              'Relâchez pour envoyer',
                              style: TextStyle(
                                fontSize: 12,
                                color: context.textSecondary,
                              ),
                            ),
                          ],
                        ),
                      ),
                      IconButton(
                        onPressed: _cancelRecording,
                        icon: Icon(
                          Icons.close,
                          color: context.errorColor,
                        ),
                      ),
                      IconButton(
                        onPressed: _stopRecording,
                        icon: Icon(
                          Icons.send,
                          color: context.successColor,
                        ),
                      ),
                    ],
                  ),
                ).animate().fadeIn(duration: 300.ms).slideY(begin: 0.3, end: 0),
              ],

              // Zone de saisie
              if (!_isRecording)
                ChatInput(
                  controller: _messageController,
                  onSendText: _sendTextMessage,
                  onSendImage: _sendImageMessage,
                  onSendDocument: _sendDocumentMessage,
                  onStartRecording: _startRecording,
                ).animate().fadeIn(delay: 200.ms, duration: 600.ms).slideY(begin: 0.3, end: 0),
            ],
          ),
        ),
      ),
    );
  }
}
