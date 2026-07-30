export default function ChatHistoryPanel() {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
      <div className="mx-auto max-w-sm text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-zinc-50 text-2xl">
          📝
        </div>
        <h2 className="mt-4 text-base font-medium text-zinc-900">历史聊天</h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-500">
          与 AI 导师的对话记录将在此展示，方便您回顾修行路上的每一次问答与感悟。
        </p>
        <div className="mt-6 rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 px-4 py-8">
          <p className="text-sm text-zinc-400">暂无聊天记录</p>
          <p className="mt-1 text-xs text-zinc-400">功能开发中，敬请期待</p>
        </div>
      </div>
    </section>
  );
}
