import { notFound } from "next/navigation";

// Unknown addresses land here, so they get our own 404 page with the site menu.
export default function MissingPage() {
  notFound();
}
