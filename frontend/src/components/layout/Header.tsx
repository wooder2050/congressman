"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AuthButton from "@/components/auth/AuthButton";

const navItems = [
  { href: "/", label: "홈" },
  { href: "/today", label: "오늘" },
  // 시즌 진입점 — 그 시기 허브만 둔다(국감 10월, 예산 11~12월, 재보궐 1~4월). 끝난 허브는 모바일 더보기·푸터로 내린다
  { href: "/elections/2027-04-07", label: "재보궐" },
  { href: "/members", label: "의원" },
  { href: "/map", label: "지도" },
  { href: "/votes", label: "표결" },
  { href: "/bills", label: "법안" },
  { href: "/committees", label: "위원회" },
  { href: "/compare", label: "비교" },
  { href: "/weekly", label: "주간뉴스" },
  { href: "/guide", label: "안내" },
];

export default function Header() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 bg-(--color-bg-primary) shadow-(--shadow-header)">
      <div className="mx-auto flex h-14 max-w-7xl items-center px-4 lg:h-16">
        <Link
          href="/"
          prefetch={false}
          className="text-lg font-bold text-(--color-text-primary) no-underline lg:text-xl"
        >
          국회의원 의정활동
        </Link>

        {/* Desktop navigation */}
        <nav className="ml-10 hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors ${
                  active
                    ? "bg-(--color-text-primary) font-bold text-white"
                    : "text-(--color-text-secondary) hover:bg-(--color-bg-secondary) hover:text-(--color-text-primary)"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto hidden lg:flex">
          <AuthButton />
        </div>
      </div>
    </header>
  );
}
