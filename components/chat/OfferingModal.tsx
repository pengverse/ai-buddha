"use client";

import { useState, useEffect } from "react";

type OfferingModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onUnlock: () => void; // 成功后的回调
  defaultTab?: "offering" | "share";
  isForced?: boolean; // 是否强制拦截
};

export default function OfferingModal({
  isOpen,
  onClose,
  onUnlock,
  defaultTab = "offering",
  isForced = false,
}: OfferingModalProps) {
  const [activeTab, setActiveTab] = useState<"offering" | "share">(defaultTab);
  const [isPaying, setIsPaying] = useState(false);
  const [paySuccess, setPaySuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
      setIsPaying(false);
      setPaySuccess(false);
    }
  }, [isOpen, defaultTab]);

  if (!isOpen) return null;

  const handlePay = () => {
    setIsPaying(true);
    setTimeout(() => {
      setIsPaying(false);
      setPaySuccess(true);
      // 支付成功后，延迟1秒自动解锁并关闭
      setTimeout(() => {
        onUnlock();
        onClose();
      }, 1000);
    }, 1500);
  };

  const handleShare = () => {
    // 模拟分享成功
    alert("链接已复制，分享成功！");
    onUnlock();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      {/* 遮罩层：如果是强制模式，点击不关闭 */}
      <div className="absolute inset-0" onClick={isForced ? undefined : onClose}></div>

      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* 非强制模式下才显示右上角关闭按钮 */}
        {!isForced && (
          <button onClick={onClose} className="absolute right-4 top-4 text-zinc-400 hover:text-zinc-700 z-10">✕</button>
        )}

        {/* 顶部提示 */}
        {isForced && (
          <div className="bg-amber-50 px-4 py-2 text-center text-xs text-amber-700">
            免费照见额度已用完，请结缘或传灯以继续
          </div>
        )}

        {/* Tab */}
        <div className="flex border-b border-zinc-100">
          <button
            onClick={() => setActiveTab("offering")}
            className={`flex-1 py-4 text-sm font-medium ${activeTab === "offering" ? "border-b-2 border-teal-800 text-teal-900" : "text-zinc-500"}`}
          >
            随喜结缘
          </button>
          <button
            onClick={() => setActiveTab("share")}
            className={`flex-1 py-4 text-sm font-medium ${activeTab === "share" ? "border-b-2 border-teal-800 text-teal-900" : "text-zinc-500"}`}
          >
            传灯与人
          </button>
        </div>

        {/* 内容区 */}
        <div className="p-8 text-center">
          {activeTab === "offering" ? (
            <div>
              {paySuccess ? (
                <div className="py-8">
                  <div className="mb-4 text-4xl">☀️</div>
                  <h3 className="mb-2 text-lg font-medium text-zinc-800">结缘成功</h3>
                  <p className="text-sm text-zinc-500">心灯已为您续上一盏微光，愿您得自在。</p>
                </div>
              ) : (
                <div>
                  <p className="mb-6 text-sm leading-relaxed text-zinc-600">
                    心灯不卖药，只做 B 超。<br />若这面镜子让您照见了一丝清明，<br />可随喜结缘，支持心灯长明。
                  </p>
                  <div className="mb-6 flex justify-center gap-3">
                    {[9.9, 19.9, 49.9].map((amount) => (
                      <button key={amount} className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-2 text-sm font-medium text-teal-800 hover:bg-teal-100">
                        ¥ {amount}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={handlePay}
                    disabled={isPaying}
                    className="w-full rounded-xl bg-teal-800 py-3 text-sm font-medium text-white hover:bg-teal-900 disabled:opacity-70"
                  >
                    {isPaying ? "正在结缘..." : "确认结缘"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div>
              <div className="mb-6 text-4xl">🏮</div>
              <p className="mb-6 text-sm leading-relaxed text-zinc-600">
                将这一缕心灯传递给有缘人。<br />或许您的朋友，此刻正需要这一面镜子。
              </p>
              <button 
                onClick={handleShare}
                className="w-full rounded-xl bg-teal-800 py-3 text-sm font-medium text-white hover:bg-teal-900"
              >
                复制链接并解锁
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}