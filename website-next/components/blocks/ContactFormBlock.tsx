import React from 'react';
import ContactForm from '@/components/contact/ContactForm';

export const ContactFormBlock = ({ block }: { block: any }) => {
    return (
        <section className="py-16 bg-white overflow-hidden">
            <div className="container mx-auto px-4">
                <div className="max-w-2xl mx-auto">
                    <div className="text-center mb-10">
                        {block.heading && <h2 className="text-3xl font-bold mb-4">{block.heading}</h2>}
                        {block.subheading && <p className="text-gray-600">{block.subheading}</p>}
                    </div>
                    <ContactForm />
                </div>
            </div>
        </section>
    );
};
