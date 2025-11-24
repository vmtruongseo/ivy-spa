import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'IVY Beauty & Spa',
    short_name: 'IVY Spa',
    description: 'Luxury Medical Aesthetics & Spa Services',
    start_url: '/',
    display: 'standalone',
    background_color: '#FFFAFB',
    theme_color: '#0ABAB5',
    icons: [
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
    shortcuts: [
      {
        name: 'Book Appointment',
        short_name: 'Book',
        description: 'Book a new appointment',
        url: '/booking',
        icons: [{ src: '/icons/calendar.png', sizes: '96x96' }],
      },
    ],
    share_target: {
      action: '/share-target',
      method: 'GET',
      enctype: 'application/x-www-form-urlencoded',
      params: {
        title: 'title',
        text: 'text',
        url: 'url',
      },
    },
  }
}
