import type { Metadata } from "next"
import Link from "next/link"
import LegalDoc, { type LegalSection } from "@/components/legal/legal-doc"
import { pageMetadata } from "@/lib/site"

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "What UnclaimedbyAI collects, what happens to the names you check, what becomes public, and how to delete your data.",
  path: "/privacy",
})

const UPDATED = "December 18, 2026"
const EMAIL = "hello@unclaimedbyai.com"

const summary = [
  "We collect your email when you sign in or ask for name ideas, the names you check, and what you buy. Card numbers go to Stripe and never reach us.",
  "Every name you check is sent to AI companies, because that is how we find out what chatbots think it means. Some are also sent to lookup companies for Instagram, TikTok and Google Play. Don't type anything secret.",
  "A name you check without an account can show up on a public report page. Idea searches and anything you check while signed in stay private.",
  "Without an account, we confirm your email with a code, remember your browser for 30 days and send at most one reminder, which you can stop.",
  "We don't sell your data, and there are no advertising trackers.",
  "You can delete your account whenever you like, from the Account page. We remove your personal details and hide your history.",
]

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    plain:
      "We're UnclaimedbyAI, the name-checking service at unclaimedbyai.com. We're responsible for your data here.",
    body: (
      <>
        <p>
          UnclaimedbyAI (&ldquo;we&rdquo;, &ldquo;us&rdquo;) runs the service at
          unclaimedbyai.com. It helps founders and creators check domains,
          social handles and AI associations before they build around a name.
        </p>
        <p>
          Under data-protection law we are the &ldquo;data controller&rdquo; for
          the personal data described here. You can reach us at{" "}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
        </p>
      </>
    ),
  },
  {
    id: "data-we-collect",
    title: "What we collect",
    plain:
      "Your email, the names and ideas you give us, what you buy, and basic technical details. That's the whole list.",
    body: (
      <ul>
        <li>
          <strong>Account.</strong> Your email address. If you sign in with
          Google, also the basic profile details Google shares, such as your
          name and picture. When you finish setting up, your display name, how
          you heard about us and what you want to use us for.
        </li>
        <li>
          <strong>Apps you connect.</strong> If you use Continue with
          UnclaimedbyAI to sign in to another app, we give that app your email
          address, your name if we have it and an account number, and keep a
          note that you connected it. You can disconnect it in your account
          settings.
        </li>
        <li>
          <strong>Name ideas without an account.</strong> The idea you type and
          the email address you confirm with a code. We also turn a few details
          of your device (such as screen size, time zone, languages and graphics
          hardware) into a scrambled code that can&apos;t be turned back. We
          keep that code, not the details. It checks that it is still the same
          device before we make an account in one tap, and limits abuse of the
          free search.
        </li>
        <li>
          <strong>Your checks.</strong> Every name, idea description and search
          you run, with the results we produce.
        </li>
        <li>
          <strong>Purchases.</strong> Which credit packs, brand packs and
          subscriptions you buy, the email you give at checkout, and your
          balance. Stripe takes the payment. We never see or store your card
          number.
        </li>
        <li>
          <strong>Technical logs.</strong> Your IP address, browser type, pages
          visited and times, kept for security and fixing bugs.
        </li>
      </ul>
    ),
  },
  {
    id: "how-we-use",
    title: "How we use it",
    plain:
      "To run your checks, keep you signed in, take payment and make the service better. Never for ads, and we don't sell it.",
    body: (
      <>
        <ul>
          <li>
            Run the domain, handle and AI checks you ask for, and keep your
            history.
          </li>
          <li>Create your account and keep you signed in.</li>
          <li>Take payment and manage your credits.</li>
          <li>
            Send the emails the service needs (sign-in links and codes, a note
            when your names are ready, receipts, watch alerts) and, rarely,
            product news you can opt out of.
          </li>
          <li>
            If you asked for name ideas and didn&apos;t sign up, send one
            reminder a few days later. It has a link to stop reminders.
          </li>
          <li>Keep the service secure and see how it is used overall.</li>
        </ul>
        <p>
          In legal terms we rely on three things: we need your data to deliver
          the service you signed up for, we have a legitimate interest in
          running and securing it, and for anything optional, such as marketing
          email, we ask for your consent.
        </p>
      </>
    ),
  },
  {
    id: "ai-checks",
    title: "What happens to the names you check",
    plain:
      "To learn what chatbots think a name means, we have to send the name to AI companies. Treat anything you type into the checker as not confidential.",
    body: (
      <>
        <p>
          This is the part that surprises people, so here it is plainly. We ask
          several AI models what they already associate with your name, and
          their answers become part of your results. We reach them through a
          service called OpenRouter. When you ask us to suggest names, your
          description, and any changes you ask for afterwards, go to AI
          companies the same way, and one of them searches the web with your
          description to see what else is in your market.
        </p>
        <p>
          That means{" "}
          <strong>every name you check is shared with AI companies</strong>, and
          their own privacy policies apply to what they receive. Please
          don&apos;t type passwords, secrets or anything sensitive. The checker
          is for brand names you&apos;re considering.
        </p>
        <p>
          Domain checks use public registration records, most handle checks use
          each platform&apos;s public pages, and app checks search Apple&apos;s
          App Store for the name. Those lookups are public by nature, so a
          registry or platform can see that someone looked a name up.
        </p>
        <p>
          When you open a name while signed in, or after confirming your email,
          we also look it up on Instagram, TikTok and Google Play through three
          other companies: Apify (Instagram), Bright Data (TikTok) and Scrappa
          (Google Play). We send them the name, not your email or account. They
          may keep what they receive and collect under their own policies. From
          Instagram and TikTok we keep only whether an account was found. From
          Google Play we keep the matching apps&apos; titles, developers,
          categories and links. We reuse a recent answer when the same name is
          looked up again, and record which account or confirmed visitor asked,
          to apply daily limits.
        </p>
        <p>
          &ldquo;Create this bot&rdquo; opens Telegram with the username and
          name filled in, and Telegram handles them under its own policy. The
          bot is created through our manager bot, which gives it technical
          permission to manage bots made this way. We don&apos;t request or
          store their access tokens or messages.
        </p>
        <p>
          <strong>Our Telegram bot.</strong> Telegram passes us the messages you
          send it, with your Telegram ID so we can reply. We don&apos;t store
          the ID itself, only a scrambled code made from it, which keeps your
          checks together and applies daily limits. Names and ideas you send are
          kept like any other check. A name checked there can appear on a public
          report page, as a check without an account does. Ideas stay off public
          pages. What you type after the bot&apos;s name in any chat reaches us
          too, to look for a recent result. Telegram handles your messages under
          its own policy.
        </p>
        <p>
          <strong>Signing in to the bot and the extension.</strong> You connect
          either one from our website. For Telegram we link the scrambled code
          to your account until you send /signout or delete the account, and
          what you do in the bot is then kept as your account&apos;s. The
          browser extension stores a key on your device, which signing out ends
          and which you can also revoke on your Account page.
        </p>
        <p>
          <strong>What the extension reads.</strong> Only what you point it at.
          When you use its menu on highlighted text or on a page, it reads that
          text, or the page&apos;s title, description and first paragraphs.
          Highlighted text goes to an AI model to tell a name from an idea; page
          text only fills the box, and is sent when you press the button. Your
          shortlist stays on your device. It does not read your other pages or
          your history. Used without an account, the extension follows the same
          rules, cookies and emailed code as the website.
        </p>
        <p>
          For idea searches, an AI model also reads your description to choose
          which checks are worth running. You can change its choice.
        </p>
      </>
    ),
  },
  {
    id: "public-pages",
    title: "What becomes public",
    plain:
      "A name you check without an account can appear on a public report page. Idea searches and signed-in checks are private.",
    body: (
      <>
        <p>
          <strong>Name checks without an account.</strong> If you check a name
          without signing in, the result is treated as a public report. Anyone
          with the link can read it, and it can appear in search engines and as
          an example on the site. These reports don&apos;t show your email or
          any account details.
        </p>
        <p>
          <strong>Idea searches without an account.</strong> Private. The idea
          and its names open only in a browser that confirmed your email. If you
          sign up with that email, they move into your account.
        </p>
        <p>
          <strong>Anything while signed in.</strong> Private. Only you can see
          it.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    plain:
      "A few cookies the site needs to work, plus simple analytics that start once you press OK on the cookie notice. No advertising trackers.",
    body: (
      <>
        <ul>
          <li>
            <strong>sid</strong>: keeps you signed in. 30 days. Needed.
          </li>
          <li>
            <strong>gid</strong>: remembers that you confirmed your email
            without making an account, so your names open again. 30 days.
            Needed.
          </li>
          <li>
            <strong>tb</strong>: remembers for a day that you passed our bot
            check, so it doesn&apos;t keep asking. Needed.
          </li>
          <li>
            <strong>uba-consent</strong>: remembers that you pressed OK on the
            cookie notice for a year. Needed.
          </li>
          <li>
            <strong>uba-pending-plan</strong>: carries the credit pack you
            picked through checkout. One hour. Needed.
          </li>
          <li>
            <strong>bid</strong>: makes sure a boost you send counts once. Two
            years.
          </li>
        </ul>
        <p>
          Some pages use Cloudflare Turnstile to check that a request comes from
          a person. We count visits with Cloudflare Web Analytics, which sets no
          cookies and doesn&apos;t follow you to other sites. It only loads once
          you press OK on the cookie notice, and then Cloudflare receives the
          address of the page you are on and basic details of your browser and
          connection.
        </p>
        <p>
          The app also sends a few usage events to our own servers, such as
          which page you were on and that a search finished, never the text you
          typed. If you answer the quick question after a check or a set of
          names, we keep the answer you tapped with that search. They set no
          cookies and involve no third parties.
        </p>
        <p>
          We don&apos;t use advertising cookies or cross-site trackers. If that
          ever changes, we&apos;ll update this page and ask first where the law
          requires it.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who we share data with",
    plain:
      "Only the companies that help run the service: hosting, email, payments, visit counts, AI and lookups. Nobody else, and never for sale.",
    body: (
      <>
        <ul>
          <li>Hosting and database providers, which store the app and data.</li>
          <li>
            Resend, which sends sign-in links, codes, receipts and alerts.
          </li>
          <li>Stripe, which handles payment.</li>
          <li>
            Cloudflare, which checks that visitors are people and counts visits.
          </li>
          <li>
            OpenRouter and the AI companies behind it, for the AI checks
            described above.
          </li>
          <li>
            Apify, Bright Data and Scrappa, which receive the name for the
            Instagram, TikTok and Google Play lookups.
          </li>
          <li>
            Telegram, if you use our bot or the &ldquo;Create this bot&rdquo;
            link.
          </li>
          <li>Google, only if you choose Google sign-in.</li>
        </ul>
        <p>
          We don&apos;t sell personal data or share it with advertisers. We may
          disclose data if the law requires it or to protect our rights, and
          we&apos;ll push back on requests that go too far.
        </p>
      </>
    ),
  },
  {
    id: "affiliate-links",
    title: "Affiliate links",
    plain:
      "Some registrar links earn us a commission if you buy through them. It costs you the same, and it never changes what we report.",
    body: (
      <>
        <p>
          When a check shows a domain is free, some of the registrar links next
          to it are affiliate links. If you register the name through one, the
          registrar may pay us. Your price is the same either way.
        </p>
        <p>
          Two promises. A commission never changes a result: the extensions we
          show as free are the ones the check found free, whether or not that
          registrar pays us. And a link that earns us money says so. We may use
          this with Namecheap, including the register links in watch-alert
          emails and our Telegram bot.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "Keeping and deleting your data",
    plain:
      "Delete your account from the Account page at any time. We remove what identifies you, hide your history and keep anonymised records.",
    body: (
      <>
        <p>
          We keep your account, searches and checks while your account is
          active, so your history is there when you return. Server logs are kept
          for a limited time for security, then deleted or anonymized.
        </p>
        <p>
          You can delete your account from the Account page. At once, we remove
          your name, email address, picture and sign-in details, revoke your API
          keys, stop watch alerts and hide your searches and checks.
        </p>
        <p>
          We do not erase the underlying records. Your searches, including the
          idea descriptions you typed, stay in our database linked to an
          anonymous account, and we keep purchase records where the law requires
          it. To have what remains erased, email{" "}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a> and we&apos;ll do it within 30
          days. If you never made an account, email us from the address you
          confirmed and we&apos;ll erase it the same way.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    plain:
      "Encryption in transit and at rest, limited access, and sign-in links that expire. No system is perfect, so tell us if you spot a problem.",
    body: (
      <>
        <p>
          Your data is encrypted in transit (TLS) and at rest. Only the people
          and systems that need production access have it, and credentials for
          outside services are limited to what each needs. Sessions expire, and
          sign-in links work once and soon stop working.
        </p>
        <p>
          If you find a vulnerability, please email{" "}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a> and we&apos;ll respond
          promptly.
        </p>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    plain:
      "You can ask to see, fix, export or delete your data at any time. People in the EU, UK and California have specific legal rights too.",
    body: (
      <>
        <p>
          Depending on where you live you may be able to access, correct,
          export, restrict or delete your personal data, and to object to some
          uses of it. Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> and
          we&apos;ll handle it.
        </p>
        <p>
          In the EU, UK or Switzerland this includes your GDPR rights and the
          right to complain to your data-protection authority. In California it
          includes your CCPA rights to know, delete and opt out of sale. To be
          clear, we don&apos;t sell personal information.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    plain:
      "The service is for people 16 and over. We don't knowingly collect data from younger children.",
    body: (
      <p>
        The service isn&apos;t aimed at children under 16. If you think a child
        has given us their data, tell us and we&apos;ll delete it.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    plain:
      "If we change this policy in a way that matters, we'll tell you by email or in the app before it takes effect.",
    body: (
      <p>
        We may update this policy as the service changes. We&apos;ll announce
        important changes by email or in the app before they take effect, and
        the &ldquo;last updated&rdquo; date at the top always shows the current
        version. If you keep using the service after a change, you accept the
        updated policy.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    plain: `Questions about privacy? Email ${EMAIL} and a person will reply.`,
    body: (
      <p>
        For any privacy question, request or complaint, email{" "}
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. We aim to reply within a few
        business days.
      </p>
    ),
  },
]

export default function PrivacyPage() {
  return (
    <LegalDoc
      current="privacy"
      eyebrow="Legal"
      title="Privacy Policy"
      lede="What we collect, what happens to the names you check, and what becomes public. Written to be read."
      updated={UPDATED}
      readTime="5 min"
      summary={summary}
      sections={sections}
      footerNote={
        <p className="text-sm text-muted-foreground">
          By using UnclaimedbyAI you also agree to our{" "}
          <Link href="/terms" className="text-primary hover:underline">
            Terms of Service
          </Link>
          , which cover accounts, credits and acceptable use.
        </p>
      }
      next={{ href: "/terms", label: "Terms of Service" }}
    />
  )
}
