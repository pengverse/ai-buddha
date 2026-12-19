import { Suspense } from "react";
import { redirect } from "next/navigation";
import ChatInterface from "./chat-interface";
import {
  getSessionMessages,
  getUserChatSessions,
} from "@/lib/chat-history";
import { getServerUser } from "@/lib/auth-server";
import { createClient } from "@/lib/supabase/server";

type ChatPageProps = {
  searchParams: Promise<{ session?: string }>;
};

async function ChatPageContent({ searchParams }: ChatPageProps) {
  const user = await getServerUser();

  if (!user) {
    redirect("/login?next=/chat");
  }

  const supabase = await createClient();
  const { session: sessionIdFromUrl } = await searchParams;
  const { data: profile } = await supabase
    .from("user_profiles")
    .select("is_unlocked")
    .eq("id", user.id)
    .maybeSingle();

  const initialIsUnlocked = Boolean(profile?.is_unlocked);
  const [initialSessions, storedMessages] = await Promise.all([
    getUserChatSessions(supabase, user.id),
    sessionIdFromUrl
      ? getSessionMessages(supabase, user.id, sessionIdFromUrl)
      : Promise.resolve(null),
  ]);

  let initialSessionId: string | null = null;
  let initialMessages:
    | { id: string; role: "user" | "assistant"; content: string }[]
    | undefined;

  if (sessionIdFromUrl && storedMessages) {
    initialSessionId = sessionIdFromUrl;
    initialMessages = storedMessages.map((message) => ({
      id: message.id,
      role: message.role,
      content: message.content,
    }));
  }

  return (
    <div className="flex h-full min-h-full flex-1 flex-col bg-white">
                 <ChatInterface
              initialSessionId={initialSessionId}
              initialMessages={initialMessages}
              initialSessions={initialSessions}
              user={user} 
              initialIsUnlocked={initialIsUnlocked}           
             />
    </div>
  );
}

export default function ChatPage(props: ChatPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex h-full min-h-full flex-1 items-center justify-center bg-white text-sm text-zinc-400">
          加载对话中…
        </div>
      }
    >
      <ChatPageContent {...props} />
    </Suspense>
  );
}
