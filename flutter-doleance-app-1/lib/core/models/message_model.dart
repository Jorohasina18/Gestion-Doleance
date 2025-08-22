class Message {
  final int id;
  final int senderId;
  final String senderName;
  final int receiverId;
  final String receiverName;
  final int doleanceId;
  final String? content;
  final DateTime timestamp;
  final String? image;
  final String? document;
  final String? audio;
  final String? imageUrl;
  final String? documentUrl;
  final String? audioUrl;

  Message({
    required this.id,
    required this.senderId,
    required this.senderName,
    required this.receiverId,
    required this.receiverName,
    required this.doleanceId,
    this.content,
    required this.timestamp,
    this.image,
    this.document,
    this.audio,
    this.imageUrl,
    this.documentUrl,
    this.audioUrl,
  });

  factory Message.fromJson(Map<String, dynamic> json) {
    return Message(
      id: json['id'],
      senderId: json['sender'],
      senderName: json['sender_name'] ?? '',
      receiverId: json['receiver'],
      receiverName: json['receiver_name'] ?? '',
      doleanceId: json['doleance'],
      content: json['content'],
      timestamp: DateTime.parse(json['timestamp']),
      image: json['image'],
      document: json['document'],
      audio: json['audio'],
      imageUrl: json['image_url'],
      documentUrl: json['document_url'],
      audioUrl: json['audio_url'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'sender': senderId,
      'sender_name': senderName,
      'receiver': receiverId,
      'receiver_name': receiverName,
      'doleance': doleanceId,
      'content': content,
      'timestamp': timestamp.toIso8601String(),
      'image': image,
      'document': document,
      'audio': audio,
      'image_url': imageUrl,
      'document_url': documentUrl,
      'audio_url': audioUrl,
    };
  }

  bool get hasContent => content != null && content!.isNotEmpty;
  bool get hasImage => image != null && image!.isNotEmpty;
  bool get hasDocument => document != null && document!.isNotEmpty;
  bool get hasAudio => audio != null && audio!.isNotEmpty;
  bool get hasMedia => hasImage || hasDocument || hasAudio;
}
