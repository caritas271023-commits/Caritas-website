/**
 * Address of the live website. When the website gets its own domain, change ONLY this line:
 * robots.txt, sitemap.xml, llms.txt, the ARD files and all canonical / Open Graph links are made from it.
 */
export const SITE_URL = 'https://caritas-safety-ivory.vercel.app';

export const SITE_NAME = 'Caritas Safety Products';
export const SHARE_IMAGE = { path: '/images/cover-page-photo.jpeg', width: 1402, height: 1050 };

export type RouteInfo = { path: string; title: string; description: string };

/** One entry per page of the router (src/App.tsx). */
export const ROUTES: RouteInfo[] = [
  {
    path: '/',
    title: 'Caritas Safety Products Pvt. Ltd. | Latex Surgical & Examination Gloves Manufacturer',
    description:
      'Caritas Safety Products Private Limited makes sterile latex surgical gloves and latex examination gloves in Gujarat, India. ISO 13485:2016, ISO 9001:2015, BIS IS 13422:2024 and CDSCO MD-5 certified.',
  },
  {
    path: '/about',
    title: 'About Us | Caritas Safety Products, Gujarat, India',
    description:
      'Learn about Caritas Safety Products: our story, our mission and our automated latex glove plant in Untva, Kadi, Mehsana, with a capacity of 100 million gloves a year.',
  },
  {
    path: '/products',
    title: 'Latex Surgical, Examination & Specialty Gloves | Caritas Safety Products',
    description:
      'See our sterile latex surgical gloves, latex examination gloves and specialty gloves, powdered and powder-free, with sizes, thickness, technical data and packing details.',
  },
  {
    path: '/quality',
    title: 'Quality & Manufacturing | Caritas Safety Products',
    description:
      'How Caritas Safety Products makes and tests every latex glove: each stage of our automated plant in Mehsana, our quality tests and the standards we follow.',
  },
  {
    path: '/certificates',
    title: 'Certificates & Licences | Caritas Safety Products',
    description:
      'See and download our certificates: ISO 13485:2016, ISO 9001:2015, BIS IS 13422:2024, CDSCO MD-5 and Market Standing Certificate, with licence numbers and validity.',
  },
  {
    path: '/contact',
    title: 'Contact Us & Request a Quote | Caritas Safety Products',
    description:
      'Contact Caritas Safety Products for quotes, samples, hospital tenders and distributor enquiries. Phone, email, WhatsApp, and factory address in Mehsana, Gujarat.',
  },
];

export const routeInfo = (pathname: string) => {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return ROUTES.find((r) => r.path === clean);
};
export const absolute = (path: string) => new URL(path, SITE_URL).href;
