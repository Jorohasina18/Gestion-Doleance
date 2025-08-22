class Doleance {
  final int id;
  final String titre;
  final String contenu;
  final DateTime date;
  final String status;
  final int citoyenId;
  final String citoyenName;
  final int? traiteParId;
  final String? agentName;
  final String? reponse;
  final String? document;
  final int? categorieId;
  final String? categorieName;
  final DateTime updatedAt;
  final bool canBeAssignedToSpecialist;

  Doleance({
    required this.id,
    required this.titre,
    required this.contenu,
    required this.date,
    required this.status,
    required this.citoyenId,
    required this.citoyenName,
    this.traiteParId,
    this.agentName,
    this.reponse,
    this.document,
    this.categorieId,
    this.categorieName,
    required this.updatedAt,
    required this.canBeAssignedToSpecialist,
  });

  factory Doleance.fromJson(Map<String, dynamic> json) {
    return Doleance(
      id: json['id'],
      titre: json['titre'],
      contenu: json['contenu'],
      date: DateTime.parse(json['date']),
      status: json['status'],
      citoyenId: json['citoyen'],
      citoyenName: json['citoyen_name'] ?? '',
      traiteParId: json['traite_par'],
      agentName: json['agent_name'],
      reponse: json['reponse'],
      document: json['document'],
      categorieId: json['categorie'],
      categorieName: json['categorie_name'],
      updatedAt: DateTime.parse(json['updated_at']),
      canBeAssignedToSpecialist: json['can_be_assigned_to_specialist'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'titre': titre,
      'contenu': contenu,
      'date': date.toIso8601String(),
      'status': status,
      'citoyen': citoyenId,
      'citoyen_name': citoyenName,
      'traite_par': traiteParId,
      'agent_name': agentName,
      'reponse': reponse,
      'document': document,
      'categorie': categorieId,
      'categorie_name': categorieName,
      'updated_at': updatedAt.toIso8601String(),
      'can_be_assigned_to_specialist': canBeAssignedToSpecialist,
    };
  }

  String get statusText {
    switch (status) {
      case 'en_attente':
        return 'En attente';
      case 'en_cours':
        return 'En cours';
      case 'traite':
        return 'Résolue';
      default:
        return status;
    }
  }

  bool get isEnAttente => status == 'en_attente';
  bool get isEnCours => status == 'en_cours';
  bool get isTraite => status == 'traite';
  bool get hasDocument => document != null && document!.isNotEmpty;
  bool get isAssigned => traiteParId != null;
}
