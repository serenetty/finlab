import React from 'react';
import Header from './_components/header';
import Hero from './_components/hero';
import Features from './_components/features';
import HowItWorks from './_components/howItWorks';
import Testimonials from './_components/testimonials/testimonials';
import CallToAction from './_components/callToAction';
import Footer from './_components/footer';

const Home = () => {
  return (
    <>
      <Header />
      <Hero />
      <Features />
      <HowItWorks />
      <Testimonials />
      <CallToAction />
      <Footer />
    </>
  );
};

export default Home;
