import Link from "next/link";

export const metadata = {
  title: "Terms and Conditions",
  description: "Legal terms governing your use of our services.",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-linear-to-r from-indigo-600 to-purple-600 text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Terms and Conditions
          </h1>
          <p className="text-lg opacity-90">
            Please read these terms carefully before using our services
          </p>
        </div>
      </div>

      {/* Content */}
      <article className="max-w-4xl mx-auto px-4 py-12">
        <div className="mb-8 flex items-center justify-between border-b pb-4">
          <span className="text-gray-500 italic">Effective date: [DATE]</span>
          <Link
            href="/privacy"
            className="text-indigo-600 hover:text-indigo-700 underline decoration-2"
          >
            View Privacy Policy →
          </Link>
        </div>

        {/* Important Notice */}
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-r mb-12">
          <div className="flex items-start space-x-4">
            <svg
              className="w-6 h-6 text-yellow-500 shrink-0 mt-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Important Legal Agreement
              </h3>
              <p className="text-gray-700 text-sm">
                By accessing or using [COMPANY NAME]&apos;s services
                (&ldquo;Services&rdquo;), you agree to be bound by these Terms
                and Conditions. If you do not agree to these terms, please do
                not use our services.
              </p>
            </div>
          </div>
        </div>

        {/* Section 1: Acceptance */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            1. Acceptance of Terms
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            By accessing or using the [COMPANY NAME] website located at [
            <a href="#" className="text-indigo-600 hover:underline">
              WEBSITE URL
            </a>
            ] (&ldquo;Website&rdquo;) and the services provided through the
            Website (&ldquo;Services&rdquo;), you acknowledge that you have
            read, understood, and agree to be legally bound by these Terms and
            Conditions.
          </p>
          <p className="text-gray-700 leading-relaxed">
            If you are accepting these terms on behalf of an entity, you
            represent and warrant that you have authority to bind such entity to
            these terms.
          </p>
        </section>

        {/* Section 2: Eligibility */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            2. Eligibility
          </h2>
          <p className="text-gray-700 leading-relaxed">
            To use our Services, you must be at least 13 years of age (or the
            minimum age required in your jurisdiction). By using our Services,
            you represent and warrant that you meet this eligibility
            requirement. If you are under 18, you represent that you have
            obtained permission from your parent or guardian to use our
            Services.
          </p>
        </section>

        {/* Section 3: Account Registration */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            3. Account Registration
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Some aspects of our Services require registration of an account.
            When registering, you agree to:
          </p>
          <ul className="list-none space-y-3 ml-4">
            <li className="flex items-start space-x-3">
              <span className="shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold mt-0.5">
                ✓
              </span>
              <span className="text-gray-700">
                Provide accurate, current, and complete information during
                registration
              </span>
            </li>
            <li className="flex items-start space-x-3">
              <span className="shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold mt-0.5">
                ✓
              </span>
              <span className="text-gray-700">
                Maintain the security of your password and account credentials
              </span>
            </li>
            <li className="flex items-start space-x-3">
              <span className="shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold mt-0.5">
                ✓
              </span>
              <span className="text-gray-700">
                Accept responsibility for all activities that occur under your
                account
              </span>
            </li>
            <li className="flex items-start space-x-3">
              <span className="shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold mt-0.5">
                ✓
              </span>
              <span className="text-gray-700">
                Notify us immediately of any unauthorized use of your account
              </span>
            </li>
          </ul>
        </section>

        {/* Section 4: User Conduct */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            4. User Conduct
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            You agree to use our Services only for lawful purposes. You shall
            NOT:
          </p>
          <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r space-y-3">
            {[
              "Use our Services for any illegal purpose or in violation of any local, state, national, or international law",
              "Upload or transmit viruses, malware, or any malicious code",
              "Attempt to gain unauthorized access to our systems or networks",
              "Interfere with or disrupt the integrity or performance of our Services",
              "Harass, threaten, harm, or discriminate against other users",
              "Impersonate any person or misrepresent your affiliation with any party",
              "Collect or store personal identifying information about other users without consent",
              "Reverse engineer, decompile, or disassemble any part of our Services",
            ].map((restriction, index) => (
              <div key={index} className="flex items-start space-x-3">
                <svg
                  className="w-5 h-5 text-red-500 shrink-0 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                <span className="text-gray-800 text-sm">{restriction}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Section 5: Intellectual Property */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            5. Intellectual Property Rights
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Unless otherwise indicated, [COMPANY NAME] is the owner of all
            materials contained on our Website, including copyrights,
            trademarks, service marks, logos, and other intellectual property
            rights (&ldquo;Content&rdquo;).
          </p>
          <p className="text-gray-700 leading-relaxed">
            You are granted a limited license to access and use the Site and to
            download or print a copy of any portion of the Content for your
            personal, non-commercial use ONLY. You may not distribute, modify,
            transmit, reuse, repost, or use the Content for public or commercial
            purposes without prior written consent from [COMPANY NAME].
          </p>
        </section>

        {/* Section 6: Subscription and Payments */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            6. Subscriptions and Payment Terms
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Certain features may require subscription fees. By subscribing, you
            authorize us to charge your chosen payment method according to the
            pricing terms displayed. All fees are non-refundable except as
            stated below:
          </p>
          <div className="bg-blue-50 rounded-lg p-6 border border-blue-100">
            <h4 className="font-semibold text-gray-900 mb-3">
              Payment Methods Accepted
            </h4>
            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
              <span className="bg-white px-3 py-1 rounded border">
                Credit Card
              </span>
              <span className="bg-white px-3 py-1 rounded border">
                Debit Card
              </span>
              <span className="bg-white px-3 py-1 rounded border">PayPal</span>
              <span className="bg-white px-3 py-1 rounded border">
                Bank Transfer
              </span>
            </div>
          </div>
          <p className="text-gray-700 leading-relaxed mt-4">
            Pricing and availability are subject to change without notice. We
            reserve the right to adjust prices in accordance with applicable
            taxes and duties.
          </p>
        </section>

        {/* Section 7: Termination */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            7. Termination
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            We reserve the right to suspend or terminate your account and access
            to the Services at any time, with or without cause, with or without
            notice, effective immediately. Upon termination, your right to use
            the Services will cease immediately.
          </p>
          <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded-r">
            <p className="text-gray-700">
              Provisions relating to indemnification, liability limitation,
              warranty disclaimer, and governing law shall survive termination
              of these Terms and Conditions.
            </p>
          </div>
        </section>

        {/* Section 8: Disclaimers */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            8. Disclaimer of Warranties
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            YOUR USE OF THE SERVICES IS AT YOUR SOLE RISK. THE SERVICES ARE
            PROVIDED ON AN &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo;
            BASIS. TO THE FULLEST EXTENT PERMITTED BY LAW, [COMPANY NAME]
            EXPRESSLY DISCLAIMS ALL WARRANTIES, EXPRESS OR IMPLIED, INCLUDING
            BUT NOT LIMITED TO:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>Merchantability and fitness for a particular purpose</li>
            <li>Non-infringement of proprietary rights</li>
            <li>
              Adequacy, accuracy, reliability, or completeness of the Services
            </li>
            <li>Uninterrupted or error-free operation of the Services</li>
          </ul>
        </section>

        {/* Section 9: Limitation of Liability */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            9. Limitation of Liability
          </h2>
          <div className="bg-red-50 border-l-4 border-red-400 p-6 rounded-r">
            <p className="text-gray-800 font-medium mb-2">
              LIMITATION OF DAMAGES
            </p>
            <p className="text-gray-700">
              IN NO EVENT SHALL [COMPANY NAME], ITS AFFILIATES, OFFICERS,
              DIRECTORS, EMPLOYEES, OR AGENTS BE LIABLE FOR ANY INDIRECT,
              PUNITIVE, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR EXEMPLARY DAMAGES
              ARISING OUT OF OR RELATING TO THESE TERMS OR YOUR USE OF THE
              SERVICES. THIS INCLUDES WITHOUT LIMITATION LOSS OF PROFITS,
              REVENUE, DATA, BUSINESS INTERRUPTIONS, AND OTHER ECONOMIC LOSSES.
              OUR MAXIMUM LIABILITY TO YOU FOR ALL CLAIMS WILL NOT EXCEED THE
              AMOUNT YOU HAVE PAID US IN THE PRECEDING TWELVE (12) MONTHS OR ONE
              HUNDRED DOLLARS ($100), WHICHEVER IS GREATER.
            </p>
          </div>
        </section>

        {/* Section 10: Indemnification */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            10. Indemnification
          </h2>
          <p className="text-gray-700 leading-relaxed">
            You agree to defend, indemnify, and hold harmless [COMPANY NAME] and
            its licensors, officers, directors, employees, agents, subsidiaries,
            successors, assigns, affiliates, and representatives from and
            against any claims, liabilities, damages, losses, costs, expenses,
            or fees (including reasonable attorneys&rsquo; fees) arising from
            your use of the Services, your violation of these Terms, or your
            infringement of any third-party rights.
          </p>
        </section>

        {/* Section 11: Governing Law */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            11. Governing Law and Jurisdiction
          </h2>
          <p className="text-gray-700 leading-relaxed">
            These Terms and Conditions shall be governed by and construed in
            accordance with the laws of [YOUR JURISDICTION/COUNTRY], without
            regard to its conflict of law provisions. Any disputes arising out
            of or relating to these Terms shall be resolved exclusively in the
            courts located in [YOUR CITY/STATE/COUNTRY].
          </p>
        </section>

        {/* Section 12: Changes to Terms */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            12. Modifications to Terms
          </h2>
          <p className="text-gray-700 leading-relaxed">
            We reserve the right to modify these Terms at any time. We will
            provide notice of significant changes by posting a notification on
            our website or via email. Your continued use of the Services after
            any modifications constitutes acceptance of the revised Terms.
          </p>
        </section>

        {/* Section 13: Severability */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            13. Severability
          </h2>
          <p className="text-gray-700 leading-relaxed">
            If any provision of these Terms is held invalid, illegal, or
            unenforceable, the remaining provisions shall remain in full force
            and effect. Such determination shall not affect the validity of
            other provisions.
          </p>
        </section>

        {/* Section 14: Waiver */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            14. Waiver
          </h2>
          <p className="text-gray-700 leading-relaxed">
            No waiver by [COMPANY NAME] of any term or condition shall
            constitute a continuing waiver of such term or condition. Failure to
            enforce any term shall not waive that term going forward.
          </p>
        </section>

        {/* Section 15: Entire Agreement */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            15. Entire Agreement
          </h2>
          <p className="text-gray-700 leading-relaxed">
            These Terms constitute the entire agreement between you and [COMPANY
            NAME] regarding the use of the Services, superseding any previous
            agreements, whether written or oral. This includes our Privacy
            Policy, which is incorporated by reference.
          </p>
        </section>

        {/* Contact Section */}
        <section className="bg-linear-to-br from-gray-50 to-indigo-50 rounded-2xl p-8 border border-gray-200 shadow-sm">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Questions? Contact Us
          </h2>
          <p className="text-gray-700 mb-6">
            For any questions regarding these Terms and Conditions, please reach
            out to us:
          </p>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <svg
                className="w-5 h-5 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              <span className="text-gray-700">
                Email: <strong>[LEGAL@YOURDOMAIN.COM]</strong>
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <svg
                className="w-5 h-5 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <span className="text-gray-700">
                Address: <strong>[YOUR LEGAL ADDRESS]</strong>
              </span>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-gray-200 text-center">
          <p className="text-gray-500">
            &copy; {new Date().getFullYear()} [YOUR COMPANY NAME]. All rights
            reserved.
          </p>
          <nav className="mt-4 flex justify-center space-x-6 text-sm">
            <Link href="/" className="text-gray-600 hover:text-gray-900">
              Home
            </Link>
            <Link href="/terms" className="text-indigo-600 font-medium">
              Terms
            </Link>
            <Link href="/privacy" className="text-gray-600 hover:text-gray-900">
              Privacy
            </Link>
          </nav>
        </footer>
      </article>
    </main>
  );
}
