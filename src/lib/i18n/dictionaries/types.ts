// Supporting two languages (english, spanish)
// TODO: Add italian when I'm fluent with it
export type Locale = "en" | "es";

export const LOCALES: Locale[] = ["en", "es"];

// Small helper variable type for english/spanish descriptions
export type Localized = { en: string; es: string };

export function localize(value: Localized, locale: Locale): string {
  return value[locale];
}

// Dictionary of all translatable texts/objects.
export type Dictionary = {
  nav: {
    home: string;
    about: string;
    work: string;
    gallery: string;
    contact: string;
  };
  chrome: {
    openToWork: string;
  };
  hub: {
    eyebrow: string;
    role: string;
    location: string;
    bio: string;
    chips: string[];
    // The "→ ..." line in the start_here.txt note
    note: string;
    switchEye: {
      ariaLabel: string;
      stopMusicLabel: string;
      pauseMusicLabel: string;
    };
    // Flip card: the card's own label (says how to flip it) and the
    // achievements screen on its back.
    flipCard: {
      cardLabel: string;
      flipLabel: string;
      flipBackLabel: string;
      achievements: string;
      unlocked: string;
      locked: string;
      classLine: string;
      mapLine: string;
    };
    // Pingu chat card: header status, thinking bubble, sources label and
    // the disclaimer under the card.
    pingu: {
      online: string;
      thinking: string;
      answering: string;
      thinkingBubble: string;
      sources: string;
      disclaimer: string;
    };
  };
  work: {
    eyebrow: string;
    range: string;
    whyLabel: string;
    whatIDid: string;
    outcomeLabel: string;
    roleLabel: string;
    linkHint: string;
    viewProject: string;
    viewCode: string;
    backToWork: string;
    note: string;
    // TODO: these are new (project-work revamp from advisor feedback) —
    // double check the wording reads well once real content is in.
    contributionsLabel: string;
    challengesLabel: string;
    processLabel: string;
    filterAll: string;
    filterLabel: string;
    kindFeatured: string;
    kindPersonal: string;
    kindAcademic: string;
    kindProfessional: string;
    processTodo: string;
    challengesToggle: string;
    // TODO: "design D" case-study adaptation — new labels for the
    // richer /work/<slug> layout (meta grid, stack table, diagram).
    tldrLabel: string;
    backstoryLabel: string;
    timelineLabel: string;
    teamLabel: string;
    statusLabel: string;
    stackLabel: string;
    themeLabel: string;
    inputLabel: string;
    coreLabel: string;
    outputLabel: string;
    beforeLabel: string;
    goalLabel: string;
    goalsLabel: string;
    enlargeLabel: string;
    closeLabel: string;
    prevSlideLabel: string;
    nextSlideLabel: string;
    fixLabel: string;
    problemLabel: string;
    allProjects: string;
    tocLabel: string;
    cmdLabel: string;
    typeLabel: string;
    usageLabel: string;
    // TODO: "design I" /work homepage-grid adaptation (featured row +
    // filtered, paginated grid) — double check wording once more
    // projects are added and pagination actually kicks in.
    allWorkLabel: string;
    projectsSuffix: string;
    rangeOf: string;
    noProjectsYet: string;
    prevPageLabel: string;
    nextPageLabel: string;
    pageLabel: string;
    // "Story first" case-study redesign (2026-11) — /work/<slug>.
    allWorkBack: string;
    switcherAria: string;
    wipTag: string;
    heroLiveLabel: string;
    tldrSectionLabel: string;
    tldrProblemLabel: string;
    tldrBuiltLabel: string;
    tldrResultLabel: string;
    prevProjectLabel: string;
    nextProjectLabel: string;
    nextProjectCta: string;
    // Case-study nav (src/components/case-nav) — the rail/tab/sidebar
    // that replaced the old portalled chrome-bar nav on /work/<slug>.
    onPageLabel: string;
    projectsLabel: string;
    showSidebarLabel: string;
    hideSidebarLabel: string;
    // "{n}" is replaced with the live project count.
    allProjectsCount: string;
    // Case-study page: the band, the cards and the slides.
    questionLabel: string;
    answerLabel: string;
    myPartLabel: string;
    myRoleLabel: string;
    teamOfLabel: string;
    meHint: string;
    shippedLabel: string;
    stepsLabel: string;
    figureSwitchLabel: string;
    milestoneDone: string;
    milestoneNow: string;
    milestoneTodo: string;
  };
  gallery: {
    title: string;
    // "{n}" is replaced with the number of pieces.
    piecesCount: string;
    filterAll: string;
    typeLabel: string;
    moreLabel: string;
    yearLabel: string;
    mediumLabel: string;
    instagram: string;
    commissions: string;
    // Filter/category names, keyed by the category id in the data.
    categories: Record<string, string>;
    close: string;
    prev: string;
    next: string;
  };
  about: {
    eyebrow: string;
    greeting: string;
    lead: string;
    leadAccent: string;
    stackLabel: string;
    stackChips: string[];
    elsewhereCta: string;
    experienceLabel: string;
    interestsLabel: string;
    interests: string;
    disclaimer: string;
    workCta: string;
    note: string;
    receipt: {
      tagline: string;
      itemCol: string;
      datesCol: string;
      workLabel: string;
      workValue: string;
      degreesLabel: string;
      degreesValue: string;
      pubsLabel: string;
      pubsValue: string;
      tearOff: string;
    };
  };
  contact: {
    eyebrow: string;
    lead: string;
    blurb: string;
    statusLabel: string;
    statusValue: string;
    localTimeLabel: string;
    replyTimeLabel: string;
    replyTimeValue: string;
    basedInLabel: string;
    basedInValue: string;
    basedInSub: string;
    elsewhereLabel: string;
    elsewhere: {
      linkedin: string;
      github: string;
      instagram: string;
      resume: string;
      coffee: string;
    };
    note: string;
  };
  notFound: {
    title: string;
    description: string;
    cta: string;
  };
  errorPage: {
    title: string;
    description: string;
    retry: string;
    cta: string;
  };
  /** The intro on a visitor's first page of the tab (chrome/startup-animation.tsx). */
  startup: {
    frontend: string;
    hosting: string;
    chatbot: string;
    model: string;
    projects: string;
    theme: string;
    done: string;
    /** Typed out on the right while loading. */
    about: string;
    /** The notice shown after loading. */
    audio: string;
  };
};
