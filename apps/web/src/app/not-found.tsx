import Link from "next/link";
import { copy } from "../landing/content/copy";

export default function NotFound() {
  return (
    <main className="wrap not-found">
      <h1>{copy.notFound.title}</h1>
      <p className="lead">{copy.notFound.body}</p>
      <Link className="btn" href="/">
        {copy.notFound.home}
      </Link>
    </main>
  );
}
