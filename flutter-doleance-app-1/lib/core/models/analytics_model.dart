class AnalyticsData {
  final UserStats userStats;
  final DoleanceStats doleanceStats;
  final List<ChartData> monthlyData;
  final List<CategoryData> categoryData;

  AnalyticsData({
    required this.userStats,
    required this.doleanceStats,
    required this.monthlyData,
    required this.categoryData,
  });

  factory AnalyticsData.fromJson(Map<String, dynamic> json) {
    return AnalyticsData(
      userStats: UserStats.fromJson(json['user_stats']),
      doleanceStats: DoleanceStats.fromJson(json['doleance_stats']),
      monthlyData: (json['monthly_data'] as List)
          .map((item) => ChartData.fromJson(item))
          .toList(),
      categoryData: (json['category_data'] as List)
          .map((item) => CategoryData.fromJson(item))
          .toList(),
    );
  }

  AnalyticsData copyWith({
    UserStats? userStats,
    DoleanceStats? doleanceStats,
    List<ChartData>? monthlyData,
    List<CategoryData>? categoryData,
  }) {
    return AnalyticsData(
      userStats: userStats ?? this.userStats,
      doleanceStats: doleanceStats ?? this.doleanceStats,
      monthlyData: monthlyData ?? this.monthlyData,
      categoryData: categoryData ?? this.categoryData,
    );
  }
}

class UserStats {
  final int totalUsers;
  final int totalCitoyens;
  final int totalAgents;
  final int totalAdmins;
  final int activeUsers;

  UserStats({
    required this.totalUsers,
    required this.totalCitoyens,
    required this.totalAgents,
    required this.totalAdmins,
    required this.activeUsers,
  });

  factory UserStats.fromJson(Map<String, dynamic> json) {
    return UserStats(
      totalUsers: json['total_users'],
      totalCitoyens: json['total_citoyens'],
      totalAgents: json['total_agents'],
      totalAdmins: json['total_admins'],
      activeUsers: json['active_users'],
    );
  }
}

class DoleanceStats {
  final int totalDoleances;
  final int pendingDoleances;
  final int inProgressDoleances;
  final int resolvedDoleances;
  final int rejectedDoleances;
  final double averageResolutionTime;

  DoleanceStats({
    required this.totalDoleances,
    required this.pendingDoleances,
    required this.inProgressDoleances,
    required this.resolvedDoleances,
    required this.rejectedDoleances,
    required this.averageResolutionTime,
  });

  factory DoleanceStats.fromJson(Map<String, dynamic> json) {
    return DoleanceStats(
      totalDoleances: json['total_doleances'],
      pendingDoleances: json['pending_doleances'],
      inProgressDoleances: json['in_progress_doleances'],
      resolvedDoleances: json['resolved_doleances'],
      rejectedDoleances: json['rejected_doleances'],
      averageResolutionTime: json['average_resolution_time'].toDouble(),
    );
  }
}

class ChartData {
  final String month;
  final int count;
  final String type;

  ChartData({
    required this.month,
    required this.count,
    required this.type,
  });

  factory ChartData.fromJson(Map<String, dynamic> json) {
    return ChartData(
      month: json['month'],
      count: json['count'],
      type: json['type'],
    );
  }
}

class CategoryData {
  final String name;
  final int count;
  final double percentage;

  CategoryData({
    required this.name,
    required this.count,
    required this.percentage,
  });

  factory CategoryData.fromJson(Map<String, dynamic> json) {
    return CategoryData(
      name: json['name'],
      count: json['count'],
      percentage: json['percentage'].toDouble(),
    );
  }
}
