import { getPayloadClient } from "@/lib/payload";
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 10;
    
    const payload = await getPayloadClient();

    const locations = await payload.find({
      collection: 'locations',
      depth: 1,
      limit: limit,
      pagination: false, // If limit is high, we might want to disable pagination or just use limit
    });

    return NextResponse.json(locations);
  } catch (error) {
    console.error("[LOCATIONS_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const body = await req.json();
    const payload = await getPayloadClient();

    // Basic validation could go here

    const location = await payload.create({
      collection: 'locations',
      data: body,
    });

    return NextResponse.json(location);
  } catch (error) {
    console.error("[LOCATIONS_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
