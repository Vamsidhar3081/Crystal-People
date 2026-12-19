import Navbar from './Navbar.jsx';

export default function AppShell({ children }) {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-gradient-to-b from-brand-100/70 via-frost to-transparent dark:from-brand-900/30 dark:via-night dark:to-transparent" />
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
