import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: { absolute: "FrameStack 404 · 页面不存在" }, robots: { index: false } };

export default function NotFoundZh() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="panel flex max-w-md flex-col items-center gap-4 p-8 text-center">
        <p className="meta text-secondary">404</p>
        <h1 className="h1">页面不在片架上</h1>
        <p className="text-muted-foreground">这个地址没有对应的工具或分类页。</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/zh" className="btn-primary">返回中文首页</Link>
          <Link href="/zh#hubs" className="btn-secondary">浏览分类</Link>
        </div>
      </div>
    </div>
  );
}
