import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../models/analytics_model.dart';

class AnalyticsProvider with ChangeNotifier {
  final ApiService _apiService = ApiService();
  
  AnalyticsData? _analyticsData;
  bool _isLoading = false;
  String? _error;

  AnalyticsData? get analyticsData => _analyticsData;
  bool get isLoading => _isLoading;
  String? get error => _error;

  Future<void> fetchAnalytics() async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _apiService.get('/api/analytics/');
      _analyticsData = AnalyticsData.fromJson(response.data);
    } catch (e) {
      _error = e.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> fetchUserStats() async {
    try {
      final response = await _apiService.get('/api/analytics/users/');
      if (_analyticsData != null) {
        _analyticsData = _analyticsData!.copyWith(
          userStats: UserStats.fromJson(response.data),
        );
        notifyListeners();
      }
    } catch (e) {
      _error = e.toString();
      notifyListeners();
    }
  }

  Future<void> fetchDoleanceStats() async {
    try {
      final response = await _apiService.get('/api/analytics/doleances/');
      if (_analyticsData != null) {
        _analyticsData = _analyticsData!.copyWith(
          doleanceStats: DoleanceStats.fromJson(response.data),
        );
        notifyListeners();
      }
    } catch (e) {
      _error = e.toString();
      notifyListeners();
    }
  }
}
