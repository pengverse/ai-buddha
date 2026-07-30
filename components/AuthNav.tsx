import Link from "next/link";
import { getServerUser } from "@/lib/auth-server";
import UserMenu from "@/components/UserMenu";

export default async function AuthNav() {
  const user = await getServerUser();

  return (
    <header className="flex shrink-0 items-center justify-end gap-3 border-b border-zinc-100 px-6 py-3">
      {user ? (
        <UserMenu email={user.email ?? ""} />
      ) : (
        <>
          <Link
            href="/login"
            className="inline-flex h-9 items-center justify-center rounded-full px-4 text-sm font-medium text-zinc-700 transition-colors hover:text-zinc-900"
          >
            登录
          </Link>
          <Link
            href="/register"
            className="inline-flex h-9 items-center justify-center rounded-full bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
          >
            注册
          </Link>
        </>
      )}
    </header>
  );
}
