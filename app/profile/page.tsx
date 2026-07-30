import Link from "next/link";
import { redirect } from "next/navigation";
import AuthNav from "@/components/AuthNav";
import ProfileTabs from "@/components/profile/ProfileTabs";
import { getServerUser } from "@/lib/auth-server";

export default async function ProfilePage() {
  const user = await getServerUser();

  if (!user) {
    redirect("/login?next=/profile");
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      <AuthNav />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        <Link
          href="/"
          className="text-sm text-zinc-500 transition-colors hover:text-zinc-900"
        >
          ← 返回首页
        </Link>

        <header className="mt-6">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            我的
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            管理个人资料、修行档案与学习记录
          </p>
        </header>

        <div className="mt-8">
          <ProfileTabs
            email={user.email ?? ""}
            createdAt={user.created_at}
            userMetadata={user.user_metadata}
          />
        </div>
      </main>
    </div>
  );
}
