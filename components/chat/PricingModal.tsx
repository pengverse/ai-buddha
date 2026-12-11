"use client";

import React, { useState } from "react";

type PricingModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function PricingModal({ isOpen, onClose }: PricingModalProps) {
  const [activeTab, setActiveTab] = useState<"add_oil" | "share_light" | "guard_light">("add_oil");
  const [agreeOil, setAgreeOil] = useState(false);
  const [agreeShare, setAgreeShare] = useState(false);
  const [agreeGuard, setAgreeGuard] = useState(false);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  
  
  if (!isOpen) return null;

  const tabs = [
    { id: "add_oil", label: "添油" },
    { id: "share_light", label: "传灯" },
    { id: "guard_light", label: "护灯" },
  ] as const;

    // 统一处理创建订单的逻辑
    const handleCreateOrder = async (productType: string, amount: number) => {
      if (isCreatingOrder) return;
      setIsCreatingOrder(true);
      
      try {
        const res = await fetch('/api/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productType, amount }),
        });
        
        const data = await res.json();
        
        if (!res.ok) throw new Error(data.error || '创建订单失败');
        
        console.log('订单创建成功:', data.order);
      
              // 订单在本地数据库创建成功后，立刻去请求 Paddle 获取真实支付链接
      const paddleRes = await fetch('/api/create-paddle-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: data.order.id, productType }),
      });

      const paddleData = await paddleRes.json();

      if (!paddleRes.ok) {
        throw new Error(paddleData.error || '获取 Paddle 支付链接失败');
      }

      if (paddleData.checkoutUrl) {
        // 🔥 最激动人心的一步：浏览器直接跳转到 Paddle 的官方收银台！
        window.location.href = paddleData.checkoutUrl;
      } else {
        throw new Error('未获取到支付链接');
      }
        
      } catch (error: any) {
        console.error(error);
        alert('系统繁忙：' + error.message);
      } finally {
        setIsCreatingOrder(false);
      }
    };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      
      {/* Modal 主体 */}
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-[#fcfbf9] rounded-[24px] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
        
        {/* 顶部固定栏 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200/30 bg-[#fcfbf9]/90 backdrop-blur-md z-10">
          <div className="w-8"></div>
          <h2 className="text-base font-medium text-zinc-800 tracking-widest font-zen">心灯结缘</h2>
          <button onClick={onClose} className="p-2 text-zinc-400 hover:text-zinc-700 transition-colors rounded-full hover:bg-zinc-100/50">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>

        {/* 内部滚动区 */}
        <div className="overflow-y-auto px-6 pt-2 pb-8 sm:px-8 sm:pt-4 sm:pb-10 flex flex-col items-center">
          
          {/* 顶部箴言 */}
          <div className="text-center mb-4">
            <p className="text-[13px] text-zinc-400 tracking-[0.15em] mb-1 font-zen">一灯能照千年暗，万灯相映共前行。</p>
          </div>

          {/* Tab 切换栏 */}
          <div className="inline-flex bg-[#f0ece1]/60 p-1 rounded-full mb-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-1.5 text-[13px] font-medium rounded-full transition-all duration-300 ${
                  activeTab === tab.id
                    ? "bg-white text-zinc-900 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* ================= 1. 添油页 ================= */}
          {activeTab === "add_oil" && (
            <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
             

              {/* 双卡片区 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full max-w-[600px] mx-auto">
                             {/* 左卡片：月度添油 */}
              <div className="flex flex-col rounded-2xl p-6 bg-[#f8f9fa]/60 border border-zinc-100 hover:border-zinc-200 transition-colors">
                <h3 className="text-lg font-bold text-zinc-800 mb-1">月度添油</h3>
                <p className="text-[12px] text-zinc-500 mb-6">随缘照见，一个月的心路陪伴。</p>
                
                {/* 价格区 */}
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-[18px] text-zinc-800 font-medium">$</span>
                  <span className="text-[44px] leading-none font-bold text-zinc-900 tracking-tighter">6.99</span>
                  <span className="text-[12px] text-zinc-400 font-medium ml-1">起 / 月</span>
                </div>
                
                <div className="w-full h-px bg-zinc-200/50 mb-6"></div>
                
                {/* 权益列表 */}
                <ul className="space-y-2.5 mb-8 flex-1">
                  <li className="flex items-center gap-2 text-[13px] text-zinc-600"><span className="text-teal-600">✓</span> 包含 300 滴灯油（约30天对话）</li>
                  <li className="flex items-center gap-2 text-[13px] text-zinc-600"><span className="text-teal-600">✓</span> 解锁 1 份专属决策报告</li>
                  <li className="flex items-center gap-2 text-[13px] text-zinc-600"><span className="text-teal-600">✓</span> 👉解锁 约30 天完整历史记录卡点回溯</li>
                  <li className="flex items-center gap-2 text-[13px] text-zinc-600"><span className="text-teal-600">✓</span>  解锁 约30 天完整心路历程回顾</li>
                </ul>
                
                                             {/* 双按钮区 */}
                <div className="flex flex-col gap-2 mt-auto">
                  {/* 发起拼团按钮 */}
                  <button 
                    disabled={!agreeOil || isCreatingOrder}
                    onClick={() => handleCreateOrder('oil_month_group', 6.99)}
                    className={`w-full py-2.5 rounded-xl text-[14px] font-medium tracking-wide transition-all shadow-sm ${
                      agreeOil 
                        ? "bg-[#0f766e] text-white hover:bg-[#0d655e] cursor-pointer" 
                        : "bg-zinc-200 text-zinc-400 cursor-not-allowed"
                    }`}
                  >
                    发起拼团 $6.99
                  </button>

                  {/* 单独购买按钮 */}
                  <button 
                    disabled={!agreeOil || isCreatingOrder}
                    onClick={() => handleCreateOrder('oil_month_single', 7.99)}
                    className={`w-full py-2.5 rounded-xl text-[14px] font-medium transition-colors shadow-sm ${
                      agreeOil 
                        ? "bg-white border border-zinc-200 text-zinc-800 hover:bg-zinc-50 cursor-pointer" 
                        : "bg-zinc-50 border border-zinc-100 text-zinc-300 cursor-not-allowed"
                    }`}
                  >
                    单独购买 $7.99
                  </button>
                </div>
              </div>

                              {/* 右卡片：季度添油（高亮推荐） */}
              <div className="flex flex-col rounded-2xl p-6 bg-white border border-[#0f766e]/15 shadow-[0_8px_30px_rgb(15,118,110,0.06)] relative">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-lg font-bold text-zinc-900">季度添油</h3>
                  <span className="bg-[#f0ece1] text-[#0f766e] text-[10px] px-2 py-0.5 rounded-full font-medium tracking-wide">推荐</span>
                </div>
                <p className="text-[12px] text-zinc-500 mb-6">深度陪伴，一季度的生命节律。</p>
                
                {/* 价格区 */}
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-[18px] text-[#0f766e] font-medium">$</span>
                  <span className="text-[44px] leading-none font-black text-[#0f766e] tracking-tighter">19.99</span>
                  <span className="text-[12px] text-zinc-400 font-medium ml-1">起 / 季</span>
                </div>
                
                <div className="w-full h-px bg-[#0f766e]/10 mb-6"></div>
                
                {/* 权益列表 */}
                <ul className="space-y-2.5 mb-8 flex-1">
                  <li className="flex items-center gap-2 text-[13px] text-zinc-900 font-medium"><span className="text-[#0f766e]">✓</span> 包含 1000 滴灯油（约90天对话）</li>
                  <li className="flex items-center gap-2 text-[13px] text-zinc-600"><span className="text-[#0f766e]">✓</span> 解锁 3 份专属决策报告</li>
                  <li className="flex items-center gap-2 text-[13px] text-zinc-600"><span className="text-[#0f766e]">✓</span> 解锁 约90 天完整心路历程回顾</li>
                  <li className="flex items-center gap-2 text-[13px] text-zinc-600"><span className="text-[#0f766e]">✓</span> 解锁 约90 天完整历史记录与卡点回溯</li>
                  <li className="flex items-center gap-2 text-[13px] text-zinc-600"><span className="text-[#0f766e]">✓</span> 👉极速深度推演（持续迭代）</li>
                </ul>
                
                                               {/* 双按钮区 */}
                <div className="flex flex-col gap-2 mt-auto">
                  {/* 发起拼团按钮 */}
                  <button 
                    disabled={!agreeOil || isCreatingOrder}
                    onClick={() => handleCreateOrder('oil_quarter_group', 19.99)}
                    className={`w-full py-2.5 rounded-xl text-[14px] font-medium tracking-wide transition-all shadow-sm ${
                      agreeOil 
                        ? "bg-[#0f766e] text-white hover:bg-[#0d655e] cursor-pointer" 
                        : "bg-zinc-200 text-zinc-400 cursor-not-allowed"
                    }`}
                  >
                    发起拼团 $19.99
                  </button>

                  {/* 单独购买按钮 */}
                  <button 
                    disabled={!agreeOil || isCreatingOrder}
                    onClick={() => handleCreateOrder('oil_quarter_single', 24.99)}
                    className={`w-full py-2.5 rounded-xl text-[14px] font-medium transition-colors shadow-sm ${
                      agreeOil 
                        ? "bg-white border border-[#0f766e]/20 text-[#0f766e] hover:bg-[#0f766e]/5 cursor-pointer" 
                        : "bg-zinc-50 border border-zinc-100 text-zinc-300 cursor-not-allowed"
                    }`}
                  >
                    单独购买 $24.99
                  </button>
                </div>
              </div>
              </div>
           
                          {/* 👇 新增：添油页协议勾选 👇 */}
                          <div className="w-full max-w-[600px] mx-auto mt-5 flex justify-center">
                          <label className="flex items-start gap-2 cursor-pointer group">
                          <input 
                    type="checkbox" 
                    checked={agreeOil}
                    onChange={(e) => setAgreeOil(e.target.checked)}
                    className="mt-0.5 w-3.5 h-3.5 rounded border-zinc-300 text-[#0f766e] focus:ring-[#0f766e] cursor-pointer" 
                  />
                            <span className="text-[11px] text-zinc-500 leading-tight">
                              我已阅读并同意 
                              <a href="/terms#add-oil" target="_blank" rel="noopener noreferrer" className="text-[#0f766e] hover:underline">《心灯添油服务条款》</a>
                            </span>
                          </label>
                          </div>
                          </div>
          )}

                    {/* ================= 2. 传灯页 ================= */}
                    {activeTab === "share_light" && (
            <div className="w-full max-w-[420px] animate-in fade-in slide-in-from-bottom-4 duration-500 mx-auto">
              <div className="flex flex-col rounded-2xl p-6 sm:p-6 bg-white border border-[#0f766e]/15 shadow-[0_8px_30px_rgb(15,118,110,0.06)] relative overflow-hidden">
                {/* 顶部背景光晕 */}
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-amber-500/5 blur-3xl rounded-full"></div>

                {/* 标题区 */}
                <div className="flex items-center gap-2 mb-1 relative z-10">
                  <h3 className="text-xl font-bold text-zinc-900">诚意传灯</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-amber-50 text-amber-700 border border-amber-100 font-medium tracking-wide">
                  同频结缘
                  </span>
                </div>
                <p className="text-[13px] text-zinc-500 mb-4 relative z-10">
                以诚意结缘，与心灯同频同行。
                </p>
                
                {/* 价格区 */}
                <div className="flex items-baseline gap-2 mb-4 relative z-10">
                  <span className="text-[20px] text-[#0f766e] font-medium">$</span>
                  <span className="text-[48px] leading-none font-black text-[#0f766e] tracking-tighter">29.99</span>
                  <span className="text-[13px] text-zinc-500 font-medium ml-1">/ 服务费</span>
                </div>
                
                <div className="w-full h-px bg-[#0f766e]/10 mb-4 relative z-10"></div>
                
                {/* 权益列表 */}
                <ul className="space-y-3 mb-5 relative z-10">
                  <li className="flex items-start gap-2.5 text-[13px] text-zinc-900 font-medium">
                    <span className="text-amber-600 mt-0.5">✓</span> 
                    <span>尊享 <strong className="text-amber-700 text-[14px]">“传灯使者”身份</strong></span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[12px] text-zinc-500 pl-5">
                  <span>专属推广工具与结缘回馈（广结同频，同修共度）</span>
                  </li>
                  
                  <li className="flex items-start gap-2.5 text-[13px] text-zinc-700">
                    <span className="text-[#0f766e] mt-0.5">✓</span> 
                    <span>包含「月度添油」核心权益（专属报告及30天卡点回溯)</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[13px] text-zinc-700">
                    <span className="text-[#0f766e] mt-0.5">✓</span> 
                    <span>👉获取主理人专属通道及优先一对一答疑支持</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[13px] text-zinc-700">
                    <span className="text-[#0f766e] mt-0.5">✓</span> 
                    <span>优先解锁“同修共度”星图专属传灯金身节点</span>
                  </li>
                </ul>
                
                {/* 🔥 核心法律合规：强制勾选框 */}
                <label className="flex items-start gap-2 mb-4 cursor-pointer group relative z-10">
                <input 
                    type="checkbox" 
                    checked={agreeShare}
                    onChange={(e) => setAgreeShare(e.target.checked)}
                    className="mt-0.5 w-3.5 h-3.5 rounded border-zinc-300 text-[#0f766e] focus:ring-[#0f766e] cursor-pointer" 
                  />
                  <span className="text-[11px] text-zinc-500 leading-tight">
                    我已阅读并同意 
                    <a href="/terms#referral" target="_blank" rel="noopener noreferrer" className="text-[#0f766e] hover:underline">《心灯传灯服务说明》</a>
                    及说明。
                  </span>
                </label>
                
                {/* 主按钮 */}
                <button
        type="button"
        disabled={!agreeShare}
        onClick={() => handleCreateOrder('referral_deposit', 29.99)}
        className={`w-full py-3.5 rounded-xl text-[15px] font-medium tracking-wider transition-all shadow-md relative z-10 ${
          agreeShare
            ? "bg-[#0f766e] text-white hover:bg-[#0d655e] cursor-pointer"
            : "bg-zinc-200 text-zinc-400 cursor-not-allowed"
        }`}
      >
        缴纳服务费，开启传灯
      </button>
                
                <p className="text-center text-[11px] text-zinc-400 mt-4 tracking-wide relative z-10">
                  *  链接仅为匿名邀请,星图相关节点及产品其它功能将随版本逐步开放，具体以《服务条款》为准。
                </p>
              </div>
            </div>
          )}
          {/* ================= 3. 护灯页 ================= */}
          {activeTab === "guard_light" && (
            <div className="w-full flex justify-center animate-in fade-in slide-in-from-bottom-4 duration-500">
              
              {/* 唯一卡片：联合发起人 */}
              <div className="flex flex-col rounded-2xl p-6 sm:p-7 w-full max-w-[420px] bg-white border border-amber-900/15 shadow-[0_12px_40px_rgb(180,140,80,0.08)] relative overflow-hidden">
                {/* 顶部背景光晕 */}
                <div className="absolute -top-20 -right-20 w-64 h-64 bg-amber-500/10 blur-[60px] rounded-full"></div>
                
                <div className="flex justify-between items-start mb-2 relative z-10">
                  <h3 className="text-2xl font-bold text-amber-700 tracking-wider">申请共创人</h3>
                  <span className="text-[11px] text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200/50 font-medium shadow-sm">第一期 护持席位</span>
                </div>
                
                <p className="text-[14px] text-zinc-500 mb-8 relative z-10">成为心灯共建者，同修共度长期同行</p>
                
                {/* 价格区 */}
                <div className="flex items-baseline gap-2 mb-5 relative z-10">
                  <span className="text-[24px] text-amber-700 font-medium">$</span>
                  <span className="text-[44px] leading-none font-black text-amber-700 tracking-tighter">149.00</span>
                  <span className="text-[14px] text-zinc-500 font-medium ml-1">/ 护持金</span>
                </div>
                
                <div className="w-full h-px bg-amber-900/10 mb-8 relative z-10"></div>
                
                {/* 权益列表 */}
                <ul className="space-y-2.5 mb-6 flex-1 relative z-10">
                  <li className="flex items-start gap-3 text-[14px] text-zinc-900 font-medium">
                    <span className="text-amber-600 mt-0.5">✓</span> 
                    <span>享受心灯 <strong className="text-amber-700">后续功能优先体验权</strong>及生态回馈福利</span>
                  </li>
                  <li className="flex items-start gap-3 text-[14px] text-zinc-800">
                    <span className="text-amber-600 mt-0.5">✓</span> 
                    <span>包含「传灯使者」全部推广工具与结缘权益</span>
                  </li>
                  <li className="flex items-start gap-3 text-[14px] text-zinc-700">
                    <span className="text-amber-600 mt-0.5">✓</span> 
                    <span>终身无限次解锁高级报告与极速对话</span>
                  </li>
                  <li className="flex items-start gap-2 text-[13px] text-zinc-700">
                    <span className="text-amber-600 mt-0.5">✓</span> 
                    <span>获赠专属共创荣誉证书与线下雅集邀请资格</span>
                  </li>
                </ul>
                
                {/* 底部按钮与提示 */}
                                {/* 👇 新增：护灯页协议勾选 👇 */}
                                <label className="flex items-start gap-2 mb-4 cursor-pointer group relative z-10">
                                <input
                  type="checkbox"
                  checked={agreeGuard}
                  onChange={(e) => setAgreeGuard(e.target.checked)}
                  className="mt-0.5 w-3.5 h-3.5 rounded border-zinc-300 text-[#0f766e] focus:ring-[#0f766e] cursor-pointer"
                />
                  <span className="text-[11px] text-zinc-500 leading-tight">
                    我已阅读并同意 
                    <a href="/terms#guard" target="_blank" rel="noopener noreferrer" className="text-[#0f766e] hover:underline">《心灯护灯服务说明》</a>
                  </span>
                </label>
                <button
        type="button"
        disabled={!agreeGuard}
        onClick={() => handleCreateOrder('guard_share', 149.00)}
        className={`w-full py-3 rounded-xl text-[14px] font-medium tracking-widest transition-all relative z-10 ${
          agreeGuard
            ? "bg-gradient-to-r from-[#b08d57] to-[#c9a66b] text-white hover:opacity-90 cursor-pointer"
            : "bg-zinc-200 text-zinc-400 cursor-not-allowed"
        }`}
      >
        申请成为共创人
      </button>
                
                <p className="text-center text-[11px] text-zinc-400 mt-3 tracking-wider relative z-10">
                  *线下雅集等实体权益将随生态发展逐步落地，详情以《服务条款》为准.
                </p>
              </div>

            </div>
          )}
        </div>
      </div>
            
    </div>
  );
}