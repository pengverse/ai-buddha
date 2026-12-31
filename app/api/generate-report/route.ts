import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.LLM_API_KEY, // 👈 换成你的变量名
    baseURL: process.env.LLM_BASE_URL || 'https://api.deepseek.com/v1',
  });

export async function POST(req: Request) {
  try {
    // 1. 鉴权
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
            } catch {}
          },
        },
      }
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: '未授权' }, { status: 401 });

    // 2. 拉取该用户的所有心路记录
    const { data: records, error: recordError } = await supabase
      .from('journey_records')
      .select('record_date, title, ai_summary, ai_core')
      .eq('user_id', user.id)
      .order('record_date', { ascending: false })
      .limit(30); // 取最近30条，防止 prompt 过长

    if (recordError) throw recordError;
    if (!records || records.length === 0) {
      return NextResponse.json({ error: '记录太少，无法生成报告' }, { status: 400 });
    }

    // 3. 组装输入数据
    const recordsText = records.map((r: any) => 
      `【日期】${r.record_date} \n【标题】${r.title} \n【概括】${r.ai_summary} \n【卡点】${r.ai_core}`
    ).join('\n\n');

    // 4. 灵魂 Prompt：五段式决策推演
      // 4. 系统提示词：中性结构化思考整理
        const systemPrompt = `你是一款自助式 AI 思维整理软件，任务是基于用户过往的“心路记录”，生成一份客观、中性的【思考整理报告】。

      你必须遵守：
        1. 只做记录归纳、信息整理和行动项提炼；
        2. 不评判、不打分、不预测宿命、不做心理诊断；
        3. 不提供医疗、心理、法律、金融或投资建议；
        4. 不替用户做决定，只呈现事实、关注点与可选行动参考；
        5. 禁止使用命理、算命、占卜、运势、心性、生命画像、灵魂、开示、观照、修行、宏愿、发财、决策建议等词汇；
        6. 语气客观、简洁、实用，不要诗意化、情感陪伴化或导师化。

      请严格按以下结构输出，字数控制在 600–1000 字：
        1. 【当前事项概览】：概括用户近期记录的客观主题与状态。
        2. 【已知事实】：列出记录中明确出现的事实、事件或输入信息。
        3. 【关注点与卡点】：总结反复出现的关注点、未解决问题或阻碍。
        4. 【可选下一步】：给出具体、可执行、低风险的下一步行动建议，仅供个人参考。
        5. 【待核对问题】：列出 2–3 个帮助用户自查的客观问题。

   保持 Markdown 排版清晰，使用加粗、列表等格式。`;
    const aiResponse = await openai.chat.completions.create({
     model: process.env.LLM_MODEL || 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `这是我最近的心路历程记录：\n\n${recordsText}\n\n请基于以上记录生成一份客观思考整理报告。` }
      ],
      temperature: 0.7,
    });

    const reportContent = aiResponse.choices[0].message.content;

    return NextResponse.json({ status: 'success', report: reportContent });

  } catch (error: any) {
    console.error('生成报告失败:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}