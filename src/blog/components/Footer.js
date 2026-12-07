import * as React from 'react';
import { BriefcaseBusiness, Code2 } from 'lucide-react';
import { GITHUB_URL, LINKEDIN_URL } from '../profile';

export default function Footer() {
  return (
    <footer className="border-t border-line bg-[#090d0b] text-muted">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-5 py-12 sm:flex-row sm:items-start sm:px-8">
        <div>
          <div className="flex items-center gap-3 text-sm">
            <a href="#privacy" className="hover:text-teal">
              Privacy Policy
            </a>
            <span aria-hidden="true">•</span>
            <a href="#terms" className="hover:text-teal">
              Terms of Service
            </a>
          </div>
          <p className="mt-3 text-sm">Copyright © {new Date().getFullYear()} Rafael A. Diaz Cruz</p>
          <img
            src="https://hits.sh/rafad900.github.io/rafael.a.diazcruz-personal.svg?label=site%20views&color=087f6b"
            alt="Site views"
            className="mt-4 block"
          />
        </div>
        <div className="flex items-center gap-2">
          <a href={GITHUB_URL} aria-label="GitHub" className="p-2 hover:bg-elevated hover:text-teal">
            <Code2 size={20} aria-hidden="true" />
          </a>
          <a
            href="https://x.com/rafad900"
            aria-label="X"
            className="p-2 text-sm font-bold hover:bg-elevated hover:text-teal"
          >
            X
          </a>
          <a href={LINKEDIN_URL} aria-label="LinkedIn" className="p-2 hover:bg-elevated hover:text-teal">
            <BriefcaseBusiness size={20} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
