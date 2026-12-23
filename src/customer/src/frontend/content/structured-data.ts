// What search engines read about Peyyala, in schema.org's words: the site's
// name, the studio and its founder. Visitors never see it. Only the home page
// has it, which is where Google looks for a site's name.
import { siteUrl } from "./address";
import { site } from "./site";

export function structuredData(logo: string) {
  const { brand, contact, person } = site;
  const studio = `${siteUrl}/#studio`;
  const founder = `${siteUrl}/#founder`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${siteUrl}/#site`, url: `${siteUrl}/`, name: brand.name, alternateName: "peyyala.com", publisher: { "@id": studio } },
      {
        "@type": "Organization",
        "@id": studio,
        name: brand.name,
        url: `${siteUrl}/`,
        logo: new URL(logo, siteUrl).href,
        description: brand.description,
        founder: { "@id": founder },
      },
      // The profiles are Joshva's own, so they belong to the person
      { "@type": "Person", "@id": founder, name: person.name, url: `${siteUrl}/about`, sameAs: contact.links.map((link) => link.href) },
    ],
  };
}
