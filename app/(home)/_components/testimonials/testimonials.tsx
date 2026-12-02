import React from 'react';
import Image from 'next/image';
import { testimonials } from './testimonials.constants';
import { Quote } from 'lucide-react';
import SectionHeading from '../sectionHeading';
import Reveal from '../reveal';

const Testimonials = () => {
  return (
    <section id='testimonials' className='scroll-mt-16 bg-secondary-50 py-20 md:py-28'>
      <div className='container'>
        <Reveal>
          <SectionHeading
            eyebrow='Testimonials'
            title='What our users say'
            description='From intuitive design to powerful features, Finlab has become an essential tool for the people who use it.'
          />
        </Reveal>

        <Reveal delay={0.1}>
          <div className='mx-auto mt-14 max-w-6xl gap-5 sm:columns-2 lg:columns-3'>
            {testimonials.map((testimonial) => (
              <figure
                key={testimonial.username}
                className='mb-5 break-inside-avoid rounded-2xl border border-secondary-200/70 bg-surface p-6 transition-shadow duration-300 hover:shadow-[0_20px_40px_-20px_rgba(9,69,84,0.3)]'
              >
                <Quote className='mb-3 size-5 text-primary-300' />
                <blockquote className='text-sm leading-6 text-secondary-500'>{testimonial.text}</blockquote>
                <figcaption className='mt-5 flex items-center gap-3'>
                  <Image
                    src={testimonial.imageSrc}
                    alt=''
                    width={40}
                    height={40}
                    className='size-10 rounded-full object-cover'
                  />
                  <div>
                    <p className='text-sm font-semibold text-secondary-500'>{testimonial.name}</p>
                    <p className='text-sm text-secondary-400'>{testimonial.username}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default Testimonials;
