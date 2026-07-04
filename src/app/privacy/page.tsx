import Link from "next/link";

export const metadata = {
  title: "Privacy Policy",
  description: "How we collect, use, and protect your personal information.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-linear-to-r from-indigo-600 to-purple-600 text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Privacy Policy
          </h1>
          <p className="text-lg opacity-90">
            Transparency about how we handle your data
          </p>
        </div>
      </div>

      {/* Content */}
      <article className="max-w-4xl mx-auto px-4 py-12">
        <div className="mb-8 flex items-center justify-between border-b pb-4">
          <span className="text-gray-500 italic">Last updated: [DATE]</span>
          <Link
            href="/terms"
            className="text-indigo-600 hover:text-indigo-700 underline decoration-2"
          >
            View Terms & Conditions →
          </Link>
        </div>

        {/* Section 1: Introduction */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Introduction
          </h2>
          <p className="text-gray-700 leading-relaxed">
            [COMPANY NAME] (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;)
            respects your privacy and is committed to protecting your personal
            data. This Privacy Policy explains how we collect, use, disclose,
            and safeguard your information when you visit our website [
            <a href="#" className="text-indigo-600 hover:underline">
              WEBSITE URL
            </a>
            ] or use our services.
          </p>
          <p className="mt-4 text-gray-700 leading-relaxed">
            Please read this policy carefully. By accessing or using our
            services, you acknowledge that you have read, understood, and agree
            to be bound by this Privacy Policy.
          </p>
        </section>

        {/* Section 2: Information Collection */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Information We Collect
          </h2>

          <h3 className="text-xl font-medium text-gray-800 mt-6 mb-3">
            Personal Information
          </h3>
          <p className="text-gray-700 leading-relaxed">
            We may collect personally identifiable information that you
            voluntarily provide to us when you:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700 mt-2">
            <li>Create an account</li>
            <li>Subscribe to our newsletter</li>
            <li>Fill out forms</li>
            <li>Contact customer support</li>
            <li>Make purchases or transactions</li>
          </ul>

          <p className="text-gray-700 leading-relaxed mt-4">
            This information may include your name, email address, phone number,
            billing address, payment information, and other contact details.
          </p>

          <h3 className="text-xl font-medium text-gray-800 mt-8 mb-3">
            Automatically Collected Information
          </h3>
          <p className="text-gray-700 leading-relaxed">
            When you visit our website, we automatically collect certain
            information about your device and usage patterns:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700 mt-2">
            <li>IP address</li>
            <li>Browser type and version</li>
            <li>Device information</li>
            <li>Pages visited and time spent</li>
            <li>Cookies and tracking technologies</li>
          </ul>
        </section>

        {/* Section 3: How We Use Your Information */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            How We Use Your Information
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            We use the collected information for various purposes, including:
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              "Provide and maintain our services",
              "Process transactions and send related information",
              "Send administrative emails (updates, security alerts)",
              "Improve our website and services",
              "Detect and prevent fraud",
              "Comply with legal obligations",
            ].map((item, index) => (
              <div
                key={index}
                className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg"
              >
                <svg
                  className="w-5 h-5 text-green-500 shrink-0 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span className="text-gray-700">{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: Data Sharing */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Data Sharing and Disclosure
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            We do not sell, trade, or rent your personal identification
            information to others. We may share generic aggregated demographic
            information not linked to any personal identification information
            regarding visitors and users with our business partners, trusted
            affiliates, and advertisers.
          </p>
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r">
            <p className="text-gray-700">
              We may disclose your information when necessary to identify,
              contact, or bring legal action against someone who may be causing
              injury to or interfering with our rights or property.
            </p>
          </div>
        </section>

        {/* Section 5: Third-Party Services */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Third-Party Services
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Our website may contain links to third-party websites and services.
            We are not responsible for the privacy practices or content of these
            third parties. We encourage you to review their privacy policies
            before providing any personal information.
          </p>
        </section>

        {/* Section 6: Cookies */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Cookies and Tracking Technologies
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            We use cookies and similar tracking technologies to track activity
            on our service and hold certain information. You can instruct your
            browser to refuse all cookies or to indicate when a cookie is being
            sent.
          </p>
          <div className="space-y-4">
            <div className="border rounded-lg overflow-hidden">
              <div className="bg-gray-50 px-4 py-2 border-b font-medium">
                Essential Cookies
              </div>
              <div className="px-4 py-2 text-sm text-gray-600">
                Necessary for basic site functionality
              </div>
            </div>
            <div className="border rounded-lg overflow-hidden">
              <div className="bg-gray-50 px-4 py-2 border-b font-medium">
                Analytics Cookies
              </div>
              <div className="px-4 py-2 text-sm text-gray-600">
                Help us understand how visitors interact with our site
              </div>
            </div>
            <div className="border rounded-lg overflow-hidden">
              <div className="bg-gray-50 px-4 py-2 border-b font-medium">
                Marketing Cookies
              </div>
              <div className="px-4 py-2 text-sm text-gray-600">
                Used to deliver relevant advertising
              </div>
            </div>
          </div>
        </section>

        {/* Section 7: Data Security */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Data Security
          </h2>
          <p className="text-gray-700 leading-relaxed">
            We implement reasonable security measures to protect your personal
            information from unauthorized access, alteration, disclosure, or
            destruction. However, no method of transmission over the Internet or
            electronic storage is 100% secure, and we cannot guarantee absolute
            security.
          </p>
        </section>

        {/* Section 8: Data Retention */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Data Retention
          </h2>
          <p className="text-gray-700 leading-relaxed">
            We retain your personal information only for as long as is necessary
            for the purposes set out in this Privacy Policy, or to comply with
            legal obligations. When we no longer need to process your data, we
            will either delete or anonymize it.
          </p>
        </section>

        {/* Section 9: Your Rights */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Your Rights and Choices
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Depending on your location, you may have the following rights
            regarding your personal data:
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { label: "Access", desc: "Request copies of your personal data" },
              {
                label: "Correction",
                desc: "Request correction of inaccurate data",
              },
              {
                label: "Deletion",
                desc: "Request deletion of your personal data",
              },
              {
                label: "Restriction",
                desc: "Request restriction of processing",
              },
              {
                label: "Portability",
                desc: "Transfer data to another organization",
              },
              { label: "Objection", desc: "Object to processing of your data" },
            ].map((right, index) => (
              <div
                key={index}
                className="p-4 bg-indigo-50 rounded-lg border border-indigo-100"
              >
                <h4 className="font-semibold text-indigo-900">{right.label}</h4>
                <p className="text-sm text-indigo-700">{right.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 10: Children's Privacy */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Children&apos;s Privacy
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Our services are not directed to children under the age of 13. We do
            not knowingly collect personal information from children under 13.
            If we discover we have collected information from a child under 13,
            we will take steps to delete that information promptly.
          </p>
        </section>

        {/* Section 11: Changes to Policy */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Changes to This Privacy Policy
          </h2>
          <p className="text-gray-700 leading-relaxed">
            We may update this Privacy Policy from time to time. We will notify
            you of any changes by posting the new Privacy Policy on this page
            and updating the &quot;Last Updated&quot; date at the top of this
            page.
          </p>
        </section>

        {/* Contact Section */}
        <section className="bg-linear-to-br from-gray-50 to-indigo-50 rounded-2xl p-8 border border-gray-200 shadow-sm">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Contact Us
          </h2>
          <p className="text-gray-700 mb-6">
            If you have any questions about this Privacy Policy or our data
            practices, please contact us:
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
                Email: <strong>[CONTACT@YOURDOMAIN.COM]</strong>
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
                Address: <strong>[YOUR COMPANY ADDRESS]</strong>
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
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
              <span className="text-gray-700">
                Phone: <strong>[YOUR PHONE NUMBER]</strong>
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
            <Link href="/terms" className="text-gray-600 hover:text-gray-900">
              Terms
            </Link>
            <Link href="/privacy" className="text-indigo-600 font-medium">
              Privacy
            </Link>
          </nav>
        </footer>
      </article>
    </main>
  );
}
