import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
  try {
    // 1. 鉴权（确保是登录用户才能发起支付）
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

    // 2. 获取前端传来的参数
    const { orderId, productType } = await req.json();
    // 根据前端传来的 productType，匹配对应的环境变量价格 ID
    let priceId = "";
    switch (productType) {
      case "oil_month_group":
        priceId = process.env.PADDLE_PRICE_OIL_MONTH_GROUP!;
        break;
      case "oil_month_single":
        priceId = process.env.PADDLE_PRICE_OIL_MONTH_SINGLE!;
        break;
      case "oil_quarter_group":
        priceId = process.env.PADDLE_PRICE_OIL_QUARTER_GROUP!;
        break;
      case "oil_quarter_single":
        priceId = process.env.PADDLE_PRICE_OIL_QUARTER_SINGLE!;
        break;
      case "referral_deposit":
      case "referral":
        priceId = process.env.PADDLE_PRICE_REFERRAL!;
        break;
      case "guard_share":
      case "guard":
        priceId = process.env.PADDLE_PRICE_GUARD!;
        break;
      default:
        throw new Error("未知的商品类型，无法匹配 Paddle 价格 ID");
    }

    if (!priceId) {
      throw new Error("对应的 Paddle Price ID 未配置");
    }
    // 3. 调用 Paddle 官方接口，生成真实的 Checkout 链接
    // 注意：沙盒环境的接口地址是 sandbox-api.paddle.com
        // 🚨 上线前必看：系统会自动根据 PADDLE_ENV 切换沙盒/正式环境！
        const paddleBaseUrl = process.env.PADDLE_ENV === "production" ? "https://api.paddle.com" : "https://sandbox-api.paddle.com";
        const paddleRes = await fetch(`${paddleBaseUrl}/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.PADDLE_API_KEY}`,
      },
      body: JSON.stringify({
        items: [
          {
            price_id: priceId,
            quantity: 1,
          }
        ],
        // 将我们自己的 orderId 传给 Paddle，方便后续 Webhook 对账
        custom_data: {
          order_id: orderId,
          user_id: user.id
        },
        checkout: {
          // 支付成功后跳转回我们的网站
          success_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/chat`
        }
      }),
    });

    const data = await paddleRes.json();

    if (!paddleRes.ok) {
      console.error('Paddle API 报错:', data);
      throw new Error(data.error?.detail || 'Paddle 支付创建失败');
    }

    // 4. 返回 Paddle 生成的真实收银台跳转链接
    // Paddle 返回的数据里，checkout.url 就是结账页面的地址
    const checkoutUrl = data.data?.checkout?.url || data.checkout?.url;
    const transactionId = data.data?.id || data.id;

    return NextResponse.json({
      status: 'success',
      checkoutUrl: checkoutUrl,
      transactionId: transactionId
    });

  } catch (error: any) {
    console.error('创建 Paddle 支付失败:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}