import 'package:flutter/material.dart';

class AppTheme {
  // Couleurs principales
  static const Color primaryColor = Color(0xFF8B5CF6); // Purple-600
  static const Color secondaryColor = Color(0xFFEC4899); // Pink-500
  static const Color accentColor = Color(0xFF3B82F6); // Blue-500
  static const Color backgroundColor = Color(0xFF0F172A); // Slate-900
  static const Color surfaceColor = Color(0xFF1E293B); // Slate-800
  static const Color cardColor = Color(0xFF334155); // Slate-700

  // Couleurs de texte
  static const Color textPrimary = Color(0xFFF8FAFC); // Slate-50
  static const Color textSecondary = Color(0xFF94A3B8); // Slate-400
  static const Color textMuted = Color(0xFF64748B); // Slate-500

  // Couleurs de statut
  static const Color successColor = Color(0xFF10B981); // Emerald-500
  static const Color warningColor = Color(0xFFF59E0B); // Amber-500
  static const Color errorColor = Color(0xFFEF4444); // Red-500

  // Couleurs de gradient
  static const List<Color> primaryGradient = [Color(0xFF8B5CF6), Color(0xFFEC4899)];
  static const List<Color> backgroundGradient = [
    Color(0xFF0F172A),
    Color(0xFF1E1B4B),
    Color(0xFF0F172A),
  ];

  static ThemeData get lightTheme {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      primarySwatch: _createMaterialColor(primaryColor),
      primaryColor: primaryColor,
      scaffoldBackgroundColor: Colors.white,
      fontFamily: 'Inter',
    );
  }

  static ThemeData get darkTheme {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      primarySwatch: _createMaterialColor(primaryColor),
      primaryColor: primaryColor,
      scaffoldBackgroundColor: backgroundColor,
      cardColor: surfaceColor,
      fontFamily: 'Inter',
      
      // Configuration des couleurs
      colorScheme: const ColorScheme.dark(
        primary: primaryColor,
        secondary: secondaryColor,
        surface: surfaceColor,
        background: backgroundColor,
        onPrimary: Colors.white,
        onSecondary: Colors.white,
        onSurface: textPrimary,
        onBackground: textPrimary,
        error: errorColor,
      ),
      
      // Configuration des composants
      appBarTheme: const AppBarTheme(
        backgroundColor: Colors.transparent,
        foregroundColor: textPrimary,
        elevation: 0,
        centerTitle: false,
        titleTextStyle: TextStyle(
          color: textPrimary,
          fontSize: 24,
          fontWeight: FontWeight.w900, // Black weight like web app
          fontFamily: 'Inter',
        ),
      ),
      
      cardTheme: CardTheme(
        color: surfaceColor.withOpacity(0.8),
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(24), // Rounded-3xl like web app
          side: BorderSide(
            color: primaryColor.withOpacity(0.2),
            width: 1,
          ),
        ),
      ),
      
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: primaryColor,
          foregroundColor: Colors.white,
          elevation: 8,
          shadowColor: primaryColor.withOpacity(0.3),
          padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16), // Rounded-2xl like web app
          ),
          textStyle: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w700, // Bold like web app
            fontFamily: 'Inter',
          ),
        ),
      ),
      
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: const Color(0xFF1F2937).withOpacity(0.5), // Gray-800 with opacity
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16), // Rounded-2xl like web app
          borderSide: BorderSide(
            color: primaryColor.withOpacity(0.3),
          ),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: BorderSide(
            color: primaryColor.withOpacity(0.3),
          ),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(
            color: Color(0xFFA78BFA), // Purple-400 like web app
            width: 2,
          ),
        ),
        hintStyle: const TextStyle(
          color: Color(0xFF9CA3AF), // Gray-400
          fontSize: 16,
        ),
        labelStyle: const TextStyle(
          color: Color(0xFFE5E7EB), // Gray-200
          fontSize: 16,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }

  static MaterialColor _createMaterialColor(Color color) {
    List strengths = <double>[.05];
    Map<int, Color> swatch = {};
    final int r = color.red, g = color.green, b = color.blue;

    for (int i = 1; i < 10; i++) {
      strengths.add(0.1 * i);
    }
    for (var strength in strengths) {
      final double ds = 0.5 - strength;
      swatch[(strength * 1000).round()] = Color.fromRGBO(
        r + ((ds < 0 ? r : (255 - r)) * ds).round(),
        g + ((ds < 0 ? g : (255 - g)) * ds).round(),
        b + ((ds < 0 ? b : (255 - b)) * ds).round(),
        1,
      );
    }
    return MaterialColor(color.value, swatch);
  }
}

// Extensions pour les couleurs
extension AppColors on BuildContext {
  Color get primaryColor => AppTheme.primaryColor;
  Color get secondaryColor => AppTheme.secondaryColor;
  Color get accentColor => AppTheme.accentColor;
  Color get backgroundColor => AppTheme.backgroundColor;
  Color get surfaceColor => AppTheme.surfaceColor;
  Color get cardColor => AppTheme.cardColor;
  Color get textPrimary => AppTheme.textPrimary;
  Color get textSecondary => AppTheme.textSecondary;
  Color get textMuted => AppTheme.textMuted;
  Color get successColor => AppTheme.successColor;
  Color get warningColor => AppTheme.warningColor;
  Color get errorColor => AppTheme.errorColor;
  
  // Web app specific gradients
  List<Color> get primaryGradient => AppTheme.primaryGradient;
  List<Color> get backgroundGradient => AppTheme.backgroundGradient;
}
