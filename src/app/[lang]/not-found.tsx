import Link from "next/link";
import { Container } from "@/components/ui";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="font-display text-6xl font-bold text-sun">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold">We couldn&apos;t find that page · لم نجد هذه الصفحة</h1>
      <Link href="/" className="mt-6 inline-flex h-12 items-center rounded-2xl bg-sun px-6 font-semibold text-white">Dalil →</Link>
    </Container>
  );
}
