import Link from "next/link";

export default function RefundPage() {
  return (
    <div className="min-h-screen bg-[#fcfbf9] px-6 py-20 font-zen flex flex-col items-center">
      <div className="w-full max-w-2xl bg-white p-8 sm:p-12 rounded-2xl shadow-sm border border-zinc-200/50">
        <h1 className="text-3xl font-bold text-zinc-800 mb-8 tracking-[0.2em]">退款政策 (Refund Policy)</h1>
        <p className="text-zinc-500 text-sm mb-8">生效日期：2026年12月1日</p>

        <div className="space-y-6 text-[15px] leading-8 text-zinc-600">
          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">一、 虚拟数字商品</h2>
            <p>心灯（Xindeng）提供的是基于人工智能生成的虚拟数字服务（包括但不限于：灯油额度、决策参考报告、传灯及护灯权益）。由于 AI 算力消耗及数字内容的特殊性质，相关服务一经开通、消耗或激活，除法律法规另有规定或平台出现重大技术故障外，原则上不支持退款。</p>
          </div>

          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">二、 异常情况处理</h2>
            <p>如果您在支付过程中遇到扣款成功但权益未到账，或系统发生重大技术故障导致服务无法正常使用，请在 7 天内通过客服邮箱联系我们。我们核实后，将为您补发权益或进行全额退款。</p>
          </div>

          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">三、 传灯服务费退还</h2>
            <p>如您参与了“传灯”并缴纳了服务费，在满足约定的期限，且无违规操作的前提下，您可通过客服邮箱申请原路全额退还本金。但在此期间已产生的渠道推广服务费或已消耗的权益，将从退回总额中予以扣除。</p>
          </div>

          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">四、 如何申请退款</h2>
            <p>如需申请退款或对账单有疑问，请发送邮件至：<a href="mailto:xindeng@aifoxue.org" className="text-[#0f766e] hover:underline">xindeng@aifoxue.org</a>。请在邮件中提供您的订单号及问题描述。我们通常会在 3-5 个工作日内回复并处理。</p>
          </div>
        
          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">五、 商业权益与推广局限性</h2>
            <p>心灯平台提供的各项商业服务与数字权益（包括但不限于：灯油额度、传灯推广工具、护灯终身会员权益等），正处于持续开发与迭代阶段。我们致力于为您提供完善的工具与体验，但受限于平台当前的发展阶段，部分商业工具、数据看板或专属功能可能无法立刻做到尽善尽美，存在逐步优化的过程。我们极其重视您的商业反馈并会尽全力完善。但请您理解，因上述商业服务处于完善期、非根本性功能缺失导致的主观预期落差，<strong className="text-zinc-800">不构成申请退款的理由</strong>。</p>
          </div>
        </div> 

        <div className="mt-16 pt-8 border-t border-zinc-200/60">
          <Link href="/" className="text-[14px] text-zinc-500 hover:text-[#0f766e] transition-colors">
            ← 返回心灯
          </Link>
        </div>
      </div>
    </div>
  );
}