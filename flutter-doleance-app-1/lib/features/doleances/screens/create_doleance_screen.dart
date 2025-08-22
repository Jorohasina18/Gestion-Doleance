import 'dart:io';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:file_picker/file_picker.dart';
import '../../../core/providers/auth_provider.dart';
import '../../../core/providers/doleance_provider.dart';
import '../../../core/theme/app_theme.dart';
import '../../auth/widgets/auth_text_field.dart';
import '../../auth/widgets/auth_button.dart';

class CreateDoleanceScreen extends StatefulWidget {
  const CreateDoleanceScreen({super.key});

  @override
  State<CreateDoleanceScreen> createState() => _CreateDoleanceScreenState();
}

class _CreateDoleanceScreenState extends State<CreateDoleanceScreen> {
  final _formKey = GlobalKey<FormState>();
  final _titreController = TextEditingController();
  final _contenuController = TextEditingController();
  
  int? _selectedCategorieId;
  File? _selectedDocument;
  String? _selectedDocumentName;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadCategories();
    });
  }

  @override
  void dispose() {
    _titreController.dispose();
    _contenuController.dispose();
    super.dispose();
  }

  Future<void> _loadCategories() async {
    final doleanceProvider = Provider.of<DoleanceProvider>(context, listen: false);
    await doleanceProvider.loadCategories();
  }

  Future<void> _pickDocument() async {
    try {
      FilePickerResult? result = await FilePicker.platform.pickFiles(
        type: FileType.custom,
        allowedExtensions: ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'],
        allowMultiple: false,
      );

      if (result != null && result.files.single.path != null) {
        setState(() {
          _selectedDocument = File(result.files.single.path!);
          _selectedDocumentName = result.files.single.name;
        });
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Erreur lors de la sélection du fichier: $e'),
            backgroundColor: context.errorColor,
          ),
        );
      }
    }
  }

  void _removeDocument() {
    setState(() {
      _selectedDocument = null;
      _selectedDocumentName = null;
    });
  }

  Future<void> _handleSubmit() async {
    if (!_formKey.currentState!.validate()) return;

    final doleanceProvider = Provider.of<DoleanceProvider>(context, listen: false);
    
    final doleanceData = {
      'titre': _titreController.text.trim(),
      'contenu': _contenuController.text.trim(),
      if (_selectedCategorieId != null) 'categorie': _selectedCategorieId,
    };

    final success = await doleanceProvider.createDoleance(
      doleanceData,
      document: _selectedDocument,
    );

    if (success && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: const Text('Doléance créée avec succès !'),
          backgroundColor: context.successColor,
        ),
      );
      context.go('/citoyen-dashboard');
    } else if (mounted && doleanceProvider.error != null) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(doleanceProvider.error!),
          backgroundColor: context.errorColor,
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: context.backgroundColor,
      body: Container(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              context.backgroundColor,
              context.primaryColor.withOpacity(0.05),
              context.backgroundColor,
            ],
          ),
        ),
        child: SafeArea(
          child: Column(
            children: [
              // Header
              Container(
                padding: const EdgeInsets.all(20),
                child: Row(
                  children: [
                    IconButton(
                      onPressed: () => context.go('/citoyen-dashboard'),
                      icon: Icon(
                        Icons.arrow_back_ios,
                        color: context.textPrimary,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Nouvelle doléance',
                            style: TextStyle(
                              fontSize: 24,
                              fontWeight: FontWeight.bold,
                              color: context.textPrimary,
                            ),
                          ),
                          Text(
                            'Décrivez votre problème ou suggestion',
                            style: TextStyle(
                              fontSize: 14,
                              color: context.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ).animate().fadeIn(duration: 600.ms).slideY(begin: -0.3, end: 0),

              // Formulaire
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.all(20),
                  child: Form(
                    key: _formKey,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        // Titre
                        AuthTextField(
                          controller: _titreController,
                          label: 'Titre de la doléance',
                          hint: 'Résumez votre problème en quelques mots',
                          prefixIcon: Icons.title,
                          validator: (value) {
                            if (value == null || value.isEmpty) {
                              return 'Veuillez entrer un titre';
                            }
                            if (value.length < 5) {
                              return 'Le titre doit contenir au moins 5 caractères';
                            }
                            return null;
                          },
                        ).animate().fadeIn(delay: 200.ms, duration: 600.ms).slideX(begin: -0.3, end: 0),

                        const SizedBox(height: 24),

                        // Catégorie
                        Consumer<DoleanceProvider>(
                          builder: (context, doleanceProvider, _) {
                            if (doleanceProvider.categories.isEmpty) {
                              return const SizedBox();
                            }
                            
                            return Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Catégorie',
                                  style: TextStyle(
                                    fontSize: 16,
                                    fontWeight: FontWeight.w600,
                                    color: context.textPrimary,
                                  ),
                                ),
                                const SizedBox(height: 8),
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 16),
                                  decoration: BoxDecoration(
                                    color: context.surfaceColor,
                                    borderRadius: BorderRadius.circular(12),
                                    border: Border.all(
                                      color: context.surfaceColor,
                                      width: 1,
                                    ),
                                  ),
                                  child: DropdownButtonHideUnderline(
                                    child: DropdownButton<int>(
                                      value: _selectedCategorieId,
                                      hint: Text(
                                        'Sélectionnez une catégorie (optionnel)',
                                        style: TextStyle(
                                          color: context.textMuted,
                                          fontSize: 16,
                                        ),
                                      ),
                                      isExpanded: true,
                                      dropdownColor: context.surfaceColor,
                                      style: TextStyle(
                                        color: context.textPrimary,
                                        fontSize: 16,
                                      ),
                                      items: doleanceProvider.categories.map((categorie) {
                                        return DropdownMenuItem<int>(
                                          value: categorie.id,
                                          child: Text(categorie.name),
                                        );
                                      }).toList(),
                                      onChanged: (value) {
                                        setState(() {
                                          _selectedCategorieId = value;
                                        });
                                      },
                                    ),
                                  ),
                                ),
                              ],
                            );
                          },
                        ).animate().fadeIn(delay: 400.ms, duration: 600.ms).slideX(begin: -0.3, end: 0),

                        const SizedBox(height: 24),

                        // Contenu
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Description détaillée',
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w600,
                                color: context.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 8),
                            TextFormField(
                              controller: _contenuController,
                              maxLines: 6,
                              validator: (value) {
                                if (value == null || value.isEmpty) {
                                  return 'Veuillez décrire votre doléance';
                                }
                                if (value.length < 20) {
                                  return 'La description doit contenir au moins 20 caractères';
                                }
                                return null;
                              },
                              style: TextStyle(
                                color: context.textPrimary,
                                fontSize: 16,
                              ),
                              decoration: InputDecoration(
                                hintText: 'Décrivez en détail votre problème, suggestion ou demande...',
                                hintStyle: TextStyle(
                                  color: context.textMuted,
                                  fontSize: 16,
                                ),
                                filled: true,
                                fillColor: context.surfaceColor,
                                border: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(12),
                                  borderSide: BorderSide.none,
                                ),
                                enabledBorder: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(12),
                                  borderSide: BorderSide(
                                    color: context.surfaceColor,
                                    width: 1,
                                  ),
                                ),
                                focusedBorder: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(12),
                                  borderSide: BorderSide(
                                    color: context.primaryColor,
                                    width: 2,
                                  ),
                                ),
                                errorBorder: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(12),
                                  borderSide: BorderSide(
                                    color: context.errorColor,
                                    width: 1,
                                  ),
                                ),
                                focusedErrorBorder: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(12),
                                  borderSide: BorderSide(
                                    color: context.errorColor,
                                    width: 2,
                                  ),
                                ),
                                contentPadding: const EdgeInsets.all(16),
                              ),
                            ),
                          ],
                        ).animate().fadeIn(delay: 600.ms, duration: 600.ms).slideX(begin: -0.3, end: 0),

                        const SizedBox(height: 24),

                        // Document
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Document joint (optionnel)',
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w600,
                                color: context.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 8),
                            if (_selectedDocument == null) ...[
                              GestureDetector(
                                onTap: _pickDocument,
                                child: Container(
                                  width: double.infinity,
                                  padding: const EdgeInsets.all(20),
                                  decoration: BoxDecoration(
                                    color: context.surfaceColor,
                                    borderRadius: BorderRadius.circular(12),
                                    border: Border.all(
                                      color: context.primaryColor.withOpacity(0.3),
                                      width: 2,
                                      style: BorderStyle.solid,
                                    ),
                                  ),
                                  child: Column(
                                    children: [
                                      Icon(
                                        Icons.cloud_upload_outlined,
                                        size: 48,
                                        color: context.primaryColor,
                                      ),
                                      const SizedBox(height: 12),
                                      Text(
                                        'Ajouter un document',
                                        style: TextStyle(
                                          fontSize: 16,
                                          fontWeight: FontWeight.w600,
                                          color: context.textPrimary,
                                        ),
                                      ),
                                      const SizedBox(height: 4),
                                      Text(
                                        'PDF, DOC, DOCX, JPG, PNG (max 10MB)',
                                        style: TextStyle(
                                          fontSize: 12,
                                          color: context.textSecondary,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            ] else ...[
                              Container(
                                padding: const EdgeInsets.all(16),
                                decoration: BoxDecoration(
                                  color: context.successColor.withOpacity(0.1),
                                  borderRadius: BorderRadius.circular(12),
                                  border: Border.all(
                                    color: context.successColor.withOpacity(0.3),
                                    width: 1,
                                  ),
                                ),
                                child: Row(
                                  children: [
                                    Icon(
                                      Icons.attach_file,
                                      color: context.successColor,
                                    ),
                                    const SizedBox(width: 12),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            _selectedDocumentName ?? 'Document sélectionné',
                                            style: TextStyle(
                                              fontSize: 14,
                                              fontWeight: FontWeight.w600,
                                              color: context.textPrimary,
                                            ),
                                          ),
                                          Text(
                                            'Fichier prêt à être envoyé',
                                            style: TextStyle(
                                              fontSize: 12,
                                              color: context.textSecondary,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                    IconButton(
                                      onPressed: _removeDocument,
                                      icon: Icon(
                                        Icons.close,
                                        color: context.errorColor,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ],
                        ).animate().fadeIn(delay: 800.ms, duration: 600.ms).slideX(begin: -0.3, end: 0),

                        const SizedBox(height: 40),

                        // Bouton de soumission
                        Consumer<DoleanceProvider>(
                          builder: (context, doleanceProvider, _) {
                            return AuthButton(
                              text: 'Créer la doléance',
                              onPressed: doleanceProvider.isLoading ? null : _handleSubmit,
                              isLoading: doleanceProvider.isLoading,
                            );
                          },
                        ).animate().fadeIn(delay: 1000.ms, duration: 600.ms).slideY(begin: 0.3, end: 0),

                        const SizedBox(height: 20),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
