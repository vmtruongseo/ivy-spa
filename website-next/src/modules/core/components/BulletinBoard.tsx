import { getAnnouncements } from '../actions/getAnnouncements'
import { BulletinBoardView } from './BulletinBoardView'

export async function BulletinBoard() {
  const announcements = await getAnnouncements(10)
  return <BulletinBoardView announcements={announcements as any} />
}
