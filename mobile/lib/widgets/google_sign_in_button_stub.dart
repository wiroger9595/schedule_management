import 'dart:math' as math;

import 'package:easy_localization/easy_localization.dart';
import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

/// Stub implementation for non-web platforms.
/// On iOS/Android, we use the standard button with signIn().
Widget buildGoogleSignInButton(VoidCallback onPressed) {
  return SizedBox(
    width: double.infinity,
    height: 54,
    child: OutlinedButton.icon(
      onPressed: onPressed,
      icon: const _GoogleLogo(size: 20),
      label: Text('signInWithGoogle'.tr()),
      style: OutlinedButton.styleFrom(
        foregroundColor: AppTheme.textPrimary,
        backgroundColor: AppTheme.surface,
        side: const BorderSide(color: AppTheme.border, width: 1.5),
      ),
    ),
  );
}

/// 專案沒有 flutter_svg，也沒有官方 logo 圖檔，所以四色 G 直接畫出來。
class _GoogleLogo extends StatelessWidget {
  final double size;
  const _GoogleLogo({required this.size});

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      size: Size.square(size),
      painter: _GoogleLogoPainter(),
    );
  }
}

class _GoogleLogoPainter extends CustomPainter {
  static const _blue = Color(0xFF4285F4);
  static const _red = Color(0xFFEA4335);
  static const _yellow = Color(0xFFFBBC05);
  static const _green = Color(0xFF34A853);

  @override
  void paint(Canvas canvas, Size size) {
    final stroke = size.width * 0.26;
    final ring = Rect.fromCircle(
      center: Offset(size.width / 2, size.height / 2),
      radius: (size.width - stroke) / 2,
    );
    final paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = stroke;

    void arc(Color color, double startDeg, double sweepDeg) {
      canvas.drawArc(
        ring,
        startDeg * math.pi / 180,
        sweepDeg * math.pi / 180,
        false,
        paint..color = color,
      );
    }

    arc(_red, -135, 90);   // 上
    arc(_yellow, 135, 90); // 左
    arc(_green, 45, 90);   // 下
    arc(_blue, -20, 65);   // 右下，-45 ~ -20 的缺口是 G 的開口

    // 中間往右的橫槓
    final barTop = size.height / 2 - stroke / 2;
    canvas.drawRect(
      Rect.fromLTRB(size.width * 0.5, barTop, size.width * 0.96, barTop + stroke),
      Paint()..color = _blue,
    );
  }

  @override
  bool shouldRepaint(_GoogleLogoPainter oldDelegate) => false;
}
