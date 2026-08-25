import 'package:easy_localization/easy_localization.dart';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../services/api_service.dart';
import '../providers/auth_provider.dart';
import '../providers/settings_provider.dart';
import '../providers/subscription_provider.dart';
import '../theme/app_theme.dart';
import '../utils/constants.dart';
import '../widgets/user_avatar.dart';
import 'ai_key_screen.dart';
import 'paywall_screen.dart';
import 'profile_screen.dart';
import 'invitations_screen.dart';
import 'main_shell.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  String _defaultSending = 'line';
  String _transportMode = 'car';
  int _duration = 60;
  int _beforeStart = 60;
  int _beforeLeave = 60;

  // 分鐘數選項；提醒用的間隔比行程長度密，因為多數人只調到 15/30 分
  static const _durationOptions = [30, 60, 90, 120, 180, 240];
  static const _reminderOptions = [10, 15, 30, 60, 120];

  static const _languages = [
    {'label': '繁體中文', 'locale': Locale('zh', 'TW')},
    {'label': 'English', 'locale': Locale('en')},
  ];

  static List<Map<String, String>> _statusItems(BuildContext context) => [
    {'status': ScheduleStatus.pending,     'label': 'statusPending'.tr()},
    {'status': ScheduleStatus.comingSoon,  'label': 'statusComingSoon'.tr()},
    {'status': ScheduleStatus.active,      'label': 'statusActive'.tr()},
    {'status': ScheduleStatus.attend,      'label': 'statusAttend'.tr()},
    {'status': ScheduleStatus.notGoing,    'label': 'statusNotGoing'.tr()},
    {'status': ScheduleStatus.notAttended, 'label': 'statusNotAttend'.tr()},
    {'status': ScheduleStatus.cancel,      'label': 'statusCancelled'.tr()},
  ];

  // value 要跟 add_schedule_screen.transportModes 一致，後端也用同一組
  List<Map<String, String>> get _transportItems => [
    {'value': 'car',        'label': 'car'.tr()},
    {'value': 'motorcycle', 'label': 'motorcycle'.tr()},
    {'value': 'transit',    'label': 'transit'.tr()},
    {'value': 'bike',       'label': 'bicycle'.tr()},
    {'value': 'walk',       'label': 'walkMode'.tr()},
  ];

  static String _minutesLabel(int minutes) {
    if (minutes < 60) return '$minutes ${'minutes'.tr()}';
    final hours = minutes / 60;
    final text = hours == hours.roundToDouble()
        ? '${hours.round()}'
        : hours.toStringAsFixed(1);
    return '$text ${'hours'.tr()}';
  }

  List<Map<String, String>> get _notificationItems => [
    {'value': 'line',  'label': 'notificationLine'.tr()},
    {'value': 'sms',   'label': 'notificationSMSShort'.tr()},
    {'value': 'email', 'label': 'notificationEmail'.tr()},
  ];

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final user = context.read<AuthProvider>().user;
      final sending = user?['default_sending'];
      if (sending != null && sending is String) setState(() => _defaultSending = sending);
      setState(() {
        _transportMode = user?['default_transport_mode'] as String? ?? 'car';
        _duration      = user?['default_duration_minutes'] as int? ?? 60;
        _beforeStart   = user?['default_reminder_before_start_minutes'] as int? ?? 60;
        _beforeLeave   = user?['default_reminder_before_leave_minutes'] as int? ?? 60;
      });
      context.read<SubscriptionProvider>().refresh();
    });
  }

  Future<void> _setNotificationMethod(String value) async {
    setState(() => _defaultSending = value);
    try {
      await context.read<AuthProvider>().updateProfile({'default_sending': value});
    } catch (_) {
      if (mounted) {
        final auth = context.read<AuthProvider>();
        setState(() => _defaultSending = auth.user?['default_sending'] ?? 'line');
      }
    }
  }

  /// 樂觀更新 UI，存失敗就退回 server 上的值（同 _setNotificationMethod 的處理）
  Future<void> _savePref(String field, Object value, void Function(Object?) apply) async {
    final auth = context.read<AuthProvider>();
    final previous = auth.user?[field];
    setState(() => apply(value));
    try {
      await auth.updateProfile({field: value});
    } catch (_) {
      if (mounted) setState(() => apply(previous));
    }
  }

  /// pro 用自己的 key → 不限次數；free → 顯示本月還剩幾次
  String _planValue(SubscriptionProvider subscription) {
    // BYOK 只影響 AI token 誰出錢，不影響行程數量上限，所以這裡不看 usingOwnKey
    if (subscription.isPro) return 'subscriptionPro'.tr();
    final remaining = subscription.remaining;
    if (remaining == null) return 'subscriptionFree'.tr();
    return 'subscriptionFreeRemaining'.tr(namedArgs: {'count': '$remaining'});
  }

  void _logout() async {
    final auth = context.read<AuthProvider>();
    // 先清方案狀態，否則下一個登入的人會先看到上一個人的額度
    context.read<SubscriptionProvider>().reset();
    await auth.logout();
    if (!mounted) return;
    Navigator.of(context).pushNamedAndRemoveUntil('/login', (_) => false);
  }

  @override
  Widget build(BuildContext context) {
    final currentLocale = context.locale;
    final settings = context.watch<SettingsProvider>();
    final subscription = context.watch<SubscriptionProvider>();

    final selectedLangLabel = _languages.firstWhere(
      (l) => (l['locale'] as Locale) == currentLocale,
      orElse: () => _languages.first,
    )['label'] as String;

    final visibleCount = _statusItems(context).where((i) => settings.isVisible(i['status']!)).length;
    final totalCount   = _statusItems(context).length;

    final currentTransportLabel = _transportItems
        .firstWhere((t) => t['value'] == _transportMode, orElse: () => _transportItems.first)['label']!;

    final currentNotifLabel = _notificationItems
        .firstWhere((n) => n['value'] == _defaultSending, orElse: () => _notificationItems.first)['label']!;

    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        backgroundColor: AppTheme.surface,
        elevation: 0,
        automaticallyImplyLeading: false,
        leading: IconButton(
          icon: const Icon(Icons.menu_rounded),
          color: AppTheme.textSecond,
          onPressed: () => MainShellState.scaffoldKey.currentState?.openDrawer(),
        ),
        title: Text(
          'settings'.tr(),
          style: const TextStyle(
            color: AppTheme.textPrimary,
            fontWeight: FontWeight.w700,
            fontSize: 18,
          ),
        ),
      ),
      body: CustomScrollView(
        slivers: [
          // ── Profile header ────────────────────────────────
          SliverToBoxAdapter(child: _ProfileHeader()),

          // ── Account section ───────────────────────────────
          SliverToBoxAdapter(child: _SectionLabel('ACCOUNT')),
          SliverToBoxAdapter(
            child: _SettingsCard(children: [
              _SettingsTile(
                icon: Icons.language_outlined,
                label: 'language'.tr(),
                value: selectedLangLabel,
                onTap: () => _showLanguagePicker(context, currentLocale),
              ),
              const Divider(height: 1, indent: 56),
              _SettingsTile(
                icon: Icons.mail_outline_rounded,
                label: 'invitations'.tr(),
                onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const InvitationsScreen())),
              ),
            ]),
          ),

          // ── Subscription section ──────────────────────────
          SliverToBoxAdapter(child: _SectionLabel('SUBSCRIPTION')),
          SliverToBoxAdapter(
            child: _SettingsCard(children: [
              _SettingsTile(
                icon: Icons.auto_awesome_rounded,
                label: 'subscriptionPlan'.tr(),
                value: _planValue(subscription),
                onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const PaywallScreen())),
              ),
              const Divider(height: 1, indent: 56),
              // BYOK 不分方案都能設，免費額度用完的人靠這個繼續用
              _SettingsTile(
                icon: Icons.key_rounded,
                label: 'aiKeySettings'.tr(),
                value: subscription.hasAiKey
                    ? subscription.aiKey['model'] as String?
                    : 'aiKeyNotSet'.tr(),
                onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const AiKeyScreen())),
              ),
            ]),
          ),

          // ── Notifications section ─────────────────────────
          SliverToBoxAdapter(child: _SectionLabel('NOTIFICATIONS')),
          SliverToBoxAdapter(
            child: _SettingsCard(children: [
              _SettingsTile(
                icon: Icons.notifications_outlined,
                label: 'defaultNotificationMethod'.tr(),
                value: currentNotifLabel,
                onTap: () => _showNotifPicker(context),
              ),
            ]),
          ),

          // ── Schedule defaults section ─────────────────────
          SliverToBoxAdapter(child: _SectionLabel('DEFAULTS')),
          SliverToBoxAdapter(
            child: _SettingsCard(children: [
              _SettingsTile(
                icon: Icons.directions_car_outlined,
                label: 'defaultTransportMode'.tr(),
                value: currentTransportLabel,
                onTap: () => _showPicker<String>(
                  title: 'defaultTransportMode'.tr(),
                  values: _transportItems.map((t) => t['value']!).toList(),
                  selected: _transportMode,
                  labelOf: (v) => _transportItems
                      .firstWhere((t) => t['value'] == v)['label']!,
                  onSelected: (v) => _savePref(
                    'default_transport_mode', v,
                    (raw) => _transportMode = raw as String? ?? 'car',
                  ),
                ),
              ),
              const Divider(height: 1, indent: 56),
              _SettingsTile(
                icon: Icons.schedule_outlined,
                label: 'defaultDuration'.tr(),
                value: _minutesLabel(_duration),
                onTap: () => _showPicker<int>(
                  title: 'defaultDuration'.tr(),
                  values: _durationOptions,
                  selected: _duration,
                  labelOf: _minutesLabel,
                  onSelected: (v) => _savePref(
                    'default_duration_minutes', v,
                    (raw) => _duration = raw as int? ?? 60,
                  ),
                ),
              ),
              const Divider(height: 1, indent: 56),
              _SettingsTile(
                icon: Icons.notifications_active_outlined,
                label: 'reminderBeforeStart'.tr(),
                value: _minutesLabel(_beforeStart),
                onTap: () => _showPicker<int>(
                  title: 'reminderBeforeStart'.tr(),
                  values: _reminderOptions,
                  selected: _beforeStart,
                  labelOf: _minutesLabel,
                  onSelected: (v) => _savePref(
                    'default_reminder_before_start_minutes', v,
                    (raw) => _beforeStart = raw as int? ?? 60,
                  ),
                ),
              ),
              const Divider(height: 1, indent: 56),
              _SettingsTile(
                icon: Icons.directions_walk_rounded,
                label: 'reminderBeforeLeave'.tr(),
                value: _minutesLabel(_beforeLeave),
                onTap: () => _showPicker<int>(
                  title: 'reminderBeforeLeave'.tr(),
                  values: _reminderOptions,
                  selected: _beforeLeave,
                  labelOf: _minutesLabel,
                  onSelected: (v) => _savePref(
                    'default_reminder_before_leave_minutes', v,
                    (raw) => _beforeLeave = raw as int? ?? 60,
                  ),
                ),
              ),
            ]),
          ),
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 0),
              child: Text(
                'defaultsAppliedHint'.tr(),
                style: const TextStyle(fontSize: 12, color: AppTheme.textSecond),
              ),
            ),
          ),

          // ── Privacy section ───────────────────────────────
          SliverToBoxAdapter(child: _SectionLabel('PRIVACY')),
          SliverToBoxAdapter(
            child: _SettingsCard(children: [
              _SettingsTile(
                icon: Icons.list_alt_outlined,
                label: 'mySchedules'.tr(),
                value: '$visibleCount / $totalCount',
                onTap: () => _showStatusFilter(context, settings),
              ),
            ]),
          ),

          // ── Logout ────────────────────────────────────────
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 24, 16, 8),
              child: SizedBox(
                width: double.infinity,
                height: 54,
                child: OutlinedButton.icon(
                  icon: const Icon(Icons.logout_rounded),
                  label: Text('logout'.tr()),
                  style: OutlinedButton.styleFrom(
                    foregroundColor: AppTheme.statusC,
                    side: const BorderSide(color: AppTheme.statusC),
                  ),
                  onPressed: _logout,
                ),
              ),
            ),
          ),
          const SliverToBoxAdapter(child: SizedBox(height: 40)),
        ],
      ),
    );
  }

  void _showLanguagePicker(BuildContext context, Locale currentLocale) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (_) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Padding(
              padding: const EdgeInsets.only(bottom: 16),
              child: Text('language'.tr(), style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
            ),
            ..._languages.map((lang) {
              final locale    = lang['locale'] as Locale;
              final isSelected = currentLocale == locale;
              return ListTile(
                title: Text(lang['label'] as String, style: TextStyle(fontWeight: isSelected ? FontWeight.w700 : FontWeight.normal)),
                trailing: isSelected ? const Icon(Icons.check_rounded, color: AppTheme.primary) : null,
                onTap: () {
                  if (!isSelected) context.setLocale(locale);
                  Navigator.pop(context);
                },
              );
            }),
          ],
        ),
      ),
    );
  }

  void _showNotifPicker(BuildContext context) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (_) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Padding(
              padding: const EdgeInsets.only(bottom: 16),
              child: Text('defaultNotificationMethod'.tr(), style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
            ),
            ..._notificationItems.map((item) {
              final isSelected = _defaultSending == item['value'];
              return ListTile(
                title: Text(item['label']!, style: TextStyle(fontWeight: isSelected ? FontWeight.w700 : FontWeight.normal)),
                trailing: isSelected ? const Icon(Icons.check_rounded, color: AppTheme.primary) : null,
                onTap: () {
                  _setNotificationMethod(item['value']!);
                  Navigator.pop(context);
                },
              );
            }),
          ],
        ),
      ),
    );
  }

  void _showPicker<T>({
    required String title,
    required List<T> values,
    required T selected,
    required String Function(T) labelOf,
    required ValueChanged<T> onSelected,
  }) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (_) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Padding(
              padding: const EdgeInsets.only(bottom: 16),
              child: Text(title, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
            ),
            ...values.map((value) {
              final isSelected = value == selected;
              return ListTile(
                title: Text(labelOf(value), style: TextStyle(fontWeight: isSelected ? FontWeight.w700 : FontWeight.normal)),
                trailing: isSelected ? const Icon(Icons.check_rounded, color: AppTheme.primary) : null,
                onTap: () {
                  if (!isSelected) onSelected(value);
                  Navigator.pop(context);
                },
              );
            }),
          ],
        ),
      ),
    );
  }

  void _showStatusFilter(BuildContext context, SettingsProvider settings) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (_) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Padding(
              padding: const EdgeInsets.only(bottom: 16),
              child: Text('mySchedules'.tr(), style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
            ),
            ..._statusItems(context).map((item) {
              final status    = item['status']!;
              final isChecked = settings.isVisible(status);
              return CheckboxListTile(
                value: isChecked,
                activeColor: AppTheme.primary,
                title: Text(item['label']!),
                onChanged: (val) => settings.setStatusVisible(status, val ?? false),
              );
            }),
            const SizedBox(height: 8),
          ],
        ),
      ),
    );
  }
}

// ── Sub-widgets ────────────────────────────────────────────────────────────────

class _ProfileHeader extends StatefulWidget {
  @override
  State<_ProfileHeader> createState() => _ProfileHeaderState();
}

class _ProfileHeaderState extends State<_ProfileHeader> {
  bool _isUploading = false;

  /// 直接從設定頁換頭像：選圖 → 上傳 → 重抓 profile 讓所有頭像一起換掉
  Future<void> _changePhoto() async {
    if (_isUploading) return;

    final picked = await ImagePicker().pickImage(
      source: ImageSource.gallery,
      maxWidth: 800,
      maxHeight: 800,
      imageQuality: 85,
    );
    if (picked == null) return;

    setState(() => _isUploading = true);
    try {
      final bytes = await picked.readAsBytes();
      await ApiService().uploadProfilePhoto(bytes, picked.name);
      if (!mounted) return;
      // upload-photo 只回 URL，profile 要重抓才會更新 AuthProvider.user
      await context.read<AuthProvider>().fetchUserProfile();
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('profileUpdated'.tr())),
      );
    } catch (_) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('imageUploadFailed'.tr())),
      );
    } finally {
      if (mounted) setState(() => _isUploading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Consumer<AuthProvider>(
      builder: (_, auth, __) {
        final user  = auth.user ?? {};
        final name  = (user['full_name'] as String?)?.isNotEmpty == true ? user['full_name'] as String : 'user'.tr();
        final email = (user['email'] as String?) ?? '';
        final image = user['profile_image_path'] as String?;

        return Container(
          color: AppTheme.surface,
          padding: const EdgeInsets.fromLTRB(20, 24, 20, 24),
          child: Column(
            children: [
              // Avatar
              Stack(
                alignment: Alignment.center,
                children: [
                  Container(
                    width: 90,
                    height: 90,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(color: AppTheme.primary, width: 3),
                    ),
                    child: GestureDetector(
                      onTap: _changePhoto,
                      child: UserAvatar(radius: 43, imageUrl: image),
                    ),
                  ),
                  if (_isUploading)
                    Container(
                      width: 90,
                      height: 90,
                      decoration: const BoxDecoration(
                        shape: BoxShape.circle,
                        color: Colors.black38,
                      ),
                      child: const Center(
                        child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                      ),
                    )
                  else
                    Positioned(
                      right: 0,
                      bottom: 0,
                      child: GestureDetector(
                        onTap: _changePhoto,
                        child: Container(
                          padding: const EdgeInsets.all(6),
                          decoration: BoxDecoration(
                            color: AppTheme.primary,
                            shape: BoxShape.circle,
                            border: Border.all(color: AppTheme.surface, width: 2),
                          ),
                          child: const Icon(Icons.camera_alt_rounded, size: 16, color: Colors.white),
                        ),
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 16),
              Text(
                name,
                style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: AppTheme.textPrimary),
              ),
              const SizedBox(height: 4),
              Text(email, style: const TextStyle(fontSize: 14, color: AppTheme.textSecond)),
              const SizedBox(height: 16),
              OutlinedButton(
                onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => ProfileScreen())),
                child: Text('edit'.tr()),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _SectionLabel extends StatelessWidget {
  final String label;
  const _SectionLabel(this.label);

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 24, 20, 8),
      child: Text(
        label,
        style: const TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w800,
          color: AppTheme.primary,
          letterSpacing: 1.2,
        ),
      ),
    );
  }
}

class _SettingsCard extends StatelessWidget {
  final List<Widget> children;
  const _SettingsCard({required this.children});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Material(
        color: AppTheme.surface,
        clipBehavior: Clip.antiAlias,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: BorderSide(color: AppTheme.border),
        ),
        child: Column(children: children),
      ),
    );
  }
}

class _SettingsTile extends StatelessWidget {
  final IconData icon;
  final String label;
  final String? value;
  final VoidCallback onTap;
  const _SettingsTile({required this.icon, required this.label, this.value, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return ListTile(
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 2),
      leading: Container(
        width: 36,
        height: 36,
        decoration: BoxDecoration(
          color: AppTheme.primaryLight,
          borderRadius: BorderRadius.circular(10),
        ),
        child: Icon(icon, color: AppTheme.primary, size: 20),
      ),
      title: Text(label, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w500, color: AppTheme.textPrimary)),
      subtitle: value != null ? Text(value!, style: const TextStyle(fontSize: 13, color: AppTheme.textSecond)) : null,
      trailing: const Icon(Icons.chevron_right_rounded, color: AppTheme.textMuted, size: 20),
      onTap: onTap,
    );
  }
}
