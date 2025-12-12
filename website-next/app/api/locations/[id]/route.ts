import { getPayloadClient } from "@/lib/payload";
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const body = await req.json();
    const payload = await getPayloadClient();

    const location = await payload.update({
      collection: 'locations',
      id,
      data: body,
    });

    return NextResponse.json(location);
  } catch (error) {
    console.error("[LOCATIONS_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const payload = await getPayloadClient();

    await payload.delete({
      collection: 'locations',
      id,
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("[LOCATIONS_DELETE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
