import {
  CalendarCheck,
  CreditCard,
  Image,
  LayoutDashboard,
  LogOut,
  MapPin,
  Megaphone,
  Settings2,
  Sparkles,
  Star,
  Trophy,
  Users,
} from "lucide-react";
import { NavLink, Outlet } from "react-router";

import { useAuth } from "~/features/auth/auth-provider";
import { cn } from "~/lib/utils";

type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
};

const adminItems: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Bookings", href: "/admin/bookings", icon: CalendarCheck },
  { label: "Payments", href: "/admin/payments", icon: CreditCard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Sports", href: "/admin/sports", icon: Trophy },
  { label: "Time Slots", href: "/admin/time-slots", icon: Settings2 },
  { label: "Court Slots", href: "/admin/court-slots", icon: Settings2 },
  { label: "Maintenance", href: "/admin/maintenance", icon: Settings2 },
  { label: "Amenities", href: "/admin/amenities", icon: Sparkles },
  { label: "Venue Content", href: "/admin/venue-content", icon: Sparkles },
  { label: "Promos", href: "/admin/promos", icon: Megaphone },
  { label: "Banners", href: "/admin/banners", icon: Image },
  { label: "Venues", href: "/admin/venues", icon: MapPin },
  { label: "Courts", href: "/admin/courts", icon: LayoutDashboard },
  { label: "Reviews", href: "/admin/reviews", icon: Star },
];

const ownerItems: NavItem[] = [
  { label: "Dashboard", href: "/owner", icon: LayoutDashboard },
  { label: "Venues", href: "/owner/venues", icon: MapPin },
  { label: "Courts", href: "/owner/courts", icon: LayoutDashboard },
  { label: "Bookings", href: "/owner/bookings", icon: CalendarCheck },
  { label: "Payments", href: "/owner/payments", icon: CreditCard },
  { label: "Reviews", href: "/owner/reviews", icon: Star },
];

type DashboardShellProps = {
  title: string;
  description: string;
  variant: "admin" | "owner";
};

export function DashboardShell({ title, description, variant }: DashboardShellProps) {
  const { profile, signOut } = useAuth();
  const items = variant === "admin" ? adminItems : ownerItems;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-slate-200 border-r bg-white lg:block">
        <div className="flex h-full flex-col">
          <div className="border-slate-200 border-b px-6 py-5">
            <p className="font-semibold text-lg">Aerobook</p>
            <p className="text-slate-500 text-sm capitalize">{variant} panel</p>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-4">
            {items.map((item) => (
              <NavLink
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 font-medium text-sm",
                    isActive
                      ? "bg-slate-950 text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                  )
                }
                end={item.href === `/${variant}`}
                key={item.href}
                to={item.href}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="border-slate-200 border-t p-4">
            <p className="truncate font-medium text-sm">{profile?.email ?? "Signed in"}</p>
            <button
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md border border-slate-200 px-3 py-2 font-medium text-slate-700 text-sm hover:bg-slate-50"
              onClick={() => void signOut()}
              type="button"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="border-slate-200 border-b bg-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:px-8">
            <div>
              <p className="text-slate-500 text-sm capitalize">{variant} workspace</p>
              <h1 className="font-semibold text-2xl tracking-normal">{title}</h1>
              <p className="mt-1 text-slate-600 text-sm">{description}</p>
            </div>
            <nav className="-mx-1 flex gap-2 overflow-x-auto pb-1 lg:hidden">
              {items.map((item) => (
                <NavLink
                  className={({ isActive }) =>
                    cn(
                      "inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 font-medium text-sm",
                      isActive ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-700"
                    )
                  }
                  end={item.href === `/${variant}`}
                  key={item.href}
                  to={item.href}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
