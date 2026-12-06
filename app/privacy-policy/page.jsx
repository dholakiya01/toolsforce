import LegalLayout from "@/components/legal/LegalLayout";

export const metadata = {
  title: "Privacy Policy | ToolsForce",
  description:
    "Learn how ToolsForce handles your data. Our tools run in your browser, we do not upload your inputs, and we keep data collection to a minimum.",
  alternates: { canonical: "https://toolsforce.dtech10.com/privacy-policy" },
};

const sections = [
  {
    heading: "Overview",
    paragraphs: [
      "ToolsForce (toolsforce.dtech10.com) offers free, browser-based tools for developers and students. We respect your privacy and design our tools so that your data stays on your device wherever possible.",
    ],
  },
  {
    heading: "Data processed in your browser",
    paragraphs: [
      "Our tools run client-side. Text, code, files, and other inputs you enter into a tool are processed in your browser and are not uploaded to or stored on our servers.",
    ],
  },
  {
    heading: "Data stored on your device",
    paragraphs: [
      "Some tools save data locally so you can continue later, for example using IndexedDB or localStorage (such as saved job posts or study plans). This data stays on your device, and you can remove it any time by clearing your browser site data or using the reset options inside the tool.",
    ],
  },
  {
    heading: "Information we may collect",
    list: [
      "Basic, anonymous usage data such as pages visited, browser type, device type, and approximate region, to understand how the site is used and to improve it.",
      "Technical logs created by our hosting provider, such as IP address and request time, used for security and reliability.",
      "Information you choose to send us, such as when you contact us by email.",
    ],
  },
  {
    heading: "Cookies and analytics",
    paragraphs: [
      "We may use cookies or similar technologies for essential site functions and for analytics. You can control or block cookies from your browser settings; the tools will continue to work, though some preferences may not be remembered.",
    ],
  },
  {
    heading: "Third-party services",
    paragraphs: [
      "We may use third-party services for hosting, analytics, fonts, and (if enabled) advertising. These providers may process limited technical data under their own privacy policies. We do not sell your personal information.",
    ],
  },
  {
    heading: "Children's privacy",
    paragraphs: [
      "ToolsForce is not directed at children under 13, and we do not knowingly collect personal information from them.",
    ],
  },
  {
    heading: "Your rights",
    paragraphs: [
      "You may request access to, correction of, or deletion of any personal information we hold about you by contacting us. Since most tool data never leaves your device, there is usually nothing to delete on our side.",
    ],
  },
  {
    heading: "Changes to this policy",
    paragraphs: [
      "We may update this Privacy Policy from time to time. The updated version will be posted on this page with a new \"Last updated\" date.",
    ],
  },
  {
    heading: "Contact us",
    paragraphs: [
      "If you have questions about this Privacy Policy, contact us at contact@dtech10.com.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      updated="December 6, 2026"
      intro="This Privacy Policy explains what information ToolsForce collects, how it is used, and the choices you have."
      sections={sections}
    />
  );
}