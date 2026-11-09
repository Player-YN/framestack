"use client";

import { useState } from "react";
import { applyForListing } from "@/app/actions/submissions";
import facetValues from "@/data/facet-values.json";
import type { Locale } from "@/lib/types";
import { vl } from "@/lib/labels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const fieldClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function SubmitForm({
  categories,
  locale = "en",
}: {
  categories: Array<{ slug: string; name: string }>;
  locale?: Locale;
}) {
  const zh = locale === "zh";
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = new FormData(event.currentTarget);
    setPending(true);
    const result = await applyForListing({
      name: String(form.get("name") ?? ""),
      website: String(form.get("website") ?? ""),
      category: String(form.get("category") ?? ""),
      pricingUrl: String(form.get("pricingUrl") ?? ""),
      demoUrl: String(form.get("demoUrl") ?? ""),
      controlSurface: form.getAll("controlSurface").map(String),
      exports: form.getAll("exports").map(String),
      hosting: form.getAll("hosting").map(String),
      pricingModel: String(form.get("pricingModel") ?? ""),
      freeTier: String(form.get("freeTier") ?? "unknown"),
      pitch: String(form.get("pitch") ?? ""),
      email: String(form.get("email") ?? ""),
      tier: "free",
    });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-6" role="status">
        <h2 className="font-heading text-2xl">{zh ? "已收到申请，等待人工审核。" : "Application received for review."}</h2>
        <p className="text-sm text-muted-foreground">{zh ? "工具收录免费，属性将依据官网核验。" : "Vendor listings are free. Attributes are checked against official sources."}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="tool-name">{zh ? "工具名称" : "Tool name"}</Label>
          <Input id="tool-name" name="name" required minLength={2} maxLength={80} placeholder="Northlight" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="tool-url">{zh ? "官网" : "Website"}</Label>
          <Input id="tool-url" name="website" type="url" required placeholder="https://" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="category">{zh ? "分类" : "Category"}</Label>
          <select id="category" name="category" required defaultValue="" className={fieldClass}>
            <option value="" disabled>
              {zh ? "选择分类" : "Choose a hub"}
            </option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="contact">{zh ? "联系邮箱" : "Contact email"}</Label>
          <Input id="contact" name="email" type="email" required maxLength={200} autoComplete="email" spellCheck={false} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="pricing-url">{zh ? "价格页链接" : "Pricing page URL"}</Label>
          <Input id="pricing-url" name="pricingUrl" type="url" placeholder="https://" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="demo-url">{zh ? "官方演示（YouTube/Vimeo 链接）" : "Official demo (YouTube/Vimeo URL)"}</Label>
          <Input id="demo-url" name="demoUrl" type="url" placeholder="https://www.youtube.com/watch?v=" />
        </div>
      </div>
      {(["control", "export", "hosting"] as const).map((key) => {
        const facet = { values: facetValues[key] };
        const name = key === "control" ? "controlSurface" : key === "export" ? "exports" : "hosting";
        const legend = key === "control" ? zh ? "控制方式" : "Control surface (how an agent or user drives it)" : key === "export" ? zh ? "导出格式" : "Export formats" : zh ? "部署方式" : "Hosting";
        return (
          <fieldset key={key} className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-medium">{legend}</legend>
            <div className="flex flex-wrap gap-2">
              {facet.values.map((v) => (
                <label key={v} className="flex items-center gap-1.5 rounded-sm border border-border px-2 py-1 font-mono text-xs">
                  <input type="checkbox" name={name} value={v} />
                  {vl(v, locale)}
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="pricing-model">{zh ? "计费方式" : "Pricing model"}</Label>
          <select id="pricing-model" name="pricingModel" defaultValue="" className={fieldClass}>
            <option value="">{zh ? "不确定" : "Not sure"}</option>
            {facetValues.pricing.map((v) => (
              <option key={v} value={v}>{vl(v, locale)}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="free-tier">{zh ? "官网是否提供免费档？" : "Free tier on your pricing page?"}</Label>
          <select id="free-tier" name="freeTier" defaultValue="unknown" className={fieldClass}>
            <option value="yes">{zh ? "是" : "Yes"}</option>
            <option value="no">{zh ? "否" : "No"}</option>
            <option value="unknown">{zh ? "不确定" : "Not sure"}</option>
          </select>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="pitch">{zh ? "简短介绍" : "Short pitch"}</Label>
        <Textarea
          id="pitch"
          name="pitch"
          required
          minLength={12}
          maxLength={500}
          placeholder={zh ? "说明 Agent 能执行的剪辑操作，并附上官网证据页面。" : "What the agent can do with it (cut, caption, reframe…), and the official page that says so."}
        />
      </div>
      <p className="text-sm text-muted-foreground">
        {zh ? "勾选的属性将根据官网原文逐项审核，确认后才标记为已核验。" : "Every attribute you select is checked against official pages before it appears as verified."}
      </p>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} aria-describedby="apply-disabled-reason">
        {pending ? zh ? "正在保存…" : "Saving application…" : zh ? "提交收录" : "Submit a listing"}
      </Button>
      <p id="apply-disabled-reason" className="text-sm text-muted-foreground">
        {zh ? "必填：工具名称、官网、分类、联系邮箱和简介。" : "Required: tool name, website, hub, contact email, and pitch."}
      </p>
    </form>
  );
}
