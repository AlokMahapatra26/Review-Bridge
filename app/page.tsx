import { redirect } from "next/navigation";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const resolvedParams = await searchParams;
  const code = resolvedParams?.code;

  if (code && typeof code === "string") {
    redirect(`/api/auth/callback?code=${code}`);
  }

  redirect("/login");
}
