import LegalLayout from "@/components/legal/LegalLayout";

export const metadata = {
  title: "Terms of Service | ToolsForce",
  description:
    "Read the terms for using ToolsForce, a collection of free browser-based tools for developers and students.",
  alternates: { canonical: "https://toolsforce.dtech10.com/terms-of-service" },
};

const sections = [
  {
    heading: "Acceptance of terms",
    paragraphs: [
      "By accessing or using ToolsForce (toolsforce.dtech10.com), you agree to these Terms of Service. If you do not agree, please do not use the site.",
    ],
  },
  {
    heading: "Use of the service",
    paragraphs: [
      "ToolsForce provides free, browser-based tools for personal, educational, and professional use. You agree to use them lawfully and not to:",
    ],
    list: [
      "Attempt to disrupt, overload, or gain unauthorized access to the site or its infrastructure.",
      "Scrape, copy, or resell the site or its tools in bulk without permission.",
      "Use the tools to process content you do not have the right to use, or for any illegal purpose.",
    ],
  },
  {
    heading: "Your content",
    paragraphs: [
      "You retain all rights to the content you enter into or generate with our tools. Because processing happens in your browser, we do not claim ownership of or access to your inputs.",
    ],
  },
  {
    heading: "Intellectual property",
    paragraphs: [
      "The ToolsForce name, design, code, and original content are owned by ToolsForce / DevCraft Studio and protected by applicable laws. You may not copy or redistribute them without written permission.",
    ],
  },
  {
    heading: "No warranty",
    paragraphs: [
      "The tools are provided \"as is\" and \"as available\" without warranties of any kind. We do not guarantee that results will always be accurate, complete, or error-free, so please verify important output before relying on it.",
    ],
  },
  {
    heading: "Limitation of liability",
    paragraphs: [
      "To the fullest extent permitted by law, ToolsForce and its owners are not liable for any indirect, incidental, or consequential damages, or for any loss of data or profits, arising from your use of the site or its tools.",
    ],
  },
  {
    heading: "Third-party links",
    paragraphs: [
      "The site may link to third-party websites. We are not responsible for their content or practices.",
    ],
  },
  {
    heading: "Changes to the service or terms",
    paragraphs: [
      "We may add, change, or remove tools and update these Terms at any time. Continued use of the site after changes means you accept the updated Terms.",
    ],
  },
  {
    heading: "Governing law",
    paragraphs: [
      "These Terms are governed by the laws of India. Any disputes will be subject to the jurisdiction of the courts in Ahmedabad, Gujarat.",
    ],
  },
  {
    heading: "Contact us",
    paragraphs: [
      "For questions about these Terms, contact us at contact@dtech10.com.",
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalLayout
      title="Terms of Service"
      updated="December 6, 2026"
      intro="Please read these Terms carefully before using ToolsForce."
      sections={sections}
    />
  );
}