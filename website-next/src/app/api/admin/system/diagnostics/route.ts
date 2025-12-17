import { getPayloadClient } from '@/lib/payload';
import { SystemDiagnosticsService } from '@/modules/core/services/SystemDiagnosticsService';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const payload = await getPayloadClient();
  
  // TODO: Add proper Admin Authentication check here
  // const user = await payload.auth(request);
  // if (!user || !user.roles.includes('admin')) {
  //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  // }

  const { searchParams } = new URL(request.url);
  const categoriesParam = searchParams.get('categories');
  const categories = categoriesParam ? categoriesParam.split(',') : undefined;

  try {
    const report = await SystemDiagnosticsService.runFullDiagnostics(categories);
    return NextResponse.json(report);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
