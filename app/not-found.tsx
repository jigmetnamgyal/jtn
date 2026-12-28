import Link from "next/link";
import { Footer, Header } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <Header page="other" />
      <main className="wrap end"><div className="page-top"><h1 className="title">There is no pin here</h1><p className="lead" style={{ margin: "20px 0 32px" }}>Either the day was missed or the link is wrong.</p><Link className="btn" href="/days">See the days</Link></div></main>
      <Footer />
    </>
  );
}
