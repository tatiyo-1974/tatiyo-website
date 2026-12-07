TATIYO WEBSITE  -  Ready to publish
====================================

KEVI RITE KHOLVI (LOCAL)
  site folder ma "index.html" par double-click karo. Badhi pages, images, CSS ane JS
  relative path ma chhe, etle C:/index.html jevo error have nahi aave.

KEVI RITE PUBLISH KARVI
  Puri "site" folder ni andar nu badhu (index.html, assets, images, fonts, ...) hosting par upload karo:
  Netlify / Vercel / Cloudflare Pages / GitHub Pages / koi pan cPanel hosting.
  (Netlify: folder ne drag & drop karo.)  404.html automatic error page tarike kaam kare chhe.

FOLDER STRUCTURE
  index.html                  Home
  collections/                Collections list + chairs, beds, console-tables, furniture
  products/                   4 product pages (chair, bed, console, lounge)
  our-story/  craftsmanship/  contact/
  journal/                    Journal list + 3 articles
  assets/site.css             Badhi styling (section-wise comments sathe)
  assets/site.js              Badhi animations / menu / form (section-wise comments sathe)
  images/                     Badhi photos (neeche list)
  fonts/editorial.woff2       Headline font (body font Jost Google Fonts thi, offline ma system font)
  404.html  robots.txt

IMAGES - KYA IMAGE KYA VAPRAYI CHHE
  hero-lounge.jpg    Home hero, Our Story banner, Furniture collection banner, journal banner
  chair.jpg          Chairs tile/card, Chair product main image
  chair-detail.jpg   Home intro (small), Chair product detail, Craftsmanship "Form"
  chair-wide.jpg     Chairs collection banner
  bed.jpg            Beds tile/card, Bed product, journal "The Quiet Room" card, collection banner
  bed-detail.jpg     Bed product detail, Contact page, Craftsmanship split
  console.jpg        Console tile/card, Console product, Home craftsmanship section
  console-wide.jpg   Console Tables collection banner
  console-vase.jpg   Console product detail, Craftsmanship "Surface"
  lounge-chair.jpg   Furniture tile/card, Lounge product
  wood-detail.jpg    Home story section, Craftsmanship banner, journal "Living with Wood" card
  wood-corner.jpg    Our Story image, Craftsmanship "Material", Lounge product detail
  room-light.jpg     Home intro, CTA background (badhi pages), journal "Quiet Room" banner
  Image badalva mate: file same naam thi replace karo (ya build ma HTML ma src badlo).

CONTACT FORM
  Server nathi, etle "Send enquiry" dabavo to user nu email app taiyar email sathe khule chhe (sales@tatiyo.com).
  Direct form-submissions joiye to Formspree / Netlify Forms jevi service jodi shakay.

CONTACT DETAILS BADALVA
  Email / phone: badhi HTML files ma "sales@tatiyo.com" ane "+91 90990 16688" search-replace karo.

SOCIAL SHARE IMAGE
  Domain malya pachhi har HTML <head> ma og:image full URL sathe umero (comment ma example chhe).
