import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#fcfbf9] px-6 py-20 font-zen flex flex-col items-center">
      <div className="w-full max-w-2xl">
        <h1 className="text-3xl font-bold text-zinc-800 mb-10 tracking-[0.2em]">服务条款 (Terms of Service)</h1>
        
        <div className="space-y-6 text-[15px] leading-8 text-zinc-600">
          <p className="text-zinc-400 text-sm mb-8">生效日期：2026年11月1日</p>
          <p className="font-medium text-zinc-700 mb-6">欢迎使用心灯，本服务条款适用于您在心灯场域的所有活动。</p>

          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">一、 工具定位与服务边界</h2>
            <p>心灯是一款““决策沙盘”。所有对话推演结果及生成的《人生决策参考报告》，仅供您进行思维训练、自我觉察与参考，<strong className="text-zinc-800">绝不构成任何医疗、心理治疗、法律、投资或现实决策建议</strong>。我们不做宿命论断，不对您基于本工具推演结果而做出的任何现实决策承担法律责任。路，终究在您自己脚下。</p>
          </div>

          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">二、 数据与客观推演</h2>
            <p>心灯基于您输入的信息进行客观周期推演。您需确保提供的信息真实有效。心灯不承诺任何形式的吉凶预测，亦不对您基于本工具推演结果而做出的任何现实决策（如辞职、投资、感情选择等）承担法律责任。</p>
          </div>

          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">三、 用户行为规范与安全底线</h2>
            <p>在使用心灯时，您须遵守所在国家/地区的法律法规。严禁利用本服务制作、复制、发布、传播含有下列内容的信息：涉政、涉黄、暴力、血腥、教唆犯罪或自杀等。若触发底层安全熔断机制，系统有权立即切断对话并上报。</p>
          </div>

          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">四、 产品迭代与反馈机制</h2>
            <p>心灯作为一款持续演进的“人生决策沙盘”系统，部分高级功能与深度推演能力正在逐步开发与优化中。我们致力于为您提供极致的推演体验，但受限于技术发展及研发周期，无法保证所有功能在任何时刻均尽善尽美，可能会存在局部的功能受限或体验瑕疵。我们诚挚地邀请您在使用过程中提出宝贵的意见与建议，您的反馈是心灯成长的重要养分。对于因产品迭代或功能不完善带来的不便，敬请谅解。</p>
          </div>

          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">五、 知识产权与内容归属</h2>
            <p>心灯的产品架构、算法逻辑、UI设计、专属提示词（Prompt）以及生成的专属推演报告，其知识产权归“心灯”所有。未经授权，任何人不得逆向工程、抓取或用于商业牟利。</p>
          </div>

          <div>
            <h2 className="text-[17px] font-semibold text-zinc-800 mb-2">六、 协议的变更与终止</h2>
            <p>我们有权根据业务发展或法律法规要求修订本服务条款。若您继续使用心灯，即视为接受修订后的协议。若您对协议有任何异议，可随时终止使用。</p>
          </div>
        </div>

        {/* 分割线：商业条款区 */}
        <div className="my-12 flex items-center justify-center gap-4">
          <div className="h-px bg-zinc-200 w-16"></div>
          <span className="text-[13px] text-zinc-400 font-zen tracking-widest">心灯 · 商业协议</span>
          <div className="h-px bg-zinc-200 w-16"></div>
        </div>

        {/* ================= 1. 添油服务条款 ================= */}
        <div id="add-oil" className="space-y-6 text-[15px] leading-8 text-zinc-600 scroll-mt-10 mb-12">
          <h2 className="text-xl font-bold text-zinc-800 border-b border-zinc-200/60 pb-2">《心灯添油服务条款》</h2>
          <div className="space-y-4">
            <p><strong className="text-zinc-800">一、 服务性质：</strong>用户所购买的“灯油”为心灯平台内的虚拟数字权益凭证，用于解锁平台内的特定AI推演服务。灯油不具备法定货币属性，不可兑换现金或转让。</p>
            <p><strong className="text-zinc-800">二、 退订与退款：</strong>鉴于虚拟商品及AI算力消耗的特殊性，灯油购买成功后，除不可抗力或平台重大技术故障外，不支持退款。月度及季度订阅到期后，未使用的灯油将自动清零。</p>
            <p><strong className="text-zinc-800">三、拼团说明：</strong>参与拼团服务的用户，需在规定时限内完成成团；如因未成团等原因未开通服务，相关款项处理以心灯届时公示的规则及实际结算为准。权益生效时间以订单状态显示为准。。</p>
          </div>
        </div>

        {/* ================= 2. 心灯传灯服务说明 ================= */}
        <div id="referral" className="space-y-6 text-[15px] leading-8 text-zinc-600 scroll-mt-10 mb-12">
          <h2 className="text-xl font-bold text-zinc-800 border-b border-zinc-200/60 pb-2">《心灯传灯服务说明》</h2>
          <div className="space-y-4">
            <p><strong className="text-zinc-800">一、 服务性质与开通：</strong>传灯人需支付相应费用，以获取专属推广链接等对应服务，具体规则以页面公示为准。</p>
            <p><strong className="text-zinc-800">二、 推广服务费结算：</strong>传灯人通过专属推广链接分享心灯产品，心灯将根据被邀请用户的实际消费情况，给予传灯人一定比例的“渠道推广服务费”。（具体比例及结算规则以系统实时展示为准）。</p>
            <p><strong className="text-zinc-800">三、 违规处理：</strong>传灯人不得利用虚假流量、机器刷单或其他作弊手段获取分润，一经发现，平台有权冻结服务费，并保留追究法律责任的权利。</p>
            <p><strong className="text-zinc-800">四、 退款规则：</strong>相关费用退还及结算规则，以心灯公示为准。</p>
          </div>
        </div>

        {/* ================= 3. 心灯护灯服务说明 ================= */}
        <div id="guard" className="space-y-6 text-[15px] leading-8 text-zinc-600 scroll-mt-10 mb-12">
          <h2 className="text-xl font-bold text-zinc-800 border-b border-zinc-200/60 pb-2">《心灯护灯服务说明》</h2>
          <div className="space-y-4">
            <p><strong className="text-zinc-800">一、 服务性质（虚拟会员权益）：</strong>用户支付的护灯金额为心灯“终身护灯会员”的软件服务费用。该服务包含心灯平台内的 AI 对话额度、专属决策参考报告等数字化权益。</p>
            <p><strong className="text-zinc-800">二、 非金融产品声明：</strong>本服务为一次性交付的纯虚拟软件服务，绝非任何形式的实体股权、期权、分红份额或金融理财产品。用户支付的款项不构成对平台的任何投资或借贷，不可转让、不可继承、不可要求平台回购。</p>
            <p><strong className="text-zinc-800">三、 生态回馈与风险提示：</strong>平台将根据每年的实际运营情况，可能对支持过平台的早期会员给予一定的生态纪念品或虚拟积分回馈。此回馈为平台单方面决定的不定期福利，不构成任何保本保收益的承诺。心灯生态发展具有不确定性，请基于对产品的认同进行购买。</p>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-zinc-200/60 mb-10">
          <Link href="/" className="inline-block text-[15px] text-zinc-400 hover:text-zinc-800 transition-colors tracking-widest">
            ← 返回道场
          </Link>
        </div>
      </div>
    </div>
  );
}