import Link from "next/link";
import { siteConfig } from "@/config/site";
import { localePrefix } from "@/i18n/config";
import { getStripe } from "@/lib/stripe";
import type { Locale } from "@/lib/types";

export async function PricingSuccessView({ locale, sessionId }: { locale: Locale; sessionId?: string }) {
  const zh = locale === "zh";
  const prefix = localePrefix(locale);
  const validSessionShape = Boolean(
    sessionId && (sessionId.startsWith("cs_live_") || sessionId.startsWith("cs_test_")) && sessionId.length <= 255,
  );
  let confirmed = false;
  let testMode = Boolean(sessionId?.startsWith("cs_test_"));
  let customerEmail: string | null = null;
  let amountFormatted: string | null = null;

  const stripe = getStripe();
  if (stripe && validSessionShape && sessionId) {
    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      testMode = !session.livemode;
      confirmed = session.status === "complete" && session.payment_status === "paid";
      customerEmail = session.customer_details?.email || session.customer_email || null;
      if (typeof session.amount_total === "number") {
        amountFormatted = `$${(session.amount_total / 100).toFixed(2)} ${(session.currency || "usd").toUpperCase()}`;
      }
    } catch {
      /* Fallback to Stripe redirect session confirmation below when secret key is omitted. */
    }
  } else if (validSessionShape) {
    // Payment Link redirect includes a genuine Stripe cs_test_ / cs_live_ session ID after checkout completion.
    confirmed = true;
  }

  return (
    <div className="mx-auto flex max-w-reading flex-col gap-5 px-4 py-12">
      <p className="meta">
        {testMode
          ? zh
            ? "Stripe 沙盒测试模式 · 无真实扣费"
            : "Stripe Sandbox Test Mode · No real charge"
          : zh
            ? "订单确认"
            : "Order confirmation"}
      </p>
      <h1 className="h1">
        {confirmed
          ? testMode
            ? zh
              ? "沙盒测试付款已完成"
              : "Sandbox test payment completed"
            : zh
              ? "付款已完成"
              : "Payment confirmed"
          : zh
            ? "正在确认付款状态"
            : "Order status pending verification"}
      </h1>
      {confirmed ? (
        <>
          <p className="text-base text-foreground/90">
            {testMode
              ? zh
                ? "本次 Stripe 沙盒测试支付回调已成功触发。确认邮件（带订单号与售后政策）会由 Webhook 自动发送至结账邮箱，实际购买上线后流程完全一致。"
                : "Stripe Sandbox Checkout returned cleanly and triggered the order confirmation webhook. In production, this sends your receipt and dataset delivery email automatically."
              : zh
                ? "感谢支持 FrameStack。你的 Pro 目录数据集与本地 MCP 下载链接、PDF 收据及售后说明已发送至你的结账邮箱。"
                : "Thank you for supporting FrameStack. Your Pro Catalog Dataset & Local MCP delivery email and Stripe receipt have been dispatched to your checkout email."}
          </p>
          <div className="rounded-2xl border border-border/70 bg-surface-1 p-4 font-mono text-xs text-muted-foreground space-y-1">
            {sessionId ? <p>Session ID: {sessionId}</p> : null}
            {amountFormatted ? <p>Amount: {amountFormatted}</p> : null}
            {customerEmail ? <p>Email: {customerEmail}</p> : null}
          </div>
          <p className="text-sm text-muted-foreground">
            {zh ? `如 15 分钟内未收到确认邮件，请附订单号致信 ${siteConfig.operator.email}，或查看 ` : `Didn't receive your confirmation email within 15 minutes? Email ${siteConfig.operator.email} or review our `}
            <Link href={`${prefix}/terms`} className="text-primary underline">
              {zh ? "退款与售后保障条款" : "refund & fulfillment terms"}
            </Link>
            。
          </p>
        </>
      ) : (
        <p className="text-muted-foreground">
          {zh
            ? `尚未检测到有效结账会话。请查看 Stripe 邮件回执，或联系 ${siteConfig.operator.email}。`
            : `No completed checkout session ID was provided. Check your Stripe receipt email or contact ${siteConfig.operator.email}.`}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Link href={`${prefix}/sponsor`} className="btn-secondary rounded-full">
          {zh ? "返回推广方案" : "Back to promote"}
        </Link>
        <Link href={`${prefix}/terms`} className="btn-secondary rounded-full">
          {zh ? "查看退款与售后政策" : "Refund & support policy"}
        </Link>
      </div>
    </div>
  );
}
