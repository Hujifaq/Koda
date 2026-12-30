import { CourseView } from "../../../components/courses/CourseView";

export default async function CoursePage({ params }: PageProps<"/courses/[category]/[id]">) {
  const { id } = await params;
  return <CourseView key={id} id={id} />;
}
