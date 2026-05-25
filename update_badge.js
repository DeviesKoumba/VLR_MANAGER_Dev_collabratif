const fs = require('fs');

let content = fs.readFileSync('frontend/src/App.jsx', 'utf8');

const target = `  const demanderPermissionPush = async (userId) => {
    if (Capacitor.isNativePlatform()) {
      await PushNotifications.removeAllListeners();`;

const replacement = `  const demanderPermissionPush = async (userId) => {
    if (Capacitor.isNativePlatform()) {
      await PushNotifications.removeAllListeners();
      await PushNotifications.removeAllDeliveredNotifications(); // Clear OS badge on start`;

content = content.replace(target, replacement);

fs.writeFileSync('frontend/src/App.jsx', content, 'utf8');
