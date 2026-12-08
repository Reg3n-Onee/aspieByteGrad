import ThemeSettings from "./ThemeSettings";

// Replaces the old Settings.jsx. We dropped the "Account", "Security", and
// "Notifications" tabs — they rendered in the old project but had no real
// functionality behind them (no upload, no password change, no
// notifications to configure). Appearance is the one tab that did
// something real, so it's the one we ported.
export default function SettingsPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-8">
      <ThemeSettings />
    </main>
  );
}
