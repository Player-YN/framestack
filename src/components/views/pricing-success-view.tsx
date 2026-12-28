import { Check, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { FulfillmentStepper } from "@/components/checkout/fulfillment-stepper";
import { siteConfig } from "@/config/site";
import { localePrefix } from "@/i18n/config";
import { isZhLocale } from "@/lib/offer-matrix";
import { getStripe } from "@/lib/stripe";
import type { Locale } from "@/lib/types";

export async function PricingSuccessView({ locale, sessionId }: { locale: Locale; sessionId?: string }) {
  const zh = isZhLocale(locale);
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
    confirmed = true;
  }

  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-col gap-6 px-4 py-12">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F8B5F]/30 bg-[#E9F6F0] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#0F8B5F]">
          {confirmed ? <Check className="size-3.5 stroke-[2.75]" aria-hidden /> : <ShieldCheck className="size-3.5" aria-hidden />}
          {testMode
            ? zh
              ? "Stripe 沙盒测试模式 · 无真实扣费"
              : "Stripe Sandbox Test Mode · No Real Charge"
            : zh
              ? "订单确认 · ExGrowth LLC"
              : "Order Confirmation · ExGrowth LLC"}
        </span>
        <h1 className="font-display text-[32px] font-bold tracking-[-0.03em] text-[#0F1115] sm:text-[40px]">
          {confirmed
            ? testMode
              ? zh
                ? "沙盒测试付款已完成"
                : "Sandbox test payment completed"
              : zh
                ? "付款已确认，自动化交付已启动"
                : "Payment confirmed"
            : zh
              ? "正在确认付款状态"
              : "Order status pending verification"}
        </h1>
      </div>

      {confirmed ? (
        <>
          <FulfillmentStepper activeStep={2} zh={zh} />
          <div className="space-y-4 rounded-3xl border border-[#0F1115]/10 bg-white p-6 shadow-[0_14px_38px_-22px_rgba(15,17,21,0.14)]">
            <p className="text-[15.5px] leading-relaxed text-[#4A4F5A]">
              {testMode
                ? zh
                  ? "本次 Stripe 沙盒测试支付回调已成功触发。正式环境中 Webhook 会自动发送收据与交付邮件至你的结账邮箱。"
                  : "Stripe Sandbox Checkout completed cleanly and triggered the order confirmation flow. In production, your receipt and delivery links arrive automatically."
                : zh
                  ? "感谢支持 FrameStack。你的交付链接、Stripe PDF 收据与售后保障说明已发送至你的结账邮箱。"
                  : "Thank you for supporting FrameStack. Your delivery email and ExGrowth LLC Stripe PDF receipt have been dispatched to your checkout email."}
            </p>
            <div className="space-y-1 rounded-2xl border border-[#0F1115]/8 bg-[#F8F6F1] p-4 font-mono text-[12px] text-[#0F1115]">
              {sessionId ? <p className="break-all">Session ID: {sessionId}</p> : null}
              {amountFormatted ? <p>Amount: {amountFormatted}</p> : null}
              {customerEmail ? <p>Email: {customerEmail}</p> : null}
            </div>
            <p className="text-[13.5px] text-[#4A4F5A]">
              {zh
                ? `如 15 分钟内未收到确认邮件，请附订单号致信 ${siteConfig.operator.email}，或查看 `
                : `Didn't receive your email within 15 minutes? Contact ${siteConfig.operator.email} or review our `}
              <Link href={`${prefix}/terms`} className="font-semibold text-[#1E4DFF] underline underline-offset-4">
                {zh ? "退款与售后保障条款" : "refund & fulfillment terms"}
              </Link>
              .
            </p>
          </div>
        </>
      ) : (
        <div className="rounded-3xl border border-[#0F1115]/10 bg-white p-6 text-[15px] text-[#4A4F5A]">
          {zh
            ? `尚未检测到有效结账会话。请查看 Stripe 邮件回执，或联系 ${siteConfig.operator.email}。`
            : `No completed checkout session ID was provided. Check your Stripe receipt email or contact ${siteConfig.operator.email}.`}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Link
          href={`${prefix}/sponsor`}
          className="fs-magnetic-btn h-11 border border-[#0F1115] bg-white px-5 text-[14px] font-bold text-[#0F1115] hover:bg-[#0F1115] hover:text-white"
        >
          {zh ? "返回推广方案" : "Back to /sponsor"}
        </Link>
        <Link
          href={`${prefix}/terms`}
          className="fs-magnetic-btn h-11 border border-[#0F1115]/16 bg-[#F8F6F1] px-5 text-[14px] font-semibold text-[#4A4F5A] hover:border-[#0F1115] hover:text-[#0F1115]"
        >
          {zh ? "退款与售后政策" : "Refund & support policy"}
        </Link>
      </div>
    </div>
  );
}
