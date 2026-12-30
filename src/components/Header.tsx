import { getSiteSettings } from "@/lib/settings";
import { HeaderClient } from "./HeaderClient";
import { Logo } from "./Logo";
import { MainNav } from "./MainNav";

export async function Header() {
  const settings = await getSiteSettings();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Logo />
        <MainNav />
        <HeaderClient siteName={settings.siteName} />
      </div>
    </header>
  );
}
