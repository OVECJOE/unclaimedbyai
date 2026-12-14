import {
  BASE_RATE,
  CREDIT_COSTS,
  PRO_PRICE,
  FREE_TRIALS,
  PRO_TRIALS,
  PRO_WATCH_SLOTS,
} from "@/lib/site"
import {
  GithubIcon,
  InstagramIcon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons"

export const DOMAIN_STATUSES = [
  { domain: "vantis.com", available: false },
  { domain: "vantis.ai", available: true },
  { domain: "vantis.io", available: true },
]

export const SOCIAL_HANDLES = [
  {
    icon: NewTwitterIcon,
    handle: "x.com/vantis",
    open: true,
    exact: false,
  },
  {
    icon: GithubIcon,
    handle: "github.com/vantis",
    open: false,
    exact: true,
  },
  {
    icon: InstagramIcon,
    handle: "instagram.com/vantis",
    open: null,
    exact: false,
  },
]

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
      "A tool for finding a business name that is free. Describe what you are building and it suggests names whose .com is unregistered. Check any name for domains, social handles, app stores and what AI chatbots say about it. It can also draw a logo and test your idea in Idea Court.",
  },
  {
    id: "what-does-unclaimedbyai-check-when-i-enter-a-name",
    question: "What does it check when I enter a name?",
    answer:
      "Four things. Domains: whether .com, .ai, .io and .co are registered. Handles: GitHub, X and YouTube, plus Instagram and TikTok when you are signed in. App stores: the US App Store for the same or a similar name, and Google Play when you are signed in. Chatbots: whether ChatGPT, Claude and Perplexity already link the name to a company, which needs a free account. The score out of 100 counts domains for 50, handles for 30 and chatbots for 20, and every result shows its evidence.",
  },
  {
    id: "how-do-you-check-whether-domain-name-is-available",
    question: "How do you check if a domain is available?",
    answer:
      "We ask the registry directly with RDAP, at the moment you check. A domain shown as open was unregistered seconds ago. We can't hold it for you, so register it soon after you decide.",
  },
  {
    id: "are-the-social-handle-results-accurate",
    question: "Are the social handle results accurate?",
    answer:
      "GitHub results are exact. X and YouTube have no public yes or no, so we load the profile page and mark the result a best guess. Instagram and TikTok are checked when you are signed in. Confirm a handle on the platform before you use it in your branding.",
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
      "We turn your description into a short brief, suggest names in three different ways, and rank them. Each name's .com and some handles are checked as it is made, and names that fail are dropped with the reason shown. A search gives up to twelve names. You can ask for changes in a new round, and each search includes 2 free rounds.",
  },
  {
    id: "how-do-credits-work",
    question: "How do credits work?",
    answer: `Credits pay for the extras. A search past your monthly allowance costs ${CREDIT_COSTS.search}. A re-check costs ${CREDIT_COSTS.recheck}, and so does a new round after the 2 free ones. An Idea Court trial costs ${CREDIT_COSTS.trial}, plus ${CREDIT_COSTS.visitingJudge} for a visiting judge. First checks and the Idea Court hearing are free. A credit costs $${BASE_RATE.toFixed(2)} alone and less in packs, and credits never expire. Your plan's monthly allowance is used first.`,
  },
  {
    id: "is-unclaimedbyai-free-to-use",
    question: "Is it free?",
    answer: `Yes, to start. A free account has 3 searches and ${FREE_TRIALS} Idea Court trials a month, and the first check on every name is free. Credits buy more. Pro is $${PRO_PRICE} a month and has 50 searches, 5 checks per name, ${PRO_TRIALS} trials and a watchlist of ${PRO_WATCH_SLOTS} names. Without an account you can check a name, or confirm your email to get one set of name ideas. Chatbot answers need a free account.`,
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
      "We ask each chatbot a short question about the name and its category, then turn each answer into a score so names can be compared on the same terms. Domains and handles are scored from what we find. The weights are 50 for domains, 30 for handles and 20 for chatbots.",
  },
  {
    id: "why-do-ai-assistants-disagree-about-the-same-name",
    question: "Why do chatbots disagree about a name?",
    answer:
      "Each one knows different things. We ask all three the same question and show every answer. If they disagree, take a closer look at the name.",
  },
]

export const PROOF_POINTS = [
  {
    label: "Domains",
    value: "4",
    caption: "registries checked live, by RDAP",
    chips: [".com", ".ai", ".io", ".co"],
    live: true,
  },
  {
    label: "Handles",
    value: "4",
    caption: "platforms, some only when you are signed in",
    chips: ["GitHub", "X", "YouTube", "TikTok"],
    live: false,
  },
  {
    label: "AI models",
    value: "3",
    caption: "chatbots asked, separately",
    chips: ["ChatGPT", "Claude", "Perplexity"],
    live: false,
  },
  {
    label: "Apps",
    value: "1",
    caption: "app store searched for the same or a similar name",
    chips: ["US App Store"],
    live: false,
  },
]
