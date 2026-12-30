import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Listing, type ListingParams } from "@/components/Listing";
import { listCategories } from "@/lib/db";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<ListingParams> };
const find = async (p: Props) => {
  const { slug } = await p.params;
  return listCategories().find((c) => c.slug === slug);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const c = await find(props);
  return c ? { title: c.name, description: c.description || undefined, alternates: { canonical: `/danh-muc/${c.slug}` } } : {};
}

export default async function Page(props: Props) {
  const c = await find(props);
  if (!c) notFound();
  return <Listing title={c.name} description={c.description} category={c.slug} params={await props.searchParams} />;
}
