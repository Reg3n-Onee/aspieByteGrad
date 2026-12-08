import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import ThemeProvider from "@/components/ThemeProvider";
import Topbar from "@/components/Topbar";

// Everything under /dashboard shares the same shell: the theme/font-size
// context (seeded from the user's saved settings) and the top navigation
// bar. The middleware already blocks logged-out visitors from getting
// here, but this layout still re-checks — the same "never trust that
// another file already did it" rule as the dashboard page itself.
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <ThemeProvider initialTheme={user.theme} initialFontSize={user.fontSize}>
      <div className="flex min-h-screen flex-col" style={{ background: "var(--color-sixth)" }}>
        <Topbar firstName={user.firstName} />
        <div className="flex-1">{children}</div>
      </div>
    </ThemeProvider>
  );
}
