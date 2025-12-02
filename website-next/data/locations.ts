export interface Location {
  id: string;
  type?: 'physical' | 'virtual';
  name: {
    en: string;
    vi: string;
  };
  isPrimary: boolean;
  address: {
    street: string;
    city: string;
    province: string;
    postalCode: string;
    country: string;
    full: {
      en: string;
      vi: string;
    };
  };
  phone: string;
  email: string;
  hours: {
    [key: string]: {
      open: string;
      close: string;
      display: {
        en: string;
        vi: string;
      };
    };
  };
  googleMaps: {
    url: string;
    embedUrl: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
}

export const LOCATIONS: Location[] = [
  {
    "id": "online-consultation",
    "type": "virtual",
    "name": {
      "en": "Online Consultation",
      "vi": "Tư vấn Trực tuyến"
    },
    "isPrimary": false,
    "address": {
      "street": "",
      "city": "",
      "province": "",
      "postalCode": "",
      "country": "",
      "full": {
        "en": "Video Call via Google Meet / Zalo",
        "vi": "Video Call qua Google Meet / Zalo"
      }
    },
    "phone": "1-800-IVY-SPA",
    "email": "online@ivyspa.com",
    "hours": {
      "monday": { "open": "09:00", "close": "21:00", "display": { "en": "9:00 AM - 9:00 PM", "vi": "9:00 - 21:00" } },
      "tuesday": { "open": "09:00", "close": "21:00", "display": { "en": "9:00 AM - 9:00 PM", "vi": "9:00 - 21:00" } },
      "wednesday": { "open": "09:00", "close": "21:00", "display": { "en": "9:00 AM - 9:00 PM", "vi": "9:00 - 21:00" } },
      "thursday": { "open": "09:00", "close": "21:00", "display": { "en": "9:00 AM - 9:00 PM", "vi": "9:00 - 21:00" } },
      "friday": { "open": "09:00", "close": "21:00", "display": { "en": "9:00 AM - 9:00 PM", "vi": "9:00 - 21:00" } },
      "saturday": { "open": "09:00", "close": "21:00", "display": { "en": "9:00 AM - 9:00 PM", "vi": "9:00 - 21:00" } },
      "sunday": { "open": "09:00", "close": "21:00", "display": { "en": "9:00 AM - 9:00 PM", "vi": "9:00 - 21:00" } }
    },
    "googleMaps": {
      "url": "",
      "embedUrl": "",
      "coordinates": { "lat": 0, "lng": 0 }
    }
  },
  {
    "id": "mississauga",
    "type": "physical",
    "name": {
      "en": "Mississauga",
      "vi": "Mississauga"
    },
    "isPrimary": true,
    "address": {
      "street": "800 Dundas Street E., Unit 101",
      "city": "Mississauga",
      "province": "ON",
      "postalCode": "L4Y 2B6",
      "country": "Canada",
      "full": {
        "en": "800 Dundas Street E., Mississauga ON, L4Y 2B6, Canada",
        "vi": "800 Dundas Street E., Mississauga ON, L4Y 2B6, Canada"
      }
    },
    "phone": "905-232-7899",
    "email": "IvyBeautyAndSpa@gmail.com",
    "hours": {
      "monday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "tuesday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "wednesday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "thursday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "friday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "saturday": {
        "open": "10:00",
        "close": "19:00",
        "display": {
          "en": "10:00 AM – 7:00 PM",
          "vi": "10:00 AM – 7:00 PM"
        }
      },
      "sunday": {
        "open": "11:00",
        "close": "18:00",
        "display": {
          "en": "11:00 AM – 6:00 PM",
          "vi": "11:00 AM – 6:00 PM"
        }
      }
    },
    "googleMaps": {
      "url": "https://share.google/P80XnOBnzqinbWUqz",
      "embedUrl": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2889.4797007767447!2d-79.59678389999999!3d43.596552700000004!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x882b471c27aadd37%3A0x38b5df84e8de4f74!2sIVY%20Beauty%20%26%20Spa!5e0!3m2!1svi!2s!4v1762679324287!5m2!1svi!2s",
      "coordinates": {
        "lat": 43.5965527,
        "lng": -79.5967839
      }
    }
  },
  {
    "id": "scarborough",
    "type": "physical",
    "name": {
      "en": "Scarborough",
      "vi": "Scarborough"
    },
    "isPrimary": false,
    "address": {
      "street": "3280 Midland Ave, Unit 19 & 20",
      "city": "Scarborough",
      "province": "ON",
      "postalCode": "M1V 4W9",
      "country": "Canada",
      "full": {
        "en": "3280 Midland Ave, Unit 19 & 20, Scarborough ON, M1V 4W9, Canada",
        "vi": "3280 Midland Ave, Unit 19 & 20, Scarborough ON, M1V 4W9, Canada"
      }
    },
    "phone": "416-397-1999",
    "email": "IvyBeautyAndSpa@gmail.com",
    "hours": {
      "monday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "tuesday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "wednesday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "thursday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "friday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "saturday": {
        "open": "10:00",
        "close": "19:00",
        "display": {
          "en": "10:00 AM – 7:00 PM",
          "vi": "10:00 AM – 7:00 PM"
        }
      },
      "sunday": {
        "open": "11:00",
        "close": "18:00",
        "display": {
          "en": "11:00 AM – 6:00 PM",
          "vi": "11:00 AM – 6:00 PM"
        }
      }
    },
    "googleMaps": {
      "url": "https://maps.app.goo.gl/scarborough",
      "embedUrl": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2881.8!2d-79.3!3d43.8!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDPCsDQ4JzAwLjAiTiA3OcKwMTgnMDAuMCJX!5e0!3m2!1sen!2sca!4v1635789012345!5m2!1sen!2sca",
      "coordinates": {
        "lat": 43.8000,
        "lng": -79.3000
      }
    }
  },
  {
    "id": "woodbridge",
    "type": "physical",
    "name": {
      "en": "Woodbridge",
      "vi": "Woodbridge"
    },
    "isPrimary": false,
    "address": {
      "street": "5732 Hwy 7, Unit 17 & 18",
      "city": "Woodbridge",
      "province": "ON",
      "postalCode": "L4L 3A2",
      "country": "Canada",
      "full": {
        "en": "5732 Hwy 7, Unit 17 & 18, Woodbridge ON, L4L 3A2, Canada",
        "vi": "5732 Hwy 7, Unit 17 & 18, Woodbridge ON, L4L 3A2, Canada"
      }
    },
    "phone": "905-264-9996",
    "email": "IvyBeautyAndSpa@gmail.com",
    "hours": {
      "monday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "tuesday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "wednesday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "thursday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "friday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "saturday": {
        "open": "10:00",
        "close": "19:00",
        "display": {
          "en": "10:00 AM – 7:00 PM",
          "vi": "10:00 AM – 7:00 PM"
        }
      },
      "sunday": {
        "open": "11:00",
        "close": "18:00",
        "display": {
          "en": "11:00 AM – 6:00 PM",
          "vi": "11:00 AM – 6:00 PM"
        }
      }
    },
    "googleMaps": {
      "url": "https://maps.app.goo.gl/woodbridge",
      "embedUrl": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2881.8!2d-79.6!3d43.7!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDPCsDQyJzAwLjAiTiA3OcKwMzYnMDAuMCJX!5e0!3m2!1sen!2sca!4v1635789012345!5m2!1sen!2sca",
      "coordinates": {
        "lat": 43.7000,
        "lng": -79.6000
      }
    }
  },
  {
    "id": "thornhill",
    "type": "physical",
    "name": {
      "en": "Thornhill",
      "vi": "Thornhill"
    },
    "isPrimary": false,
    "address": {
      "street": "700 Centre St (inside Walmart)",
      "city": "Thornhill",
      "province": "ON",
      "postalCode": "L4J 7S8",
      "country": "Canada",
      "full": {
        "en": "700 Centre St (inside Walmart), Thornhill ON, L4J 7S8, Canada",
        "vi": "700 Centre St (inside Walmart), Thornhill ON, L4J 7S8, Canada"
      }
    },
    "phone": "905-731-5666",
    "email": "IvyBeautyAndSpa@gmail.com",
    "hours": {
      "monday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "tuesday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "wednesday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "thursday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "friday": {
        "open": "10:00",
        "close": "19:30",
        "display": {
          "en": "10:00 AM – 7:30 PM",
          "vi": "10:00 AM – 7:30 PM"
        }
      },
      "saturday": {
        "open": "10:00",
        "close": "19:00",
        "display": {
          "en": "10:00 AM – 7:00 PM",
          "vi": "10:00 AM – 7:00 PM"
        }
      },
      "sunday": {
        "open": "11:00",
        "close": "18:00",
        "display": {
          "en": "11:00 AM – 6:00 PM",
          "vi": "11:00 AM – 6:00 PM"
        }
      }
    },
    "googleMaps": {
      "url": "https://maps.app.goo.gl/thornhill",
      "embedUrl": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2881.8!2d-79.4!3d43.8!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDPCsDQ4JzAwLjAiTiA3OcKwMjQnMDAuMCJX!5e0!3m2!1sen!2sca!4v1635789012345!5m2!1sen!2sca",
      "coordinates": {
        "lat": 43.8000,
        "lng": -79.4000
      }
    }
  }
];
