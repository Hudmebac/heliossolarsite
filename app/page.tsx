import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Tools from "@/components/Tools";
import Pillars from "@/components/Pillars";
import Method from "@/components/Method";
import EthosGrid from "@/components/EthosGrid";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-helios-slate text-helios-dark">
      <Nav />
      <Hero />
      <Tools />
      <Pillars />
      <Method />
      <EthosGrid />
      <Footer />
    </main>
  );
}
