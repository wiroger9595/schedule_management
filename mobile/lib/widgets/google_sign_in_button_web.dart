import 'package:flutter/material.dart';
import 'package:google_sign_in_web/web_only.dart' as gsi_web;

/// Web implementation - uses Google Identity Services renderButton.
/// Requires <meta name="google-signin-client_id"> in index.html.
Widget buildGoogleSignInButton(VoidCallback onPressed) {
  return SizedBox(
    width: double.infinity,
    height: 54,
    child: gsi_web.renderButton(
      configuration: gsi_web.GSIButtonConfiguration(
        theme: gsi_web.GSIButtonTheme.outline,
        type: gsi_web.GSIButtonType.standard,
        size: gsi_web.GSIButtonSize.large,
        shape: gsi_web.GSIButtonShape.pill,
        logoAlignment: gsi_web.GSIButtonLogoAlignment.left,
        // GIS 上限 400px，給滿讓它撐成長條
        minimumWidth: 400,
      ),
    ),
  );
}
