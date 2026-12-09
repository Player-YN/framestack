import Link from "next/link";
import { siteConfig } from "@/config/site";
import { getStripe } from "@/lib/stripe";
import type { Locale } from "@/lib/types";

export async function PricingSuccessView({ locale, sessionId }: { locale: Locale; sessionId?: string }) {
  const zh = locale === "zh";
  let confirmed = false;
  let testMode = false;
  const stripe = getStripe();
  if (stripe && sessionId && (sessionId.startsWith("cs_live_") || sessionId.startsWith("cs_test_")) && sessionId.length <= 255) {
    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      testMode = !session.livemode;
      confirmed = session.status === "complete" && session.payment_status === "paid";
    } catch {
      /* Keep unverified state on missing or invalid session. */
    }
  }
  return (
    <div className="mx-auto flex max-w-reading flex-col gap-5 px-4 py-12">
      <p className="meta">
        {testMode ? (zh ? "Stripe 测试模式" : "Stripe Test Mode") : zh ? "订单确认" : "Order confirmation"}
      </p>
      <h1 className="h1">
        {confirmed
          ? zh
            ? "付款已完成"
            : "Payment confirmed"
          : zh
            ? "正在确认付款状态"
            : "Order status pending verification"}
      </h1>
      {confirmed ? (
        <>
          <p className="text-base text-foreground/90">
            {zh
              ? "感谢支持 FrameStack。你的 Pro Catalog Dataset & Local MCP 下载链接与收据将发送至结账邮箱。"
              : "Thank you for supporting FrameStack. Your Pro Catalog Dataset & Local MCP download link and invoice receipt are sent to your checkout email."}
          </p>
          <p className="text-sm text-muted-foreground">
            {zh
              ? `如 15 分钟内未收到，请附上结账邮箱联系 ${siteConfig.operator.email}。`
              : `If you don't receive delivery within 15 minutes, email ${siteConfig.operator.email} with your checkout receipt.`}
          </p>
        </>
      ) : (
        <p className="text-muted-foreground">
          {zh
            ? `尚未确认付款完成。请查看 Stripe 邮件回执，或联系 ${siteConfig.operator.email}。`
            : `Payment completion could not be verified automatically. Check your Stripe receipt email or contact ${siteConfig.operator.email}.`}
        </p>
      )}
      <Link href={zh ? "/zh/pricing" : "/pricing"} className="btn-secondary self-start rounded-full">
        {zh ? "返回方案页" : "Back to pricing"}
      </Link>
    </div>
  );
}
