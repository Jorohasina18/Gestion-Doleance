import 'dart:convert';
import 'dart:io';
import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../constants/api_constants.dart';
import '../models/user_model.dart';
import '../models/doleance_model.dart';
import '../models/message_model.dart';
import '../models/categorie_model.dart';

class ApiService {
  static final ApiService _instance = ApiService._internal();
  factory ApiService() => _instance;
  ApiService._internal();

  late Dio _dio;
  final FlutterSecureStorage _storage = const FlutterSecureStorage();

  void initialize() {
    _dio = Dio(BaseOptions(
      baseUrl: ApiConstants.baseUrl,
      connectTimeout: const Duration(milliseconds: ApiConstants.connectTimeout),
      receiveTimeout: const Duration(milliseconds: ApiConstants.receiveTimeout),
      headers: ApiConstants.defaultHeaders,
    ));

    // Intercepteur pour ajouter automatiquement le token
    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await getToken();
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        handler.next(options);
      },
      onError: (error, handler) async {
        if (error.response?.statusCode == 401) {
          // Token expiré, essayer de le rafraîchir
          final refreshed = await _refreshToken();
          if (refreshed) {
            // Retry la requête originale
            final token = await getToken();
            error.requestOptions.headers['Authorization'] = 'Bearer $token';
            final response = await _dio.fetch(error.requestOptions);
            handler.resolve(response);
            return;
          } else {
            // Impossible de rafraîchir, déconnecter l'utilisateur
            await clearTokens();
          }
        }
        handler.next(error);
      },
    ));
  }

  // Gestion des tokens
  Future<String?> getToken() async {
    return await _storage.read(key: 'access_token');
  }

  Future<String?> getRefreshToken() async {
    return await _storage.read(key: 'refresh_token');
  }

  Future<void> saveTokens(String accessToken, String refreshToken) async {
    await _storage.write(key: 'access_token', value: accessToken);
    await _storage.write(key: 'refresh_token', value: refreshToken);
  }

  Future<void> clearTokens() async {
    await _storage.delete(key: 'access_token');
    await _storage.delete(key: 'refresh_token');
  }

  Future<bool> _refreshToken() async {
    try {
      final refreshToken = await getRefreshToken();
      if (refreshToken == null) return false;

      final response = await _dio.post(
        '/token/refresh/',
        data: {'refresh': refreshToken},
      );

      if (response.statusCode == 200) {
        final newAccessToken = response.data['access'];
        await _storage.write(key: 'access_token', value: newAccessToken);
        return true;
      }
    } catch (e) {
      print('Erreur lors du rafraîchissement du token: $e');
    }
    return false;
  }

  // Authentification
  Future<Map<String, dynamic>> login(String email, String password) async {
    try {
      final response = await _dio.post('/token/', data: {
        'email': email,
        'password': password,
      });

      if (response.statusCode == 200) {
        final data = response.data;
        await saveTokens(data['access'], data['refresh']);
        return {
          'success': true,
          'user': User.fromJson(data['user']),
          'tokens': {
            'access': data['access'],
            'refresh': data['refresh'],
          }
        };
      }
    } on DioException catch (e) {
      return {
        'success': false,
        'error': e.response?.data['detail'] ?? 'Erreur de connexion'
      };
    }
    return {'success': false, 'error': 'Erreur inconnue'};
  }

  Future<Map<String, dynamic>> register(Map<String, dynamic> userData) async {
    try {
      final response = await _dio.post('/register/', data: userData);
      
      if (response.statusCode == 201) {
        return {
          'success': true,
          'user': User.fromJson(response.data['user']),
          'message': response.data['message']
        };
      }
    } on DioException catch (e) {
      return {
        'success': false,
        'error': e.response?.data['error'] ?? 'Erreur lors de l\'inscription'
      };
    }
    return {'success': false, 'error': 'Erreur inconnue'};
  }

  Future<User?> getCurrentUser() async {
    try {
      final response = await _dio.get('/me/');
      if (response.statusCode == 200) {
        return User.fromJson(response.data);
      }
    } catch (e) {
      print('Erreur lors de la récupération de l\'utilisateur: $e');
    }
    return null;
  }

  // Doléances
  Future<List<Doleance>> getDoleances() async {
    try {
      final response = await _dio.get('/doleances/');
      if (response.statusCode == 200) {
        final List<dynamic> data = response.data;
        return data.map((json) => Doleance.fromJson(json)).toList();
      }
    } catch (e) {
      print('Erreur lors de la récupération des doléances: $e');
    }
    return [];
  }

  Future<Map<String, dynamic>> createDoleance(Map<String, dynamic> doleanceData, {File? document}) async {
    try {
      FormData formData = FormData.fromMap(doleanceData);
      
      if (document != null) {
        formData.files.add(MapEntry(
          'document',
          await MultipartFile.fromFile(document.path),
        ));
      }

      final response = await _dio.post('/doleances/', data: formData);
      
      if (response.statusCode == 201) {
        return {
          'success': true,
          'doleance': Doleance.fromJson(response.data)
        };
      }
    } on DioException catch (e) {
      return {
        'success': false,
        'error': e.response?.data['error'] ?? 'Erreur lors de la création'
      };
    }
    return {'success': false, 'error': 'Erreur inconnue'};
  }

  Future<Map<String, dynamic>> assignDoleanceToMe(int doleanceId) async {
    try {
      final response = await _dio.patch('/doleances/$doleanceId/assign_to_me/');
      
      if (response.statusCode == 200) {
        return {
          'success': true,
          'doleance': Doleance.fromJson(response.data)
        };
      }
    } on DioException catch (e) {
      return {
        'success': false,
        'error': e.response?.data['error'] ?? 'Erreur lors de l\'assignation'
      };
    }
    return {'success': false, 'error': 'Erreur inconnue'};
  }

  // Messages
  Future<List<Message>> getConversation(int doleanceId) async {
    try {
      final response = await _dio.get('/conversation/', queryParameters: {
        'doleance': doleanceId,
      });
      
      if (response.statusCode == 200) {
        final List<dynamic> data = response.data;
        return data.map((json) => Message.fromJson(json)).toList();
      }
    } catch (e) {
      print('Erreur lors de la récupération de la conversation: $e');
    }
    return [];
  }

  Future<Map<String, dynamic>> sendMessage(Map<String, dynamic> messageData, {
    File? image,
    File? document,
    File? audio,
  }) async {
    try {
      FormData formData = FormData.fromMap(messageData);
      
      if (image != null) {
        formData.files.add(MapEntry(
          'image',
          await MultipartFile.fromFile(image.path),
        ));
      }
      
      if (document != null) {
        formData.files.add(MapEntry(
          'document',
          await MultipartFile.fromFile(document.path),
        ));
      }
      
      if (audio != null) {
        formData.files.add(MapEntry(
          'audio',
          await MultipartFile.fromFile(audio.path),
        ));
      }

      final response = await _dio.post('/messages/', data: formData);
      
      if (response.statusCode == 201) {
        return {
          'success': true,
          'message': Message.fromJson(response.data)
        };
      }
    } on DioException catch (e) {
      return {
        'success': false,
        'error': e.response?.data['error'] ?? 'Erreur lors de l\'envoi'
      };
    }
    return {'success': false, 'error': 'Erreur inconnue'};
  }

  // Catégories
  Future<List<Categorie>> getCategories() async {
    try {
      final response = await _dio.get('/categories/');
      if (response.statusCode == 200) {
        final List<dynamic> data = response.data;
        return data.map((json) => Categorie.fromJson(json)).toList();
      }
    } catch (e) {
      print('Erreur lors de la récupération des catégories: $e');
    }
    return [];
  }

  // Analytics (pour admin)
  Future<Map<String, dynamic>?> getAnalytics() async {
    try {
      final response = await _dio.get('/analytics/');
      if (response.statusCode == 200) {
        return response.data;
      }
    } catch (e) {
      print('Erreur lors de la récupération des analytics: $e');
    }
    return null;
  }

  // Utilisateurs (pour admin)
  Future<List<User>> getUsers() async {
    try {
      final response = await _dio.get('/users/');
      if (response.statusCode == 200) {
        final List<dynamic> data = response.data;
        return data.map((json) => User.fromJson(json)).toList();
      }
    } catch (e) {
      print('Erreur lors de la récupération des utilisateurs: $e');
    }
    return [];
  }
}
