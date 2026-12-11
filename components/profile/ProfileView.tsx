"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type ProfileViewProps = {
  user?: {
    name?: string;
    email?: string;
    created_at?: string; 
    user_metadata?: { name?: string };
  };
  isUnlocked?: boolean;
  onOpenPricing?: () => void;
};

export default function ProfileView({ user, isUnlocked = false, onOpenPricing }: ProfileViewProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const supabase = createClient();
  const router = useRouter();
  const [editName, setEditName] = useState(user?.name || user?.email?.split('@')[0] || ""); 
    // 1. 记录当前展开的节点 ID
    const [expandedId, setExpandedId] = useState<string | null>(null);
    // 2. 记录当前滚动到视线中心的高亮节点 ID
    const [activeId, setActiveId] = useState<string | null>(null);

    // 用状态来存储从数据库拉取的真实记录
    const [records, setRecords] = useState<any[]>([]);
    // 记录是否正在加载数据
    const [isLoadingData, setIsLoadingData] = useState(true);
      // 记录是否正在生成报告（控制加载动画）
  const [isGenerating, setIsGenerating] = useState(false);
  // 存储生成的报告内容
  const [reportContent, setReportContent] = useState<string | null>(null);
    // 控制决策参考报告弹窗的显示/隐藏
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
      // 计算与心灯共度的真实天数
  const calculateDays = () => {
    // 如果没有 created_at 数据，默认显示 1 天
    if (!user?.created_at) return 1;
    
    const startTime = new Date(user.created_at).getTime();
    const nowTime = new Date().getTime();
    
    // 计算相差的毫秒数，并换算成天数
    const diffInDays = Math.floor((nowTime - startTime) / (1000 * 60 * 60 * 24));
    
    // 如果不满一天，也显示为 1 天；满一天显示对应的天数
    return diffInDays <= 0 ? 1 : diffInDays;
  };
    
    // 监听局部容器的滚动，实现视线中心高亮
    useEffect(() => {
      // 1. 获取那个真正在滚动的容器
      const scrollContainer = document.getElementById('scroll-container');
      if (!scrollContainer) return;
  
      const handleScroll = () => {
        const elements = document.querySelectorAll('.timeline-node');
        // 2. 计算这个容器的中心点位置
        const containerRect = scrollContainer.getBoundingClientRect();
        const centerY = containerRect.top + containerRect.height / 2;
        
        let closestId = null;
        let minDistance = Infinity;
  
        elements.forEach((el) => {
          const rect = el.getBoundingClientRect();
          const elCenter = rect.top + rect.height / 2;
          const distance = Math.abs(elCenter - centerY);
  
          // 找到距离屏幕中心最近的节点
          if (distance < minDistance) {
            minDistance = distance;
            closestId = el.getAttribute('data-id');
          }
        });
  
        if (closestId) setActiveId(closestId);
      };
  
      // 3. 把事件绑定到这个特定的容器，而不是 window
      scrollContainer.addEventListener('scroll', handleScroll);
      
      // 初始执行一次，防止页面刚加载时不亮
      handleScroll();
  
      // 清理事件监听
      return () => scrollContainer.removeEventListener('scroll', handleScroll);
    }, []);
      // 从 Supabase 拉取真实的旅程记录
  useEffect(() => {
    const fetchRecords = async () => {
      try {
        // 因为我们在数据库里配置了 RLS，这里会自动只查询当前用户的数据
        const { data, error } = await supabase
          .from('journey_records')
          .select('*')
          .order('record_date', { ascending: false }); // 按日期倒序排列

        if (error) throw error;
        setRecords(data || []);
      } catch (error) {
        console.error('拉取心路记录失败:', error);
      } finally {
        setIsLoadingData(false); // 无论成功失败，结束加载状态
      }
    };

    fetchRecords();
  }, [supabase]);
  const handleSaveProfile = async () => {
    if (!editName.trim()) return;
    
    // 1. 更新 Supabase 的 Auth 用户信息（存入 user_metadata）
    const { error } = await supabase.auth.updateUser({
      data: { name: editName.trim() }
    });

    if (error) {
      alert("保存失败：" + error.message);
    } else {
      // 2. 成功后关闭弹窗，并强制刷新页面让父组件拉取最新数据
      setIsEditModalOpen(false);
      router.refresh(); 
    }
  };
   // 触发生成决策参考报告
   const handleGenerateReport = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    
    try {
      const res = await fetch('/api/generate-report', { method: 'POST' });
      
      // 🔥 防崩核心：如果后端报错，直接读取文本并抛出，避免强行解析 HTML 导致白屏
      if (!res.ok) {
        const errorText = await res.text();
        console.error("后端报错详情:", errorText);
        throw new Error(`服务器错误 (${res.status})，请查看终端控制台`);
      }

      const data = await res.json();
      
      setReportContent(data.report);
      
            // 打开报告展卷弹窗
            setIsReportModalOpen(true);
      
    } catch (error: any) {
      console.error(error);
      alert("生成失败：" + error.message);
    } finally {
      setIsGenerating(false);
    }
  }; 
  return (
    <div className="flex flex-col h-full w-full bg-[#fcfbf9] overflow-hidden">
      
      {/* 👇 1. 固定头部 */}
      <div className="shrink-0 w-full z-20 bg-[#fcfbf9]/90 backdrop-blur-sm border-b border-zinc-200/50">
        <div className="mx-auto w-full max-w-5xl px-10 pt-12 pb-4 relative">
          
          <div className="flex items-center gap-6 relative z-10 mb-8">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-teal-900 text-4xl text-white uppercase shadow-sm ring-4 ring-[#fcfbf9]">
            {(user?.user_metadata?.name?.[0] || user?.name?.[0] || user?.email?.[0] || "U").toUpperCase()}
            </div>
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl font-bold text-zinc-800 font-zen tracking-[0.1em]">
              {user?.user_metadata?.name || user?.name || user?.email?.split('@')[0] || "无名点灯人"}
              </h1>
              <button 
                onClick={onOpenPricing}
                className="text-left text-[14px] text-zinc-500 tracking-wider flex items-center gap-1 cursor-pointer hover:text-teal-900 transition-colors"
              >
               与心灯共度 {calculateDays()} 天 · {isUnlocked ? "已结缘" : "尚未结缘"} <span className="text-[12px]">›</span>
              </button>
              <button 
                onClick={() => setIsEditModalOpen(true)}
                className="w-fit rounded-md border border-zinc-300 px-3 py-1 text-[12px] text-zinc-600 hover:bg-white transition-colors mt-1"
              >
                编辑资料
              </button>
            </div>
            
            <div className="absolute right-10 top-0 hidden md:block text-right">
              <p className="text-[18px] text-zinc-600 font-zen tracking-widest leading-loose">
                一灯能照千年暗，<br/>
                一心自见万般心。
              </p>
            </div>
          </div>

         

        </div>
      </div>

      {/* 👇 2. 滚动区域 */}
      <div id="scroll-container" className="flex-1 w-full overflow-y-auto pt-10 pb-20">
  <div className="mx-auto w-full max-w-5xl px-10 relative">
    
    {/* 心路历程：层级设为 z-20，确保能盖住背后的虚线 */}
    <div className="sticky top-10 z-20 w-0 h-0">
      <div className="absolute left-[40px] -translate-x-1/2 flex flex-col items-center bg-[#fcfbf9] py-4 text-zinc-300 font-zen text-[26px]">
        <span className="w-8 h-8 flex items-center justify-center bg-[#fcfbf9] rounded-full z-10">心</span>
        {/* 心路历程的竖向虚线 */}
        <span className="w-px h-5 border-l border-dashed border-zinc-300 my-1"></span>
        <span className="w-8 h-8 flex items-center justify-center bg-[#fcfbf9] rounded-full z-10">路</span>
        <span className="w-px h-5 border-l border-dashed border-zinc-300 my-1"></span>
        <span className="w-8 h-8 flex items-center justify-center bg-[#fcfbf9] rounded-full z-10">历</span>
        <span className="w-px h-5 border-l border-dashed border-zinc-300 my-1"></span>
        <span className="w-8 h-8 flex items-center justify-center bg-[#fcfbf9] rounded-full z-10">程</span>
      </div>
    </div>

    {/* 节点列表：左内边距 80px */}
    <div className="relative z-10 pl-[80px] flex flex-col gap-12 pb-10">
              {/* 贯穿的虚线 */}
              <div className="absolute left-[40px] top-0 bottom-0 border-l border-dashed border-zinc-300 z-0 pointer-events-none"></div>

          {/* 1. 正在加载状态 */}
          {isLoadingData && (
            <div className="flex flex-col items-center justify-center py-20 text-zinc-400">
              <div className="animate-spin h-5 w-5 border-2 border-teal-800 border-t-transparent rounded-full mb-4"></div>
              <p className="text-[14px] font-zen tracking-widest">心灯正在翻阅你的过往...</p>
            </div>
          )}

          {/* 2. 空状态（加载完成，但没有记录） */}
          {!isLoadingData && records.length === 0 && (
            <div className="flex flex-col items-start justify-center py-10 pl-10 opacity-70">
              <p className="text-[15px] text-zinc-500 font-zen tracking-widest mb-2">
                一切尚空，路从脚下起。
              </p>
              <p className="text-[13px] text-zinc-400 font-zen leading-relaxed">
                去与心灯聊一聊，留下你的第一道心路刻痕。
              </p>
            </div>
          )}

          {/* 3. 有数据时，正常渲染时间轴 */}
          {!isLoadingData && records.map((record) => {
  const isExpanded = expandedId === record.id;
  const isActive = activeId === record.id;

  return (
    <div 
      key={record.id} 
      className="relative timeline-node group" 
      data-id={record.id}
    >
      {/* 统一大小的圆点（根据是否高亮/展开改变颜色和大小） */}
      <div 
        className={`absolute -left-[46px] top-[6px] h-3 w-3 rounded-full z-10 transition-all duration-300
          ${isActive || isExpanded ? 'bg-teal-800 scale-[1.3] ring-4 ring-teal-800/20' : 'bg-zinc-300 ring-4 ring-[#fcfbf9]'}
        `}
      ></div>

      {/* 日期与标题（可点击，鼠标变手指） */}
      <div 
        className="cursor-pointer flex flex-col gap-1 transition-colors duration-300"
        onClick={() => setExpandedId(isExpanded ? null : record.id)}
      >
        <p className={`text-[13px] tracking-wider transition-colors duration-300 ${isActive || isExpanded ? 'text-teal-700 font-medium' : 'text-zinc-400'}`}>
        {record.record_date}
        </p>
        <h3 className={`text-[16px] transition-colors duration-300 ${isActive || isExpanded ? 'text-teal-900 font-medium' : 'text-zinc-600'}`}>
          {record.title}
        </h3>
      </div>

      {/* 展开的卡片（使用 grid 实现丝滑高度过渡动画） */}
      <div 
        className={`grid transition-all duration-300 ease-in-out ${isExpanded ? 'grid-rows-[1fr] opacity-100 mt-4' : 'grid-rows-[0fr] opacity-0 mt-0'}`}
      >
        <div className="overflow-hidden">
          {/* 卡片主体 */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm relative">
            
            {/* 右上角锁定的按钮 */}
            <div className="absolute top-4 right-4">
            <button 
                  onClick={isUnlocked ? handleGenerateReport : onOpenPricing} 
                  disabled={isGenerating} 
                  className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[12px] transition-colors cursor-pointer ${
                    isUnlocked 
                      ? 'border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100' 
                      : 'border-zinc-200 bg-zinc-50 text-zinc-500 hover:bg-zinc-100' 
                  } ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isGenerating ? '⏳ 推演中...' : (isUnlocked ? '🔓 生成参考报告' : '🔒 决策参考报告')}
                </button>
            </div>

            <div className="space-y-4 pr-24">
              {/* 心灯 概括 */}
              <div>
                <span className="text-[12px] text-zinc-400 block mb-1">心灯 概括</span>
                <p className="text-[14px] text-zinc-600 leading-relaxed">
                {record.ai_summary}
                </p>
              </div>
              
              {/* 心灯 一针见血 */}
              <div className="bg-[#fcfbf9] p-3 rounded-lg border border-zinc-100">
                <span className="text-[12px] text-teal-700/70 block mb-1">照见卡点</span>
                <p className="text-[14px] text-zinc-800 font-medium leading-relaxed font-zen">
                {record.ai_core}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
})}
      

    </div>
  </div>
</div>
            {/* 👇 编辑资料弹窗 */}
            {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/20 backdrop-blur-sm px-4 animate-in fade-in duration-200">
          <div className="absolute inset-0" onClick={() => setIsEditModalOpen(false)}></div>
          
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl animate-in zoom-in-95 duration-200">
            <h2 className="text-lg font-semibold text-zinc-900 mb-6 font-zen tracking-wider">编辑资料</h2>
            
            <div className="space-y-4 mb-8">
              <div className="flex flex-col gap-2">
                <label className="text-[13px] text-zinc-500">昵称</label>
                <input 
                  type="text" 
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[15px] text-zinc-800 outline-none focus:border-zinc-400 focus:bg-white transition-all"
                  placeholder="请输入新昵称"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="rounded-lg px-4 py-2 text-sm text-zinc-500 hover:bg-zinc-100 transition-colors"
              >
                取消
              </button>
              <button 
                                         onClick={handleSaveProfile}
                className="rounded-lg bg-zinc-900 px-5 py-2 text-sm text-white hover:bg-zinc-800 transition-colors"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
            {/* 🔥 决策参考报告弹窗（展卷） */}
            {isReportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* 背景遮罩 */}
          <div 
            className="absolute inset-0 bg-zinc-900/40 backdrop-blur-sm transition-opacity" 
            onClick={() => setIsReportModalOpen(false)}
          ></div>

          {/* 弹窗主体（宣纸质感） */}
          <div className="relative w-full max-w-3xl max-h-[85vh] flex flex-col bg-[#fcfbf9] rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-[#e8e4d9]">
            
            {/* 顶部标题栏 */}
            <div className="flex items-center justify-between px-8 py-5 border-b border-[#e8e4d9]/60 bg-[#fcfbf9]/90 backdrop-blur z-10">
              <div className="flex items-center gap-3">
                <span className="text-xl">🏮</span>
                <h2 className="text-[18px] font-bold text-zinc-800 font-zen tracking-widest">心灯 · 决策参考报告</h2>
              </div>
              <button 
                onClick={() => setIsReportModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-800 transition-colors p-2"
              >
                ✕
              </button>
            </div>

            {/* 报告内容区（可滚动） */}
            <div className="px-8 py-8 sm:px-12 sm:py-10 overflow-y-auto custom-scrollbar">
              <div className="prose prose-zinc prose-teal max-w-none font-zen leading-loose">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {reportContent || ''}
                </ReactMarkdown>
              </div>
            </div>

            {/* 底部操作栏 */}
            <div className="px-8 py-4 border-t border-[#e8e4d9]/60 bg-[#fcfbf9]/90 flex justify-end">
              <button 
                onClick={() => setIsReportModalOpen(false)}
                className="px-6 py-2 rounded-full bg-teal-900 text-white text-[14px] hover:bg-teal-800 transition-colors shadow-sm tracking-wider font-zen"
              >
                收卷
              </button>
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
}