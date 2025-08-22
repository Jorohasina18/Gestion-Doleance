import 'dart:io';
import 'package:flutter/material.dart';
import '../models/message_model.dart';
import '../services/api_service.dart';

class MessageProvider extends ChangeNotifier {
  final ApiService _apiService = ApiService();
  
  List<Message> _messages = [];
  bool _isLoading = false;
  String? _error;

  List<Message> get messages => _messages;
  bool get isLoading => _isLoading;
  String? get error => _error;

  Future<void> loadConversation(int doleanceId) async {
    _setLoading(true);
    _clearError();

    try {
      _messages = await _apiService.getConversation(doleanceId);
      notifyListeners();
    } catch (e) {
      _setError('Erreur lors du chargement de la conversation: $e');
    } finally {
      _setLoading(false);
    }
  }

  Future<bool> sendMessage({
    required int doleanceId,
    required int receiverId,
    String? content,
    File? image,
    File? document,
    File? audio,
  }) async {
    _clearError();

    try {
      final messageData = {
        'doleance': doleanceId,
        'receiver': receiverId,
        if (content != null && content.isNotEmpty) 'content': content,
      };

      final result = await _apiService.sendMessage(
        messageData,
        image: image,
        document: document,
        audio: audio,
      );

      if (result['success']) {
        // Ajouter le nouveau message à la liste
        final newMessage = result['message'] as Message;
        _messages.add(newMessage);
        notifyListeners();
        return true;
      } else {
        _setError(result['error']);
        return false;
      }
    } catch (e) {
      _setError('Erreur lors de l\'envoi: $e');
      return false;
    }
  }

  void _setLoading(bool loading) {
    _isLoading = loading;
    notifyListeners();
  }

  void _setError(String error) {
    _error = error;
    notifyListeners();
  }

  void _clearError() {
    _error = null;
    notifyListeners();
  }

  void clearMessages() {
    _messages.clear();
    notifyListeners();
  }
}
