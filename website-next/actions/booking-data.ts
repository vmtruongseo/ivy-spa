"use server";

import { getPayloadClient } from "@/lib/payload";
import { Location } from "@/types/location";
import { Service, ServiceCategory } from "@/types/service";
import { Staff } from "@/types/staff";

export async function getBookingData() {
  const payload = await getPayloadClient();

  const [locations, services, categories, staff] = await Promise.all([
    payload.find({
      collection: "locations",
      limit: 100,
    }),
    payload.find({
      collection: "services",
      limit: 100,
    }),
    payload.find({
      collection: "categories",
      where: {
        type: {
          equals: "service",
        },
      },
      limit: 100,
    }),
    payload.find({
      collection: "staff",
      limit: 100,
    }),
  ]);

  return {
    locations: locations.docs,
    services: services.docs,
    categories: categories.docs,
    staff: staff.docs,
  };
}
