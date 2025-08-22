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

class CitoyenDashboardScreen extends StatefulWidget {
  const CitoyenDashboardScreen({super.key});

  @override
  State<CitoyenDashboardScreen> createState() => _CitoyenDashboardScreenState();
}

class _CitoyenDashboardScreenState extends State<CitoyenDashboardScreen> {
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
                        title: 'Mes Doléances',
                        subtitle: 'Bonjour, ${authProvider.user?.firstName ?? 'Citoyen'}',
                        icon: Icons.feedback_outlined,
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
                          'Actions rapides',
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
                              child: QuickActionButton(
                                icon: Icons.add_circle_outline,
                                title: 'Nouvelle doléance',
                                subtitle: 'Signaler un problème',
                                color: context.primaryColor,
                                onTap: () => context.go('/create-doleance'),
                              ),
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              child: QuickActionButton(
                                icon: Icons.history,
                                title: 'Historique',
                                subtitle: 'Voir mes doléances',
                                color: context.accentColor,
                                onTap: () {
                                  // Scroll vers la liste des doléances
                                },
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ).animate().fadeIn(delay: 200.ms, duration: 600.ms).slideX(begin: -0.3, end: 0),
                ),

                // Statistiques
                SliverToBoxAdapter(
                  child: Consumer<DoleanceProvider>(
                    builder: (context, doleanceProvider, _) {
                      return Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 20),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Mes statistiques',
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

                // Liste des doléances
                SliverToBoxAdapter(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    child: Text(
                      'Mes doléances récentes',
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
                                'Vous n\'avez pas encore créé de doléance.',
                                style: TextStyle(
                                  color: context.textSecondary,
                                ),
                                textAlign: TextAlign.center,
                              ),
                              const SizedBox(height: 24),
                              ElevatedButton.icon(
                                onPressed: () => context.go('/create-doleance'),
                                icon: const Icon(Icons.add),
                                label: const Text('Créer ma première doléance'),
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: context.primaryColor,
                                  foregroundColor: Colors.white,
                                ),
                              ),
                            ],
                          ),
                        ).animate().fadeIn(delay: 800.ms, duration: 600.ms).scale(begin: const Offset(0.9, 0.9), end: const Offset(1, 1)),
                      );
                    }

                    return SliverList(
                      delegate: SliverChildBuilderDelegate(
                        (context, index) {
                          final doleance = doleanceProvider.doleances[index];
                          return Padding(
                            padding: EdgeInsets.only(
                              left: 20,
                              right: 20,
                              bottom: index == doleanceProvider.doleances.length - 1 ? 40 : 16,
                            ),
                            child: DoleanceCard(
                              doleance: doleance,
                              onTap: () => context.go('/doleance/${doleance.id}'),
                            ).animate().fadeIn(
                              delay: Duration(milliseconds: 800 + (index * 100)),
                              duration: 600.ms,
                            ).slideX(begin: 0.3, end: 0),
                          );
                        },
                        childCount: doleanceProvider.doleances.length,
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
