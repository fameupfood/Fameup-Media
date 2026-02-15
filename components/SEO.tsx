
import React, { useEffect } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
  noindex?: boolean;
  schema?: object;
  type?: string;
  image?: string;
}

const SEO: React.FC<SEOProps> = ({
  title = "FameUpMedia",
  description = "Influencer Marketing Platform",
  noindex = false,
  schema,
  image
}) => {
  useEffect(() => {
    // 1. Set Title
    document.title = title;

    // 2. Set Meta Description
    let metaDesc = document.querySelector("meta[name='description']");
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute("content", description);

    // 3. Set Robots (Noindex)
    let metaRobots = document.querySelector("meta[name='robots']");
    if (noindex) {
        if (!metaRobots) {
            metaRobots = document.createElement("meta");
            metaRobots.setAttribute("name", "robots");
            document.head.appendChild(metaRobots);
        }
        metaRobots.setAttribute("content", "noindex, nofollow");
    } else if (metaRobots) {
        // Reset if previously set to noindex
        metaRobots.setAttribute("content", "index, follow");
    }

    // 4. Set OG Image
    if (image) {
        let metaImage = document.querySelector("meta[property='og:image']");
        if (!metaImage) {
            metaImage = document.createElement("meta");
            metaImage.setAttribute("property", "og:image");
            document.head.appendChild(metaImage);
        }
        metaImage.setAttribute("content", image);
    }

    // 5. JSON-LD Structured Data
    if (schema) {
      let scriptSchema = document.querySelector('script[type="application/ld+json"]');
      if (!scriptSchema) {
        scriptSchema = document.createElement('script');
        scriptSchema.setAttribute('type', 'application/ld+json');
        document.head.appendChild(scriptSchema);
      }
      scriptSchema.textContent = JSON.stringify(schema);
    }
  }, [title, description, noindex, schema, image]);

  return null;
};

export default SEO;
