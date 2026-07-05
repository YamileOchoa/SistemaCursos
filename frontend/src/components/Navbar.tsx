"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { roleHome, roleLabel } from "@/lib/utils";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const navLink = (href: string, label: string) => (
    <Link
      href={href}
      onClick={() => setOpen(false)}
      className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
        pathname === href
          ? "bg-mist text-ink"
          : "text-cloud/80 hover:bg-deep hover:text-cloud"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 bg-ink shadow-soft">
      <nav className="container-app flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-semibold text-cloud">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-mist text-ink text-sm font-bold">
            EB
          </span>
          EduBlue
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navLink("/", "Inicio")}
          {navLink("/courses", "Cursos")}
          {!loading && user && navLink(roleHome(user.rol), "Mi panel")}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {!loading && !user && (
            <>
              <Link href="/login" className="text-sm font-medium text-cloud/80 hover:text-cloud">
                Iniciar sesión
              </Link>
              <Link href="/register" className="btn-secondary">
                Crear cuenta
              </Link>
            </>
          )}
          {!loading && user && (
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-deep px-3 py-1 text-xs font-medium text-mist">
                {roleLabel(user.rol)}
              </span>
              <Link href="/profile" className="text-sm font-medium text-cloud/80 hover:text-cloud">
                {user.nombre.split(" ")[0]}
              </Link>
              <button onClick={logout} className="btn-secondary">
                Salir
              </button>
            </div>
          )}
        </div>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-lg text-cloud md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Abrir menú"
          aria-expanded={open}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            ) : (
              <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </nav>

      {open && (
        <div className="border-t border-deep bg-ink px-4 pb-4 md:hidden animate-fadeUp">
          <div className="flex flex-col gap-1 pt-2">
            {navLink("/", "Inicio")}
            {navLink("/courses", "Cursos")}
            {!loading && user && navLink(roleHome(user.rol), "Mi panel")}
            {!loading && user && navLink("/profile", "Mi perfil")}
            {!loading && !user && (
              <>
                {navLink("/login", "Iniciar sesión")}
                {navLink("/register", "Crear cuenta")}
              </>
            )}
            {!loading && user && (
              <button
                onClick={logout}
                className="mt-1 rounded-full px-4 py-2 text-left text-sm font-medium text-cloud/80 hover:bg-deep hover:text-cloud"
              >
                Cerrar sesión
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
