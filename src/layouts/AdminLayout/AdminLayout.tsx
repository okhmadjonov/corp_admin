import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Avatar } from "@/components/Avatar/Avatar";
import { Icon, type IconName } from "@/components/Icon/Icon";
import { Menu } from "@/components/Menu/Menu";
import { Modal } from "@/components/Modal/Modal";
import { ChangePasswordForm } from "@/features/auth/ChangePasswordForm";
import { useAuth } from "@/features/auth/useAuth";
import { LogoMark } from "@/components/Logo/Logo";
import { ordersApi } from "@/api/orders";
import { resetDb } from "@/api/mock/db";
import { isDemo } from "@/api/mode";
import type { RoleName } from "@/types/domain";
import { formatPhone } from "@/utils/format";
import { ROLE_LABELS } from "@/utils/roles";
import { siteUrl } from "@/utils/site";
import { prefs, useTheme } from "@/utils/useTheme";
import styles from "./AdminLayout.module.scss";

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
  end?: boolean;
  roles?: RoleName[];
  /** yonida sanoq (masalan, kutilayotgan so'rovlar) */
  counter?: "pendingOrders";
}

const NAV: { title: string; items: NavItem[] }[] = [
  {
    title: "Umumiy",
    items: [{ to: "/", label: "Bosh sahifa", icon: "dashboard", end: true }],
  },
  {
    title: "Katalog",
    items: [
      { to: "/products", label: "Lekalolar", icon: "scissors" },
      { to: "/references", label: "Ma'lumotnomalar", icon: "layers" },
    ],
  },
  {
    title: "Savdo",
    items: [
      { to: "/orders", label: "Buyurtmalar", icon: "receipt", counter: "pendingOrders" },
      { to: "/purchases", label: "Xaridlar", icon: "gift" },
    ],
  },
  {
    title: "Tizim",
    items: [{ to: "/users", label: "Foydalanuvchilar", icon: "users", roles: ["SuperAdmin"] }],
  },
];

const COLLAPSE_KEY = "admin-sidebar-collapsed";

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const qc = useQueryClient();
  const { data: counts } = useQuery({
    queryKey: ["orders", "counts"],
    queryFn: ordersApi.counts,
    refetchInterval: 60_000,
  });
  const pendingOrders = counts?.Pending ?? 0;
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(() => prefs.get(COLLAPSE_KEY) === "1");
  const [drawer, setDrawer] = useState(false); // telefondagi ochiq menyu
  const [passwordOpen, setPasswordOpen] = useState(false);

  // sahifa almashsa telefondagi menyu yopiladi (render paytida — effektsiz)
  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setDrawer(false);
  }

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawer(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawer]);

  const toggleCollapsed = () => {
    setCollapsed((v) => {
      prefs.set(COLLAPSE_KEY, v ? "0" : "1");
      return !v;
    });
  };

  const sections = NAV.map((s) => ({
    ...s,
    items: s.items.filter((i) => !i.roles || (user && i.roles.includes(user.role))),
  })).filter((s) => s.items.length > 0);

  const site = siteUrl();

  return (
    <div className={`${styles.shell} ${collapsed ? styles.collapsed : ""}`}>
      <a href="#main" className={styles.skip}>
        Asosiy qismga o'tish
      </a>

      {/* ---------- yon panel ---------- */}
      <aside className={`${styles.sidebar} ${drawer ? styles.open : ""}`} aria-label="Asosiy menyu">
        <div className={styles.brand}>
          <span className={styles.logo}>
            <LogoMark size={34} />
            <span className={styles.logoFull}>
              <strong>D&amp;S</strong>
              <span>Admin panel</span>
            </span>
          </span>
          <button
            type="button"
            className={styles.drawerClose}
            onClick={() => setDrawer(false)}
            aria-label="Menyuni yopish"
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        <nav className={styles.nav}>
          {sections.map((section) => (
            <div key={section.title} className={styles.group}>
              <span className={styles.groupTitle}>{section.title}</span>
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}
                >
                  <Icon name={item.icon} size={18} />
                  <span className={styles.linkText}>{item.label}</span>
                  {item.counter === "pendingOrders" && pendingOrders > 0 && (
                    <span className={styles.counter} aria-label={`${pendingOrders} ta kutilayotgan buyurtma`}>
                      {pendingOrders > 99 ? "99+" : pendingOrders}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          {site && (
            <a
              href={site}
              target="_blank"
              rel="noreferrer"
              className={styles.link}
              title={collapsed ? "Saytni ochish" : undefined}
            >
              <Icon name="external" size={18} />
              <span className={styles.linkText}>Saytni ochish</span>
            </a>
          )}
          <button
            type="button"
            className={`${styles.link} ${styles.collapseBtn}`}
            onClick={toggleCollapsed}
            title={collapsed ? "Menyuni kengaytirish" : "Menyuni yig'ish"}
          >
            <Icon name={collapsed ? "chevronRight" : "chevronLeft"} size={18} />
            <span className={styles.linkText}>Menyuni yig'ish</span>
          </button>
        </div>
      </aside>

      {drawer && <div className={styles.backdrop} onClick={() => setDrawer(false)} aria-hidden="true" />}

      {/* ---------- asosiy qism ---------- */}
      <div className={styles.main}>
        <header className={styles.topbar}>
          <button
            type="button"
            className={`${styles.iconBtn} ${styles.burger}`}
            onClick={() => setDrawer(true)}
            aria-label="Menyuni ochish"
          >
            <Icon name="menu" size={20} />
          </button>

          <div className={styles.topbarSpacer} />

          <Menu
            triggerLabel="Yangi qo'shish"
            triggerClassName={styles.createBtn}
            trigger={
              <>
                <Icon name="plus" size={16} />
                <span>Yangi</span>
              </>
            }
            items={[
              { label: "Yangi lekalo", icon: "scissors", onSelect: () => navigate("/products/new") },
              { label: "Lekalo sovg'a qilish", icon: "gift", onSelect: () => navigate("/purchases?grant=1") },
            ]}
          />

          <button
            type="button"
            className={styles.iconBtn}
            onClick={toggle}
            aria-label={theme === "dark" ? "Yorug' tema" : "Qorong'i tema"}
            title={theme === "dark" ? "Yorug' tema" : "Qorong'i tema"}
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
          </button>

          {user && (
            <Menu
              triggerLabel="Profil menyusi"
              triggerClassName={styles.userBtn}
              trigger={
                <>
                  <Avatar name={user.fullName} size={30} />
                  <span className={styles.userText}>
                    <strong>{user.fullName}</strong>
                    <span>{ROLE_LABELS[user.role]}</span>
                  </span>
                  <Icon name="chevronDown" size={16} className={styles.userChevron} />
                </>
              }
              header={
                <div className={styles.menuUser}>
                  <strong>{user.fullName}</strong>
                  <span>
                    {formatPhone(user.phoneNumber)} · {ROLE_LABELS[user.role]}
                  </span>
                </div>
              }
              items={[
                ...(site
                  ? [{ label: "Saytni ochish", icon: "external" as const, onSelect: () => window.open(site, "_blank") }]
                  : []),
                ...(isDemo()
                  ? [
                      {
                        label: "Demo ma'lumotni tiklash",
                        icon: "refresh" as const,
                        onSelect: () => {
                          if (!window.confirm("Barcha demo o'zgarishlar o'chib, boshlang'ich holat tiklanadi. Davom etasizmi?")) return;
                          resetDb();
                          qc.clear();
                          window.location.reload();
                        },
                      },
                    ]
                  : []),
                { label: "Parolni almashtirish", icon: "key", onSelect: () => setPasswordOpen(true) },
                { label: "Chiqish", icon: "logout", danger: true, onSelect: logout },
              ]}
            />
          )}
        </header>

        {isDemo() && (
          <div className={styles.demoBar} role="status">
            <Icon name="info" size={15} />
            <span>
              <b>Demo rejim:</b> server topilmadi — soxta ma'lumotlar, o'zgarishlar faqat shu brauzerda saqlanadi.
            </span>
            <button type="button" onClick={() => window.location.reload()}>
              Qayta ulanish
            </button>
          </div>
        )}

        <main id="main" className={styles.content} tabIndex={-1}>
          <Outlet />
        </main>
      </div>

      <Modal
        open={passwordOpen}
        title="Parolni almashtirish"
        description="Boshqa qurilmalardagi kirishlar yopiladi, shu brauzer kirgan holda qoladi."
        size="sm"
        onClose={() => setPasswordOpen(false)}
      >
        {passwordOpen && <ChangePasswordForm onDone={() => setPasswordOpen(false)} />}
      </Modal>
    </div>
  );
}
