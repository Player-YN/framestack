import Link from "next/link";
import { testStripe } from "@/lib/stripe";
import type { Locale } from "@/lib/types";

export async function PricingSuccessView({ locale, sessionId }: { locale: Locale; sessionId?: string }) {
  const zh = locale === "zh";
  let confirmed = false;
  const stripe = testStripe();
  if (stripe && sessionId?.startsWith("cs_test_") && sessionId.length <= 255) {
    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      confirmed = !session.livemode && session.status === "complete" && session.payment_status === "paid" && session.metadata?.product === "framestack-agent-access";
    } catch { /* Keep the unverified state on a missing or invalid session. */ }
  }
  return (
    <div className="mx-auto flex max-w-reading flex-col gap-5 px-4 py-12">
      <p className="meta">{zh ? "Stripe 测试模式" : "Stripe Test Mode"}</p>
      <h1 className="h1">{confirmed ? zh ? "测试结账已完成" : "Test checkout complete" : zh ? "正在确认结账状态" : "Checkout status not yet verified"}</h1>
      {confirmed ? <>
        <p>{zh ? "你将通过电子邮件收到 API 密钥。" : "You’ll get an API key by email."}</p>
        <p className="text-sm text-muted-foreground">{zh ? "这是测试预览中的占位提示，密钥发放和邮件发送尚未开放。" : "This is a placeholder in the test preview. API key issuance and email delivery are not available yet."}</p>
      </> : <p className="text-muted-foreground">{zh ? "尚未确认付款完成。请查看 Stripe 结账结果，或返回方案页重试。" : "Payment completion has not been confirmed. Check your Stripe checkout result, or return to pricing to try again."}</p>}
      <Link href={zh ? "/zh/pricing" : "/pricing"} className="btn-secondary self-start">{zh ? "返回方案页" : "Back to pricing"}</Link>
    </div>
  );
}
