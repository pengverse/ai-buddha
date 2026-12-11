import { NextResponse } from "next/server";
import { checkSafety } from "@/lib/safety-guard";
import { detectIntent } from "@/lib/router";
import { getPromptByMode } from "@/lib/prompts";
import { baziExact, lunarToSolar, getRootNature, getXinXiang, getXinTai, getLifeRhythm } from "@/lib/bazi";
import { createClient } from "@/lib/supabase/server";
import { getServerUser } from "@/lib/auth-server";
import { resolveChatSession, persistChatTurn } from "@/lib/chat-history";
// 读取语料库
import wengxinCorpus from "@/knowledge/01_wenxin/01_wenxin.json";
import wendaoCorpus from "@/knowledge/02_wendao/01_wendao.json";
import wenluCorpus from "@/knowledge/03_wenlu/01_wenlu.json";

export async function POST(req: Request) {
  try {
    // 解析请求体，适配前端发送的 messages 数组格式
    const { messages: requestMessages, sessionId } = await req.json();

    // 提取最后一条用户消息
    const lastMessage = requestMessages?.[requestMessages.length - 1];
    const message = lastMessage?.content;
    const userId = sessionId || "anonymous";

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "输入内容无效" }, { status: 400 });
    }

    // 1. 🛡️ 安全底线：硬拦截
    const safetyReply = checkSafety(message, userId);
    if (safetyReply) {
      return NextResponse.json({ reply: safetyReply, source: "safety_mode" });
    }

    // 2. 🛣️ 意图分流：判断问心/问道/问路
    const mode = detectIntent(message);

    // 3. 🏮 加载人格：获取对应层级的 System Prompt
    const systemPrompt = getPromptByMode(mode);

    // 4. 📚 检索语料：根据当前意图，提取对应层级的语料作为参考意境
    let referenceCorpus = "";
    let selectedCorpus: any[] = [];

    if (mode === "问心") selectedCorpus = wengxinCorpus;
    else if (mode === "问道") selectedCorpus = wendaoCorpus;
    else if (mode === "问路") selectedCorpus = wenluCorpus;

    if (selectedCorpus.length > 0) {
      const randomItem = selectedCorpus[Math.floor(Math.random() * selectedCorpus.length)];
      referenceCorpus = `可以参考以下古典意境：\n原文：${randomItem.source}\n白话：${randomItem.explanation}\n请用类似这样的口吻回复：${randomItem.ai_voice}\n最后，别忘了在回复末尾附上行动提示：${randomItem.action_tip}`;
    }

    // 5. 🤖 准备调用大模型
    const llmMessages = [
      { role: "system", content: `${systemPrompt}\n\n${referenceCorpus}` },
      ...requestMessages // <--- 直接把前端传来的完整历史对话铺开塞进去
    ];

    // 定义排盘工具 (Function Calling)
    const tools = [
      {
        type: "function",
        function: {
          name: "pai_sizhu",
          description: "按出生公历时间排四柱（年月日时），以节气时刻为分界。用户报出生时间时调用，禁止自行推算。",
          parameters: {
            type: "object",
            properties: {
              year:   { type: "integer", description: "年份，如 2026。若用户报农历，这里传农历年份" },
              month:  { type: "integer", description: "月份，1-12。若用户报农历，这里传农历月份" },
              day:    { type: "integer", description: "日期，1-31。若用户报农历，这里传农历日期" },
              hour: { type: "integer", description: "小时 0-23。如果用户未说明出生时辰，请务必直接省略此参数，不要传默认值。" },
              minute: { type: "integer", description: "分钟 0-59。如果用户未说明出生时辰，请务必直接省略此参数。" },
              isLunar: { type: "boolean", description: "用户报的是否为农历。如果是农历，传 true；公历传 false。" },
              gender:  { type: "integer", description: "性别。1为男，0为女。用户未说明时，不要传此参数。" }
            },
            required: ["year", "month", "day", "isLunar"]
          }
        }
      }
    ];

    // 第一次调用大模型
    let response = await fetch(`${process.env.LLM_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.LLM_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.LLM_MODEL || "deepseek-chat",
        messages: llmMessages,
        tools,
        tool_choice: (
          message.includes("出生") || 
          message.includes("排盘") || 
          message.includes("八字") ||
          message.includes("大运") ||
          message.includes("流年") ||
          /(\d{4}年|\d{1,2}月|\d{1,2}日)/.test(message)
        )
          ? { type: "function", function: { name: "pai_sizhu" } } 
          : "auto",
        temperature: 0.7,
        max_tokens: 300
      })
    });

    if (!response.ok) {
      throw new Error(`LLM API Error: ${response.statusText}`);
    }

    let data = await response.json();
    let aiMessage = data.choices[0].message;

    // 6. 🛠️ 检查大模型是否要求调用工具
    if (aiMessage.tool_calls && aiMessage.tool_calls.length > 0) {
      const toolCall = aiMessage.tool_calls[0];
      
      if (toolCall.function.name === "pai_sizhu") {
        const args = JSON.parse(toolCall.function.arguments);
        
        // 默认按公历处理
        let solarDate = {
          y: args.year,
          m: args.month,
          d: args.day,
          hour: args.hour !== undefined ? args.hour : -1, // -1 代表未知
          minute: args.minute || 0
        };

        // 如果用户报的是农历，先由代码精确换算成公历（绝不靠大模型自己算）
        if (args.isLunar) {
          solarDate = lunarToSolar(args.year, args.month, args.day, solarDate.hour, solarDate.minute);
        }

                // 1. 基础排盘（四柱）
                const baziResult: any = baziExact(
                  solarDate.y, solarDate.m, solarDate.d,
                  solarDate.hour, solarDate.minute
                );
        
                // 2. 根性（地支藏干）
                baziResult["根性"] = getRootNature(solarDate.y, solarDate.m, solarDate.d, solarDate.hour, solarDate.minute);
        
                // 3. 心相（十神）
                baziResult["心相"] = getXinXiang(solarDate.y, solarDate.m, solarDate.d, solarDate.hour, solarDate.minute);
        
                // 4. 心台（命宫）
                baziResult["心台"] = getXinTai(solarDate.y, solarDate.m, solarDate.d, solarDate.hour, solarDate.minute);
        
                // 5. 生命节律（大运流年）
                if (args.gender !== undefined) {
                  baziResult["生命节律"] = getLifeRhythm(solarDate.y, solarDate.m, solarDate.d, solarDate.hour, solarDate.minute, args.gender);
                } else {
                  baziResult["生命节律"] = "需要用户提供性别后才能推算。";
                }

        // 将大模型工具调用请求和工具执行结果加入对话历史
        llmMessages.push(aiMessage); 
        llmMessages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(baziResult)
        });

        // 第二次调用大模型（让模型把结果转述给用户）
        response = await fetch(`${process.env.LLM_BASE_URL}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.LLM_API_KEY}`
          },
          body: JSON.stringify({
            model: process.env.LLM_MODEL || "deepseek-chat",
            messages: llmMessages,
            tools, // 👈 加上这一行
            temperature: 0.7,
            max_tokens: 300
          })
        });

        if (!response.ok) {
          throw new Error(`LLM API Error: ${response.statusText}`);
        }

        data = await response.json();
        aiMessage = data.choices[0].message;
      }
    }

    const aiReply = aiMessage.content;

    // 👇 --- 新增：将对话存入数据库（优雅降级） ---
    let activeSessionId = sessionId;
    let dbSaveError = null;
  
    try {
      const supabase = await createClient();
      const user = await getServerUser();
  
      if (user) {
        // 1. 解析或创建 Session
        activeSessionId = await resolveChatSession(supabase, user.id, sessionId, message);
        
        // 2. 保存这轮对话
        await persistChatTurn(supabase, user.id, activeSessionId, message, aiReply);
      }
    } catch (dbError: any) {
      console.error("保存对话到数据库失败: ", dbError);
      dbSaveError = dbError.message || "对话未能保存至云端";
    }
  
    // 3. 构建返回给前端的数据
    const headers = new Headers();
    if (activeSessionId) {
      headers.set("x-chat-session-id", activeSessionId); // 把 sessionId 塞进 header 返回
    }
  
    return NextResponse.json(
      {
        reply: aiReply,
        mode: mode,
        source: "llm",
        warning: dbSaveError, // 把警告传给前端
      },
      { headers }
    );

  } catch (error) {
    console.error("Chat API Error:", error);
    return NextResponse.json(
      { error: "心灯暂时需要休息一下，请稍后再试。" },
      { status: 500 }
    );
  }
}