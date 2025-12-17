import { registerCoreActions } from './coreActions';
import { registerBookingActions } from './bookingActions';
import { registerNotificationActions } from './notificationActions';
import { registerAIActions } from './aiActions';
import { registerHttpActions } from './httpActions';
import { registerSocialActions } from './socialActions';

export function registerAllActions() {
    registerCoreActions();
    registerBookingActions();
    registerNotificationActions();
    registerAIActions();
    registerHttpActions();
    registerSocialActions();
}


