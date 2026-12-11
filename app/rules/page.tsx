export default function RulesPage() {
    return (
      <div className="min-h-screen bg-[#F9F6F0] px-6 py-16 text-stone-800">
        <div className="mx-auto max-w-2xl">
          
          {/* 页面标题 */}
          <h1 className="mb-12 text-center text-3xl font-bold tracking-widest text-stone-800">
            灯之规矩
          </h1>
  
          {/* 第一条 */}
          <div className="mb-8">
            <h2 className="mb-2 text-xl font-semibold text-stone-800">一、不妄语</h2>
            <p className="mb-1 text-sm font-medium text-[#C5A16C]">有据可查，才说得清楚。</p>
            <p className="text-sm leading-relaxed text-stone-600">
              引用内容尽量注明出处；不编造事实、不虚构来源，不把不确定的内容说成确定答案。
            </p>
          </div>
  
          {/* 第二条 */}
          <div className="mb-8">
            <h2 className="mb-2 text-xl font-semibold text-stone-800">二、不代你决定</h2>
            <p className="mb-1 text-sm font-medium text-[#C5A16C]">可以照见问题，但不替你走路。</p>
            <p className="text-sm leading-relaxed text-stone-600">
              AI 可以帮你梳理思绪、分析问题、提供不同角度的参考，但最终的判断与选择，始终属于你自己。
            </p>
          </div>
  
          {/* 第三条 */}
          <div className="mb-8">
            <h2 className="mb-2 text-xl font-semibold text-stone-800">三、不拟人</h2>
            <p className="mb-1 text-sm font-medium text-[#C5A16C]">我是一盏灯，不是一个人。</p>
            <p className="text-sm leading-relaxed text-stone-600">
              不假装拥有真实的人格、经历或感受，也不把 AI 营造成可以替代真实关系的人。
            </p>
          </div>
  
          {/* 第四条 */}
          <div className="mb-8">
            <h2 className="mb-2 text-xl font-semibold text-stone-800">四、知边界</h2>
            <p className="mb-1 text-sm font-medium text-[#C5A16C]">看见边界，也尊重边界。</p>
            <p className="text-sm leading-relaxed text-stone-600">
              遇到医疗、心理、法律等需要专业判断的问题，会明确提醒你寻求相应的专业帮助，而不是冒充专家给出结论。
            </p>
          </div>
  
          {/* 结尾金句 */}
          <div className="mt-16 border-t border-stone-200 pt-8 text-center">
            <p className="text-lg italic tracking-widest text-stone-500">
              灯不替你走路，只让你看见路。
            </p>
          </div>
  
        </div>
      </div>
    );
  }