import 'package:go_router/go_router.dart';
import 'package:flutter/material.dart';
import '../../features/auth/screens/login_screen.dart';
import '../../features/auth/screens/register_screen.dart';
import '../../features/auth/screens/splash_screen.dart';
import '../../features/dashboard/screens/admin_dashboard_screen.dart';
import '../../features/dashboard/screens/agent_dashboard_screen.dart';
import '../../features/dashboard/screens/citoyen_dashboard_screen.dart';
import '../../features/doleances/screens/doleance_detail_screen.dart';
import '../../features/doleances/screens/create_doleance_screen.dart';
import '../../features/chat/screens/chat_screen.dart';

class AppRouter {
  static final GoRouter router = GoRouter(
    initialLocation: '/splash',
    routes: [
      // Splash Screen
      GoRoute(
        path: '/splash',
        name: 'splash',
        builder: (context, state) => const SplashScreen(),
      ),
      
      // Auth Routes
      GoRoute(
        path: '/login',
        name: 'login',
        builder: (context, state) => const LoginScreen(),
      ),
      GoRoute(
        path: '/register',
        name: 'register',
        builder: (context, state) => const RegisterScreen(),
      ),
      
      // Dashboard Routes
      GoRoute(
        path: '/admin-dashboard',
        name: 'admin-dashboard',
        builder: (context, state) => const AdminDashboardScreen(),
      ),
      GoRoute(
        path: '/agent-dashboard',
        name: 'agent-dashboard',
        builder: (context, state) => const AgentDashboardScreen(),
      ),
      GoRoute(
        path: '/citoyen-dashboard',
        name: 'citoyen-dashboard',
        builder: (context, state) => const CitoyenDashboardScreen(),
      ),
      
      // Doleance Routes
      GoRoute(
        path: '/create-doleance',
        name: 'create-doleance',
        builder: (context, state) => const CreateDoleanceScreen(),
      ),
      GoRoute(
        path: '/doleance/:id',
        name: 'doleance-detail',
        builder: (context, state) {
          final id = int.parse(state.pathParameters['id']!);
          return DoleanceDetailScreen(doleanceId: id);
        },
      ),
      
      // Chat Route
      GoRoute(
        path: '/chat/:doleanceId',
        name: 'chat',
        builder: (context, state) {
          final doleanceId = int.parse(state.pathParameters['doleanceId']!);
          final title = state.uri.queryParameters['title'] ?? 'Chat';
          return ChatScreen(doleanceId: doleanceId, title: title);
        },
      ),
    ],
  );
}
