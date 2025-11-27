export interface CalendarEvent {
    summary: string;
    description: string;
    startTime: Date;
    endTime: Date;
    attendees?: string[];
}

export interface CalendarProvider {
    createEvent(event: CalendarEvent): Promise<string>; // Returns event ID
    deleteEvent(eventId: string): Promise<boolean>;
}

export class GoogleCalendarProvider implements CalendarProvider {
    async createEvent(event: CalendarEvent): Promise<string> {
        console.log(`[GoogleCalendar] Creating event: ${event.summary} at ${event.startTime}`);
        // Real implementation would use googleapis
        // const calendar = google.calendar({version: 'v3', auth});
        // const res = await calendar.events.insert({...});
        return "mock-event-id-" + Date.now();
    }

    async deleteEvent(eventId: string): Promise<boolean> {
        console.log(`[GoogleCalendar] Deleting event: ${eventId}`);
        return true;
    }
}

export function getCalendarProvider(): CalendarProvider {
    return new GoogleCalendarProvider();
}
