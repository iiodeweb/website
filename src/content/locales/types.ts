export type ResponsiveImage = {
  desktop: string;
  mobile: string;
};

export type SiteCopy = {
  nav: {
    re27: string;
    contact: string;
    collaborations: string;
    about: string;
    downloads: string;
    preorder: string;
  };
  links: {
    home: string;
    contact: string;
    instagram: string;
    services: string;
    preorder: string;
    terms: string;
    newsletter: string;
  };
  footer: {
    brandTagline: string;
    instagram: string;
    legal: string;
  };
  cookieConsent: {
    message: string;
    accept: string;
    reject: string;
  };
};

export type PagesCopy = {
  preorder: {
    title: string;
    description: string[];
    order: {
      intro: string[];
      regionLabel: string;
      chooseLabel: string;
      priceNote: string;
      selectionHint: string;
      contactIntro: string;
      thankYou: string;
    };
    details: {
      title: string;
      dispatchTitle: string;
      dispatchParagraphs: string[];
    };
    submit: string;
    imageLeft: string;
  };
  about: {
    title: string;
    sections: string[];
    servicesLabel: string;
    contactTitle: string;
    contactIntro: string;
    addresses: string[];
    contactLine: string;
  };
  terms: {
    title: string;
    updatedLabel: string;
    updatedAt: string;
    intro: string;
    sections: Array<{
      heading: string;
      paragraphs: string[];
    }>;
  };
  collaborations: {
    introLeft: string;
    introImages: string[];
    introImageAlt: string;
    abatJourTitle: string;
    contributors: string[];
    images: string[];
    carouselAlt: string;
  };
};

export type DownloadsContent = {
  title: string;
  intro: string;
  copyrightBody: string;
  previewButtonLabel: string;
  pressContactLine: string;
};

export type Re27Copy = {
  hero: {
    title: string;
    image: string;
    playVideoLabel: string;
    pauseVideoLabel: string;
  };
  story: {
    leftText: string;
    leftCallout: string;
    rightTitle: string;
    rightImage: string;
  };
  useCases: {
    leftTitle: string;
    leftImage: string;
    bridge: string;
    groups: Array<{ heading: string; bullets: string[] }>;
    note: string;
  };
  threeD: {
    animationSrc: string;
    animationPoster: string;
    explodedPosterSrc: string;
    triggerProgress: number;
    durationSeconds: number;
    compositionItems: string[];
    compositionNote: string;
    rightTitle: string;
    rightImage: string;
  };
  gallery: {
    leftTitle: string;
    leftImage: string;
    rightText: string;
  };
  workWithUs: {
    leftTitle: string;
    items: { title: string; body: string }[];
    rightTitle: string;
    rightImage: string;
  };
};

export type LocaleContent = {
  site: SiteCopy;
  pages: PagesCopy;
  downloads: DownloadsContent;
  re27: Re27Copy;
};
