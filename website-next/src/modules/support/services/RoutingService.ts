import { getPayloadClient } from '@/lib/payload';

export class RoutingService {
  static async assignAgent(sessionId: string, department: string = 'general') {
    const payload = await getPayloadClient();

    // 1. Find available agents
    // Logic: Online AND activeChats < max (default 3)
    // Note: We need to fetch SupportSettings for max chats, but for now hardcode 3
    const availableAgents = await payload.find({
      collection: 'staff',
      where: {
        and: [
          { chatStatus: { equals: 'online' } },
          { activeChats: { less_than: 3 } }
          // In future: Filter by department/role
        ]
      },
      sort: 'activeChats' // Least busy first
    });

    if (availableAgents.docs.length > 0) {
      const agent = availableAgents.docs[0];
      
      // 2. Assign to session
      await payload.update({
        collection: 'chat-sessions',
        id: sessionId,
        data: {
          assignedAgent: agent.id,
          status: 'active_agent'
        }
      });

      // 3. Increment agent active chats
      await payload.update({
        collection: 'staff',
        id: agent.id,
        data: {
          activeChats: (agent.activeChats || 0) + 1
        }
      });

      return { assigned: true, agentId: agent.id };
    }

    // No agents available
    await payload.update({
      collection: 'chat-sessions',
      id: sessionId,
      data: {
        status: 'waiting_agent'
      }
    });

    return { assigned: false };
  }
}
