class Categorie {
  final int id;
  final String name;
  final Agent? agentSpecialise;
  final bool hasSpecialist;

  Categorie({
    required this.id,
    required this.name,
    this.agentSpecialise,
    required this.hasSpecialist,
  });

  factory Categorie.fromJson(Map<String, dynamic> json) {
    return Categorie(
      id: json['id'],
      name: json['name'],
      agentSpecialise: json['agent_specialise'] != null
          ? Agent.fromJson(json['agent_specialise'])
          : null,
      hasSpecialist: json['has_specialist'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'agent_specialise': agentSpecialise?.toJson(),
      'has_specialist': hasSpecialist,
    };
  }
}

class Agent {
  final int id;
  final String name;
  final String email;

  Agent({
    required this.id,
    required this.name,
    required this.email,
  });

  factory Agent.fromJson(Map<String, dynamic> json) {
    return Agent(
      id: json['id'],
      name: json['name'],
      email: json['email'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'email': email,
    };
  }
}
