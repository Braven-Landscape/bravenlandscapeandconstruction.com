import React, { useEffect, useMemo, useState } from 'react';
import { graphql, useStaticQuery } from 'gatsby';
import { GatsbyImage } from 'gatsby-plugin-image';

import Layout from '../components/layout';
import SEO from '../components/common/Seo';
import HeaderPage from '../components/layouts/HeroPage';
import Container from '../components/layouts/Container';
import Cta from '../components/views/home/Cta';
import Lightbox from '../components/common/Lightbox';

// Photo groups, in page order. `name` is the file name (no extension) in
// src/assets/images/gallery/. Captions come only from the client's notes.
const groups = [
  {
    id: 'pembroke',
    title: 'Pembroke project',
    caption: 'Another project in Pembroke.',
    photos: [
      {
        name: 'pembroke-timber-steps-below-back-deck',
        alt: 'Old timber steps and a planting bed below a back deck',
      },
      {
        name: 'pembroke-pavers-below-granite-steps-block-wall',
        alt: 'Pavers being laid below new granite steps and a block wall',
      },
      {
        name: 'pembroke-granite-steps-paver-landing-from-above',
        alt: 'Granite steps over a paver landing, seen from above',
      },
      {
        name: 'pembroke-paver-patio-granite-steps-retaining-wall',
        alt: 'Paver patio with granite steps and block walls below a deck',
      },
      {
        name: 'pembroke-paver-patio-granite-steps-block-wall',
        alt: 'Paver patio with granite steps and capped block walls beside a driveway',
      },
    ],
  },
  {
    id: 'hingham',
    title: 'Hingham: sod and gravel',
    caption: 'Sod and gravel work in Hingham.',
    photos: [
      {
        name: 'hingham-backyard-bare-soil',
        alt: 'Backyard cleared down to bare soil',
      },
      {
        name: 'hingham-fenced-backyard-bare-soil',
        alt: 'Fenced backyard cleared down to bare soil',
      },
      {
        name: 'hingham-backyard-loam-gravel-border-house',
        alt: 'Raked loam with a white gravel border behind a house',
      },
      {
        name: 'hingham-backyard-loam-gravel-border-fence',
        alt: 'Raked loam with a white gravel border along a wood fence',
      },
      {
        name: 'hingham-new-sod-lawn-gravel-border',
        alt: 'New sod lawn with a gravel border in a fenced backyard',
      },
    ],
  },
  {
    id: 'more-work',
    title: 'More of our work',
    caption: 'Pictures of work performed.',
    photos: [
      {
        name: 'removing-concrete-front-steps-jackhammer',
        alt: 'Worker breaking up old concrete front steps with a jackhammer',
      },
      {
        name: 'grading-soil-next-to-flower-bed',
        alt: 'Worker grading soil beside a flower bed',
      },
      {
        name: 'paver-walkway-granite-steps-mulch-beds',
        alt: 'New paver walkway, granite steps and mulch beds along a house',
      },
      {
        name: 'front-yard-paver-walkway-granite-steps',
        alt: 'Front of a house with a paver walkway, granite steps and mulch',
      },
      {
        name: 'crew-removing-sod-next-to-house',
        alt: 'Crew removing sod next to a house',
      },
      {
        name: 'crew-setting-string-line-by-garden-bed',
        alt: 'Crew setting a string line along a garden bed',
      },
      {
        name: 'crew-digging-up-lawn-near-side-door',
        alt: 'Crew digging up lawn near a side door',
      },
      {
        name: 'round-paver-patio-stone-fire-pit',
        alt: 'Round paver patio with a stone fire pit below a deck',
      },
      {
        name: 'curved-paver-walkway-along-house',
        alt: 'Curved paver walkway along the side of a house',
      },
      {
        name: 'paver-walkway-to-side-door',
        alt: 'Paver walkway leading to a side door',
      },
    ],
  },
];

const GalleryPage = () => {
  const data = useStaticQuery(graphql`
    query GalleryPageQ {
      sanitySettingsCompany {
        name
      }
      imgHeroBg: file(
        relativePath: {
          eq: "assets/images/gallery/pembroke-paver-patio-granite-steps-block-wall.jpg"
        }
      ) {
        childImageSharp {
          gatsbyImageData(quality: 90, layout: FULL_WIDTH, placeholder: BLURRED)
        }
      }
      galleryImages: allFile(
        filter: { relativeDirectory: { eq: "assets/images/gallery" } }
      ) {
        nodes {
          name
          publicURL
          childImageSharp {
            gatsbyImageData(
              width: 640
              quality: 75
              layout: CONSTRAINED
              placeholder: BLURRED
            )
            full: gatsbyImageData(
              width: 1600
              quality: 80
              layout: CONSTRAINED
              placeholder: BLURRED
            )
          }
        }
      }
      videoPoster: file(
        relativePath: {
          eq: "assets/images/gallery-video/paver-walkway-video-poster.jpg"
        }
      ) {
        publicURL
      }
      video: file(relativePath: { eq: "assets/videos/paver-patio-fire-pit-walkway-video.mp4" }) {
        publicURL
        size
      }
    }
  `);

  const company = data.sanitySettingsCompany;
  const imgHeroBg = data.imgHeroBg.childImageSharp.gatsbyImageData;
  const imagesByName = {};
  data.galleryImages.nodes.forEach((node) => {
    imagesByName[node.name] = node;
  });
  const videoSizeMb = (data.video.size / (1024 * 1024)).toFixed(1);

  // Lightbox state (the agency's shared gallery pattern: one lightbox that
  // steps through every photo on the page, across the groups).
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Every photo in page order, in the shape the Lightbox takes.
  const allImages = useMemo(
    () =>
      groups.reduce(
        (list, group) =>
          list.concat(
            group.photos.map((photo) => ({
              full: imagesByName[photo.name].childImageSharp.full,
              thumbAlt: photo.alt,
              url: imagesByName[photo.name].publicURL,
            }))
          ),
        []
      ),
    [data]
  );

  // Position of a photo in allImages, from its group and its place in the group.
  const getGlobalIndex = (groupIndex, imageIndex) => {
    let globalIndex = 0;
    for (let i = 0; i < groupIndex; i += 1) {
      globalIndex += groups[i].photos.length;
    }
    return globalIndex + imageIndex;
  };

  // Opening adds one history entry, so the browser's or phone's back action
  // closes the photo and stays on the gallery page.
  const openLightbox = (groupIndex, imageIndex) => {
    setCurrentImageIndex(getGlobalIndex(groupIndex, imageIndex));
    setLightboxOpen(true);
    window.history.pushState({ galleryPhotoOpen: true }, '');
  };

  const closeLightbox = () => {
    if (window.history.state && window.history.state.galleryPhotoOpen) {
      // Remove the entry added on open; the popstate handler below closes it.
      window.history.back();
    } else {
      setLightboxOpen(false);
    }
  };

  useEffect(() => {
    const onPopState = () => setLightboxOpen(false);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const goToNext = () => {
    if (currentImageIndex < allImages.length - 1) {
      setCurrentImageIndex((prev) => prev + 1);
    }
  };

  const goToPrev = () => {
    if (currentImageIndex > 0) {
      setCurrentImageIndex((prev) => prev - 1);
    }
  };

  const location = {
    street: '87 County Rd',
    city: 'Plympton',
    stateAbbr: 'MA',
    stateFull: 'Massachusetts',
    zip: '02367',
    mapUrl:
      'https://www.google.com/maps/place/Braven+Landscape+%26+Construction/@41.9886533,-70.807675,15z/data=!4m6!3m5!1s0x89e4bd9ccbd80d9d:0xcf43a23e26480b26!8m2!3d41.9886533!4d-70.807675!16s%2Fg%2F11q96pynds?coh=164777&entry=tt&shorturl=1',
    mapEmbed:
      'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d11862.165932860273!2d-70.807675!3d41.9886533!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89e4bd9ccbd80d9d%3A0xcf43a23e26480b26!2sBraven%20Landscape%20%26%20Construction!5e0!3m2!1sen!2sus!4v1681764956525!5m2!1sen!2sus',
    phone: '(781) 243-0516',
    direction1:
      'From PYM-Plymouth Municipal Airport, 246 S Meadow Rd, Plymouth, MA 02360, Follow S Meadow Rd and Pond St to Center St in Carver, 6 min (3.0 mi), Head northeast (0.1 mi), Turn left toward S Meadow Rd (0.1 mi), Turn left onto S Meadow Rd (1.6 mi), Turn right onto Pond St (1.2 mi), Continue on Center St. Take MA-58 N to Main St in Plympton (9 min) (5.2 mi), Turn right onto Center St (0.5 mi), Turn left to stay on Center St (1.2 mi), Continue onto Plymouth St (0.8 mi), Turn right onto MA-58 N (2.7 mi), Follow Main St to MA-106 W (4 min) (2.3 mi), Turn right onto Main St (2.3 mi), Continue straight (102 ft), Turn left onto MA-106 W, Destination will be on the right (5 s) (49 ft), 87 County Rd, Plympton, MA 02367.',
    direction2:
      'From Massachusetts Registry of Motor Vehicles 490 Forest Ave, Brockton, MA 02301, Take Ash St and Southworth St to Copeland St (6 min) (2.9 mi), Head southeast on Forest Ave toward Memorial Dr (0.2 mi), Turn right onto Gordon St (0.1 mi), Turn right onto Ash St (0.8 mi), Turn left onto W Chestnut St (0.4 mi), Turn right onto Southworth St (0.5 mi), Turn right onto Copeland St (0.8 mi), Slight left to stay on Copeland St (2 min) (0.9 mi), Take Matfield St and East St to Union St (2 min) (1.3 mi), Turn right onto MA-28 S (0.1 mi), Turn left onto Matfield St (0.6 mi), Slight right toward East St (135 ft), Continue onto East St (0.5 mi), Turn left onto Union St (3 min) (1.6 mi), Take Plymouth St to MA-106 E in Plympton (17 min) (9.5 mi), Turn right onto Central St (0.4 mi), Turn right onto Plymouth St (8.3 mi), Continue onto MA-106 E, Destination will be on the left (0.8 mi), 87 County Rd Plympton, MA 02367',
    direction3:
      'From Taunton Municipal Airport-Tan Westcoat Dr, East Taunton, MA 02718, Head north on Westcoat Dr toward Middleboro Ave (1 min) (0.3 mi), Take US-44 E to Main St in Plympton (22 min) (14.7 mi), Turn right onto Middleboro Ave (2.1 mi), Continue onto Taunton St (1.4 mi), Turn left onto MA-18 N (0.8 mi), At the traffic circle, take the 2nd exit onto US-44 E (7.8 mi), Exit onto MA-58 N toward Plympton (2.6 mi), Follow Main St to MA-106 W (4 min) (2.3 mi), Turn right onto Main St (2.3 mi), Continue straight (102 ft), Turn left onto MA-106 W Destination will be on the right (5 s) (49 ft), 87 County Rd Plympton, MA 02367',
    direction4:
      'From Wareham District Court 2200 Cranberry Hwy, West Wareham, MA 02576, Head west toward MA-58 S (397 ft), Turn right onto MA-58 N (2.8 mi), Turn left to stay on MA-58 N (9.7 mi), Turn right onto Main St (2.3 mi), Continue straight (102 ft), Turn left onto MA-106 W, Destination will be on the right (49 ft), 87 County Rd Plympton, MA 02367',
  };

  const seo = {
    title: 'Project Gallery - Landscaping & Hardscape Photos',
    description: `See photos and a short video of landscaping, paver, sod and gravel work by ${company.name}.`,
    slug: 'https://bravenlandscapeconstruction.com/gallery/',
  };

  return (
    <Layout
      street={location.street}
      city={location.city}
      stateAbbr={location.stateAbbr}
      stateFull={location.stateFull}
      zip={location.zip}
      mapUrl={location.mapUrl}
      mapEmbed={location.mapEmbed}
      phone={location.phone}
      direction1={location.direction1}
      direction2={location.direction2}
      direction3={location.direction3}
      direction4={location.direction4}
    >
      <SEO title={seo.title} description={seo.description} canonical={seo.slug} />
      <HeaderPage
        imgHeroBg={imgHeroBg}
        altText="Paver patio with granite steps and capped block walls beside a driveway"
        headerText="Project Gallery"
        subheaderText="Photos and a video of our landscaping and hardscape work"
      />
      <div className="bg-white py-16 sm:py-20">
        <Container type="sm">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Our Work
            </h2>
            <p className="mt-5 text-xl text-gray-500">
              Here are photos and a video from some of our jobs. Select any
              photo to see it full size.
            </p>
          </div>

          {groups.map((group, groupIndex) => (
            <section
              key={group.id}
              aria-labelledby={`gallery-${group.id}`}
              className="mt-16"
            >
              <h3
                id={`gallery-${group.id}`}
                className="text-2xl font-bold tracking-tight text-gray-900"
              >
                {group.title}
              </h3>
              <p className="mt-2 text-lg text-gray-500">{group.caption}</p>
              <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {group.photos.map((photo, imageIndex) => {
                  const file = imagesByName[photo.name];
                  return (
                    <li key={photo.name}>
                      <button
                        type="button"
                        onClick={() => openLightbox(groupIndex, imageIndex)}
                        aria-label={`View ${photo.alt} in lightbox`}
                        className="block w-full text-left cursor-pointer overflow-hidden rounded-lg shadow-lg bg-gray-100 focus:outline-none focus:ring-4 focus:ring-accent hover:opacity-90"
                      >
                        <GatsbyImage
                          image={file.childImageSharp.gatsbyImageData}
                          alt={photo.alt}
                          className="w-full h-72"
                          objectFit="cover"
                          loading="lazy"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}

          <section aria-labelledby="gallery-video" className="mt-16">
            <h3
              id="gallery-video"
              className="text-2xl font-bold tracking-tight text-gray-900"
            >
              Video
            </h3>
            <p className="mt-2 text-lg text-gray-500">
              A walk along new paver walkways and a round paver patio with a
              stone fire pit.
            </p>
            <div className="mt-6 max-w-md">
              {/* preload="none": the video file is only fetched when the visitor presses play */}
              <video
                controls
                muted
                playsInline
                preload="none"
                poster={data.videoPoster.publicURL}
                width="540"
                height="720"
                aria-label="Video walking along new paver walkways and a round paver patio with a stone fire pit"
                className="w-full h-auto rounded-lg shadow-lg bg-gray-800"
              >
                <source src={data.video.publicURL} type="video/mp4" />
                <a href={data.video.publicURL}>Download the video</a>
              </video>
              <p className="mt-3 text-base text-gray-500">
                Video not playing?{' '}
                <a
                  href={data.video.publicURL}
                  className="text-primary font-semibold underline hover:text-accent"
                >
                  Open the video file (MP4, {videoSizeMb} MB)
                </a>
              </p>
            </div>
          </section>
        </Container>
      </div>
      <Cta phone={location.phone} />

      {/* Lightbox: navigates across all groups */}
      <Lightbox
        images={allImages}
        currentIndex={currentImageIndex}
        isOpen={lightboxOpen}
        onClose={closeLightbox}
        onNext={goToNext}
        onPrev={goToPrev}
      />
    </Layout>
  );
};

export default GalleryPage;
