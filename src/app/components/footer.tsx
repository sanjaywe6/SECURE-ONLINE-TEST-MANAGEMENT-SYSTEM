import { Code, Globe, Mail, Twitter } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const socialLinks = [
    {
      name: "Github",
      url: "https://github.com/sanjaywe6",
      icon: Code,
    },
    {
      name: "LinkedIn",
      url: "https://linkedin.com/in/sanjay",
      icon: Globe,
    },
    {
      name: "Email",
      url: "mailto:sanjay@example.com",
      icon: Mail,
    },
    {
      name: "Twitter",
      url: "https://twitter.com/sanjay",
      icon: Twitter,
    },
  ];

  return (
    <footer className="bg-white border-t border-gray-200 py-8 px-6 mt-auto">
      <div className="max-w-7xl mx-auto">
        {/* Main Footer Content */}
        <div className="text-center mb-6">
          <p className="text-lg font-semibold text-gray-900 mb-2">
            Developed & Maintained by
          </p>
          <p className="text-2xl font-bold text-[#0B3D91] mb-4">
            Sanjay Gupta
          </p>
        </div>

        {/* Social Media Links */}
        <div className="flex justify-center gap-6 mb-6">
          {socialLinks.map((link) => {
            const IconComponent = link.icon;
            return (
              <a
                key={link.name}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 hover:text-[#0B3D91] transition-colors duration-200"
                title={link.name}
              >
                <IconComponent className="w-6 h-6" />
              </a>
            );
          })}
        </div>

        {/* Footer Bottom */}
        <div className="border-t border-gray-200 pt-6 text-center text-sm text-gray-600">
          <p>
            © {currentYear} Secure Online Test Management System. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
