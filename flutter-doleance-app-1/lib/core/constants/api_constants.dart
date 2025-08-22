class ApiConstants {
  // URL de base de votre backend Django
  static const String baseUrl = 'http://127.0.0.1:8000/api';
  
  // Endpoints d'authentification
  static const String login = '$baseUrl/token/';
  static const String register = '$baseUrl/register/';
  static const String refreshToken = '$baseUrl/token/refresh/';
  static const String currentUser = '$baseUrl/me/';
  
  // Endpoints des doléances
  static const String doleances = '$baseUrl/doleances/';
  static const String categories = '$baseUrl/categories/';
  
  // Endpoints des messages
  static const String messages = '$baseUrl/messages/';
  static const String conversation = '$baseUrl/conversation/';
  
  // Endpoints des utilisateurs
  static const String users = '$baseUrl/users/';
  
  // Endpoints d'analytics
  static const String analytics = '$baseUrl/analytics/';
  static const String adminDocuments = '$baseUrl/admin/documents/';
  
  // Configuration des timeouts
  static const int connectTimeout = 30000; // 30 secondes
  static const int receiveTimeout = 30000; // 30 secondes
  
  // Headers par défaut
  static Map<String, String> get defaultHeaders => {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };
  
  static Map<String, String> authHeaders(String token) => {
    ...defaultHeaders,
    'Authorization': 'Bearer $token',
  };
}
