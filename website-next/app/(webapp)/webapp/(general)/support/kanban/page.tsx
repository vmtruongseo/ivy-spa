import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import TicketKanban from './_components/TicketKanban';

export default async function KanbanPage() {
  const payload = await getPayloadClient();

  // Fetch all active tickets for the board
  const tickets = await payload.find({
    collection: 'tickets',
    limit: 100,
    where: {
      status: {
        not_equals: 'closed'
      }
    },
    depth: 2,
  });

  return (
    <div className="space-y-6 h-[calc(100vh-100px)] flex flex-col">
      <PageHeader
        title="Ticket Board"
        description="Manage support tickets in Kanban view."
        action={{
          label: 'New Ticket',
          href: '/webapp/support/tickets/new',
        }}
      />

      <div className="flex-1 overflow-hidden">
        <TicketKanban initialData={tickets.docs} />
      </div>
    </div>
  );
}
