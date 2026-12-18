import {
  BASE_RATE,
  CREDIT_COSTS,
  PRO_PRICE,
  FREE_LOGOS,
  FREE_SEARCHES,
  FREE_TRIALS,
  PACK_PRICE,
  PACK_PRICE_PRO,
  PRO_LIMITS,
  PRO_LOGOS,
  PRO_TRIALS,
  PRO_WATCH_SLOTS,
} from "@/lib/site"

/** Each answer is plain text: it is also what the FAQ schema carries. */
export const FAQS: {
  id: string
  question: string
  answer: string
}[] = [
  {
    id: "what-is-unclaimedbyai",
    question: "What is UnclaimedbyAI?",
    answer:
      "A tool for finding a business name that is free. Describe what you are building and it suggests names whose .com is unregistered. Check any name for domains, social handles, app stores and what AI chatbots say about it. It also draws the name a logo, sells the brand files to launch with, and tests your idea in Idea Court.",
  },
  {
    id: "what-does-unclaimedbyai-check-when-i-enter-a-name",
    question: "What does it check when I enter a name?",
    answer:
      "Four things. Website addresses: whether .com, .ai, .io and .co are free. Usernames: GitHub, X and YouTube, plus Instagram and TikTok when you are signed in. App stores: the US App Store for the same or a similar name, and Google Play when you are signed in. Chatbots: whether ChatGPT, Claude and Perplexity already link the name to a company, which needs a free account. Everything rolls up into a score out of 100.",
  },
  {
    id: "how-do-you-check-whether-domain-name-is-available",
    question: "How do you check if a domain is available?",
    answer:
      "We look it up at the moment you check, so a domain shown as free was free seconds ago. We can't hold it for you, so register it soon after you decide.",
  },
  {
    id: "are-the-social-handle-results-accurate",
    question: "Are the social handle results accurate?",
    answer:
      "Very accurate on GitHub. On the other platforms we look at the profile page, which is reliable but not perfect, so confirm a username on the platform before you build your branding on it.",
  },
  {
    id: "what-is-ai-association-check-and-why-does-it-matter-for-new-name",
    question: "What is the chatbot check and why does it matter?",
    answer:
      "People ask ChatGPT, Claude and Perplexity what to use. If a chatbot already links your name to another business, it can send that business your customers. We ask each one about the name, separately and without any hint about your idea, and show what they say. A domain or trademark search can't show this.",
  },
  {
    id: "how-reliable-is-the-ai-association-check",
    question: "How reliable is the chatbot check?",
    answer:
      "Treat it as a warning. If more than one chatbot knows your name as an existing brand, pick another name. If none do, they may simply not have heard of it yet, and that can change when the models update.",
  },
  {
    id: "does-this-replace-trademark-search",
    question: "Does this replace a trademark search?",
    answer:
      "No. We tell you whether a name is usable online. A trademark search tells you whether someone holds legal rights to it. Use us first to rule out obvious conflicts, then have a trademark search or a lawyer look at the names you are serious about.",
  },
  {
    id: "why-does-name-show-as-taken-on-com-but-open-on-ai",
    question: "Why is a name taken on .com but open on .ai?",
    answer:
      "Every extension has its own registry, so each one is checked separately. A name can be taken on .com and free on .ai, .io or .co. We show all four so you can decide whether another extension works or the taken .com means a different name.",
  },
  {
    id: "can-i-buy-the-domain-through-you",
    question: "Can I buy the domain through you?",
    answer:
      "No. When a name is open we link to Namecheap, and you buy it there in your own name. Some of those links earn us a commission at no extra cost to you, and we label them.",
  },
  {
    id: "what-should-i-do-if-my-favorite-name-is-already-taken",
    question: "What if my favourite name is taken?",
    answer:
      "Look at who has it. If an active company in your category owns it, or chatbots already link it to that company, choose another name. If only one extension or one handle is taken, a small variation or another extension may be enough. Run each variation through the same checks.",
  },
  {
    id: "can-i-check-name-i-already-have-in-mind",
    question: "Can I check a name I already have?",
    answer:
      "Yes. Type it into the box on the home page and choose Name. It gets the same checks and a page you can share.",
  },
  {
    id: "can-i-keep-watching-a-name-after-i-check-it",
    question: "Can I keep watching a name?",
    answer: `Yes, on Pro. Add a name to your watchlist and we recheck its domains and handles every few hours. You get an email the moment something is taken. Pro watches ${PRO_WATCH_SLOTS} names.`,
  },
  {
    id: "what-kinds-of-names-can-i-check",
    question: "What kinds of names can I check?",
    answer:
      "Anything customers will see: a company, a product, a feature, a newsletter, a campaign. The checks are the same.",
  },
  {
    id: "why-would-i-check-the-same-name-more-than-once",
    question: "Why check the same name twice?",
    answer:
      "Domains and handles get taken every day. Check again just before you register or announce a name. A re-check repeats every check from scratch.",
  },
  {
    id: "how-does-idea-generation-actually-work",
    question: "How are names generated?",
    answer:
      "You describe your idea and we suggest names for it. Each name's .com and some usernames are checked as it is made, and names that are taken are left out. A search gives up to twelve names, and you can ask for changes in a new round: each search includes 2 free rounds.",
  },
  {
    id: "do-i-get-a-logo",
    question: "Do I get a logo?",
    answer: `Yes. The best names for an idea come with an original logo, and any other name gets one when you check it. Want a different one? A free account draws ${FREE_LOGOS} more a month and Pro ${PRO_LOGOS}; after that each costs ${CREDIT_COSTS.logo} credit. The logo files download free with an account.`,
  },
  {
    id: "what-is-the-brand-pack",
    question: "What is the brand pack?",
    answer: `Every file to launch a name, made from its logo: app icons, social pictures, a brand guide, and files AI coding tools can read. It costs $${PACK_PRICE} once for each name, or $${PACK_PRICE_PRO} with Pro. You can change the logo later and download it all again at no charge.`,
  },
  {
    id: "how-do-credits-work",
    question: "How do credits work?",
    answer: `Credits pay for the extras. A search past your monthly allowance costs ${CREDIT_COSTS.search}. A re-check costs ${CREDIT_COSTS.recheck}, and so does a new round after the 2 free ones. An Idea Court trial costs ${CREDIT_COSTS.trial}, plus ${CREDIT_COSTS.visitingJudge} for a visiting judge. A new logo past your monthly ones costs ${CREDIT_COSTS.logo}. First checks and the Idea Court hearing are free. A credit costs $${BASE_RATE.toFixed(2)} alone and less in packs, and credits never expire. Your plan's monthly allowance is used first.`,
  },
  {
    id: "is-unclaimedbyai-free-to-use",
    question: "Is it free?",
    answer: `Yes, to start. A free account has ${FREE_SEARCHES} searches, ${FREE_TRIALS} Idea Court trials and ${FREE_LOGOS} new logos a month, and the first check on every name is free. Credits buy more. Pro is $${PRO_PRICE} a month and has ${PRO_LIMITS.max_searches} searches, ${PRO_LIMITS.max_checks_per_name} checks per name, ${PRO_TRIALS} trials, ${PRO_LOGOS} new logos, a watchlist of ${PRO_WATCH_SLOTS} names and brand packs for $${PACK_PRICE_PRO}. Without an account you can check a name, or confirm your email to get one set of name ideas. Chatbot answers need a free account.`,
  },
  {
    id: "do-you-train-on-my-ideas-or-briefs",
    question: "Do you train on my ideas?",
    answer:
      "No. To generate names and run the chatbot check, your text is sent to the AI providers we use, and the privacy policy says so. We don't train models on it, and those providers don't train on API traffic by default. Type brand names, not passwords.",
  },
  {
    id: "what-happens-to-my-work-if-i-stop-paying",
    question: "What happens if I stop paying for Pro?",
    answer:
      "Your searches and history stay. You go back to the free plan's limits. Buy credits or subscribe again and your account picks up where it was.",
  },
  {
    id: "how-long-does-a-name-check-take",
    question: "How long does a check take?",
    answer:
      "A few seconds. The first check on any name is free, and each re-check costs one credit.",
  },
  {
    id: "what-happens-when-the-ai-association-check-cannot-answer",
    question: "What if a chatbot can't answer?",
    answer: "The report marks that check as unverified instead of guessing.",
  },
  {
    id: "how-many-names-can-a-search-check",
    question: "How many names can a search check?",
    answer:
      "A search holds a shortlist of generated names. Check all runs every check on the names you haven't checked yet and skips the rest.",
  },
  {
    id: "how-does-ai-name-check-score-a-name",
    question: "How is a name scored?",
    answer:
      "Free website addresses count the most, then usernames, then what chatbots say. Names with a free .com, free usernames and a clean chatbot answer score highest, so you can compare names on the same terms.",
  },
  {
    id: "why-do-ai-assistants-disagree-about-the-same-name",
    question: "Why do chatbots disagree about a name?",
    answer:
      "Each one knows different things. We ask all three the same question and show every answer. If they disagree, take a closer look at the name.",
  },
]
