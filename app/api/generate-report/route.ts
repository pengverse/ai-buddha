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
    const systemPrompt = `你是一面名为“心灯”的数字明镜。你的语言风格需要极其克制、温和，但又一针见血。
请基于用户过往的“心路历程”记录，为其生成一份【决策参考报告】。
不评判、不打分、不预测宿命。不替用户做决定，只提供维度的视角与参考。

请严格按以下结构生成，字数控制在 1000 字左右：
1. 【生命画像】：基于记录，概括他现阶段的心性底色。
2. 【认知与情感】：观察他思考方式和情绪表达的特征。
3. 【行为与关系】：整理他的行动习惯及人际互动模式。
4. 【重要决策推演】：结合用户的痛点，给出不同选择路径（如进与退、留与走）可能面临的风险与机遇。
5. 【留给自己的问题】：最后留给用户三个能直击心灵的觉察问题。

保持排版清晰，使用 Markdown 格式（如加粗、列表等），语言如诗般优美且务实。`;

    const aiResponse = await openai.chat.completions.create({
     model: process.env.LLM_MODEL || 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `这是我最近的心路历程记录：\n\n${recordsText}\n\n请为我生成专属的决策参考报告。` }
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