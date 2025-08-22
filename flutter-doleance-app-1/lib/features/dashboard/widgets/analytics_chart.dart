import 'package:flutter/material.dart';

class CategoryCard extends StatelessWidget {
  final dynamic category;
  final VoidCallback onDelete;

  const CategoryCard({
    super.key,
    required this.category,
    required this.onDelete,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: EdgeInsets.symmetric(vertical: 8, horizontal: 16),
      child: ListTile(
        leading: Icon(Icons.category, color: Colors.purple),
        title: Text(category.name),
        subtitle: Text(category.agentSpecialise ?? 'Aucun agent assigné'),
        trailing: IconButton(
          icon: Icon(Icons.delete, color: Colors.red),
          onPressed: onDelete,
        ),
      ),
    );
  }
}
