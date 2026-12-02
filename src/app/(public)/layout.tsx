import { Footer } from "@/components/shell/Footer";
import { Navbar } from "@/components/shell/Navbar";
import { BackToTop } from "@/components/ui/BackToTop";
import { ToastProvider } from "@/components/ui/Toast";
import { getSiteSettings } from "@/lib/db/settings";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <ToastProvider>
      <div className="relative min-h-screen overflow-x-clip">
        <a href="#main" className="btn btn-p fixed left-4 top-4 z-[100] -translate-y-24 focus:translate-y-0">
          Skip to content
        </a>
        <Navbar siteName={settings.site_name} />
        <main id="main">{children}</main>
        <Footer settings={settings} />
        <BackToTop />
      </div>
    </ToastProvider>
  );
}
