import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export function Crumbs({
  items,
}: {
  items: Array<{ name: string; href?: string }>;
}) {
  return (
    <Breadcrumb>
      <BreadcrumbList className="font-mono text-[12px] text-[#6B717E]">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <span key={`${item.name}-${index}`} className="contents">
              {index > 0 ? <BreadcrumbSeparator className="text-[#0F1115]/25" /> : null}
              <BreadcrumbItem>
                {!last && item.href ? (
                  <BreadcrumbLink asChild>
                    <Link href={item.href} className="transition-colors hover:text-[#FF3D1F]">
                      {item.name}
                    </Link>
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage className="font-semibold text-[#0F1115]">
                    {item.name}
                  </BreadcrumbPage>
                )}
              </BreadcrumbItem>
            </span>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
