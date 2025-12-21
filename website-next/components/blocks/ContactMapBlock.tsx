import React from 'react';

interface ContactMapBlockProps {
    block: {
        title?: string;
    }
}

export const ContactMapBlock: React.FC<ContactMapBlockProps> = ({ block }) => {
    return (
        <section className="py-16 bg-gray-50">
            <div className="container mx-auto px-4">
                {block.title && <h2 className="text-3xl font-bold text-center mb-8 font-playfair">{block.title}</h2>}
                <div className="w-full h-[500px] rounded-2xl overflow-hidden shadow-lg border border-gray-200 bg-white relative">
                    <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2793.0033621404176!2d-73.96783852328138!3d45.56791612642234!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x4cc91eaa6e987c6b%3A0xc3cf847d8b8e612!2s4657%20Rue%20Saint-Joseph%2C%20Montreal%2C%20QC%20H1X%201W2%2C%20Canada!5e0!3m2!1sen!2s!4v1710926723451!5m2!1sen!2s"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="absolute inset-0"
                    ></iframe>
                </div>
            </div>
        </section>
    );
};
