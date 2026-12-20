import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ padding: "18vh 24px", textAlign: "center" }}>
      <h1 style={{ fontSize: 42, marginBottom: 12 }}>Page not found</h1>
      <p style={{ marginBottom: 24 }}>The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link href="/" className="button button-primary">
        Go to the homepage
      </Link>
    </main>
  );
}
