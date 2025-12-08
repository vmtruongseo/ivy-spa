import { NextResponse } from 'next/server';
import { MEDICAL_HISTORY_LABELS } from '@/modules/crm/constants/medical-history-labels';

export async function GET() {
  return NextResponse.json(MEDICAL_HISTORY_LABELS);
}
