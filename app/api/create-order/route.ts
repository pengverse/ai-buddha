import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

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
    if (!user) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    // 2. 接收前端传来的订单信息
    const { productType, amount } = await req.json();
    
    if (!productType || !amount) {
      return NextResponse.json({ error: '缺少必要的订单参数' }, { status: 400 });
    }

    // 3. 插入订单记录 (状态默认 pending)
    const { data, error } = await supabase
      .from('orders')
      .insert([
        {
          user_id: user.id,
          product_type: productType,
          amount: amount,
          status: 'pending', 
        }
      ])
      .select()
      .single();

    if (error) throw error;

    // 4. 成功返回订单 ID 和详情 (未来接微信支付时，这里会返回支付链接)
    return NextResponse.json({ 
      status: 'success', 
      message: '订单创建成功', 
      order: data 
    });

  } catch (error: any) {
    console.error('创建订单失败:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}