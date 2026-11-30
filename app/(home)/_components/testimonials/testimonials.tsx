import React from 'react';
import Image from 'next/image';
import { testimonials } from './testimonials.constants';
import SectionHeading from '../sectionHeading';

const Testimonials = () => {
  return (
    <section id='testimonials' className='scroll-mt-16 bg-secondary-50 py-20 md:py-28'>
      <div className='container'>
        <SectionHeading
          eyebrow='Testimonials'
          title='What our users say'
          description='From intuitive design to powerful features, Finlab has become an essential tool for the people who use it.'
        />

        <div className='mx-auto mt-14 max-w-6xl gap-5 sm:columns-2 lg:columns-3'>
          {testimonials.map((testimonial) => (
            <figure
              key={testimonial.username}
              className='mb-5 break-inside-avoid rounded-2xl border border-secondary-200/70 bg-white p-6'
            >
              <blockquote className='text-sm leading-6 text-secondary-500'>“{testimonial.text}”</blockquote>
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
      </div>
    </section>
  );
};

export default Testimonials;
