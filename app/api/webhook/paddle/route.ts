import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import crypto from 'crypto';

export async function POST(req: Request) {
  try {
    // 1. 获取原始请求体和签名头
    const bodyText = await req.text();
    const signatureHeader = req.headers.get('paddle-signature');

    if (!signatureHeader) {
      return NextResponse.json({ error: '缺少签名头' }, { status: 400 });
    }

    // 2. 验证 Paddle 签名（防伪造请求）
    const secret = process.env.PADDLE_WEBHOOK_SECRET!;
    const [tsPart, h1Part] = signatureHeader.split(';');
    const ts = tsPart.replace('ts=', '');
    const h1 = h1Part.replace('h1=', '');

    const payload = `${ts}:${bodyText}`;
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(payload);
    const computedSignature = hmac.digest('hex');

    if (computedSignature !== h1) {
      console.error('Webhook 签名验证失败');
      return NextResponse.json({ error: '签名验证失败' }, { status: 401 });
    }

    // 3. 解析事件数据
    const event = JSON.parse(bodyText);
    
    // 我们只关心交易完成的事件
    if (event.event_type === 'transaction.completed') {
      const transaction = event.data;
      
      // 提取我们在创建 Checkout 时塞进去的自定义数据
      const orderId = transaction.custom_data?.order_id;
      const userId = transaction.custom_data?.user_id;

      if (orderId && userId) {
        // 4. 更新数据库订单状态为已支付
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

        const { error } = await supabase
          .from('orders')
          .update({ status: 'paid' })
          .eq('id', orderId)
          .eq('user_id', userId);

          if (error) throw error;
          console.log(`✅ 订单 ${orderId} 支付成功，状态已更新为 paid`);
  
          // 🔥 支付成功后，立刻把用户的全局权限设为 true（解锁结缘状态）
          const { error: userError } = await supabase
            .from('user_profiles') // 确保这里的表名和你 Supabase 里的用户表名一致
            .update({ is_unlocked: true })
            .eq('id', userId);
  
          if (userError) console.error('更新用户权限失败:', userError);
          else console.log(`✅ 用户 ${userId} 权限已解锁 (isUnlocked: true)`);
      }
    }

    // 必须向 Paddle 返回 200 响应，否则 Paddle 会认为通知失败，不断重发
    return NextResponse.json({ received: true }, { status: 200 });

  } catch (error: any) {
    console.error('Webhook 处理失败:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}