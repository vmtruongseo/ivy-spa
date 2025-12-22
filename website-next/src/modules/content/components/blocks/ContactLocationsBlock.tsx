import React from 'react';
import ContactLocations from '@/components/contact/ContactLocations';
import { getPayloadClient } from '@/lib/payload';

type ContactLocationsBlockProps = {
  title?: string;
  description?: string;
};

export const ContactLocationsBlock: React.FC<ContactLocationsBlockProps & { locations?: { location: any }[] }> = async (props) => {
  let locationsToDisplay: any[] = [];

  // If manual locations are provided, use them
  if (props.locations && props.locations.length > 0) {
    locationsToDisplay = props.locations
      .map(l => l.location)
      .filter(l => l && typeof l !== 'string'); // Ensure expanded
  } else {
    // Fallback to fetching all physical locations
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: 'locations',
      where: {
        type: {
          equals: 'physical',
        },
      },
      sort: 'order',
      locale: 'all',
    });
    locationsToDisplay = docs;
  }

  return <ContactLocations locations={locationsToDisplay} title={props.title} description={props.description} />;
};
