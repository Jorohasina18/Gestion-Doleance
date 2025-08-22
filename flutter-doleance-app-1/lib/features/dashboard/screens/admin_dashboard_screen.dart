import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../../core/providers/auth_provider.dart';
import '../../../core/providers/doleance_provider.dart';
import '../../../core/theme/app_theme.dart';
import '../widgets/dashboard_header.dart';
import '../widgets/stats_card.dart';
import '../widgets/doleance_card.dart';
import '../widgets/quick_action_button.dart';

class AdminDashboardScreen extends StatefulWidget {
  const AdminDashboardScreen({super.key});

  @override
  State<AdminDashboardScreen> createState() => _AdminDashboardScreenState();
}

class _AdminDashboardScreenState extends State<AdminDashboardScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadData();
    });
  }

  Future<void> _loadData() async {
    final doleanceProvider = Provider.of<DoleanceProvider>(context, listen: false);
    await doleanceProvider.loadDoleances();
    await doleanceProvider.loadCategories();
  }

  Future<void> _handleLogout() async {
    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    await authProvider.logout();
    if (mounted) {
      context.go('/login');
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
          child: RefreshIndicator(
            onRefresh: _loadData,
            color: context.primaryColor,
            child: CustomScrollView(
              slivers: [
                // Header
                SliverToBoxAdapter(
                  child: Consumer<AuthProvider>(
                    builder: (context, authProvider, _) {
                      return DashboardHeader(
                        title: 'Administration',
                        subtitle: 'Tableau de bord administrateur',
                        icon: Icons.admin_panel_settings,
                        onLogout: _handleLogout,
                      );
                    },
                  ).animate().fadeIn(duration: 600.ms).slideY(begin: -0.3, end: 0),
                ),

                // Actions rapides
                SliverToBoxAdapter(
                  child: Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Gestion',
                          style: TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.bold,
                            color: context.textPrimary,
                          ),
                        ),
                        const SizedBox(height: 16),
                        GridView.count(
                          crossAxisCount: 2,
                          shrinkWrap: true,
                          physics: const NeverScrollableScrollPhysics(),
                          crossAxisSpacing: 16,
                          mainAxisSpacing: 16,
                          childAspectRatio: 1.2,
                          children: [
                            QuickActionButton(
                              icon: Icons.people_outline,
                              title: 'Utilisateurs',
                              subtitle: 'Gérer les comptes',
                              color: context.primaryColor,
                              onTap: () {
                                // Naviguer vers la gestion des utilisateurs
                              },
                            ),
                            QuickActionButton(
                              icon: Icons.category_outlined,
                              title: 'Catégories',
                              subtitle: 'Gérer les catégories',
                              color: context.accentColor,
                              onTap: () {
                                // Naviguer vers la gestion des catégories
                              },
                            ),
                            QuickActionButton(
                              icon: Icons.analytics_outlined,
                              title: 'Statistiques',
                              subtitle: 'Voir les rapports',
                              color: context.successColor,
                              onTap: () {
                                // Naviguer vers les statistiques
                              },
                            ),
                            QuickActionButton(
                              icon: Icons.folder_outlined,
                              title: 'Documents',
                              subtitle: 'Gérer les fichiers',
                              color: context.warningColor,
                              onTap: () {
                                // Naviguer vers la gestion des documents
                              },
                            ),
                          ],
                        ),
                      ],
                    ),
                  ).animate().fadeIn(delay: 200.ms, duration: 600.ms).slideX(begin: -0.3, end: 0),
                ),

                // Statistiques globales
                SliverToBoxAdapter(
                  child: Consumer<DoleanceProvider>(
                    builder: (context, doleanceProvider, _) {
                      return Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 20),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Vue d\'ensemble',
                              style: TextStyle(
                                fontSize: 20,
                                fontWeight: FontWeight.bold,
                                color: context.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 16),
                            Row(
                              children: [
                                Expanded(
                                  child: StatsCard(
                                    title: 'Total',
                                    value: doleanceProvider.totalDoleances.toString(),
                                    icon: Icons.feedback_outlined,
                                    color: context.primaryColor,
                                  ),
                                ),
                                const SizedBox(width: 12),
                                Expanded(
                                  child: StatsCard(
                                    title: 'En attente',
                                    value: doleanceProvider.enAttenteDoleances.toString(),
                                    icon: Icons.pending_outlined,
                                    color: context.warningColor,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            Row(
                              children: [
                                Expanded(
                                  child: StatsCard(
                                    title: 'En cours',
                                    value: doleanceProvider.enCoursDoleances.toString(),
                                    icon: Icons.hourglass_empty,
                                    color: context.accentColor,
                                  ),
                                ),
                                const SizedBox(width: 12),
                                Expanded(
                                  child: StatsCard(
                                    title: 'Résolues',
                                    value: doleanceProvider.traiteDoleances.toString(),
                                    icon: Icons.check_circle_outline,
                                    color: context.successColor,
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      );
                    },
                  ).animate().fadeIn(delay: 400.ms, duration: 600.ms).slideX(begin: 0.3, end: 0),
                ),

                const SliverToBoxAdapter(child: SizedBox(height: 32)),

                // Doléances récentes
                SliverToBoxAdapter(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    child: Text(
                      'Doléances récentes',
                      style: TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                        color: context.textPrimary,
                      ),
                    ),
                  ).animate().fadeIn(delay: 600.ms, duration: 600.ms),
                ),

                const SliverToBoxAdapter(child: SizedBox(height: 16)),

                Consumer<DoleanceProvider>(
                  builder: (context, doleanceProvider, _) {
                    if (doleanceProvider.isLoading) {
                      return const SliverToBoxAdapter(
                        child: Center(
                          child: Padding(
                            padding: EdgeInsets.all(40),
                            child: CircularProgressIndicator(),
                          ),
                        ),
                      );
                    }

                    if (doleanceProvider.doleances.isEmpty) {
                      return SliverToBoxAdapter(
                        child: Container(
                          margin: const EdgeInsets.all(20),
                          padding: const EdgeInsets.all(40),
                          decoration: BoxDecoration(
                            color: context.surfaceColor,
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: Column(
                            children: [
                              Icon(
                                Icons.feedback_outlined,
                                size: 64,
                                color: context.textMuted,
                              ),
                              const SizedBox(height: 16),
                              Text(
                                'Aucune doléance',
                                style: TextStyle(
                                  fontSize: 18,
                                  fontWeight: FontWeight.w600,
                                  color: context.textPrimary,
                                ),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                'Aucune doléance n\'a été créée pour le moment.',
                                style: TextStyle(
                                  color: context.textSecondary,
                                ),
                                textAlign: TextAlign.center,
                              ),
                            ],
                          ),
                        ).animate().fadeIn(delay: 800.ms, duration: 600.ms).scale(begin: const Offset(0.9, 0.9), end: const Offset(1, 1)),
                      );
                    }

                    // Afficher seulement les 5 plus récentes
                    final recentDoleances = doleanceProvider.doleances.take(5).toList();

                    return SliverList(
                      delegate: SliverChildBuilderDelegate(
                        (context, index) {
                          final doleance = recentDoleances[index];
                          return Padding(
                            padding: EdgeInsets.only(
                              left: 20,
                              right: 20,
                              bottom: index == recentDoleances.length - 1 ? 40 : 16,
                            ),
                            child: DoleanceCard(
                              doleance: doleance,
                              showAdminInfo: true,
                              onTap: () => context.go('/doleance/${doleance.id}'),
                            ).animate().fadeIn(
                              delay: Duration(milliseconds: 800 + (index * 100)),
                              duration: 600.ms,
                            ).slideX(begin: 0.3, end: 0),
                          );
                        },
                        childCount: recentDoleances.length,
                      ),
                    );
                  },
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
