import { CatalogView } from "../components/courses/CatalogView";

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function CoursesPage({ searchParams }: PageProps<"/courses">) {
  const { q, category } = await searchParams;
  return <CatalogView q={first(q)} category={first(category)} />;
}
