import 'dart:io';
import 'package:flutter/material.dart';
import '../models/doleance_model.dart';
import '../models/categorie_model.dart';
import '../services/api_service.dart';

class DoleanceProvider extends ChangeNotifier {
  final ApiService _apiService = ApiService();
  
  List<Doleance> _doleances = [];
  List<Categorie> _categories = [];
  bool _isLoading = false;
  String? _error;

  List<Doleance> get doleances => _doleances;
  List<Categorie> get categories => _categories;
  bool get isLoading => _isLoading;
  String? get error => _error;

  // Statistiques
  int get totalDoleances => _doleances.length;
  int get enAttenteDoleances => _doleances.where((d) => d.status == 'en_attente').length;
  int get enCoursDoleances => _doleances.where((d) => d.status == 'en_cours').length;
  int get traiteDoleances => _doleances.where((d) => d.status == 'traite').length;

  Future<void> loadDoleances() async {
    _setLoading(true);
    _clearError();

    try {
      _doleances = await _apiService.getDoleances();
      notifyListeners();
    } catch (e) {
      _setError('Erreur lors du chargement des doléances: $e');
    } finally {
      _setLoading(false);
    }
  }

  Future<void> loadCategories() async {
    try {
      _categories = await _apiService.getCategories();
      notifyListeners();
    } catch (e) {
      _setError('Erreur lors du chargement des catégories: $e');
    }
  }

  Future<bool> createDoleance(Map<String, dynamic> doleanceData, {File? document}) async {
    _setLoading(true);
    _clearError();

    try {
      final result = await _apiService.createDoleance(doleanceData, document: document);
      
      if (result['success']) {
        await loadDoleances(); // Recharger la liste
        return true;
      } else {
        _setError(result['error'] ?? 'Erreur inconnue');
        return false;
      }
    } catch (e) {
      _setError('Erreur lors de la création: $e');
      return false;
    } finally {
      _setLoading(false);
    }
  }

  Future<bool> assignDoleanceToMe(int doleanceId) async {
    _clearError();

    try {
      final result = await _apiService.assignDoleanceToMe(doleanceId);
      
      if (result['success']) {
        await loadDoleances();
        return true;
      } else {
        _setError(result['error'] ?? 'Erreur inconnue');
        return false;
      }
    } catch (e) {
      _setError('Erreur lors de l\'assignation: $e');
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
}
