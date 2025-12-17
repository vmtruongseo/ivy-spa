import { Access } from 'payload';

export const isAutomationEnabled: Access = async ({ req }) => {
  // Always allow admins to see it, otherwise they might be confused why it disappeared
  // Or strictly follow the "Module Management" rule.
  // If the module is disabled, it should be hidden.
  // But usually, Admins should still be able to access data if needed, or maybe not.
  // Let's follow the requirement: "The Sidebar Menu item ... is hidden".
  
  // However, for performance, we might want to cache this or rely on the user's role.
  // But here we check the global setting.
  
  try {
    const moduleConfig = await req.payload.findGlobal({
      slug: 'module-config',
      depth: 0,
    }) as any;

    if (moduleConfig?.enableAutomation) {
      return true;
    }

    // If disabled, only Super Admins might see it? 
    // Or just hide it completely as per "Graceful Degradation".
    return false;
  } catch (error) {
    console.error('Error checking automation status:', error);
    return false;
  }
};
