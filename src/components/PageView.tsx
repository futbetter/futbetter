import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getSiteSettings } from "@/lib/settings";

export async function PageView({ title, contentMarkdown }: { title: string; contentMarkdown: string }) {
  const { contactEmail } = await getSiteSettings();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-black">{title}</h1>
      <div className="prose-fb">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{contentMarkdown}</ReactMarkdown>
      </div>
      <div className="card mt-8 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0">
          <p className="font-bold">Questions? Write to us</p>
          <a href={`mailto:${contactEmail}`} className="block break-words py-1 text-sm text-brand hover:underline">
            {contactEmail}
          </a>
        </div>
        <Link href="/contact" className="btn-angled-outline">
          All contacts
        </Link>
      </div>
    </div>
  );
}
