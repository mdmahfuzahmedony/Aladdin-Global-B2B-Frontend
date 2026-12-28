import Link from "next/link";
import { ShieldCheck, Truck, RotateCcw, FileText, Cookie, Scale, CheckCircle2 } from "lucide-react";

const EMAIL = "support@aladdinglobalb2b.com";
const PHONE = "01312-789354";

// string = paragraph, array = bullet list, { h } = sub-heading
type Block = string | string[] | { h: string };

const SECTIONS: { id: string; icon: typeof Truck; title: string; subtitle: string; blocks: Block[] }[] = [
  {
    id: "privacy", icon: ShieldCheck, title: "Privacy Policy",
    subtitle: "How we collect, use, store and protect your personal and business information",
    blocks: [
      "Aladdin Global B2B is a multi-vendor e-commerce platform that creates safe and reliable business connections between buyers, sellers and traders across Bangladesh. This policy explains how your personal and business information is collected, used, stored and protected when you use our platform.",
      { h: "1.1 Information we collect" },
      "To provide our services, manage orders and keep the platform secure, we may collect the following information as needed:",
      [
        "Personal information: your full name, email address, mobile number, profile details, and billing and delivery addresses given when creating an account.",
        "Order and transaction information: order details, products bought, quantity, price, delivery information, payment status and transaction history.",
        "Business information: for seller registration, the business name, business address, National ID (NID), trade licence and TIN information.",
        "Payment and payout information: bank or approved mobile financial service details needed to complete transactions and pay sellers.",
        "Automatically collected information: IP address, browser type, device information, logs, cookies and some technical information about platform use.",
      ],
      { h: "1.2 Why we collect information" },
      "We may use your information to run our services, complete orders and keep the platform secure, including to:",
      [
        "Create, manage and verify user accounts.",
        "Receive, process and deliver buyers' orders.",
        "Manage sellers' orders, products, commissions and payouts.",
        "Help with customer service, complaints and dispute resolution.",
        "Prevent fraud, unauthorised access and suspicious activity.",
        "Improve the platform's performance, security and user experience.",
        "Comply with applicable laws and government regulations.",
      ],
      { h: "1.3 Seller information and responsibilities" },
      "Business and identity verification information collected from sellers may be used to verify accounts, confirm that the business is legitimate, manage payments and keep the platform secure. Sellers must provide accurate, up-to-date information and may use buyers' personal information only for the related order and lawful business needs.",
      { h: "1.4 When information is shared" },
      "We do not sell your personal information. We may share it to a limited extent to run necessary services and meet legal obligations:",
      [
        "With the relevant seller, information needed to complete the order and supply the product.",
        "With delivery and logistics partners, information needed to deliver the product.",
        "With payment service providers, information needed to complete the transaction.",
        "Information required by applicable law, a court order or a lawful request from a government authority.",
        "With authorised service providers who help run the platform's security and technical operations.",
      ],
      { h: "1.5 Payment information security" },
      "Online payments follow the processes and security policies of the relevant payment service provider. We do not intend to store your complete payment information unless necessary. Use of payment information may also be subject to the provider's terms.",
      { h: "1.6 Data retention and security" },
      "We try to apply appropriate technical and organisational security measures and take necessary steps to prevent unauthorised access, alteration, disclosure or loss. Information may be retained as long as business, legal or service needs require. After that, it may be deleted or securely disposed of under applicable rules.",
      { h: "1.7 Your privacy rights" },
      "Subject to applicable law and the terms of our service, you may make the following requests about your personal information:",
      [
        "Ask about the personal information we hold or request a copy.",
        "Request correction of wrong or incomplete information.",
        "Request deletion of specific information where no legal obligation applies.",
        "Request that certain uses of information be limited.",
        "Where applicable, request that marketing communication stop.",
      ],
      { h: "1.8 Children's privacy" },
      "Our platform is mainly for business and adult users. We do not intend to collect information from anyone below the legally required age without proper parental consent. If you learn that such information was collected unintentionally, you can contact us to request action.",
      { h: "1.9 Third-party websites and services" },
      "Our platform may link to third-party websites, payment services or other external services. They have their own privacy policies and terms of use. Please review them to understand how they collect and use information.",
      { h: "1.10 International data transfers" },
      "If our technical infrastructure or third-party service providers are outside Bangladesh, information may be processed or stored in another country. In such cases we will try to follow applicable law and appropriate security measures.",
      { h: "1.11 Data security breaches" },
      "If we become aware of a data security breach or unauthorised access, we will review the situation and try to take remedial action. Affected users or authorities may be notified as required by law.",
      { h: "1.12 Cookies and tracking technology" },
      "Cookies and similar technologies may be used to save preferences, manage sessions, provide security and analyse performance. See the Cookie Policy section below.",
      { h: "1.13 Changes to this policy" },
      "This policy may be updated because of changes to our services, technology or applicable law. The revised policy will be published on this page with the date of the last update. We will try to notify users of important changes through suitable channels.",
      { h: "1.14 Privacy contact" },
      `For requests about your personal information, privacy, correction or deletion, contact us at ${EMAIL} or ${PHONE}. We may ask for additional identity confirmation to verify your request.`,
    ],
  },
  {
    id: "shipping", icon: Truck, title: "Shipping and Delivery Policy",
    subtitle: "Delivery times, delivery charges and orders from multiple sellers",
    blocks: [
      "Aladdin Global B2B works with trusted delivery and logistics partners to deliver products quickly and reliably across Bangladesh.",
      ["Express delivery: same day (selected areas).", "Inside Dhaka: 1–3 business days.", "Outside Dhaka: 3–7 business days."],
      { h: "Important notes" },
      [
        "Shipping costs may vary by seller, product weight and delivery location. The final delivery charge is shown at checkout.",
        "Products ordered from multiple sellers may be shipped separately, and a separate delivery charge may apply to each order.",
        "You can check your order's current status in the My Orders section of your account.",
        "Delivery times may change because of government holidays, national events or bad weather.",
      ],
    ],
  },
  {
    id: "refund", icon: RotateCcw, title: "Return and Refund Policy",
    subtitle: "Return eligibility, process and refund timelines",
    blocks: [
      "If you receive a defective, damaged or wrong product, you can apply for a return or replacement within the set time limit.",
      { h: "Return conditions" },
      [
        "The return or replacement request must be submitted within 24 to 72 hours of receiving the product.",
        "The product must be unused and in its original packaging, with all tags and accessories intact.",
        "Photos or videos proving damage or a defect must be submitted through your account or customer support.",
        "Perishable, custom-made and digital products are generally not returnable.",
      ],
      { h: "Refund process" },
      [
        "1. Submit a request: apply for a return or refund from your account within the time limit.",
        "2. Review and approval: our team will review your request within 2–5 business days.",
        "3. Refund: approved refunds are usually sent to the original payment method within 5–10 business days.",
      ],
    ],
  },
  {
    id: "terms", icon: FileText, title: "Terms and Conditions",
    subtitle: "Rules for using the Aladdin Global B2B platform",
    blocks: [
      "By using or accessing Aladdin Global B2B you agree to these terms. If you do not agree, please stop using our platform.",
      { h: "1. Acceptance of terms" },
      "Using our platform means you fully accept these terms. We reserve the right to change or update them at any time. Continuing to use the platform after changes take effect counts as acceptance of the new terms.",
      { h: "2. Seller account registration" },
      "Sellers must provide accurate and valid business information, including National ID (NID), a valid trade licence and a Taxpayer Identification Number (TIN). Wrong or false information may lead to account suspension, and amounts owed may be held temporarily for verification.",
      { h: "3. Commission and payment" },
      "Aladdin charges a set commission on successful transactions. After administrative verification, payment is made by bank transfer, bKash or Nagad according to the seller's payment settings.",
      { h: "4. Prohibited activities" },
      "Listing counterfeit products, fraudulent transactions, price manipulation and attempts to break platform security are strictly prohibited for users and sellers.",
      { h: "5. Account suspension" },
      "If a user or seller breaks these terms, the platform authority may temporarily suspend or permanently close the account as needed.",
    ],
  },
  {
    id: "cookies", icon: Cookie, title: "Cookie Policy",
    subtitle: "How cookies and similar technologies are used",
    blocks: [
      "Aladdin Global B2B may use cookies and similar technologies to improve your browsing experience, analyse website use and provide relevant content.",
      [
        "Essential cookies (required): needed to run the platform, including session management, user authentication and security.",
        "Analytics cookies (optional): help us understand how the platform is used and improve service quality and performance.",
        "Preference cookies (optional): help remember your settings, such as language, region and saved cart items.",
        "Advertising cookies (optional): may be used to show relevant ads and measure the effectiveness of our campaigns.",
      ],
      { h: "Controlling cookies" },
      "You can control or disable non-essential cookies in your browser settings. Some features may then not work properly.",
    ],
  },
  {
    id: "legal", icon: Scale, title: "Legal and Compliance",
    subtitle: "Legal obligations and your rights as a user",
    blocks: [
      "Aladdin Global B2B is committed to operating in line with the laws and government regulations of Bangladesh, including applicable guidance on e-commerce, consumer rights and data privacy.",
      [
        "We operate from Jashore, Bangladesh. Registration and licence information can be verified against the relevant documents.",
        "We will try to resolve any dispute arising from use of our platform under the laws of Bangladesh.",
        "Users can contact our support team to request to view, correct or delete their personal information.",
        "Digital payment processing follows the rules of the relevant payment service provider and applicable guidance.",
        "In the event of a data security breach, necessary action will be taken as required by law.",
      ],
      `Your rights: you may request to view, correct or delete your personal information as permitted by law and policy. Email us at ${EMAIL}.`,
    ],
  },
];

function renderBlock(block: Block, i: number) {
  if (typeof block === "string") return <p key={i} className="text-sm leading-relaxed text-slate-600">{block}</p>;
  if (Array.isArray(block))
    return (
      <ul key={i} className="space-y-2">
        {block.map((item) => (
          <li key={item} className="flex gap-2 text-sm text-slate-600">
            <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-500" />
            {item}
          </li>
        ))}
      </ul>
    );
  return <h3 key={i} className="pt-2 text-sm font-bold text-[#12233F]">{block.h}</h3>;
}

export default function PrivacyEn() {
  return (
    <main className="min-h-screen bg-[#f5f6fa] text-[#12233F]">
      <section className="px-4 py-12 text-center sm:py-16">
        <h1 className="text-3xl font-extrabold sm:text-4xl lg:text-5xl">Privacy Policy and Usage Guidelines</h1>
        <p className="mt-2 text-lg font-bold text-[#b48a08]">Aladdin Global B2B: our commitment to transparency and trust</p>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
          The policies and terms below apply to your use of the Aladdin Global B2B platform. By using our services you agree to them. Last updated: <strong>November 2026</strong>.
        </p>
      </section>

      <div className="mx-auto flex max-w-[1400px] flex-col gap-8 px-4 pb-16 sm:px-6 lg:flex-row lg:items-start lg:px-8">
        <aside className="shrink-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-6 lg:w-72">
          {SECTIONS.map(({ id, icon: Icon, title }) => (
            <a key={id} href={`#${id}`} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-amber-50">
              <Icon size={16} className="text-[#b48a08]" />{title}
            </a>
          ))}
          <div className="mt-4 space-y-1 border-t border-slate-100 pt-4 text-xs font-semibold">
            <a href={`mailto:${EMAIL}`} className="block break-all">{EMAIL}</a>
            <a href={`tel:${PHONE}`} className="block">{PHONE}</a>
          </div>
        </aside>

        <div className="min-w-0 flex-1 space-y-6">
          {SECTIONS.map(({ id, icon: Icon, title, subtitle, blocks }, i) => (
            <section key={id} id={id} className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-6 flex items-start gap-4 border-b border-slate-100 pb-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#b48a08]"><Icon size={22} /></div>
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Section {i + 1}</span>
                  <h2 className="text-xl font-bold">{title}</h2>
                  <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
                </div>
              </div>
              <div className="space-y-4">{blocks.map(renderBlock)}</div>
            </section>
          ))}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold">Have a question or complaint?</h3>
            <p className="mt-2 text-xs text-slate-500">Contact us for help with these policies, your personal information or an order.</p>
            <Link href="/contact" className="mt-4 inline-block rounded-xl bg-[#12233F] px-5 py-2.5 text-xs font-bold text-white">Go to the contact page</Link>
          </div>
        </div>
      </div>

      <section className="bg-[#12233F] px-4 py-10 text-center text-white">
        <h2 className="text-xl font-bold text-[#D6A419]">Aladdin Global B2B</h2>
        <p className="mt-2 text-sm text-slate-300">© {new Date().getFullYear()} Aladdin Global B2B. All rights reserved.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-4 text-xs text-slate-400">
          <Link href="/terms">Terms</Link>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/certified">Certified and Trusted</Link>
          <Link href="/contact">Contact</Link>
        </div>
      </section>
    </main>
  );
}
