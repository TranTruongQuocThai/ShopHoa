import type { Metadata } from "next";
import { Listing, type ListingParams } from "@/components/Listing";
import { OCCASIONS } from "@/lib/types";

type Props = { searchParams: Promise<ListingParams> };

const titleFor = (p: ListingParams) => {
  const o = OCCASIONS.find((x) => x.slug === p.dip);
  return o ? `Hoa ${o.name.toLowerCase()}` : "Tất cả hoa";
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const p = await searchParams;
  return { title: titleFor(p), alternates: { canonical: "/hoa" }, robots: p.q ? { index: false } : undefined };
}

export default async function Page({ searchParams }: Props) {
  const p = await searchParams;
  return <Listing title={titleFor(p)} params={p} />;
}
