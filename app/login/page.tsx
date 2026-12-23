import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";
import Footer from "@/components/Footer";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-[#fcfbf9] px-4">
      
      {/* 👇 新增包裹层：让它撑满剩余空间，并让内部内容垂直居中 👇 */}
      <div className="flex-1 flex flex-col items-center justify-center w-full">
        
        {/* 顶部 Logo 与标题 */}
        <div className="mb-10 flex flex-col items-center">
          <img
            src="/logo.png"
            alt="心灯"
            className="w-10 h-10 object-contain mix-blend-multiply mb-4 opacity-80 animate-[spin_20s_linear_infinite]"
          />
          <h1 className="text-4xl font-bold text-zinc-800 tracking-[0.3em] font-zen ml-2">
            心灯
          </h1>
          <p className="mt-4 text-[15px] text-zinc-500 font-zen tracking-widest">
            邮箱即灯信，点亮即入。
          </p>
        </div>

        {/* 表单区 */}
        <div className="w-full max-w-sm">
          <Suspense fallback={<div className="text-center text-sm text-zinc-400">正在点亮...</div>}>
            <LoginForm />
          </Suspense>
        </div>

        {/* 底部合规声明 */}
        <div className="mt-12 text-center text-[12px] text-zinc-400">
          <p>
            轻触即表示与心灯结缘，已读
            <a href="/terms" target="_blank" rel="noopener noreferrer" className="hover:text-[#0f766e] hover:underline transition-colors mx-0.5">《服务条款》</a>
            <a href="/privacy" target="_blank" rel="noopener noreferrer" className="hover:text-[#0f766e] hover:underline transition-colors mx-0.5">《隐私政策》</a>
                        <a
              href="/pricing"
              className="hover:text-[#0f766e] hover:underline transition-colors mx-0.5"
            >
             《产品说明与定价》
            </a>
          </p>
        </div>

      </div> {/* 👈 包裹层结束 */}

      {/* Footer 在最外层，自动沉底 */}
      <Footer />
    </div>
  );
}
