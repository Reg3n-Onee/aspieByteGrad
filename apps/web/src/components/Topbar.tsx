import Link from "next/link";
import LogoutButton from "./LogoutButton";

// Replaces the old Dashboard.jsx header, present at the top of every
// logged-in page.
export default function Topbar({ firstName }: { firstName: string }) {
  return (
    <header
      className="flex h-16 w-full items-center justify-between px-6"
      style={{ background: "var(--color-fifth)", color: "var(--color-secondary)" }}
    >
      <Link href="/dashboard" className="text-2xl font-bold">
        aspieByte
      </Link>
      <nav className="flex items-center gap-6 text-lg font-medium">
        <Link href="/dashboard/courses">Courses</Link>
        <Link href="/dashboard/assessment">Assessment</Link>
        <Link href="/dashboard/settings">Settings</Link>
        <span className="text-sm font-normal opacity-80">Hi, {firstName}</span>
        <LogoutButton />
      </nav>
    </header>
  );
}
