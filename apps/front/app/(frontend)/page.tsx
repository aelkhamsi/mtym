import HeroSection from "@/app/components/homepage/hero-section/index";
import SecondSection from "@/app/components/homepage/second-section";
import ThirdSection from "@/app/components/homepage/third-section";
import FourthSection from "@/app/components/homepage/fourth-section";
import FifthSection from "@/app/components/homepage/fifth-section";
import SponsorsSection from "../components/homepage/sponsors-section";

export default function Home() {
  return (
    <>
      <HeroSection />
      <SecondSection />
      <ThirdSection />
      <FourthSection />
      <SponsorsSection />
      <FifthSection />
    </>
  );
}
