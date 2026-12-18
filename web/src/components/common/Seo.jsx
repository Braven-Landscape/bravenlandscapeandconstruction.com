import React from 'react';
import PropTypes from 'prop-types';
import Helmet from 'react-helmet';
import { useStaticQuery, graphql } from 'gatsby';

// Absolute URL of the existing logo, copied to web/static/ (served as-is; the
// SVG plugin claims every import from src/assets/, so it cannot be imported).
const ogImage =
  'https://bravenlandscapeconstruction.com/braven-landscape-construction-plympton-ma-logo.png';

const SEO = ({ lang, title, description, canonical, image, children }) => {
  const data = useStaticQuery(graphql`
    query {
      site {
        siteMetadata {
          title
          description
          author
          image
        }
      }
      sanitySettingsCompany {
        address
        cityState
        email
        emailHref
        hours
        name
        owner
        phone
        phoneHref
        street
        zip
      }
    }
  `);

  const company = data.sanitySettingsCompany;

  const metaDescription = description || data.site.siteMetadata.description;
  const metadata = data.site.siteMetadata;

  const structuredDataLocalBusiness = `
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Corporation",
        "@context": "http://www.schema.org",
        "email": "sales@metacomsoftware.com",
        "legalName": "Metacom Development",
      }
    ]
  }`;

  return (
    <Helmet
      htmlAttributes={{
        lang,
      }}
      title={`${title} | ${company.name}`}
    >
      <link rel="canonical" href={canonical} />

      <meta name="description" content={metaDescription} />

      {/* Open Graph tags */}
      <meta property="og:title" content={title || metadata.title} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonical} />
      <meta property="og:site_name" content={metadata.title} />

      {/* Twitter Card tags */}
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:creator" content={metadata.author} />
      <meta name="twitter:title" content={title || metadata.title} />
      <meta name="twitter:description" content={metaDescription} />

      {children}
    </Helmet>
  );
};

SEO.defaultProps = {
  lang: `en`,
  description: ``,
  canonical: ``,
  image: ``,
  children: ``,
};

SEO.propTypes = {
  lang: PropTypes.string,
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  canonical: PropTypes.string,
  image: PropTypes.string,
  children: PropTypes.node,
};

export default SEO;
