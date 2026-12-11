import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

// ⚠️ 注意：这里假设你项目里已经配置好了 AI 客户端。
// 如果你用的是 OpenAI 或 DeepSeek，请确保你已安装相应的库（如 openai）
// 这里以一个通用的调用方式为例，你可能需要根据你现有的 AI 库进行调整。
import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.LLM_API_KEY,
    baseURL: process.env.LLM_BASE_URL,
  });

export async function POST(req: Request) {
  try {
    // 1. 获取当前登录用户（确保安全）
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
            } catch {} // 忽略在 Server Component 中设置的错误
          },
        },
      }
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    // 2. 获取前端传来的对话记录
    const { messages, sessionId } = await req.json();
    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: '没有对话内容' }, { status: 400 });
    }

    // 3. 组装 Prompt，让 AI 提炼 JSON
    const systemPrompt = `你是一面数字明镜，名为“心灯”。你需要从用户的对话中，提炼出核心的心路历程。
请严格返回 JSON 格式，不要包含任何 markdown 标记（如 \`\`\`json）或多余废话。
如果对话只是日常打招呼（如“你好”、“在吗”），请直接返回 {"skip": true}。
如果对话有实际内容，请按以下 JSON 结构输出：
{
  "skip": false,
  "title": "不超过10个字的精准标题",
  "aiSummary": "对用户表达的客观概括（1-2句话）",
  "aiCore": "一针见血指出用户的卡点（1句话，直击灵魂）"
}`;

    // 将前端传来的 messages 转化为字符串
    const chatContent = messages.map((m: any) => `${m.role}: ${m.content}`).join('\n');

    const aiResponse = await openai.chat.completions.create({
        model: process.env.LLM_MODEL || 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `这是我们的对话记录：\n${chatContent}` }
      ],
      response_format: { type: 'json_object' }, // 强制返回 JSON
      temperature: 0.7,
    });

    const resultText = aiResponse.choices[0].message.content;
    if (!resultText) throw new Error('AI 返回为空');

    const parsedData = JSON.parse(resultText);

    // 4. 如果 AI 判断是日常废话，直接跳过
    if (parsedData.skip) {
      return NextResponse.json({ status: 'skipped', message: '日常对话，不生成记录' });
    }

    // 5. 将提炼出的数据写入数据库
    const { data, error } = await supabase
      .from('journey_records')
      .insert([
        {
          user_id: user.id,
          chat_id: sessionId || null,
          record_date: new Date().toISOString().split('T')[0], // 格式：YYYY-MM-DD
          title: parsedData.title,
          ai_summary: parsedData.aiSummary,
          ai_core: parsedData.aiCore,
        }
      ])
      .select();

    if (error) throw error;

    return NextResponse.json({ status: 'success', data });

  } catch (error: any) {
    console.error('提炼失败:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}