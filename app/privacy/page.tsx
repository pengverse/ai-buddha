import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#fcfbf9] px-6 py-20 font-zen flex flex-col items-center">
      <div className="w-full max-w-2xl">
        <h1 className="text-3xl font-bold text-zinc-800 mb-10 tracking-[0.2em]">隐私守护</h1>
        
        <div className="space-y-6 text-[15px] leading-8 text-zinc-600">
          <p className="text-zinc-400 text-sm mb-8">更新日期：2026年11月1日</p>

          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">一、 我们收集什么信息</h2>
            <p>为了提供“心灯”的推演与照见服务，我们仅收集必要的信息，如：1. 您的登录邮箱；2. 您主动输入的个人信息；3. 您在对话中倾诉的烦恼与文本记录。</p>
          </div>

          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">二、 信息如何被使用</h2>
            <p>1. <strong className="text-zinc-800">核心服务：</strong> 您的个人信息将被用于AI沙盘算法，以生成属于您的决策参考；聊天记录用于维持您与心灯的连续对话。</p>
            <p>2. <strong className="text-zinc-800">算法脱敏与调优：</strong> 为了提升心灯的回答质量，我们可能会在<strong className="text-zinc-800">完全去除个人身份标识（如邮箱、真实姓名）</strong>的前提下，对文本进行脱敏分析，绝不关联到具体个人。</p>
          </div>

          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">三、 数据存储与安全</h2>
            <p>您的数据存储于符合行业安全标准的云服务器（Supabase）中。我们采用严格的访问控制，绝不向任何第三方出售、出租或共享您的个人隐私数据。除法律法规强制要求外，我们不会向任何机构披露。</p>
          </div>

          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">四、 支付与第三方服务</h2>
            <p>当您进行支付时，您的支付信息（如信用卡号）将由我们的全球支付服务商（如 Paddle）直接处理与加密。我们不会在服务器上存储您的任何完整银行卡或支付凭证信息。</p>
          </div>

          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">五、 您的权利与彻底删除</h2>
            <p>您对自己的数据拥有绝对的控制权。您可随时删除单条历史记录。若您希望彻底离开，可在“系统设置”中申请注销账号。注销后，您的所有聊天记录、个人信息与心路历程将被<strong className="text-zinc-800">永久性彻底删除</strong>，不留一丝痕迹。</p>
          </div>

          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">六、 免责声明</h2>
            <p>请勿在对话中透露您的身份证号、银行卡号、密码等高度敏感信息。心灯作为一个认知推演工具，无法为您提供金融级的财产保管服务。</p>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-zinc-200">
          <Link href="/chat" className="inline-block text-[15px] text-zinc-400 hover:text-zinc-800 transition-colors tracking-widest">
            ← 返回道场
          </Link>
        </div>
      </div>
    </div>
  );
}