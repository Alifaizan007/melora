export const siteContent = {
  brand: {
    name: "MELORA LUXE",
    tagline: "by Manisha Kumari",
    location: "Haridwar",
    instagram: "melora.luxe_",
    instagramUrl: "https://www.instagram.com/melora.luxe_/",
    email: "luxemelora@gmail.com",
    phone: "+91 8125867716",
    whatsapp: "918125867716",
    whatsappUrl: "https://wa.me/918125867716",
  },
  services: [
    { title: "Bridal Signature", desc: "Full-day bridal artistry designed around your ceremony, outfit and heirlooms." },
    { title: "Engagement & Reception", desc: "Soft, luminous looks for engagements, receptions and cocktail evenings." },
    { title: "Occasion & Party", desc: "Refined evening looks for family functions, milestones and celebrations." },
    { title: "Editorial & Personal", desc: "Portrait sittings and personal indulgence — a studio session that feels like being seen." },
  ],
  eventTypes: [
    "Bridal",
    "Engagement",
    "Reception",
    "Sangeet / Cocktail",
    "Party / Occasion",
    "Editorial / Portrait",
  ],
};

export type SiteContent = typeof siteContent;
