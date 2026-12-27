"use client";

import { useState } from "react";

export default function SettingsView({ onClose }: { onClose: () => void }) {
  const [activeTab, setActiveTab] = useState("general");

  return (
    // 1. 外层遮罩
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/20 backdrop-blur-sm px-4 animate-in fade-in duration-200">
      
      {/* 👇 新增：点击遮罩层也能关闭弹窗 */}
      <div className="absolute inset-0" onClick={onClose}></div>

      {/* 2. 居中弹窗主容器（相对定位，保证在上面） */}
      <div className="relative flex h-[600px] w-full max-w-4xl overflow-hidden rounded-2xl bg-[#fcfbf9] shadow-2xl animate-in zoom-in-95 duration-200">
        
        {/* 左侧：导航菜单 */}
        <div className="flex w-56 shrink-0 flex-col border-r border-zinc-200/60 bg-white/50 p-4">
          <h2 className="mb-6 px-3 text-xl font-bold text-zinc-800 font-zen tracking-[0.1em]">
            设 置
          </h2>
          
          <div className="flex flex-col gap-1">
            <button 
              onClick={() => setActiveTab("general")}
              className={`flex items-center rounded-lg px-3 py-2.5 text-[14px] transition-colors ${activeTab === "general" ? "bg-white text-zinc-900 shadow-sm font-medium" : "text-zinc-600 hover:bg-white/60"}`}
            >
              通用设置
            </button>
            <button 
              onClick={() => setActiveTab("privacy")}
              className={`flex items-center rounded-lg px-3 py-2.5 text-[14px] transition-colors ${activeTab === "privacy" ? "bg-white text-zinc-900 shadow-sm font-medium" : "text-zinc-600 hover:bg-white/60"}`}
            >
              隐私安全
            </button>
            <button 
              onClick={() => setActiveTab("about")}
              className={`flex items-center rounded-lg px-3 py-2.5 text-[14px] transition-colors ${activeTab === "about" ? "bg-white text-zinc-900 shadow-sm font-medium" : "text-zinc-600 hover:bg-white/60"}`}
            >
              关于系统
            </button>
          </div>
        </div>

        {/* 右侧：具体内容展示区 */}
        <div className="flex-1 overflow-y-auto p-10">
          
          {/* 通用设置 */}
          {activeTab === "general" && (
            <div className="animate-in fade-in duration-300">
              <h3 className="text-lg font-semibold text-zinc-900 mb-6 font-zen tracking-wider">通用设置</h3>
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-[15px] text-zinc-700">外观（深色模式）</span>
                  <div className="w-10 h-5 bg-zinc-200 rounded-full cursor-not-allowed opacity-60"></div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[15px] text-zinc-700">字体大小</span>
                  <span className="text-[14px] text-zinc-400">标准</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[15px] text-zinc-700">通知偏好</span>
                  <span className="text-[14px] text-zinc-400">已开启</span>
                </div>
              </div>
            </div>
          )}

          {/* 隐私安全 */}
          {activeTab === "privacy" && (
            <div className="animate-in fade-in duration-300">
              <h3 className="text-lg font-semibold text-zinc-900 mb-6 font-zen tracking-wider">隐私安全</h3>
              <div className="space-y-5">
                {["修改密码", "黑名单管理", "账号安全", "登录设备管理"].map((item) => (
                  <div key={item} className="flex items-center justify-between cursor-pointer hover:opacity-70 transition-opacity">
                    <span className="text-[15px] text-zinc-700">{item}</span>
                    <span className="text-zinc-400">›</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 关于系统 */}
          {activeTab === "about" && (
            <div className="animate-in fade-in duration-300">
              <h3 className="text-lg font-semibold text-zinc-900 mb-2 font-zen tracking-wider">心灯 v1.0.0</h3>
              <p className="text-[13px] text-zinc-500 leading-relaxed mb-6">
               心灯是一款 AI 对话与思维整理工具，基于用户输入的内容生成思考整理的内容。仅供个人思考参考，不构成任何现实决策、医疗、心理、法律或财务等建议。              </p>
              <div className="flex flex-col gap-3">
                <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-sm text-teal-700 hover:underline">《服务条款》</a>
                <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-sm text-teal-700 hover:underline">《隐私政策》</a>
                {/* 👇 新增的退款政策链接 👇 */}
                <a href="/refund" target="_blank" rel="noopener noreferrer" className="text-sm text-teal-700 hover:underline">《退款政策》</a>
                
                {/* 新增的商业协议分类 */}
                <div className="h-px bg-zinc-200/50 my-2 w-1/2"></div>
                <a href="/terms#add-oil" target="_blank" rel="noopener noreferrer" className="text-[14px] text-[#0f766e] hover:underline cursor-pointer">《心灯服务条款》</a>
                <a href="/terms#referral" target="_blank" rel="noopener noreferrer" className="text-[14px] text-[#0f766e] hover:underline cursor-pointer">《心灯服务条款》</a>
                <a href="/terms#guard" target="_blank" rel="noopener noreferrer" className="text-[14px] text-[#0f766e] hover:underline cursor-pointer">《心灯服务条款》</a>
              </div>
            </div>
          )}

        </div>

               {/* 右上角：关闭按钮 */}
               <button 
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="absolute right-4 top-4 z-10 p-2 text-zinc-400 hover:text-zinc-700 transition-colors"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>

      </div>
    </div>
  );
}