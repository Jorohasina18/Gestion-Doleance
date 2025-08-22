class User {
  final int id;
  final String email;
  final String firstName;
  final String lastName;
  final String role;
  final int? specialiteCategorieId;
  final String? specialiteCategorieName;

  User({
    required this.id,
    required this.email,
    required this.firstName,
    required this.lastName,
    required this.role,
    this.specialiteCategorieId,
    this.specialiteCategorieName,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'],
      email: json['email'],
      firstName: json['first_name'] ?? '',
      lastName: json['last_name'] ?? '',
      role: json['role'],
      specialiteCategorieId: json['specialite_categorie'],
      specialiteCategorieName: json['specialite_categorie_name'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'email': email,
      'first_name': firstName,
      'last_name': lastName,
      'role': role,
      'specialite_categorie': specialiteCategorieId,
      'specialite_categorie_name': specialiteCategorieName,
    };
  }

  String get fullName => '$firstName $lastName';
  
  bool get isAdmin => role == 'admin';
  bool get isAgent => role == 'agent';
  bool get isCitoyen => role == 'citoyen';
  bool get isSpecializedAgent => isAgent && specialiteCategorieId != null;
}
